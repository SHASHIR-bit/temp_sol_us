import { Hono } from 'hono';
import type { Context } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, employeeOnly, protect } from '../middleware/auth';
import { mapEmployee, mapTimesheetEntry } from '../db/mappers';
import { getPlatformSettings } from '../db/settings';
import { newId } from '../utils/crypto';
import {
  eachUtcDay,
  getMonthRangeUtcIso,
  parseCalendarRange,
  ValidationError
} from '../utils/dateUtils';
import { deleteFileFromR2, resolveR2SignedUrl, uploadFileToR2 } from '../utils/r2Storage';
import { sendTimesheetReportEmail, type EmailDispatchResult } from '../services/emailService';

const timesheetRoutes = new Hono<AppHonoEnv>();
const MAX_TIMESHEET_FILE_BYTES = 10 * 1024 * 1024;

async function handleGetTimesheets(c: Context<AppHonoEnv>) {
  try {
    const user = c.get('user');
    const month = c.req.query('month');
    const year = c.req.query('year');
    const fromDate = c.req.query('fromDate');
    const toDate = c.req.query('toDate');
    const empParam = c.req.query('employeeId');

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (user.role === 'employee') {
      conditions.push('employee_id = ?');
      params.push(user.employeeId || '');
    } else if (empParam) {
      conditions.push('employee_id = ?');
      params.push(empParam);
    }

    if (fromDate) {
      const range = parseCalendarRange(fromDate, toDate || fromDate);
      conditions.push('date <= ? AND COALESCE(end_date, date) >= ?');
      params.push(range.rangeEndUtcIso, range.rangeStartUtcIso);
    } else if (month && year) {
      const { startIso, endIso } = getMonthRangeUtcIso(year, month);
      conditions.push('date <= ? AND COALESCE(end_date, date) >= ?');
      params.push(endIso, startIso);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await c.env.DB.prepare(`SELECT * FROM timesheet_entries ${whereSql} ORDER BY date DESC`)
      .bind(...params)
      .all<Record<string, unknown>>();

    const origin = new URL(c.req.url).origin;
    const entries = await Promise.all(
      (res.results || []).map(async (row) => {
        const mapped = mapTimesheetEntry(row);
        if (mapped.fileUrl) {
          mapped.fileUrl = await resolveR2SignedUrl(mapped.fileUrl, origin, c.env.JWT_SECRET);
        }
        return mapped;
      })
    );

    return c.json(entries);
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'get timesheets error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
}

timesheetRoutes.get('/my-stats', protect, employeeOnly, async (c) => {
  try {
    const employeeId = c.get('user').employeeId || '';
    const currentYear = new Date().getUTCFullYear();

    const rowsRes = await c.env.DB.prepare(
      'SELECT date, working_hours FROM timesheet_entries WHERE employee_id = ? ORDER BY date ASC'
    )
      .bind(employeeId)
      .all<Record<string, unknown>>();

    const rows = rowsRes.results || [];
    let totalWorkingHours = 0;
    const monthlyMap: Record<string, number> = {};
    const yearMonthlyTrendMap: Record<number, number> = {
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0
    };
    const dayOfWeekMap: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

    for (const row of rows) {
      const hours = Number(row.working_hours || 0);
      totalWorkingHours += hours;
      const d = new Date(String(row.date));
      dayOfWeekMap[d.getUTCDay()] += hours;

      if (hours <= 0) continue;
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const key = `${y}-${m}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + hours;
      if (y === currentYear) {
        yearMonthlyTrendMap[m] += hours;
      }
    }

    const activeMonthsCount = Object.keys(monthlyMap).length;
    const averageMonthlyPace = activeMonthsCount > 0 ? Number((totalWorkingHours / activeMonthsCount).toFixed(1)) : 0;

    let topPerformingMonth: string | null = null;
    let topPerformingMonthHours = 0;
    for (const [key, hours] of Object.entries(monthlyMap)) {
      if (hours > topPerformingMonthHours) {
        topPerformingMonthHours = hours;
        topPerformingMonth = key;
      }
    }

    let topMonthDisplay = 'N/A';
    if (topPerformingMonth) {
      const [yStr, mStr] = topPerformingMonth.split('-');
      const date = new Date(Date.UTC(Number(yStr), Number(mStr) - 1, 15));
      topMonthDisplay = date.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    }

    return c.json({
      totalWorkingHours,
      averageMonthlyPace,
      topPerformingMonth: topMonthDisplay,
      topPerformingMonthHours,
      currentYearTrend: Object.values(yearMonthlyTrendMap),
      dayOfWeekData: [
        dayOfWeekMap[1],
        dayOfWeekMap[2],
        dayOfWeekMap[3],
        dayOfWeekMap[4],
        dayOfWeekMap[5],
        dayOfWeekMap[6],
        dayOfWeekMap[0]
      ]
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'get employee stats error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

timesheetRoutes.get('/my-entries', protect, employeeOnly, handleGetTimesheets);

timesheetRoutes.get('/overview', protect, adminOnly, async (c) => {
  try {
    const m = parseInt(c.req.query('month') || '', 10) || new Date().getUTCMonth() + 1;
    const y = parseInt(c.req.query('year') || '', 10) || new Date().getUTCFullYear();
    const search = String(c.req.query('search') || '').trim();
    const { startIso, endIso } = getMonthRangeUtcIso(y, m);

    const empRes = search
      ? await c.env.DB.prepare(
          `SELECT employee_id, first_name, last_name, designation
           FROM employees
           WHERE employee_id LIKE ? COLLATE NOCASE
              OR first_name LIKE ? COLLATE NOCASE
              OR last_name LIKE ? COLLATE NOCASE
           ORDER BY created_at DESC`
        )
          .bind(`%${search}%`, `%${search}%`, `%${search}%`)
          .all<Record<string, unknown>>()
      : await c.env.DB.prepare(
          'SELECT employee_id, first_name, last_name, designation FROM employees ORDER BY created_at DESC'
        ).all<Record<string, unknown>>();

    const totalsRes = await c.env.DB.prepare(
      `SELECT employee_id,
              COALESCE(SUM(working_hours), 0) AS total_hours,
              COALESCE(SUM(CASE WHEN date >= ? AND date <= ? THEN working_hours ELSE 0 END), 0) AS month_hours
       FROM timesheet_entries
       GROUP BY employee_id`
    )
      .bind(startIso, endIso)
      .all<Record<string, unknown>>();

    const totalsByEmp = new Map<string, { totalHours: number; currentMonthHours: number }>();
    for (const row of totalsRes.results || []) {
      totalsByEmp.set(String(row.employee_id), {
        totalHours: Number(row.total_hours || 0),
        currentMonthHours: Number(row.month_hours || 0)
      });
    }

    const overview = (empRes.results || []).map((emp) => {
      const empId = String(emp.employee_id);
      const sums = totalsByEmp.get(empId) || { totalHours: 0, currentMonthHours: 0 };
      return {
        employeeId: empId,
        firstName: String(emp.first_name || '') || 'N/A',
        lastName: String(emp.last_name || ''),
        designation: String(emp.designation || '') || 'N/A',
        totalHours: sums.totalHours,
        currentMonthHours: sums.currentMonthHours
      };
    });

    return c.json(overview);
  } catch (err) {
    console.error(JSON.stringify({ message: 'get timesheet overview error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

timesheetRoutes.get('/', protect, adminOnly, handleGetTimesheets);

timesheetRoutes.post('/', protect, employeeOnly, async (c) => {
  try {
    const body = await c.req.json<{
      date?: string;
      endDate?: string;
      workingHours?: number | string;
      skipWeekends?: boolean | string;
    }>();
    const employeeId = c.get('user').employeeId || '';
    const parsedHours = Number(body?.workingHours);

    if (
      body?.workingHours === undefined ||
      body?.workingHours === null ||
      body?.workingHours === '' ||
      Number.isNaN(parsedHours) ||
      parsedHours < 0 ||
      parsedHours > 24
    ) {
      return c.json({ message: 'Working hours must be between 0 and 24' }, 400);
    }

    const range = parseCalendarRange(body?.date, body?.endDate);
    const nowIso = new Date().toISOString();

    if (!range.isMultiDay) {
      const { noonUtcIso, dayStartUtcIso, dayEndUtcIso } = range.from;

      const isHoliday = await c.env.DB.prepare(
        'SELECT id FROM holidays WHERE date >= ? AND date < ? LIMIT 1'
      )
        .bind(dayStartUtcIso, dayEndUtcIso)
        .first();

      if (isHoliday) {
        return c.json({ message: 'Cannot log hours on a holiday' }, 400);
      }

      const existing = await c.env.DB.prepare(
        'SELECT * FROM timesheet_entries WHERE employee_id = ? AND end_date IS NULL AND date >= ? AND date < ? LIMIT 1'
      )
        .bind(employeeId, dayStartUtcIso, dayEndUtcIso)
        .first<Record<string, unknown>>();

      if (existing) {
        const entryId = String(existing.id);
        await c.env.DB.prepare(
          'UPDATE timesheet_entries SET date = ?, working_hours = ?, updated_at = ? WHERE id = ?'
        )
          .bind(noonUtcIso, parsedHours, nowIso, entryId)
          .run();

        const updated = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
          .bind(entryId)
          .first<Record<string, unknown>>();
        return c.json(mapTimesheetEntry(updated!));
      }

      const newEntryId = newId();
      await c.env.DB.prepare(
        `INSERT INTO timesheet_entries
         (id, employee_id, date, end_date, working_hours, created_at, updated_at)
         VALUES (?, ?, ?, NULL, ?, ?, ?)`
      )
        .bind(newEntryId, employeeId, noonUtcIso, parsedHours, nowIso, nowIso)
        .run();

      const created = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
        .bind(newEntryId)
        .first<Record<string, unknown>>();
      return c.json(mapTimesheetEntry(created!), 201);
    }

    const shouldSkipWeekends = body?.skipWeekends !== false && body?.skipWeekends !== 'false';
    const holidaysRes = await c.env.DB.prepare('SELECT date FROM holidays WHERE date >= ? AND date <= ?')
      .bind(range.rangeStartUtcIso, range.rangeEndUtcIso)
      .all<Record<string, unknown>>();

    const holidayDates = new Set(
      (holidaysRes.results || []).map((h) => {
        const d = new Date(String(h.date));
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      })
    );

    const days = eachUtcDay(range.from, range.to);
    const eligibleDays = [];
    let skippedHolidays = 0;
    let skippedWeekends = 0;

    for (const day of days) {
      if (holidayDates.has(day.isoDate)) {
        skippedHolidays += 1;
        continue;
      }
      if (shouldSkipWeekends && (day.utcDay === 0 || day.utcDay === 6)) {
        skippedWeekends += 1;
        continue;
      }
      eligibleDays.push(day);
    }

    if (eligibleDays.length === 0) {
      return c.json(
        { message: 'No eligible working days found in the selected range (all days are holidays or weekends).' },
        400
      );
    }

    const existingRes = await c.env.DB.prepare(
      'SELECT * FROM timesheet_entries WHERE employee_id = ? AND end_date IS NULL AND date >= ? AND date <= ?'
    )
      .bind(employeeId, range.rangeStartUtcIso, range.rangeEndUtcIso)
      .all<Record<string, unknown>>();

    const existingByIso = new Map<string, Record<string, unknown>>();
    for (const item of existingRes.results || []) {
      const d = new Date(String(item.date));
      const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      existingByIso.set(iso, item);
    }

    const statements: D1PreparedStatement[] = [];
    const targetIds: string[] = [];

    for (const day of eligibleDays) {
      const match = existingByIso.get(day.isoDate);
      if (match) {
        const entryId = String(match.id);
        targetIds.push(entryId);
        statements.push(
          c.env.DB.prepare(
            'UPDATE timesheet_entries SET date = ?, working_hours = ?, updated_at = ? WHERE id = ?'
          ).bind(day.noonUtcIso, parsedHours, nowIso, entryId)
        );
      } else {
        const entryId = newId();
        targetIds.push(entryId);
        statements.push(
          c.env.DB.prepare(
            `INSERT INTO timesheet_entries
             (id, employee_id, date, end_date, working_hours, created_at, updated_at)
             VALUES (?, ?, ?, NULL, ?, ?, ?)`
          ).bind(entryId, employeeId, day.noonUtcIso, parsedHours, nowIso, nowIso)
        );
      }
    }

    if (statements.length > 0) {
      await c.env.DB.batch(statements);
    }

    const placeholders = targetIds.map(() => '?').join(', ');
    const savedRes = await c.env.DB.prepare(
      `SELECT * FROM timesheet_entries WHERE id IN (${placeholders}) ORDER BY date ASC`
    )
      .bind(...targetIds)
      .all<Record<string, unknown>>();

    const savedEntries = (savedRes.results || []).map(mapTimesheetEntry);
    return c.json(
      {
        message: `Logged ${parsedHours} hrs/day across ${savedEntries.length} day(s)`,
        count: savedEntries.length,
        totalHoursLogged: parsedHours * savedEntries.length,
        skippedHolidays,
        skippedWeekends,
        entries: savedEntries
      },
      201
    );
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'submit timesheet error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

timesheetRoutes.put('/:id', protect, async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json<{ workingHours?: number | string }>();
    const parsedHours = Number(body?.workingHours);
    if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 24) {
      return c.json({ message: 'Working hours must be between 0 and 24' }, 400);
    }

    const existing = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!existing) return c.json({ message: 'Timesheet entry not found' }, 404);

    const user = c.get('user');
    if (user.role === 'employee' && String(existing.employee_id) !== user.employeeId) {
      return c.json({ message: 'Not authorized to edit this entry' }, 403);
    }

    const nowIso = new Date().toISOString();
    await c.env.DB.prepare('UPDATE timesheet_entries SET working_hours = ?, updated_at = ? WHERE id = ?')
      .bind(parsedHours, nowIso, id)
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapTimesheetEntry(updated!));
  } catch (err) {
    console.error(JSON.stringify({ message: 'update timesheet error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

timesheetRoutes.delete('/:id', protect, async (c) => {
  try {
    const id = c.req.param('id');
    const existing = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!existing) return c.json({ message: 'Timesheet entry not found' }, 404);

    const user = c.get('user');
    if (user.role === 'employee' && String(existing.employee_id) !== user.employeeId) {
      return c.json({ message: 'Not authorized to delete this entry' }, 403);
    }

    const fileUrl = String(existing.file_url || '');
    if (fileUrl) {
      await deleteFileFromR2(c.env.R2_BUCKET, fileUrl);
    }

    await c.env.DB.prepare('DELETE FROM timesheet_entries WHERE id = ?').bind(id).run();
    return c.json({ message: 'Entry deleted successfully' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'delete timesheet error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

timesheetRoutes.post('/upload', protect, employeeOnly, async (c) => {
  try {
    const formBody = await c.req.parseBody();
    const rawFile = formBody.file;
    if (!rawFile || typeof rawFile === 'string') {
      return c.json({ message: 'No file uploaded' }, 400);
    }

    if (rawFile.size > MAX_TIMESHEET_FILE_BYTES) {
      return c.json({ message: 'File size exceeds the maximum 10 MB limit.' }, 400);
    }

    const startInput = formBody.date || formBody.fromDate;
    const endInput = formBody.endDate || formBody.toDate;
    const reportTitle = String(formBody.reportTitle || '').trim().slice(0, 120);
    const rawFormHours = formBody.loggedHours ?? formBody.workingHours;
    const parsedFormHours =
      rawFormHours !== undefined && rawFormHours !== null && String(rawFormHours).trim() !== ''
        ? Number(rawFormHours)
        : NaN;
    const explicitFormHours =
      !Number.isNaN(parsedFormHours) && parsedFormHours >= 0 && parsedFormHours <= 744
        ? Number(parsedFormHours.toFixed(2))
        : null;
    const employeeId = c.get('user').employeeId || '';

    const range = parseCalendarRange(startInput, endInput);
    const { noonUtcIso, dayStartUtcIso, dayEndUtcIso } = range.from;

    let existing: Record<string, unknown> | null = null;
    if (!range.isMultiDay) {
      existing = await c.env.DB.prepare(
        'SELECT * FROM timesheet_entries WHERE employee_id = ? AND end_date IS NULL AND date >= ? AND date < ? LIMIT 1'
      )
        .bind(employeeId, dayStartUtcIso, dayEndUtcIso)
        .first<Record<string, unknown>>();
    }

    // Sum all logged daily hours across the selected day or range so email notifications report real logged hours
    const periodHoursRow = await c.env.DB.prepare(
      `SELECT
         COALESCE(SUM(working_hours), 0) AS total_hours,
         SUM(CASE WHEN working_hours > 0 THEN 1 ELSE 0 END) AS logged_days
       FROM timesheet_entries
       WHERE employee_id = ?
         AND end_date IS NULL
         AND date >= ?
         AND date <= ?`
    )
      .bind(employeeId, range.rangeStartUtcIso, range.rangeEndUtcIso)
      .first<{ total_hours: number | string | null; logged_days: number | string | null }>();

    const dbPeriodHours = Number(Number(periodHoursRow?.total_hours || 0).toFixed(2));
    const loggedDaysCount = Number(periodHoursRow?.logged_days || 0);
    const resolvedLoggedHours =
      dbPeriodHours > 0
        ? dbPeriodHours
        : explicitFormHours !== null && explicitFormHours > 0
          ? explicitFormHours
          : 0;

    const empRow = await c.env.DB.prepare('SELECT * FROM employees WHERE employee_id = ? LIMIT 1')
      .bind(employeeId)
      .first<Record<string, unknown>>();
    const employee = empRow ? mapEmployee(empRow) : null;

    const settings = await getPlatformSettings(c.env);
    const saveToDb = Boolean(settings.saveReportsToDatabase);
    const sendViaEmail = Boolean(settings.sendReportsViaEmail);

    if (!saveToDb && !sendViaEmail) {
      return c.json({ message: 'Report upload is disabled in Platform Settings (enable Database or Email).' }, 400);
    }

    const calendarPeriodLabel = range.isMultiDay
      ? `${range.from.isoDate} to ${range.to.isoDate} (${range.dayCount} days)`
      : range.from.isoDate;

    const fileBytes = new Uint8Array(await rawFile.arrayBuffer());
    const fileType = rawFile.type || 'application/octet-stream';
    const fileName = rawFile.name || 'report';

    let emailResult: EmailDispatchResult = {
      sent: false,
      provider: null,
      reason: 'Email transfer disabled in Platform Settings'
    };

    if (sendViaEmail) {
      emailResult = await sendTimesheetReportEmail(c.env, {
        employee,
        entry: {
          employeeId,
          date: noonUtcIso,
          workingHours: resolvedLoggedHours,
          fileName,
          reportTitle
        },
        fileBytes,
        fileName,
        fileType,
        calendarDate: calendarPeriodLabel,
        reportTitle,
        isMultiDay: range.isMultiDay,
        loggedDaysCount,
        fromEmail: settings.timesheetEmailFrom,
        toEmail: settings.timesheetEmailTo,
        ccEmail: settings.timesheetEmailCc
      });
    }

    if (!saveToDb) {
      if (sendViaEmail && !emailResult.sent) {
        return c.json(
          { message: emailResult.reason || 'Failed to send report email while Database saving is disabled' },
          503
        );
      }
      return c.json({
        employeeId,
        date: noonUtcIso,
        endDate: range.isMultiDay ? range.to.noonUtcIso : null,
        dayCount: range.dayCount,
        loggedHours: resolvedLoggedHours,
        loggedDaysCount,
        reportTitle,
        fileName,
        fileType,
        emailSent: Boolean(emailResult.sent),
        emailEnabled: sendViaEmail,
        emailProvider: emailResult.provider || null,
        savedToStorage: false
      });
    }

    const storedUrl = await uploadFileToR2(c.env.R2_BUCKET, rawFile, `timesheets/${employeeId}`);
    const nowIso = new Date().toISOString();
    let entryId: string;

    if (existing) {
      entryId = String(existing.id);
      const previousUrl = String(existing.file_url || '');
      const nextTitle = reportTitle || String(existing.report_title || '');
      const existingHours = Number(existing.working_hours || 0);
      const nextSingleHours =
        existingHours === 0 && explicitFormHours !== null && explicitFormHours <= 24
          ? explicitFormHours
          : existingHours;
      await c.env.DB.prepare(
        `UPDATE timesheet_entries
         SET date = ?, end_date = NULL, working_hours = ?, file_url = ?, file_name = ?, file_type = ?, report_title = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(noonUtcIso, nextSingleHours, storedUrl, fileName, fileType, nextTitle, nowIso, entryId)
        .run();

      if (previousUrl && previousUrl !== storedUrl) {
        await deleteFileFromR2(c.env.R2_BUCKET, previousUrl);
      }
    } else {
      entryId = newId();
      const singleDayInsertHours =
        !range.isMultiDay && explicitFormHours !== null && explicitFormHours <= 24
          ? explicitFormHours
          : 0;
      await c.env.DB.prepare(
        `INSERT INTO timesheet_entries
         (id, employee_id, date, end_date, working_hours, file_url, file_name, file_type, report_title, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          entryId,
          employeeId,
          noonUtcIso,
          range.isMultiDay ? range.to.noonUtcIso : null,
          singleDayInsertHours,
          storedUrl,
          fileName,
          fileType,
          reportTitle,
          nowIso,
          nowIso
        )
        .run();
    }

    const savedRow = await c.env.DB.prepare('SELECT * FROM timesheet_entries WHERE id = ? LIMIT 1')
      .bind(entryId)
      .first<Record<string, unknown>>();
    const mapped = mapTimesheetEntry(savedRow!);
    mapped.fileUrl = await resolveR2SignedUrl(mapped.fileUrl, new URL(c.req.url).origin, c.env.JWT_SECRET);

    return c.json({
      ...mapped,
      dayCount: range.dayCount,
      loggedHours: resolvedLoggedHours,
      loggedDaysCount,
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null,
      savedToStorage: true
    });
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'upload file error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default timesheetRoutes;
