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
