import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { AppHonoEnv } from './types';
import authRoutes from './routes/auth';
import employeeRoutes from './routes/employees';
import timesheetRoutes from './routes/timesheets';
import holidayRoutes from './routes/holidays';
import adminRoutes from './routes/admin';
import careersRoutes from './routes/careers';
import messageRoutes from './routes/messages';
import fileRoutes from './routes/files';

const STATIC_EXT_REGEX = /\.(?:js|mjs|css|png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|eot|map|json|txt)$/i;

const app = new Hono<AppHonoEnv>();

// Structured JSON access & error logging
app.use('*', async (c, next) => {
  const start = Date.now();
  await next();
  const path = new URL(c.req.url).pathname;
  if (path.startsWith('/api/')) {
    console.log(
      JSON.stringify({
        message: 'api_request',
        method: c.req.method,
        path,
        status: c.res.status,
        durationMs: Date.now() - start
      })
    );
  }
});

// CORS across solvency.us subdomains and configured dev origins
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      if (!origin) return origin;
      const allowedConfigured = (c.env.CLIENT_URL || '')
        .split(',')
        .map((u: string) => u.trim())
        .filter(Boolean);
      if (
        origin.startsWith('http://localhost:') ||
        origin.endsWith('.solvency.us') ||
        origin === 'https://solvency.us' ||
        origin.endsWith('.workers.dev') ||
        allowedConfigured.includes(origin)
      ) {
        return origin;
      }
      return '';
    },
    credentials: true
  })
);

// REST API endpoints
app.route('/api/auth', authRoutes);
app.route('/api/employees', employeeRoutes);
app.route('/api/timesheets', timesheetRoutes);
app.route('/api/holidays', holidayRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/careers', careersRoutes);
app.route('/api/messages', messageRoutes);
app.route('/api/files', fileRoutes);

app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    runtime: 'cloudflare-workers',
    timestamp: new Date().toISOString()
  });
});

app.all('/api/*', (c) => {
  return c.json({ message: 'API route not found' }, 404);
});

// Serve favicon.ico cleanly from PNG brand mark
app.get('/favicon.ico', async (c) => {
  const res = await c.env.ASSETS.fetch(new Request(new URL('/brand/solvency-logo.png', c.req.url)));
  if (res.ok) return res;
  return c.notFound();
});

// Block unauthenticated legacy /uploads/* paths cleanly
app.all('/uploads/*', (c) => {
  return c.json({ message: 'Files are served exclusively via signed /api/files URLs' }, 403);
});

// Portal SPA & static sub-bundle (/portal and /portal/*)
app.all('/portal', async (c) => {
  return c.env.ASSETS.fetch(new Request(new URL('/portal/index.html', c.req.url)));
});

app.all('/portal/*', async (c) => {
  const pathname = new URL(c.req.url).pathname;

  // Serve Portal SPA shell directly for all client-side routes without file extensions
  if (pathname === '/portal/' || pathname === '/portal/index.html' || !STATIC_EXT_REGEX.test(pathname)) {
    return c.env.ASSETS.fetch(new Request(new URL('/portal/index.html', c.req.url)));
  }

  return c.env.ASSETS.fetch(c.req.raw);
});

// Fallback for any other Edge requests (served via public website SPA assets)
app.all('*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      message: 'unhandled_worker_error',
      path: new URL(c.req.url).pathname,
      error: err instanceof Error ? err.message : String(err)
    })
  );
  return c.json({ message: 'Internal server error' }, 500);
});

export default app;
