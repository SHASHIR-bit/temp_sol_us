import type { Context } from 'hono';
import type { AppBindings, AppHonoEnv } from '../types';
import { sendSmtpViaCloudflareSocket, type SmtpAttachment } from './smtpClient';

const LOGO_CID = 'solvency-logo';

function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parseAddress(raw: string, defaultName = 'Solvency Timesheets'): { name: string; email: string } {
  const str = String(raw || '').trim();
  const match = str.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  return { name: defaultName, email: str };
}

export function splitEmailList(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((e) => String(e).trim()).filter(Boolean);
  }
  return String(raw)
    .split(/[,\n;]+/)
    .map((e) => e.trim())
    .filter(Boolean);
}

export function isSmtpConfigured(env: AppBindings): boolean {
  const user = env.EMAIL_USER;
  const pass = env.EMAIL_PASS;
  return Boolean(
    user &&
    pass &&
    !user.includes('your_email') &&
    !pass.includes('your_app_password')
  );
}

export function isEmailProviderConfigured(env: AppBindings): boolean {
  return Boolean(env.RESEND_API_KEY || env.BREVO_API_KEY || isSmtpConfigured(env));
}

function buildEmailHeader(subtitle: string): string {
  return `
    <div style="background:linear-gradient(135deg, #021B40 0%, #003366 100%); color:#ffffff; padding:22px 24px; border-bottom:3px solid #F7931E;">
      <table role="presentation" style="width:100%; border-collapse:collapse;">
        <tr>
          <td style="width:46px; vertical-align:middle;">
            <img src="{{LOGO_SRC}}" alt="Solvency Inc." width="38" height="38" style="display:block; width:38px; height:38px; object-fit:contain; border:0; background:transparent;" />
          </td>
          <td style="vertical-align:middle; padding-left:10px;">
            <div style="font-size:18px; font-weight:700; letter-spacing:0.2px; color:#ffffff;">Solvency Inc.</div>
            <div style="font-size:13px; color:#cbd5e1; margin-top:2px;">${subtitle}</div>
          </td>
        </tr>
      </table>
    </div>`;
}

const STANDARD_HTML_TEMPLATE = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#f8fafc; padding:24px; color:#111827;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; box-shadow:0 4px 16px rgba(15,23,42,0.05);">
    ${buildEmailHeader('Timesheet Report Notification')}
    <div style="padding:24px;">
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; width:36%; color:#374151;">Employee Name</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{NAME}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Employee ID</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{EMPLOYEE_ID}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Employee Email</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{EMPLOYEE_EMAIL}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Designation</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{DESIGNATION}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Phone</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{PHONE}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Timesheet Date</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{TIMESHEET_DATE}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Logged Hours</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{LOGGED_HOURS}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Attached File</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{FILE_NAME}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Timestamp</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{TIMESTAMP}}</td>
        </tr>
      </table>
      <p style="margin:18px 0 0; font-size:12px; color:#6b7280;">
        The submitted report file is attached directly to this email.
      </p>
    </div>
  </div>
</div>`.trim();

const EMPLOYEE_CREDENTIALS_HTML_TEMPLATE = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#f8fafc; padding:24px; color:#111827;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; box-shadow:0 4px 16px rgba(15,23,42,0.05);">
    ${buildEmailHeader('{{HEADER_SUBTITLE}}')}
    <div style="padding:24px;">
      <p style="margin:0 0 16px; font-size:14px; line-height:1.5; color:#1f2937;">{{INTRO_TEXT}}</p>
      <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; width:36%; color:#374151;">Portal URL</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;"><a href="{{LOGIN_URL}}" style="color:#003366; text-decoration:underline; word-break:break-all;">{{LOGIN_URL}}</a></td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Login As</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">Employee</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Employee ID</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{EMPLOYEE_ID}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Email</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">{{EMPLOYEE_EMAIL}}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; color:#374151;">Temporary Password</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;"><code style="background:#f3f4f6; padding:3px 8px; border-radius:4px; font-family:Consolas, Monaco, 'Courier New', monospace; font-size:14px; font-weight:600; color:#111827;">{{TEMP_PASSWORD}}</code></td>
        </tr>
      </table>
      <div style="margin-bottom:18px;">
        <a href="{{LOGIN_URL}}" style="display:inline-block; background:#003366; color:#ffffff; text-decoration:none; font-size:13px; font-weight:600; padding:10px 18px; border-radius:6px; margin-right:8px;">Log In to Portal</a>
        <a href="{{FORGOT_PASSWORD_URL}}" style="display:inline-block; background:#ffffff; color:#003366; border:1px solid #003366; text-decoration:none; font-size:13px; font-weight:600; padding:9px 16px; border-radius:6px;">Reset Password Now</a>
      </div>
      <p style="margin:0; font-size:12px; color:#6b7280; line-height:1.5;">
        For security, please update your temporary password promptly and do not share these credentials.
      </p>
    </div>
  </div>
</div>`.trim();

