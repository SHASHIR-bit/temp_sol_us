export interface AdminDoc {
  _id: string;
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  designation: string;
  password?: string;
  resetPasswordToken?: string | null;
  resetPasswordExpire?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeDoc {
  _id: string;
  id: string;
  employeeId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string | null;
  idNumber: string;
  designation: string;
  currentAddress: string;
  role: string;
  status: string;
  profileUpdated: boolean;
  dateOfJoining: string;
  resetPasswordToken?: string | null;
  resetPasswordExpire?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimesheetEntryDoc {
  _id: string;
  id: string;
  employeeId: string;
  date: string;
  endDate: string | null;
  workingHours: number;
  fileUrl: string;
  fileName: string;
  fileType: string;
  reportTitle: string;
  createdAt: string;
  updatedAt: string;
}

export interface HolidayDoc {
  _id: string;
  id: string;
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyWorkingHoursDoc {
  _id: string;
  id: string;
  month: number;
  year: number;
  totalHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobPostingDoc {
  _id: string;
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  description: string;
  requirements: string[];
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  applicationCount?: number;
}

export interface JobApplicationDoc {
  _id: string;
  id: string;
  jobId: string | { _id: string; id: string; title: string; department: string };
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  resumeUrl: string;
  coverLetter: string;
  experience: unknown[];
  education: unknown[];
  isOver18: boolean;
  authorizedToWork: boolean;
  sponsorshipRequired: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageDoc {
  _id: string;
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSettingsDoc {
  _id: string;
  id: string;
  saveReportsToDatabase: boolean;
  sendReportsViaEmail: boolean;
  timesheetEmailFrom: string;
  timesheetEmailTo: string;
  timesheetEmailCc: string;
  createdAt: string;
  updatedAt: string;
}

type DbRow = Record<string, unknown>;

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return (raw as T) ?? fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapAdmin(row: DbRow, includeSecrets = false): AdminDoc {
  const id = String(row.id);
  const doc: AdminDoc = {
    _id: id,
    id,
    firstName: String(row.first_name || ''),
    lastName: String(row.last_name || ''),
    name: String(row.name || ''),
    email: String(row.email || ''),
    designation: String(row.designation || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
  if (includeSecrets) {
    doc.password = String(row.password || '');
    doc.resetPasswordToken = row.reset_password_token ? String(row.reset_password_token) : null;
    doc.resetPasswordExpire = row.reset_password_expire !== null && row.reset_password_expire !== undefined
      ? Number(row.reset_password_expire)
      : null;
  }
  return doc;
}

export function mapEmployee(row: DbRow, includeSecrets = false): EmployeeDoc {
  const id = String(row.id);
  const doc: EmployeeDoc = {
    _id: id,
    id,
    employeeId: String(row.employee_id || ''),
    email: String(row.email || ''),
    firstName: String(row.first_name || ''),
    lastName: String(row.last_name || ''),
    phone: String(row.phone || ''),
    dateOfBirth: row.date_of_birth ? String(row.date_of_birth) : null,
    idNumber: String(row.id_number || ''),
    designation: String(row.designation || ''),
    currentAddress: String(row.current_address || ''),
    role: String(row.role || 'employee'),
    status: String(row.status || 'Active'),
    profileUpdated: Boolean(Number(row.profile_updated || 0)),
    dateOfJoining: String(row.date_of_joining || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
  if (includeSecrets) {
    doc.password = String(row.password || '');
    doc.resetPasswordToken = row.reset_password_token ? String(row.reset_password_token) : null;
    doc.resetPasswordExpire = row.reset_password_expire !== null && row.reset_password_expire !== undefined
      ? Number(row.reset_password_expire)
      : null;
  }
  return doc;
}

export function mapTimesheetEntry(row: DbRow): TimesheetEntryDoc {
  const id = String(row.id);
  return {
    _id: id,
    id,
    employeeId: String(row.employee_id || ''),
    date: String(row.date || ''),
    endDate: row.end_date ? String(row.end_date) : null,
    workingHours: Number(row.working_hours || 0),
    fileUrl: String(row.file_url || ''),
    fileName: String(row.file_name || ''),
    fileType: String(row.file_type || ''),
    reportTitle: String(row.report_title || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}

export function mapHoliday(row: DbRow): HolidayDoc {
  const id = String(row.id);
  return {
    _id: id,
    id,
    date: String(row.date || ''),
    description: String(row.description || 'Holiday'),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}

export function mapMonthlyWorkingHours(row: DbRow): MonthlyWorkingHoursDoc {
  const id = String(row.id);
  return {
    _id: id,
    id,
    month: Number(row.month || 0),
    year: Number(row.year || 0),
    totalHours: Number(row.total_hours || 0),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}

export function mapJobPosting(row: DbRow): JobPostingDoc {
  const id = String(row.id);
  const doc: JobPostingDoc = {
    _id: id,
    id,
    title: String(row.title || ''),
    department: String(row.department || ''),
    location: String(row.location || ''),
    employmentType: String(row.employment_type || 'Full-time'),
    description: String(row.description || ''),
    requirements: safeJsonParse<string[]>(row.requirements, []),
    isActive: Boolean(Number(row.is_active ?? 1)),
    createdBy: row.created_by ? String(row.created_by) : null,
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
  if (row.application_count !== undefined) {
    doc.applicationCount = Number(row.application_count || 0);
  }
  return doc;
}

export function mapJobApplication(row: DbRow): JobApplicationDoc {
  const id = String(row.id);
  const rawJobId = String(row.job_id || '');
  const jobId =
    row.job_title !== undefined
      ? {
          _id: rawJobId,
          id: rawJobId,
          title: String(row.job_title || ''),
          department: String(row.job_department || '')
        }
      : rawJobId;

  return {
    _id: id,
    id,
    jobId,
    firstName: String(row.first_name || ''),
    lastName: String(row.last_name || ''),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    title: String(row.title || ''),
    address: String(row.address || ''),
    city: String(row.city || ''),
    state: String(row.state || ''),
    postalCode: String(row.postal_code || ''),
    resumeUrl: String(row.resume_url || ''),
    coverLetter: String(row.cover_letter || ''),
    experience: safeJsonParse<unknown[]>(row.experience, []),
    education: safeJsonParse<unknown[]>(row.education, []),
    isOver18: Boolean(Number(row.is_over_18 ?? 1)),
    authorizedToWork: Boolean(Number(row.authorized_to_work ?? 1)),
    sponsorshipRequired: Boolean(Number(row.sponsorship_required ?? 0)),
    status: String(row.status || 'Pending'),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}

export function mapMessage(row: DbRow): MessageDoc {
  const id = String(row.id);
  return {
    _id: id,
    id,
    name: String(row.name || ''),
    email: String(row.email || ''),
    message: String(row.message || ''),
    isRead: Boolean(Number(row.is_read || 0)),
    readAt: row.read_at ? String(row.read_at) : null,
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}

export function mapPlatformSettings(row: DbRow): PlatformSettingsDoc {
  const id = String(row.id);
  return {
    _id: id,
    id,
    saveReportsToDatabase: Boolean(Number(row.save_reports_to_database ?? 1)),
    sendReportsViaEmail: Boolean(Number(row.send_reports_via_email ?? 1)),
    timesheetEmailFrom: String(row.timesheet_email_from || 'timesheets@solvency.us'),
    timesheetEmailTo: String(row.timesheet_email_to || 'timesheets@solvency.us'),
    timesheetEmailCc: String(row.timesheet_email_cc || ''),
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || '')
  };
}
