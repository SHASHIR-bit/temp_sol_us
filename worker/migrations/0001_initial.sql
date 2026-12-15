-- Solvency Platform D1 (SQLite) Initial Schema
-- Normalized UTC ISO timestamps ("YYYY-MM-DDTHH:MM:SS.sssZ") allow exact lexicographical range comparisons.

CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  designation TEXT NOT NULL DEFAULT '',
  password TEXT NOT NULL,
  reset_password_token TEXT,
  reset_password_expire INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password TEXT NOT NULL,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  date_of_birth TEXT,
  id_number TEXT NOT NULL DEFAULT '',
  designation TEXT NOT NULL DEFAULT '',
  current_address TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'employee',
  status TEXT NOT NULL DEFAULT 'Active',
  profile_updated INTEGER NOT NULL DEFAULT 0,
  date_of_joining TEXT NOT NULL,
  reset_password_token TEXT,
  reset_password_expire INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS timesheet_entries (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL,
  date TEXT NOT NULL,
  end_date TEXT,
  working_hours REAL NOT NULL DEFAULT 0,
  file_url TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL DEFAULT '',
  file_type TEXT NOT NULL DEFAULT '',
  report_title TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Single-day hours/file entries keep uniqueness per (employee_id, date) when end_date IS NULL;
-- Multi-day spanning range reports (end_date IS NOT NULL) can coexist alongside single-day entries.
CREATE UNIQUE INDEX IF NOT EXISTS timesheet_entries_daily_emp_date_uidx
  ON timesheet_entries(employee_id, date)
  WHERE end_date IS NULL;

CREATE INDEX IF NOT EXISTS timesheet_entries_date_idx
  ON timesheet_entries(date);

CREATE INDEX IF NOT EXISTS timesheet_entries_employee_id_idx
  ON timesheet_entries(employee_id);

CREATE INDEX IF NOT EXISTS timesheet_entries_emp_range_idx
  ON timesheet_entries(employee_id, date, end_date);

CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT 'Holiday',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS monthly_working_hours (
  id TEXT PRIMARY KEY,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  total_hours REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS monthly_working_hours_month_year_uidx
  ON monthly_working_hours(month, year);

CREATE TABLE IF NOT EXISTS job_postings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  location TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  description TEXT NOT NULL,
  requirements TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS job_postings_active_created_idx
  ON job_postings(is_active, created_at DESC);

CREATE TABLE IF NOT EXISTS job_applications (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  title TEXT DEFAULT '',
  address TEXT DEFAULT '',
  city TEXT DEFAULT '',
  state TEXT DEFAULT '',
  postal_code TEXT DEFAULT '',
  resume_url TEXT NOT NULL,
  cover_letter TEXT DEFAULT '',
  experience TEXT NOT NULL DEFAULT '[]',
  education TEXT NOT NULL DEFAULT '[]',
  is_over_18 INTEGER NOT NULL DEFAULT 1,
  authorized_to_work INTEGER NOT NULL DEFAULT 1,
  sponsorship_required INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS job_applications_job_id_idx
  ON job_applications(job_id);

CREATE INDEX IF NOT EXISTS job_applications_status_created_idx
  ON job_applications(status, created_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  read_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS messages_is_read_created_idx
  ON messages(is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS platform_settings (
  id TEXT PRIMARY KEY,
  save_reports_to_database INTEGER NOT NULL DEFAULT 1,
  send_reports_via_email INTEGER NOT NULL DEFAULT 1,
  timesheet_email_from TEXT NOT NULL DEFAULT 'timesheets@solvency.us',
  timesheet_email_to TEXT NOT NULL DEFAULT 'timesheets@solvency.us',
  timesheet_email_cc TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
