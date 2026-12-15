const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const supabaseDb = require('./config/supabaseDb');

// Import routes
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const timesheetRoutes = require('./routes/timesheets');
const holidayRoutes = require('./routes/holidays');
const adminRoutes = require('./routes/admin');
const careersRoutes = require('./routes/careers');
const messagesRoutes = require('./routes/messages');

const app = express();

// Initialize Supabase database (with localDb fallback if SUPABASE_SECRET_KEY is not set yet)
supabaseDb.init();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: false
}));
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim()) : [])
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve brand assets & browser tab favicon
const brandAssetsDir = path.join(__dirname, 'assets');
app.use('/brand', express.static(brandAssetsDir));
app.get('/favicon.svg', (req, res) => {
  res.sendFile(path.join(brandAssetsDir, 'favicon.svg'));
});
app.get(['/favicon.ico', '/favicon.png'], (req, res) => {
  res.sendFile(path.join(brandAssetsDir, 'solvency-logo.png'));
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/timesheets', timesheetRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/careers', careersRoutes);
app.use('/api/messages', messagesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Return JSON 404 for unknown API endpoints before SPA fallbacks
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Unified production serving: Portal at /portal, Public Website at /
const clientDist = path.join(__dirname, '..', 'client', 'dist');
const webDist = path.join(__dirname, '..', 'frontend-website', 'dist');

if (fs.existsSync(clientDist)) {
  app.use('/portal', express.static(clientDist));
  app.get(/^\/portal(\/.*)?$/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Solvency Inc. — API Server</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="alternate icon" type="image/png" href="/brand/solvency-logo.png" />
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:radial-gradient(circle at 20% 20%, rgba(37,99,235,.06), transparent 40%), radial-gradient(circle at 80% 80%, rgba(14,165,233,.06), transparent 40%), #f8fafc; color:#0f172a; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:36px 40px; max-width:420px; width:90%; text-align:center; box-shadow:0 10px 30px rgba(15,23,42,.06); }
    .logo { width:52px; height:52px; object-fit:contain; display:block; margin:0 auto 16px; background:transparent; border:none; }
    h1 { font-size:20px; margin:0 0 6px; font-weight:700; }
    p { font-size:14px; color:#64748b; margin:0 0 20px; }
    .pill { display:inline-flex; align-items:center; gap:8px; padding:6px 14px; border-radius:999px; background:#ecfdf5; color:#047857; font-size:13px; font-weight:600; }
    .dot { width:8px; height:8px; border-radius:50%; background:#10b981; }
  </style>
</head>
<body>
  <div class="card">
    <img src="/brand/solvency-logo.svg" alt="Solvency Inc." class="logo" />
    <h1>Solvency Inc. API Server</h1>
    <p>Backend REST services are active and ready.</p>
    <div class="pill"><span class="dot"></span> Healthy &bull; /api/health</div>
  </div>
</body>
</html>`);
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File size exceeds the maximum 10 MB limit.' });
  }
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
