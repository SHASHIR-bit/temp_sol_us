import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, protect } from '../middleware/auth';
import { mapAdmin, mapEmployee, mapTimesheetEntry } from '../db/mappers';
import { getPlatformSettings } from '../db/settings';
import { hashPassword, newId } from '../utils/crypto';
import { getMonthRangeUtcIso, parseCalendarRange, ValidationError } from '../utils/dateUtils';
import { resolveR2SignedUrl } from '../utils/r2Storage';
import { isEmailProviderConfigured } from '../services/emailService';

const adminRoutes = new Hono<AppHonoEnv>();

adminRoutes.post('/create', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{
      firstName?: string;
      lastName?: string;
      email?: string;
      designation?: string;
      password?: string;
      confirmPassword?: string;
    }>();

    const firstName = String(body?.firstName || '').trim();
    const lastName = String(body?.lastName || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const designation = String(body?.designation || '').trim();
    const password = String(body?.password || '');
    const confirmPassword = String(body?.confirmPassword || '');

    if (!firstName || !email || !password) {
      return c.json({ message: 'First name, email, and password are required' }, 400);
    }
    if (password !== confirmPassword) {
      return c.json({ message: 'Passwords do not match' }, 400);
    }
    if (password.length < 6) {
      return c.json({ message: 'Password must be at least 6 characters' }, 400);
    }

    const existing = await c.env.DB.prepare('SELECT id FROM admins WHERE email = ? COLLATE NOCASE LIMIT 1')
      .bind(email)
      .first();
    if (existing) {
      return c.json({ message: 'Admin with this email already exists' }, 400);
    }

    const id = newId();
    const nowIso = new Date().toISOString();
    const name = `${firstName} ${lastName}`.trim();
    const passwordHash = await hashPassword(password);

    await c.env.DB.prepare(
      `INSERT INTO admins (id, first_name, last_name, name, email, designation, password, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(id, firstName, lastName, name, email, designation, passwordHash, nowIso, nowIso)
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM admins WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();

    return c.json(
      {
        admin: mapAdmin(created!),
        message: 'Admin created successfully! A verification email has been sent.'
      },
      201
    );
  } catch (err) {
    console.error(JSON.stringify({ message: 'create admin error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

adminRoutes.get('/dashboard-stats', protect, adminOnly, async (c) => {
  try {
    const countRow = await c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM employees').first<{ cnt: number }>();
    const totalEmployees = Number(countRow?.cnt || 0);
    const currentYear = new Date().getUTCFullYear();

    const entriesRes = await c.env.DB.prepare(
      `SELECT t.employee_id, t.date, t.working_hours, e.first_name, e.last_name
       FROM timesheet_entries t
       LEFT JOIN employees e ON UPPER(t.employee_id) = UPPER(e.employee_id)`
    ).all<Record<string, unknown>>();

    const rows = entriesRes.results || [];
    let companyLifetimeHours = 0;
    const employeeMap: Record<string, number> = {};
    const yearMonthlyTrendMap: Record<number, number> = {
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0
    };

    for (const row of rows) {
      const hours = Number(row.working_hours || 0);
      companyLifetimeHours += hours;

      const d = new Date(String(row.date));
      if (d.getUTCFullYear() === currentYear) {
        yearMonthlyTrendMap[d.getUTCMonth() + 1] += hours;
      }

      const fullName =
        [row.first_name, row.last_name].filter(Boolean).join(' ').trim() ||
        String(row.employee_id || 'Unknown');
      employeeMap[fullName] = (employeeMap[fullName] || 0) + hours;
    }

    const averageHoursPerEmployee = totalEmployees > 0 ? Number((companyLifetimeHours / totalEmployees).toFixed(1)) : 0;
    const sortedLeaderboard = Object.entries(employeeMap)
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);

    const top5Leaderboard = sortedLeaderboard.slice(0, 5);
    const highestContributor = top5Leaderboard.length > 0 ? top5Leaderboard[0] : null;

    return c.json({
      totalEmployees,
      companyLifetimeHours,
      averageHoursPerEmployee,
      highestContributor: highestContributor ? highestContributor.name : 'N/A',
      highestContributorHours: highestContributor ? highestContributor.hours : 0,
      currentYearTrend: Object.values(yearMonthlyTrendMap),
      top5Leaderboard
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'dashboard stats error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

adminRoutes.get('/reports', protect, adminOnly, async (c) => {
  try {
    const employeeId = String(c.req.query('employeeId') || '').trim();
    const month = c.req.query('month');
    const year = c.req.query('year');
    const fromDate = c.req.query('fromDate');
    const toDate = c.req.query('toDate');

    if (!employeeId) {
      return c.json({ message: 'Employee ID is required' }, 400);
    }

    const empRow = await c.env.DB.prepare('SELECT * FROM employees WHERE employee_id = ? COLLATE NOCASE LIMIT 1')
      .bind(employeeId)
      .first<Record<string, unknown>>();
    if (!empRow) return c.json({ message: 'Employee not found' }, 404);
    const employee = mapEmployee(empRow);

    let startIso: string;
    let endIso: string;
    let meta: Record<string, unknown> = {};

    if (fromDate) {
      const range = parseCalendarRange(fromDate, toDate || fromDate);
      startIso = range.rangeStartUtcIso;
      endIso = range.rangeEndUtcIso;
      meta = { fromDate: range.from.isoDate, toDate: range.to.isoDate, dayCount: range.dayCount };
    } else {
      const m = parseInt(month || '', 10) || new Date().getUTCMonth() + 1;
      const y = parseInt(year || '', 10) || new Date().getUTCFullYear();
      ({ startIso, endIso } = getMonthRangeUtcIso(y, m));
      meta = { month: m, year: y };
    }

    const entriesRes = await c.env.DB.prepare(
      `SELECT * FROM timesheet_entries
       WHERE employee_id = ? AND date <= ? AND COALESCE(end_date, date) >= ?
       ORDER BY date ASC`
    )
      .bind(employee.employeeId, endIso, startIso)
      .all<Record<string, unknown>>();

    const origin = new URL(c.req.url).origin;
    const resolvedEntries = await Promise.all(
      (entriesRes.results || []).map(async (row) => {
        const entry = mapTimesheetEntry(row);
        if (entry.fileUrl) {
          entry.fileUrl = await resolveR2SignedUrl(entry.fileUrl, origin, c.env.JWT_SECRET);
        }
        return entry;
      })
    );

    const totalHours = resolvedEntries.reduce((sum, e) => sum + (Number(e.workingHours) || 0), 0);
    const daysWorked = resolvedEntries.filter((e) => (Number(e.workingHours) || 0) > 0).length;
    const rangeReportsCount = resolvedEntries.filter((e) => Boolean(e.endDate)).length;

    return c.json({
      employee,
      entries: resolvedEntries,
      totalHours,
      daysWorked,
      rangeReportsCount,
      ...meta
    });
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'admin get reports error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

adminRoutes.get('/platform-settings', protect, adminOnly, async (c) => {
  try {
    const settings = await getPlatformSettings(c.env);
    return c.json({
      saveReportsToDatabase: Boolean(settings.saveReportsToDatabase),
      sendReportsViaEmail: Boolean(settings.sendReportsViaEmail),
      timesheetEmailFrom: settings.timesheetEmailFrom || 'timesheets@solvency.us',
      timesheetEmailTo: settings.timesheetEmailTo || 'timesheets@solvency.us',
      timesheetEmailCc: settings.timesheetEmailCc || '',
      emailProviderConfigured: isEmailProviderConfigured(c.env)
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'get platform settings error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

adminRoutes.put('/platform-settings', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{
      saveReportsToDatabase?: boolean;
      sendReportsViaEmail?: boolean;
      timesheetEmailFrom?: string;
      timesheetEmailTo?: string;
      timesheetEmailCc?: string;
    }>();

    const current = await getPlatformSettings(c.env);
    const nextSaveDb =
      typeof body?.saveReportsToDatabase === 'boolean'
        ? body.saveReportsToDatabase
        : Boolean(current.saveReportsToDatabase);
    const nextSendEmail =
      typeof body?.sendReportsViaEmail === 'boolean'
        ? body.sendReportsViaEmail
        : Boolean(current.sendReportsViaEmail);

    if (!nextSaveDb && !nextSendEmail) {
      return c.json({ message: 'At least one destination (Database or Email) must remain enabled.' }, 400);
    }

    const nextFrom =
      body?.timesheetEmailFrom !== undefined && String(body.timesheetEmailFrom).trim()
        ? String(body.timesheetEmailFrom).trim()
        : current.timesheetEmailFrom;
    const nextTo =
      body?.timesheetEmailTo !== undefined && String(body.timesheetEmailTo).trim()
        ? String(body.timesheetEmailTo).trim()
        : current.timesheetEmailTo;
    const nextCc =
      body?.timesheetEmailCc !== undefined
        ? String(body.timesheetEmailCc).trim()
        : current.timesheetEmailCc || '';

    const nowIso = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE platform_settings
       SET save_reports_to_database = ?, send_reports_via_email = ?,
           timesheet_email_from = ?, timesheet_email_to = ?, timesheet_email_cc = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(nextSaveDb ? 1 : 0, nextSendEmail ? 1 : 0, nextFrom, nextTo, nextCc, nowIso, current.id)
      .run();

    return c.json({
      saveReportsToDatabase: nextSaveDb,
      sendReportsViaEmail: nextSendEmail,
      timesheetEmailFrom: nextFrom,
      timesheetEmailTo: nextTo,
      timesheetEmailCc: nextCc,
      emailProviderConfigured: isEmailProviderConfigured(c.env),
      message: 'Platform settings updated successfully'
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'update platform settings error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default adminRoutes;