const PASSWORD_RESET_HTML_TEMPLATE = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#f8fafc; padding:24px; color:#111827;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; box-shadow:0 4px 16px rgba(15,23,42,0.05);">
    ${buildEmailHeader('Portal Password Reset')}
    <div style="padding:24px;">
      <p style="margin:0 0 14px; font-size:14px; line-height:1.6; color:#1f2937;">
        We received a request to reset your Solvency Portal password ({{ACCOUNT_ROLE}} account: <strong>{{USER_EMAIL}}</strong>).
      </p>
      <p style="margin:0 0 22px; font-size:14px; line-height:1.6; color:#4b5563;">
        Click the button below to choose a new password. This reset link will expire in <strong>30 minutes</strong>.
      </p>
      <div style="margin-bottom:22px;">
        <a href="{{RESET_URL}}" style="display:inline-block; background:#003366; color:#ffffff; text-decoration:none; font-size:14px; font-weight:600; padding:12px 22px; border-radius:8px;">Reset Password</a>
      </div>
      <p style="margin:0 0 12px; font-size:12px; color:#6b7280; word-break:break-all;">
        Or copy and paste this link into your browser:<br />
        <a href="{{RESET_URL}}" style="color:#003366;">{{RESET_URL}}</a>
      </p>
      <p style="margin:16px 0 0; font-size:12px; color:#6b7280; line-height:1.5; border-top:1px solid #e5e7eb; padding-top:14px;">
        If you did not request this password reset, you can safely ignore this email.
      </p>
    </div>
  </div>
