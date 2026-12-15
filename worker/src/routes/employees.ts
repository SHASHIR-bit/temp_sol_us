import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, employeeOnly, protect } from '../middleware/auth';
import { mapEmployee } from '../db/mappers';
import { getPlatformSettings } from '../db/settings';
import { hashPassword, newId } from '../utils/crypto';
import { normalizeUtcIso } from '../utils/dateUtils';
import { deleteFileFromR2 } from '../utils/r2Storage';
import { resolvePortalBaseUrl, sendEmployeeCredentialsEmail } from '../services/emailService';

const employeeRoutes = new Hono<AppHonoEnv>();

employeeRoutes.get('/', protect, adminOnly, async (c) => {
  try {
    const search = String(c.req.query('search') || '').trim();
    const res = search
      ? await c.env.DB.prepare(
          `SELECT * FROM employees
           WHERE employee_id LIKE ? COLLATE NOCASE
              OR first_name LIKE ? COLLATE NOCASE
              OR last_name LIKE ? COLLATE NOCASE
              OR email LIKE ? COLLATE NOCASE
           ORDER BY created_at DESC`
        )
          .bind(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`)
          .all<Record<string, unknown>>()
      : await c.env.DB.prepare('SELECT * FROM employees ORDER BY created_at DESC').all<Record<string, unknown>>();

    return c.json((res.results || []).map((r) => mapEmployee(r)));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get employees error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

// Employee self profile update MUST precede /:id routes
employeeRoutes.put('/profile/update', protect, employeeOnly, async (c) => {
  try {
    const body = await c.req.json<{
      firstName?: string;
      lastName?: string;
      phone?: string;
      dateOfBirth?: string | null;
      idNumber?: string;
      designation?: string;
      currentAddress?: string;
    }>();
    const userId = c.get('user').id;

    const existing = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(userId)
      .first<Record<string, unknown>>();
    if (!existing) {
      return c.json({ message: 'Employee not found' }, 404);
    }

    const dob =
      body.dateOfBirth !== undefined
        ? normalizeUtcIso(body.dateOfBirth)
        : (existing.date_of_birth ? String(existing.date_of_birth) : null);

    const nowIso = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE employees
       SET first_name = ?, last_name = ?, phone = ?, date_of_birth = ?,
           id_number = ?, designation = ?, current_address = ?,
           profile_updated = 1, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        body.firstName !== undefined ? String(body.firstName) : String(existing.first_name || ''),
        body.lastName !== undefined ? String(body.lastName) : String(existing.last_name || ''),
        body.phone !== undefined ? String(body.phone) : String(existing.phone || ''),
        dob,
        body.idNumber !== undefined ? String(body.idNumber) : String(existing.id_number || ''),
        body.designation !== undefined ? String(body.designation) : String(existing.designation || ''),
        body.currentAddress !== undefined ? String(body.currentAddress) : String(existing.current_address || ''),
        nowIso,
        userId
      )
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(userId)
      .first<Record<string, unknown>>();

    return c.json(mapEmployee(updated!));
  } catch (err) {
    console.error(JSON.stringify({ message: 'update profile error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

employeeRoutes.post('/', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{ employeeId?: string; email?: string; password?: string }>();
    const cleanEmpId = String(body?.employeeId || '').trim().toUpperCase();
    const cleanEmail = String(body?.email || '').trim().toLowerCase();
    const rawPassword = String(body?.password || '').trim();

    if (!cleanEmpId || !cleanEmail) {
      return c.json({ message: 'Employee ID and email are required' }, 400);
    }

    const tempPassword = rawPassword || cleanEmpId;
    if (tempPassword.length < 6) {
      return c.json({ message: 'Temporary password must be at least 6 characters' }, 400);
    }

    const existing = await c.env.DB.prepare(
      'SELECT id FROM employees WHERE employee_id = ? COLLATE NOCASE OR email = ? COLLATE NOCASE LIMIT 1'
    )
      .bind(cleanEmpId, cleanEmail)
      .first();

    if (existing) {
      return c.json({ message: 'Employee with this ID or email already exists' }, 400);
    }

    const id = newId();
    const nowIso = new Date().toISOString();
    const passwordHash = await hashPassword(tempPassword);

    await c.env.DB.prepare(
      `INSERT INTO employees
       (id, employee_id, email, password, role, status, profile_updated, date_of_joining, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'employee', 'Active', 0, ?, ?, ?)`
    )
      .bind(id, cleanEmpId, cleanEmail, passwordHash, nowIso, nowIso, nowIso)
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();

    let fromEmail: string | undefined;
    try {
      const settings = await getPlatformSettings(c.env);
      fromEmail = settings.timesheetEmailFrom;
    } catch {
      // Fallback to env default
    }

    const emailResult = await sendEmployeeCredentialsEmail(c.env, {
      employeeId: cleanEmpId,
      email: cleanEmail,
      temporaryPassword: tempPassword,
      portalBaseUrl: resolvePortalBaseUrl(c),
      fromEmail,
      isPasswordReset: false
    });

    return c.json(
      {
        ...mapEmployee(created!),
        emailSent: Boolean(emailResult.sent),
        emailProvider: emailResult.provider || null,
        emailMessage: emailResult.reason || null
      },
      201
    );
  } catch (err) {
    console.error(JSON.stringify({ message: 'add employee error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

employeeRoutes.get('/:id', protect, async (c) => {
  try {
    const id = c.req.param('id');
    const user = c.get('user');
    if (user.role !== 'admin' && user.id !== id) {
      return c.json({ message: 'Access denied' }, 403);
    }

    const row = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!row) return c.json({ message: 'Employee not found' }, 404);
    return c.json(mapEmployee(row));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get employee error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

employeeRoutes.put('/:id', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json<{ employeeId?: string; email?: string; password?: string }>();
    const cleanEmpId = body?.employeeId ? String(body.employeeId).trim().toUpperCase() : '';
    const cleanEmail = body?.email ? String(body.email).trim().toLowerCase() : '';
    const newTempPassword = body?.password ? String(body.password).trim() : '';

    const existing = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!existing) return c.json({ message: 'Employee not found' }, 404);

    if (newTempPassword && newTempPassword.length < 6) {
      return c.json({ message: 'Temporary password must be at least 6 characters' }, 400);
    }

    if (cleanEmail && cleanEmail !== String(existing.email).toLowerCase()) {
      const emailExists = await c.env.DB.prepare(
        'SELECT id FROM employees WHERE email = ? COLLATE NOCASE AND id != ? LIMIT 1'
      )
        .bind(cleanEmail, id)
        .first();
      if (emailExists) return c.json({ message: 'Email already in use' }, 400);
    }

    if (cleanEmpId && cleanEmpId !== String(existing.employee_id).toUpperCase()) {
      const idExists = await c.env.DB.prepare(
        'SELECT id FROM employees WHERE employee_id = ? COLLATE NOCASE AND id != ? LIMIT 1'
      )
        .bind(cleanEmpId, id)
        .first();
      if (idExists) return c.json({ message: 'Employee ID already in use' }, 400);
    }

    const nextEmpId = cleanEmpId || String(existing.employee_id);
    const nextEmail = cleanEmail || String(existing.email);
    const nextPassword = newTempPassword ? await hashPassword(newTempPassword) : String(existing.password);
    const nowIso = new Date().toISOString();

    await c.env.DB.prepare(
      'UPDATE employees SET employee_id = ?, email = ?, password = ?, updated_at = ? WHERE id = ?'
    )
      .bind(nextEmpId, nextEmail, nextPassword, nowIso, id)
      .run();

    // Update referencing timesheet_entries if employee_id changed
    if (cleanEmpId && cleanEmpId !== String(existing.employee_id)) {
      await c.env.DB.prepare('UPDATE timesheet_entries SET employee_id = ? WHERE employee_id = ?')
        .bind(nextEmpId, String(existing.employee_id))
        .run();
    }

    const updated = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();

    let emailResult = { sent: false, provider: null as string | null, reason: null as string | null };
    if (newTempPassword) {
      let fromEmail: string | undefined;
      try {
        const settings = await getPlatformSettings(c.env);
        fromEmail = settings.timesheetEmailFrom;
      } catch {
        // Ignore
      }
      const res = await sendEmployeeCredentialsEmail(c.env, {
        employeeId: nextEmpId,
        email: nextEmail,
        temporaryPassword: newTempPassword,
        portalBaseUrl: resolvePortalBaseUrl(c),
        fromEmail,
        isPasswordReset: true
      });
      emailResult = { sent: res.sent, provider: res.provider, reason: res.reason || null };
    }

    return c.json({
      ...mapEmployee(updated!),
      emailAttempted: Boolean(newTempPassword),
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'update employee error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

employeeRoutes.delete('/:id', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const existing = await c.env.DB.prepare('SELECT id, employee_id FROM employees WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!existing) return c.json({ message: 'Employee not found' }, 404);

    const empId = String(existing.employee_id);
    const entriesRes = await c.env.DB.prepare('SELECT file_url FROM timesheet_entries WHERE employee_id = ?')
      .bind(empId)
      .all<Record<string, unknown>>();

    await Promise.all(
      (entriesRes.results || [])
        .map((r) => String(r.file_url || ''))
        .filter(Boolean)
        .map((url) => deleteFileFromR2(c.env.R2_BUCKET, url))
    );

    await c.env.DB.batch([
      c.env.DB.prepare('DELETE FROM timesheet_entries WHERE employee_id = ?').bind(empId),
      c.env.DB.prepare('DELETE FROM employees WHERE id = ?').bind(id)
    ]);

    return c.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'delete employee error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default employeeRoutes;
