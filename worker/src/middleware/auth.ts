import { createMiddleware } from 'hono/factory';
import type { AppHonoEnv } from '../types';
import { verifyJwt } from '../utils/crypto';

export const protect = createMiddleware<AppHonoEnv>(async (c, next) => {
  const authHeader = c.req.header('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return c.json({ message: 'Not authorized, no token' }, 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return c.json({ message: 'Not authorized, no token' }, 401);
  }

  try {
    const decoded = await verifyJwt(token, c.env.JWT_SECRET);
    c.set('user', decoded);
    await next();
  } catch {
    return c.json({ message: 'Not authorized, token failed' }, 401);
  }
});

export const adminOnly = createMiddleware<AppHonoEnv>(async (c, next) => {
  const user = c.get('user');
  if (user && user.role === 'admin') {
    await next();
  } else {
    return c.json({ message: 'Access denied. Admin only.' }, 403);
  }
});

export const employeeOnly = createMiddleware<AppHonoEnv>(async (c, next) => {
  const user = c.get('user');
  if (user && user.role === 'employee') {
    await next();
  } else {
    return c.json({ message: 'Access denied. Employee only.' }, 403);
  }
});
