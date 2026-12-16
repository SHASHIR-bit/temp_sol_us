import { beforeAll, describe, expect, it } from 'vitest';
import { env } from 'cloudflare:workers';
import { applyD1Migrations, SELF } from 'cloudflare:test';
import bcrypt from 'bcryptjs';
import { hashPassword, verifyPassword } from '../src/utils/crypto';
import { buildMimeMessage } from '../src/services/smtpClient';

type TestEnv = Env & {
  TEST_MIGRATIONS: Array<{ name: string; queries: string[] }>;
  JWT_SECRET: string;
};

const typedEnv = env as TestEnv;

beforeAll(async () => {
  await applyD1Migrations(typedEnv.DB, typedEnv.TEST_MIGRATIONS);

  const now = new Date().toISOString();
  const adminHash = await hashPassword('AdminTestPass!2026');
  const empHash = await hashPassword('EmpTestPass!2026');

  await typedEnv.DB.batch([
    typedEnv.DB.prepare(
      `INSERT OR IGNORE INTO admins (id, first_name, last_name, name, email, designation, password, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('admin-test-1', 'System', 'Admin', 'System Admin', 'admin@solvency.us', 'Director', adminHash, now, now),
    typedEnv.DB.prepare(
      `INSERT OR IGNORE INTO employees
       (id, employee_id, email, password, first_name, last_name, phone, designation, role, status, profile_updated, date_of_joining, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'employee', 'Active', 1, ?, ?, ?)`
    ).bind('emp-test-1', 'SOL0001', 'employee@solvency.us', empHash, 'Alex', 'Morgan', '+1-555-0100', 'Cloud Engineer', now, now, now),
    typedEnv.DB.prepare(
      `INSERT OR IGNORE INTO holidays (id, date, description, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    ).bind('hol-test-1', '2026-03-04T12:00:00.000Z', 'Midweek Holiday', now, now)
  ]);
});

describe('Solvency Cloudflare Worker Full-Stack Suite (D1 + R2 + Static Assets)', () => {
  it('serves unified static assets and SPA routes cleanly', async () => {
    const homeRes = await SELF.fetch('https://example.com/');
    expect(homeRes.status).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain('Solvency');

    const portalRes = await SELF.fetch('https://example.com/portal/login');
    expect(portalRes.status).toBe(200);
    const portalHtml = await portalRes.text();
    expect(portalHtml).toContain('/portal/');

    const logoRes = await SELF.fetch('https://example.com/brand/solvency-logo.svg');
    expect(logoRes.status).toBe(200);
    expect(await logoRes.text()).toContain('<svg');

    const healthRes = await SELF.fetch('https://example.com/api/health');
    expect(healthRes.status).toBe(200);
    const health = (await healthRes.json()) as { status: string; runtime: string };
    expect(health.status).toBe('ok');
    expect(health.runtime).toBe('cloudflare-workers');

    const uploadsBlock = await SELF.fetch('https://example.com/uploads/secret.pdf');
    expect(uploadsBlock.status).toBe(403);
  });

  it('verifies PBKDF2 native crypto and legacy bcrypt verification compatibility', async () => {
    const pbkdf = await hashPassword('Secret123!');
    const pbCheck = await verifyPassword('Secret123!', pbkdf);
    expect(pbCheck.valid).toBe(true);
    expect(pbCheck.needsRehash).toBe(false);

    const legacyHash = bcrypt.hashSync('LegacySecret!', 10);
    const legacyCheck = await verifyPassword('LegacySecret!', legacyHash);
    expect(legacyCheck.valid).toBe(true);
    expect(legacyCheck.needsRehash).toBe(true);
  });

  it('builds valid RFC-compliant MIME message with inline CID logo and attachment', () => {
    const mime = buildMimeMessage({
      host: 'smtpout.secureserver.net',
      port: 465,
      user: 'timesheets@solvency.us',
      pass: 'unused',
      fromName: 'Solvency Timesheets',
      fromEmail: 'timesheets@solvency.us',
      to: ['timesheets@solvency.us'],
      subject: 'Alex Morgan — 2026-12-15 00:00:00 UTC',
      text: 'Plain text report',
      html: '<img src="cid:solvency-logo" />',
      attachments: [
        { filename: 'solvency-logo.png', content: new Uint8Array([137, 80, 78, 71]), contentType: 'image/png', cid: 'solvency-logo' },
        { filename: 'report.pdf', content: new Uint8Array([37, 80, 68, 70]), contentType: 'application/pdf' }
      ]
    });
    expect(mime).toContain('Content-ID: <solvency-logo>');
    expect(mime).toContain('Content-Disposition: attachment; filename="report.pdf"');
  });

  it('enforces auth guards, RBAC, timesheet ranges, R2 uploads/downloads, careers, and messages', async () => {
    // 1. Unauthenticated guard
    const unauth = await SELF.fetch('https://example.com/api/admin/dashboard-stats');
    expect(unauth.status).toBe(401);

    // 2. Automatic role-detect login without passing role (Employee ID & Admin email)
    const empLoginRes = await SELF.fetch('https://example.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'SOL0001', password: 'EmpTestPass!2026' })
    });
    expect(empLoginRes.status).toBe(200);
    const empAuth = (await empLoginRes.json()) as { token: string; user: { role: string } };
    expect(empAuth.user.role).toBe('employee');

    const adminLoginRes = await SELF.fetch('https://example.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@solvency.us', password: 'AdminTestPass!2026' })
    });
    expect(adminLoginRes.status).toBe(200);
    const adminAuth = (await adminLoginRes.json()) as { token: string; user: { role: string } };
    expect(adminAuth.user.role).toBe('admin');

    // 3. RBAC blocks employee from admin routes
    const rbacRes = await SELF.fetch('https://example.com/api/admin/dashboard-stats', {
      headers: { Authorization: `Bearer ${empAuth.token}` }
    });
    expect(rbacRes.status).toBe(403);

    // 4. Reverse date rejected with 400
    const badRange = await SELF.fetch('https://example.com/api/timesheets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${empAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: '2026-03-10', endDate: '2026-03-05', workingHours: 8 })
    });
    expect(badRange.status).toBe(400);

    // 5. Multi-day submission skips holiday (2026-03-04) & weekends (Mar 7-8)
    const multiDay = await SELF.fetch('https://example.com/api/timesheets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${empAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: '2026-03-02', endDate: '2026-03-08', workingHours: 8, skipWeekends: true })
    });
    expect(multiDay.status).toBe(201);
    const multiBody = (await multiDay.json()) as { count: number; skippedHolidays: number; skippedWeekends: number };
    expect(multiBody.count).toBe(4);
    expect(multiBody.skippedHolidays).toBe(1);
    expect(multiBody.skippedWeekends).toBe(2);

    // 6. Disable email briefly in settings for local R2 upload verification, then upload cross-month range report
    await SELF.fetch('https://example.com/api/admin/platform-settings', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ saveReportsToDatabase: true, sendReportsViaEmail: false })
    });

    const form = new FormData();
    form.append('fromDate', '2026-01-26');
    form.append('toDate', '2026-02-05');
    form.append('reportTitle', 'Cross-Month Sprint Report');
    form.append('file', new File(['%PDF-1.4\n%test\n'], 'sprint-report.pdf', { type: 'application/pdf' }));

    const uploadRes = await SELF.fetch('https://example.com/api/timesheets/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${empAuth.token}` },
      body: form
    });
    expect(uploadRes.status).toBe(200);
    const uploaded = (await uploadRes.json()) as {
      id: string;
      fileUrl: string;
      savedToStorage: boolean;
      dayCount: number;
      loggedHours: number;
      loggedDaysCount: number;
    };
    expect(uploaded.savedToStorage).toBe(true);
    expect(uploaded.dayCount).toBe(11);
    expect(uploaded.fileUrl).toContain('/api/files?key=');

    // 6b. Multi-day upload over logged range aggregates real D1 daily hours instead of returning 0
    const marchForm = new FormData();
    marchForm.append('fromDate', '2026-03-02');
    marchForm.append('toDate', '2026-03-08');
    marchForm.append('reportTitle', 'Week 1 Status Report');
    marchForm.append('file', new File(['%PDF-1.4\n%march\n'], 'march-week1.pdf', { type: 'application/pdf' }));
    const marchUploadRes = await SELF.fetch('https://example.com/api/timesheets/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${empAuth.token}` },
      body: marchForm
    });
    expect(marchUploadRes.status).toBe(200);
    const marchUploaded = (await marchUploadRes.json()) as { loggedHours: number; loggedDaysCount: number };
    expect(marchUploaded.loggedHours).toBe(32);
    expect(marchUploaded.loggedDaysCount).toBe(4);

    // 7. Signed file URL streams R2 object cleanly; tampered signature fails 403
    const signedDownload = await SELF.fetch(uploaded.fileUrl);
    expect(signedDownload.status).toBe(200);
    expect(await signedDownload.text()).toContain('%PDF-1.4');

    const tampered = await SELF.fetch(`${uploaded.fileUrl}tampered`);
    expect(tampered.status).toBe(403);

    // 8. Admin dynamic range report & February overlap check
    const febEntries = await SELF.fetch('https://example.com/api/timesheets/my-entries?month=2&year=2026', {
      headers: { Authorization: `Bearer ${empAuth.token}` }
    });
    const febList = (await febEntries.json()) as Array<{ id: string }>;
    expect(febList.some((e) => e.id === uploaded.id)).toBe(true);

    const adminRep = await SELF.fetch(
      'https://example.com/api/admin/reports?employeeId=SOL0001&fromDate=2026-02-01&toDate=2026-02-10',
      { headers: { Authorization: `Bearer ${adminAuth.token}` } }
    );
    expect(adminRep.status).toBe(200);
    const repData = (await adminRep.json()) as { rangeReportsCount: number; entries: Array<{ id: string }> };
    expect(repData.rangeReportsCount).toBe(1);

    // 9. Public Contact message + Admin inbox lifecycle
    const msgRes = await SELF.fetch('https://example.com/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Jane Doe', email: 'jane@example.com', message: 'Consulting inquiry' })
    });
    expect(msgRes.status).toBe(201);
    const msgCreated = (await msgRes.json()) as { id: string };

    const inboxRes = await SELF.fetch('https://example.com/api/messages', {
      headers: { Authorization: `Bearer ${adminAuth.token}` }
    });
    const inbox = (await inboxRes.json()) as { unreadCount: number; messages: Array<{ id: string }> };
    expect(inbox.unreadCount).toBe(1);
    expect(inbox.messages[0].id).toBe(msgCreated.id);

    // 10b. Admin multi-day holiday range marks consecutive dates and skips weekends when requested
    const holRangeRes = await SELF.fetch('https://example.com/api/holidays', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: '2026-12-24',
        endDate: '2026-12-27',
        description: 'Holiday Break',
        skipWeekends: true
      })
    });
    expect(holRangeRes.status).toBe(201);
    const holRangeBody = (await holRangeRes.json()) as { count: number; skippedWeekends: number };
    expect(holRangeBody.count).toBe(2);
    expect(holRangeBody.skippedWeekends).toBe(2);

    // 11. Careers job creation (including manual backdated posting date & update) + public apply with PDF resume stored in R2
    const invalidDateJobRes = await SELF.fetch('https://example.com/api/careers/jobs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Invalid Date Role',
        department: 'Data & AI',
        location: 'Sterling, VA',
        description: 'Should reject invalid calendar date.',
        postedDate: '2026-02-30'
      })
    });
    expect(invalidDateJobRes.status).toBe(400);

    const jobCreateRes = await SELF.fetch('https://example.com/api/careers/jobs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Snowflake Architect',
        department: 'Data & AI',
        location: 'Sterling, VA',
        description: 'Architect Snowflake pipelines.',
        requirements: ['Snowflake', 'AWS S3'],
        postedDate: '2026-12-10'
      })
    });
    expect(jobCreateRes.status).toBe(201);
    const job = (await jobCreateRes.json()) as { id: string; createdAt: string };
    expect(job.createdAt.startsWith('2026-12-10T12:')).toBe(true);

    const jobBackdateRes = await SELF.fetch(`https://example.com/api/careers/jobs/${job.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminAuth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ postedDate: '2026-12-09' })
    });
    expect(jobBackdateRes.status).toBe(200);
    const backdatedJob = (await jobBackdateRes.json()) as { createdAt: string };
    expect(backdatedJob.createdAt.startsWith('2026-12-09T12:')).toBe(true);

    const singleJobRes = await SELF.fetch(`https://example.com/api/careers/public/${job.id}`);
    expect(singleJobRes.status).toBe(200);
    const singleJob = (await singleJobRes.json()) as { id: string; title: string; department: string; createdAt: string };
    expect(singleJob.title).toBe('Snowflake Architect');
    expect(singleJob.department).toBe('Data & AI');
    expect(singleJob.createdAt.startsWith('2026-12-09T12:')).toBe(true);

    const missingJobRes = await SELF.fetch('https://example.com/api/careers/public/nonexistent-job-id');
    expect(missingJobRes.status).toBe(404);

    const applyForm = new FormData();
    applyForm.append('jobId', job.id);
    applyForm.append('firstName', 'Sam');
    applyForm.append('lastName', 'Lee');
    applyForm.append('email', 'sam@example.com');
    applyForm.append('phone', '+1-555-0199');
    applyForm.append('resume', new File(['%PDF-1.4\nresume\n'], 'sam-resume.pdf', { type: 'application/pdf' }));

    const applyRes = await SELF.fetch('https://example.com/api/careers/apply', {
      method: 'POST',
      body: applyForm
    });
    expect(applyRes.status).toBe(201);

    const appsRes = await SELF.fetch('https://example.com/api/careers/applications', {
      headers: { Authorization: `Bearer ${adminAuth.token}` }
    });
    const apps = (await appsRes.json()) as Array<{ resumeUrl: string; jobId: { title: string } }>;
    expect(apps.length).toBe(1);
    expect(apps[0].jobId.title).toBe('Snowflake Architect');
    const resumeDownload = await SELF.fetch(apps[0].resumeUrl);
    expect(resumeDownload.status).toBe(200);
    expect(await resumeDownload.text()).toContain('resume');
  });
});