</div>`.trim();

function renderTemplate(template: string, fields: Record<string, string>): string {
  let html = template;
  for (const [key, value] of Object.entries(fields)) {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), escapeHtml(value));
  }
  return html;
}

export function resolvePortalBaseUrl(c: Context<AppHonoEnv>): string {
  if (c.env.CLIENT_URL) {
    return c.env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');
  }
  const url = new URL(c.req.url);
  return `${url.origin}/portal`;
}

async function getLogoBytes(env: AppBindings): Promise<Uint8Array | null> {
  try {
    const res = await env.ASSETS.fetch(new Request('https://assets.local/brand/solvency-logo-light.png'));
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export interface EmailDispatchResult {
  sent: boolean;
  provider: string | null;
  id?: string;
  reason?: string;
}

export async function sendEmail(
  env: AppBindings,
  params: {
    from?: string;
    to: string | string[];
    cc?: string | string[];
    replyTo?: string;
    subject: string;
    html: string;
    text: string;
    attachments?: Array<{ filename: string; content: Uint8Array; contentType: string }>;
  }
): Promise<EmailDispatchResult> {
  const fromAddr = params.from || env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toList = splitEmailList(params.to || env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us');
  const ccList = splitEmailList(params.cc !== undefined ? params.cc : env.TIMESHEET_EMAIL_CC);

  if (toList.length === 0) {
    throw new Error('At least one recipient (To) email address is required');
  }

  const logoBytes = await getLogoBytes(env);
  const usesCidLogo = Boolean(logoBytes && params.html.includes(`cid:${LOGO_CID}`));
  const attachments = params.attachments || [];

  // 1. Resend HTTPS API (if configured)
  if (env.RESEND_API_KEY) {
    const senderFormatted = fromAddr.includes('<') ? fromAddr : `Solvency Timesheets <${fromAddr}>`;
    const resendAttachments = [
      ...attachments.map((att) => ({
        filename: att.filename,
        content: bytesToBase64(att.content)
      })),
      ...(usesCidLogo && logoBytes
        ? [{
            filename: 'solvency-logo.png',
            content: bytesToBase64(logoBytes),
            content_id: LOGO_CID
          }]
        : [])
    ];

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: senderFormatted,
        to: toList,
        ...(ccList.length > 0 && { cc: ccList }),
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo && { reply_to: params.replyTo }),
        ...(resendAttachments.length > 0 && { attachments: resendAttachments })
      })
    });
    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      throw new Error(`Resend API error (${res.status}): ${data?.message || JSON.stringify(data)}`);
    }
    return { sent: true, provider: 'resend', id: data.id };
  }

  // 2. Brevo HTTPS API (if configured)
  if (env.BREVO_API_KEY) {
    const sender = parseAddress(fromAddr);
    const brevoHtml = usesCidLogo
      ? params.html.replace(new RegExp(`cid:${LOGO_CID}`, 'g'), 'https://solvency.us/img/logos/logo-white.png')
      : params.html;
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        accept: 'application/json'
      },
      body: JSON.stringify({
        sender,
        to: toList.map((email) => parseAddress(email, 'Solvency Admin')),
        ...(ccList.length > 0 && { cc: ccList.map((email) => parseAddress(email, 'Solvency Team')) }),
        subject: params.subject,
        htmlContent: brevoHtml,
        textContent: params.text,
        ...(params.replyTo && { replyTo: parseAddress(params.replyTo, params.replyTo) }),
        ...(attachments.length > 0 && {
          attachment: attachments.map((att) => ({
            name: att.filename,
            content: bytesToBase64(att.content)
          }))
        })
      })
    });
    const data = (await res.json()) as { messageId?: string; message?: string };
    if (!res.ok) {
      throw new Error(`Brevo API error (${res.status}): ${data?.message || JSON.stringify(data)}`);
    }
    return { sent: true, provider: 'brevo', id: data.messageId };
  }

  // 3. GoDaddy / Direct TLS SMTP via cloudflare:sockets (ports 465 / 587)
  if (isSmtpConfigured(env)) {
    const parsedFrom = parseAddress(fromAddr, 'Solvency Timesheets');
    const smtpAttachments: SmtpAttachment[] = [
      ...attachments.map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType
      })),
      ...(usesCidLogo && logoBytes
        ? [{
            filename: 'solvency-logo.png',
            content: logoBytes,
            contentType: 'image/png',
            cid: LOGO_CID
          }]
        : [])
    ];

    const info = await sendSmtpViaCloudflareSocket({
      host: env.EMAIL_HOST || 'smtpout.secureserver.net',
      port: Number(env.EMAIL_PORT) || 465,
      user: env.EMAIL_USER || '',
      pass: env.EMAIL_PASS || '',
      fromName: parsedFrom.name,
      fromEmail: parsedFrom.email,
      to: toList,
      cc: ccList,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
      attachments: smtpAttachments
    });

    return { sent: true, provider: 'smtp', id: info.id };
  }

  return {
    sent: false,
    provider: null,
    reason: 'No email provider configured (set EMAIL_USER/EMAIL_PASS secrets, RESEND_API_KEY, or BREVO_API_KEY)'
  };
}

export async function sendTimesheetReportEmail(
  env: AppBindings,
  params: {
    employee: { firstName?: string; lastName?: string; employeeId?: string; email?: string; designation?: string; phone?: string } | null;
    entry: { employeeId: string; date: string; workingHours?: number; fileName?: string; reportTitle?: string };
    fileBytes: Uint8Array;
    fileName: string;
    fileType: string;
    calendarDate: string;
    reportTitle: string;
    isMultiDay?: boolean;
    loggedDaysCount?: number;
    fromEmail?: string;
    toEmail?: string;
    ccEmail?: string;
  }
): Promise<EmailDispatchResult> {
  const fromEmail = params.fromEmail || env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toEmail = params.toEmail || env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';
  const ccEmail = params.ccEmail !== undefined ? params.ccEmail : (env.TIMESHEET_EMAIL_CC || '');

  const fullName =
    [params.employee?.firstName, params.employee?.lastName].filter(Boolean).join(' ').trim() ||
    params.employee?.employeeId ||
    params.entry.employeeId ||
    'Employee';
  const employeeId = params.employee?.employeeId || params.entry.employeeId || 'N/A';
  const employeeEmail = params.employee?.email || 'N/A';
  const designation = params.employee?.designation || 'N/A';
  const phone = params.employee?.phone || 'N/A';
  const workingHours = Number((Number(params.entry?.workingHours || 0)).toFixed(2));
  const loggedDaysCount = Number(params.loggedDaysCount || 0);
  const loggedHoursText =
    params.isMultiDay && loggedDaysCount > 0 && workingHours > 0
      ? `${workingHours} hrs (${loggedDaysCount} ${loggedDaysCount === 1 ? 'day' : 'days'} logged)`
      : `${workingHours} hrs`;
  const titleText = String(params.reportTitle || params.entry?.reportTitle || '').trim();
  const dateLabel = titleText ? `${params.calendarDate} — ${titleText}` : params.calendarDate;
  const fileSize = formatFileSize(params.fileBytes.byteLength);

  const now = new Date();
  const timestampSubject = `${now.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  const submittedIst =
    now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const submittedEst =
    now.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET';
  const timestampDisplay = `${timestampSubject} (${submittedEst} / ${submittedIst})`;

  const fields = {
    LOGO_SRC: `cid:${LOGO_CID}`,
    NAME: fullName,
    EMPLOYEE_ID: employeeId,
    EMPLOYEE_EMAIL: employeeEmail,
    DESIGNATION: designation,
    PHONE: phone,
    TIMESHEET_DATE: dateLabel,
    LOGGED_HOURS: loggedHoursText,
    FILE_NAME: `${params.fileName} (${fileSize})`,
    TIMESTAMP: timestampDisplay
  };

  const html = renderTemplate(STANDARD_HTML_TEMPLATE, fields);
  const text = [
    'SOLVENCY INC. — TIMESHEET REPORT NOTIFICATION',
    '---------------------------------------------',
    `Employee Name:  ${fields.NAME}`,
    `Employee ID:    ${fields.EMPLOYEE_ID}`,
    `Employee Email: ${fields.EMPLOYEE_EMAIL}`,
    `Designation:    ${fields.DESIGNATION}`,
    `Phone:          ${fields.PHONE}`,
    `Timesheet Date: ${fields.TIMESHEET_DATE}`,
    `Logged Hours:   ${fields.LOGGED_HOURS}`,
    `Attached File:  ${fields.FILE_NAME}`,
    `Timestamp:      ${fields.TIMESTAMP}`,
    '',
    'The submitted report file is attached directly to this email.'
  ].join('\n');

  const attachments =
    params.fileBytes.byteLength <= 20 * 1024 * 1024
      ? [{ filename: params.fileName, content: params.fileBytes, contentType: params.fileType || 'application/octet-stream' }]
      : [];

  try {
    return await sendEmail(env, {
      from: fromEmail,
      to: toEmail,
      cc: ccEmail,
      replyTo: employeeEmail !== 'N/A' ? employeeEmail : undefined,
      subject: `${fullName} — ${timestampSubject}`,
      html,
      text,
      attachments
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'timesheet report email failed', error: err instanceof Error ? err.message : String(err) }));
    return { sent: false, provider: null, reason: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendEmployeeCredentialsEmail(
  env: AppBindings,
  params: {
    employeeId: string;
    email: string;
    temporaryPassword: string;
    portalBaseUrl: string;
    fromEmail?: string;
    isPasswordReset?: boolean;
  }
): Promise<EmailDispatchResult> {
  const rawFrom = params.fromEmail || env.TIMESHEET_EMAIL_FROM || env.EMAIL_USER || 'timesheets@solvency.us';
  const fromAddr = rawFrom.includes('<') ? rawFrom : `Solvency Portal <${rawFrom}>`;
  const cleanBase = params.portalBaseUrl.replace(/\/$/, '');
  const loginUrl = `${cleanBase}/login`;
  const forgotPasswordUrl = `${cleanBase}/forgot-password`;
  const isReset = Boolean(params.isPasswordReset);

  const headerSubtitle = isReset ? 'Employee Portal Password Update' : 'Employee Portal Account Setup';
  const introText = isReset
    ? 'Your Solvency Employee Portal temporary password has been updated by an administrator. Use the credentials below to sign in and set your permanent password.'
    : 'Your Solvency Employee Portal account has been created. Use the temporary credentials below to sign in and set your permanent password.';

  const fields = {
    LOGO_SRC: `cid:${LOGO_CID}`,
    HEADER_SUBTITLE: headerSubtitle,
    INTRO_TEXT: introText,
    LOGIN_URL: loginUrl,
    FORGOT_PASSWORD_URL: forgotPasswordUrl,
    EMPLOYEE_ID: params.employeeId || 'N/A',
    EMPLOYEE_EMAIL: params.email,
    TEMP_PASSWORD: params.temporaryPassword
  };

  const html = renderTemplate(EMPLOYEE_CREDENTIALS_HTML_TEMPLATE, fields);
  const text = [
    `SOLVENCY INC. — ${headerSubtitle.toUpperCase()}`,
    introText,
    '',
    `Portal URL:         ${loginUrl}`,
    'Login As:           Employee',
    `Employee ID:        ${fields.EMPLOYEE_ID}`,
    `Email:              ${fields.EMPLOYEE_EMAIL}`,
    `Temporary Password: ${fields.TEMP_PASSWORD}`
  ].join('\n');

  const subject = isReset
    ? `Solvency Portal — Updated Temporary Password (${fields.EMPLOYEE_ID})`
    : `Solvency Portal — Employee Login & Temporary Password (${fields.EMPLOYEE_ID})`;

  try {
    return await sendEmail(env, {
      from: fromAddr,
      to: params.email,
      subject,
      html,
      text
    });
  } catch (err) {
    console.error(JSON.stringify({ message: 'employee credentials email failed', error: err instanceof Error ? err.message : String(err) }));
    return { sent: false, provider: null, reason: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendPasswordResetEmail(
  env: AppBindings,
  params: {
    email: string;
    role: 'admin' | 'employee';
    resetUrl: string;
    fromEmail?: string;
  }
): Promise<EmailDispatchResult> {
  const rawFrom = params.fromEmail || env.TIMESHEET_EMAIL_FROM || env.EMAIL_USER || 'timesheets@solvency.us';
  const fromAddr = rawFrom.includes('<') ? rawFrom : `Solvency Portal <${rawFrom}>`;
  const accountRole = params.role === 'admin' ? 'Admin' : 'Employee';

  const html = renderTemplate(PASSWORD_RESET_HTML_TEMPLATE, {
    LOGO_SRC: `cid:${LOGO_CID}`,
    ACCOUNT_ROLE: accountRole,
    USER_EMAIL: params.email,
    RESET_URL: params.resetUrl
  });

  const text = [
    'SOLVENCY INC. — PORTAL PASSWORD RESET',
    `Account Type: ${accountRole}`,
    `Email:        ${params.email}`,
    '',
    'Reset your Solvency Portal password (valid for 30 minutes):',
    params.resetUrl
  ].join('\n');

  return sendEmail(env, {
    from: fromAddr,
    to: params.email,
    subject: 'Reset Your Solvency Portal Password',
    html,
    text
  });
}
