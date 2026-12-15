import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { protect } from '../middleware/auth';
import { mapAdmin, mapEmployee } from '../db/mappers';
import {
  generateJwt,
  hashPassword,
  randomTokenHex,
  sha256Hex,
  verifyPassword
} from '../utils/crypto';
import {
  isEmailProviderConfigured,
  resolvePortalBaseUrl,
  sendPasswordResetEmail
} from '../services/emailService';

const authRoutes = new Hono<AppHonoEnv>();

authRoutes.post('/login', async (c) => {
  try {
    const body = await c.req.json<{ email?: string; password?: string; role?: string }>();
    const email = body?.email;
    const password = body?.password;
    const role = body?.role;

    if (!email || !password) {
      return c.json({ message: 'Please provide email and password' }, 400);
    }

    const lowerInput = String(email).toLowerCase().trim();
    const upperInput = lowerInput.toUpperCase();
    const requestedRole = role === 'admin' || role === 'employee' ? role : null;

    let adminRow = await c.env.DB.prepare('SELECT * FROM admins WHERE email = ? LIMIT 1')
      .bind(lowerInput)
      .first<Record<string, unknown>>();
    let empRow = await c.env.DB.prepare('SELECT * FROM employees WHERE email = ? OR employee_id = ? LIMIT 1')
      .bind(lowerInput, upperInput)
      .first<Record<string, unknown>>();

    if (!adminRow && !empRow) {
      return c.json({ message: 'Account not found with this email or ID' }, 404);
    }

    // Order candidate accounts: respect explicit role hint first if provided, otherwise verify across matching records
    const candidates: Array<{ role: 'admin' | 'employee'; row: Record<string, unknown> }> = [];
    if (requestedRole === 'employee') {
      if (empRow) candidates.push({ role: 'employee', row: empRow });
      if (adminRow) candidates.push({ role: 'admin', row: adminRow });
    } else {
      if (adminRow) candidates.push({ role: 'admin', row: adminRow });
      if (empRow) candidates.push({ role: 'employee', row: empRow });
    }

    let matchedCandidate: { role: 'admin' | 'employee'; row: Record<string, unknown>; needsRehash: boolean } | null = null;
    for (const candidate of candidates) {
      const storedHash = String(candidate.row.password || '');
      const check = await verifyPassword(String(password), storedHash);
      if (check.valid) {
        matchedCandidate = { ...candidate, needsRehash: check.needsRehash };
        break;
      }
    }

    if (!matchedCandidate) {
      return c.json({ message: 'Invalid credentials. Please verify your password.' }, 401);
    }

    const actualRole = matchedCandidate.role;
    adminRow = actualRole === 'admin' ? matchedCandidate.row : null;
    empRow = actualRole === 'employee' ? matchedCandidate.row : null;

    if (actualRole === 'employee' && empRow && String(empRow.status) === 'InActive') {
      return c.json({ message: 'Account is inactive. Contact admin.' }, 403);
    }

    if (matchedCandidate.needsRehash) {
      const upgradedHash = await hashPassword(String(password));
      const nowIso = new Date().toISOString();
      const targetTable = actualRole === 'admin' ? 'admins' : 'employees';
      const targetId = String(matchedCandidate.row.id);
      c.executionCtx.waitUntil(
        c.env.DB.prepare(`UPDATE ${targetTable} SET password = ?, updated_at = ? WHERE id = ?`)
          .bind(upgradedHash, nowIso, targetId)
          .run()
      );
    }

    if (actualRole === 'admin' && adminRow) {
      const admin = mapAdmin(adminRow);
      const token = await generateJwt(
        { id: admin.id, email: admin.email, role: 'admin' },
        c.env.JWT_SECRET,
        c.env.JWT_EXPIRE || '7d'
      );
      return c.json({
        token,
        user: { id: admin.id, name: admin.name, email: admin.email, role: 'admin' }
      });
    }

    const emp = mapEmployee(empRow!);
    const token = await generateJwt(
      { id: emp.id, email: emp.email, role: 'employee', employeeId: emp.employeeId },
      c.env.JWT_SECRET,
      c.env.JWT_EXPIRE || '7d'
    );
    return c.json({
      token,
      user: {
        id: emp.id,
        employeeId: emp.employeeId,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        designation: emp.designation,
        role: 'employee',
        profileUpdated: emp.profileUpdated
      }
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'login error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

authRoutes.post('/forgot-password', async (c) => {
  try {
    const body = await c.req.json<{ email?: string; role?: string }>();
    const cleanEmail = String(body?.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return c.json({ message: 'Please provide your email address' }, 400);
    }

    let actualRole: 'admin' | 'employee' = body?.role === 'admin' ? 'admin' : 'employee';
    let row: Record<string, unknown> | null =
      actualRole === 'admin'
        ? await c.env.DB.prepare('SELECT id, email FROM admins WHERE email = ? LIMIT 1').bind(cleanEmail).first()
        : await c.env.DB.prepare('SELECT id, email FROM employees WHERE email = ? LIMIT 1').bind(cleanEmail).first();

    if (!row) {
      if (actualRole === 'employee') {
        const adminCand = await c.env.DB.prepare('SELECT id, email FROM admins WHERE email = ? LIMIT 1').bind(cleanEmail).first();
        if (adminCand) {
          row = adminCand;
          actualRole = 'admin';
        }
      } else {
        const empCand = await c.env.DB.prepare('SELECT id, email FROM employees WHERE email = ? LIMIT 1').bind(cleanEmail).first();
        if (empCand) {
          row = empCand;
          actualRole = 'employee';
        }
      }
    }

    if (!row) {
      return c.json({ message: 'No account found with that email' }, 404);
    }

    const resetToken = randomTokenHex(32);
    const hashedToken = await sha256Hex(resetToken);
    const expireMs = Date.now() + 30 * 60 * 1000;
    const nowIso = new Date().toISOString();
    const table = actualRole === 'admin' ? 'admins' : 'employees';

    await c.env.DB.prepare(
      `UPDATE ${table} SET reset_password_token = ?, reset_password_expire = ?, updated_at = ? WHERE id = ?`
    )
      .bind(hashedToken, expireMs, nowIso, String(row.id))
      .run();

    const resetPath = `/reset-password/${resetToken}?role=${actualRole}`;
    const basePortalOrigin = resolvePortalBaseUrl(c);
    const resetUrl = `${basePortalOrigin}${resetPath}`;

    if (isEmailProviderConfigured(c.env)) {
      await sendPasswordResetEmail(c.env, {
        email: String(row.email),
        role: actualRole,
        resetUrl
      });
      return c.json({
        message: 'Password reset link has been sent to your email.',
        emailSent: true
      });
    }

    return c.json({
      message: 'Password reset link generated! Use the button below to create your new password.',
      resetPath,
      resetUrl,
      emailSent: false
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'forgot password error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

authRoutes.post('/reset-password/:token', async (c) => {
  try {
    const token = c.req.param('token');
    const body = await c.req.json<{ password?: string; role?: string }>();
    const password = body?.password;
    const role = body?.role;

    if (!password || String(password).length < 6) {
      return c.json({ message: 'Password must be at least 6 characters' }, 400);
    }

    const hashedToken = await sha256Hex(token);
    const nowMs = Date.now();
    const table = role === 'admin' ? 'admins' : 'employees';

    const user = await c.env.DB.prepare(
      `SELECT id FROM ${table} WHERE reset_password_token = ? AND reset_password_expire > ? LIMIT 1`
    )
      .bind(hashedToken, nowMs)
      .first<Record<string, unknown>>();

    if (!user) {
      return c.json({ message: 'Invalid or expired reset token' }, 400);
    }

    const newHash = await hashPassword(String(password));
    await c.env.DB.prepare(
      `UPDATE ${table} SET password = ?, reset_password_token = NULL, reset_password_expire = NULL, updated_at = ? WHERE id = ?`
    )
      .bind(newHash, new Date().toISOString(), String(user.id))
      .run();

    return c.json({ message: 'Password reset successful' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'reset password error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

authRoutes.put('/change-password', protect, async (c) => {
  try {
    const body = await c.req.json<{ currentPassword?: string; newPassword?: string }>();
    const currentPassword = body?.currentPassword || '';
    const newPassword = body?.newPassword || '';
    const { id, role } = c.get('user');

    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return c.json({ message: 'Valid current and new password (min 6 characters) are required' }, 400);
    }

    const table = role === 'admin' ? 'admins' : 'employees';
    const row = await c.env.DB.prepare(`SELECT id, password FROM ${table} WHERE id = ? LIMIT 1`)
      .bind(id)
      .first<Record<string, unknown>>();

    if (!row) {
      return c.json({ message: 'User not found' }, 404);
    }

    const { valid } = await verifyPassword(currentPassword, String(row.password || ''));
    if (!valid) {
      return c.json({ message: 'Current password is incorrect' }, 401);
    }

    const newHash = await hashPassword(newPassword);
    await c.env.DB.prepare(`UPDATE ${table} SET password = ?, updated_at = ? WHERE id = ?`)
      .bind(newHash, new Date().toISOString(), id)
      .run();

    return c.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'change password error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

authRoutes.get('/me', protect, async (c) => {
  try {
    const { id, role } = c.get('user');
    if (role === 'admin') {
      const row = await c.env.DB.prepare('SELECT * FROM admins WHERE id = ? LIMIT 1').bind(id).first<Record<string, unknown>>();
      if (!row) return c.json({ message: 'User not found' }, 404);
      return c.json({ user: { ...mapAdmin(row), role: 'admin' } });
    }

    const row = await c.env.DB.prepare('SELECT * FROM employees WHERE id = ? LIMIT 1').bind(id).first<Record<string, unknown>>();
    if (!row) return c.json({ message: 'User not found' }, 404);
    return c.json({ user: { ...mapEmployee(row), role: 'employee' } });
  } catch (err) {
    console.error(JSON.stringify({ message: 'getMe error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default authRoutes;
