import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { verifyR2SignedQuery } from '../utils/r2Storage';

const fileRoutes = new Hono<AppHonoEnv>();

fileRoutes.get('/', async (c) => {
  const key = c.req.query('key') || '';
  const exp = c.req.query('exp') || '';
  const sig = c.req.query('sig') || '';

  const isAuthorized = await verifyR2SignedQuery(key, exp, sig, c.env.JWT_SECRET);
  if (!isAuthorized) {
    return c.json({ message: 'Invalid or expired file signature' }, 403);
  }

  const object = await c.env.R2_BUCKET.get(key);
  if (!object) {
    return c.json({ message: 'File not found' }, 404);
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', 'application/octet-stream');
  }

  const rawName = object.customMetadata?.originalName || key.split('/').pop() || 'download';
  const safeName = rawName.replace(/["\r\n]/g, '_');
  headers.set('Content-Disposition', `inline; filename="${safeName}"`);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'private, max-age=300');
  headers.set('X-Content-Type-Options', 'nosniff');

  return new Response(object.body, { headers });
});

export default fileRoutes;
