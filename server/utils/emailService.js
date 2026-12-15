const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const LOGO_ASSET_PATH = path.join(__dirname, '..', 'assets', 'solvency-logo-light.png');
const LOGO_CID = 'solvency-logo';

let cachedLogoBuffer = null;
function getLogoBuffer() {
  if (cachedLogoBuffer) return cachedLogoBuffer;
  try {
    if (fs.existsSync(LOGO_ASSET_PATH)) {
      cachedLogoBuffer = fs.readFileSync(LOGO_ASSET_PATH);
    }
  } catch (err) {
    console.warn('Could not load Solvency email logo asset:', err.message);
  }
  return cachedLogoBuffer;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parseAddress(raw, defaultName = 'Solvency Timesheets') {
  const str = String(raw || '').trim();
  const match = str.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  return { name: defaultName, email: str };
}

function splitEmailList(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((e) => String(e).trim()).filter(Boolean);
  }
  return String(raw)
    .split(/[,\n;]+/)
    .map((e) => e.trim())
    .filter(Boolean);
}

function isSmtpConfigured() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  return Boolean(
    user &&
    pass &&
    !user.includes('your_email') &&
    !pass.includes('your_app_password')
  );
}

function isEmailProviderConfigured() {
  return Boolean(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || isSmtpConfigured());
}

function buildEmailHeader(subtitle) {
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

// Standard, fixed HTML & plain-text email template (only dynamic field values change)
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

function renderTemplate(template, fields) {
  let html = template;
  for (const [key, value] of Object.entries(fields)) {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), escapeHtml(value));
  }
  return html;
}

function resolvePortalBaseUrl(req) {
  if (process.env.CLIENT_URL) {
    return process.env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');
  }
  const referer = req?.get('referer') || '';
  let refererOrigin = '';
  if (referer) {
    try {
      refererOrigin = new URL(referer).origin;
    } catch (_) {}
  }
  const proto = (req?.get('x-forwarded-proto') || req?.protocol || 'http').split(',')[0].trim();
  const host = req?.get('host') || 'localhost:5000';
  const reqOrigin = req?.get('origin') || refererOrigin || `${proto}://${host}`;
  const isPortalSubpath = process.env.NODE_ENV === 'production' || referer.includes('/portal');
  const cleanOrigin = reqOrigin.replace(/\/$/, '');
  return isPortalSubpath ? `${cleanOrigin}/portal` : cleanOrigin;
}

function resolvePublicLogoUrl() {
  const candidate = process.env.PUBLIC_APP_URL || process.env.CLIENT_URL?.split(',')[0]?.trim() || '';
  if (candidate && candidate.startsWith('https://') && !candidate.includes('localhost')) {
    return `${candidate.replace(/\/portal\/?$/, '').replace(/\/$/, '')}/brand/solvency-logo-light.png`;
  }
  return 'https://solvency.us/img/logos/logo-white.png';
}

function renderStandardTemplate(fields) {
  const html = renderTemplate(STANDARD_HTML_TEMPLATE, { ...fields, LOGO_SRC: `cid:${LOGO_CID}` });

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

  return { html, text };
}

/**
 * Send email using Resend HTTPS API (Port 443 - works on Render Free Tier),
 * Brevo HTTPS API (Port 443 - works on Render Free Tier),
 * or Nodemailer SMTP (works locally / paid servers).
 */
async function sendEmail({ from, to, cc, replyTo, subject, html, text, attachments = [] }) {
  const fromAddr = from || process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toList = splitEmailList(to || process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us');
  const ccList = splitEmailList(cc !== undefined ? cc : process.env.TIMESHEET_EMAIL_CC);

  if (toList.length === 0) {
    throw new Error('At least one recipient (To) email address is required');
  }

  const logoBuf = getLogoBuffer();
  const usesCidLogo = Boolean(logoBuf && html && html.includes(`cid:${LOGO_CID}`));

  // 1. Resend HTTPS API (Port 443)
  if (process.env.RESEND_API_KEY) {
    const senderFormatted = fromAddr.includes('<') ? fromAddr : `Solvency Timesheets <${fromAddr}>`;
    const resendAttachments = [
      ...attachments.map((att) => ({
        filename: att.filename,
        content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : att.content
      })),
      ...(usesCidLogo
        ? [{
            filename: 'solvency-logo.png',
            content: logoBuf.toString('base64'),
            content_id: LOGO_CID
          }]
        : [])
    ];

    const payload = {
      from: senderFormatted,
      to: toList,
      ...(ccList.length > 0 && { cc: ccList }),
      subject,
      html,
      text,
      ...(replyTo && { reply_to: replyTo }),
      ...(resendAttachments.length > 0 && { attachments: resendAttachments })
    };

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Resend API error (${res.status}): ${data?.message || JSON.stringify(data)}`);
    }
    return { sent: true, provider: 'resend', id: data.id };
  }

  // 2. Brevo HTTPS API (Port 443)
  if (process.env.BREVO_API_KEY) {
    const sender = parseAddress(fromAddr);
    const brevoHtml = usesCidLogo
      ? html.replace(new RegExp(`cid:${LOGO_CID}`, 'g'), resolvePublicLogoUrl())
      : html;
    const payload = {
      sender,
      to: toList.map((email) => parseAddress(email, 'Solvency Admin')),
      ...(ccList.length > 0 && { cc: ccList.map((email) => parseAddress(email, 'Solvency Team')) }),
      subject,
      htmlContent: brevoHtml,
      textContent: text,
      ...(replyTo && { replyTo: parseAddress(replyTo, replyTo) }),
      ...(attachments.length > 0 && {
        attachment: attachments.map((att) => ({
          name: att.filename,
          content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : att.content
        }))
      })
    };

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Brevo API error (${res.status}): ${data?.message || JSON.stringify(data)}`);
    }
    return { sent: true, provider: 'brevo', id: data.messageId };
  }

  // 3. Nodemailer SMTP (Localhost / Paid Hosting — note: Render Free Tier blocks ports 25/465/587)
  if (isSmtpConfigured()) {
    const port = Number(process.env.EMAIL_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const smtpAttachments = [
      ...attachments.map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType
      })),
      ...(usesCidLogo
        ? [{
            filename: 'solvency-logo.png',
            content: logoBuf,
            cid: LOGO_CID,
            contentType: 'image/png'
          }]
        : [])
    ];

    const info = await transporter.sendMail({
      from: fromAddr.includes('<') ? fromAddr : `"Solvency Timesheets" <${fromAddr}>`,
      to: toList,
      ...(ccList.length > 0 && { cc: ccList }),
      ...(replyTo && { replyTo }),
      subject,
      text,
      html,
      attachments: smtpAttachments
    });

    return { sent: true, provider: 'smtp', id: info.messageId };
  }

  return {
    sent: false,
    provider: null,
    reason: 'No email provider configured (set RESEND_API_KEY, BREVO_API_KEY, or SMTP credentials)'
  };
}

async function sendTimesheetReportEmail({
  employee,
  entry,
  file,
  calendarDate,
  reportTitle,
  isMultiDay,
  loggedDaysCount,
  fromEmail: overrideFrom,
  toEmail: overrideTo,
  ccEmail: overrideCc
}) {
  const fromEmail = overrideFrom || process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toEmail = overrideTo || process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';
  const ccEmail = overrideCc !== undefined ? overrideCc : (process.env.TIMESHEET_EMAIL_CC || '');

  const fullName = [employee?.firstName, employee?.lastName].filter(Boolean).join(' ').trim() || employee?.employeeId || 'Employee';
  const employeeId = employee?.employeeId || entry?.employeeId || 'N/A';
  const employeeEmail = employee?.email || 'N/A';
  const designation = employee?.designation || 'N/A';
  const phone = employee?.phone || 'N/A';
  const workingHours = Number(Number(entry?.workingHours || 0).toFixed(2));
  const daysLogged = Number(loggedDaysCount || 0);
  const loggedHoursText =
    isMultiDay && daysLogged > 0 && workingHours > 0
      ? `${workingHours} hrs (${daysLogged} ${daysLogged === 1 ? 'day' : 'days'} logged)`
      : `${workingHours} hrs`;
  const rawDateLabel = calendarDate
    ? String(calendarDate).trim()
    : (String(entry?.date || '').slice(0, 10) || 'N/A');
  const titleText = String(reportTitle || entry?.reportTitle || '').trim();
  const dateLabel = titleText ? `${rawDateLabel} — ${titleText}` : rawDateLabel;
  const fileName = file?.originalname || entry?.fileName || 'attachment';
  const fileSize = formatFileSize(file?.size || file?.buffer?.length || 0);

  const now = new Date();
  const timestampSubject = `${now.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  const submittedIst = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const submittedEst = now.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET';
  const timestampDisplay = `${timestampSubject} (${submittedEst} / ${submittedIst})`;

  // Fixed subject format: NAME and TIME_STAMP
  const subject = `${fullName} — ${timestampSubject}`;

  const { html, text } = renderStandardTemplate({
    NAME: fullName,
    EMPLOYEE_ID: employeeId,
    EMPLOYEE_EMAIL: employeeEmail,
    DESIGNATION: designation,
    PHONE: phone,
    TIMESHEET_DATE: dateLabel,
    LOGGED_HOURS: loggedHoursText,
    FILE_NAME: `${fileName} (${fileSize})`,
    TIMESTAMP: timestampDisplay
  });

  // Attach binary buffer when <= 20MB (standard transactional API limit)
  const attachments = [];
  if (file?.buffer && file.buffer.length <= 20 * 1024 * 1024) {
    attachments.push({
      filename: fileName,
      content: file.buffer,
      contentType: file.mimetype || 'application/octet-stream'
    });
  }

  try {
    return await sendEmail({
      from: fromEmail,
      to: toEmail,
      cc: ccEmail,
      replyTo: employeeEmail !== 'N/A' ? employeeEmail : undefined,
      subject,
      html,
      text,
      attachments
    });
  } catch (err) {
    console.error('Timesheet report email failed:', err.message);
    return { sent: false, provider: null, reason: err.message };
  }
}

const EMPLOYEE_CREDENTIALS_HTML_TEMPLATE = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#f8fafc; padding:24px; color:#111827;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; box-shadow:0 4px 16px rgba(15,23,42,0.05);">
    ${buildEmailHeader('{{HEADER_SUBTITLE}}')}

    <div style="padding:24px;">
      <p style="margin:0 0 16px; font-size:14px; line-height:1.5; color:#1f2937;">
        {{INTRO_TEXT}}
      </p>

      <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
        <tr>
          <td style="padding:10px 12px; background:#f9fafb; border:1px solid #e5e7eb; font-weight:600; width:36%; color:#374151;">Portal URL</td>
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">
            <a href="{{LOGIN_URL}}" style="color:#003366; text-decoration:underline; word-break:break-all;">{{LOGIN_URL}}</a>
          </td>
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
          <td style="padding:10px 12px; border:1px solid #e5e7eb; color:#111827;">
            <code style="background:#f3f4f6; padding:3px 8px; border-radius:4px; font-family:Consolas, Monaco, 'Courier New', monospace; font-size:14px; font-weight:600; color:#111827;">{{TEMP_PASSWORD}}</code>
          </td>
        </tr>
      </table>

      <div style="background:#f8fafc; border:1px solid #e5e7eb; border-radius:6px; padding:16px; margin-bottom:20px;">
        <div style="font-size:14px; font-weight:700; color:#003366; margin-bottom:10px;">
          How to Reset &amp; Set Your Own Password
        </div>

        <div style="font-size:13px; font-weight:600; color:#1f2937; margin-bottom:4px;">
          Option 1: Reset before logging in (Forgot Password)
        </div>
        <ol style="margin:0 0 12px; padding-left:18px; font-size:13px; line-height:1.6; color:#374151;">
          <li>Open the <a href="{{FORGOT_PASSWORD_URL}}" style="color:#003366; text-decoration:underline;">Forgot Password</a> page on the portal.</li>
          <li>Select Account Type <strong>Employee</strong>, enter <strong>{{EMPLOYEE_EMAIL}}</strong>, and click <strong>Send Reset Link</strong>.</li>
          <li>Open the reset link delivered to your inbox to create your new password (minimum 6 characters).</li>
        </ol>

        <div style="font-size:13px; font-weight:600; color:#1f2937; margin-bottom:4px;">
          Option 2: Log in with your temporary password first
        </div>
        <ol style="margin:0; padding-left:18px; font-size:13px; line-height:1.6; color:#374151;">
          <li>Go to <a href="{{LOGIN_URL}}" style="color:#003366; text-decoration:underline;">{{LOGIN_URL}}</a>, keep <strong>Login As</strong> set to <strong>Employee</strong>, and sign in with your Email and Temporary Password above.</li>
          <li>Click <strong>Change Password</strong> in the left sidebar to replace your temporary password with a personal password.</li>
        </ol>
      </div>

      <div style="margin-bottom:18px;">
        <a href="{{LOGIN_URL}}" style="display:inline-block; background:#003366; color:#ffffff; text-decoration:none; font-size:13px; font-weight:600; padding:10px 18px; border-radius:6px; margin-right:8px;">
          Log In to Portal
        </a>
        <a href="{{FORGOT_PASSWORD_URL}}" style="display:inline-block; background:#ffffff; color:#003366; border:1px solid #003366; text-decoration:none; font-size:13px; font-weight:600; padding:9px 16px; border-radius:6px;">
          Reset Password Now
        </a>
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
        <a href="{{RESET_URL}}" style="display:inline-block; background:#003366; color:#ffffff; text-decoration:none; font-size:14px; font-weight:600; padding:12px 22px; border-radius:8px;">
          Reset Password
        </a>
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

async function sendEmployeeCredentialsEmail({
  employeeId,
  email,
  temporaryPassword,
  portalBaseUrl,
  fromEmail: overrideFrom,
  isPasswordReset = false
}) {
  const rawFrom = overrideFrom || process.env.TIMESHEET_EMAIL_FROM || process.env.EMAIL_USER || 'timesheets@solvency.us';
  const fromAddr = rawFrom.includes('<') ? rawFrom : `Solvency Portal <${rawFrom}>`;
  const cleanBase = String(portalBaseUrl || 'http://localhost:5173').replace(/\/$/, '');
  const loginUrl = `${cleanBase}/login`;
  const forgotPasswordUrl = `${cleanBase}/forgot-password`;

  const headerSubtitle = isPasswordReset ? 'Employee Portal Password Update' : 'Employee Portal Account Setup';
  const introText = isPasswordReset
    ? 'Your Solvency Employee Portal temporary password has been updated by an administrator. Use the credentials below to sign in and set your permanent password.'
    : 'Your Solvency Employee Portal account has been created. Use the temporary credentials below to sign in and set your permanent password.';

  const fields = {
    LOGO_SRC: `cid:${LOGO_CID}`,
    HEADER_SUBTITLE: headerSubtitle,
    INTRO_TEXT: introText,
    LOGIN_URL: loginUrl,
    FORGOT_PASSWORD_URL: forgotPasswordUrl,
    EMPLOYEE_ID: employeeId || 'N/A',
    EMPLOYEE_EMAIL: email,
    TEMP_PASSWORD: temporaryPassword
  };

  const html = renderTemplate(EMPLOYEE_CREDENTIALS_HTML_TEMPLATE, fields);
  const text = [
    `SOLVENCY INC. — ${headerSubtitle.toUpperCase()}`,
    '---------------------------------------------',
    introText,
    '',
    `Portal URL:         ${loginUrl}`,
    'Login As:           Employee',
    `Employee ID:        ${fields.EMPLOYEE_ID}`,
    `Email:              ${fields.EMPLOYEE_EMAIL}`,
    `Temporary Password: ${fields.TEMP_PASSWORD}`,
    '',
    'HOW TO RESET & SET YOUR OWN PASSWORD:',
    'Option 1 — Reset before logging in (Forgot Password):',
    `  1. Open ${forgotPasswordUrl}`,
    `  2. Select Account Type: Employee, enter ${fields.EMPLOYEE_EMAIL}, and click Send Reset Link.`,
    '  3. Open the reset link emailed to you to create your new password (min 6 characters).',
    '',
    'Option 2 — Log in with your temporary password first:',
    `  1. Open ${loginUrl}, keep Login As set to Employee, and sign in with the credentials above.`,
    '  2. Click Change Password in the left sidebar to replace your temporary password.',
    '',
    'For security, please update your temporary password promptly and do not share these credentials.'
  ].join('\n');

  const subject = isPasswordReset
    ? `Solvency Portal — Updated Temporary Password (${fields.EMPLOYEE_ID})`
    : `Solvency Portal — Employee Login & Temporary Password (${fields.EMPLOYEE_ID})`;

  try {
    return await sendEmail({
      from: fromAddr,
      to: email,
      subject,
      html,
      text
    });
  } catch (err) {
    console.error('Employee credentials email failed:', err.message);
    return { sent: false, provider: null, reason: err.message };
  }
}

async function sendPasswordResetEmail({ email, role, resetUrl, fromEmail: overrideFrom }) {
  const rawFrom = overrideFrom || process.env.TIMESHEET_EMAIL_FROM || process.env.EMAIL_USER || 'timesheets@solvency.us';
  const fromAddr = rawFrom.includes('<') ? rawFrom : `Solvency Portal <${rawFrom}>`;
  const accountRole = role === 'admin' ? 'Admin' : 'Employee';

  const html = renderTemplate(PASSWORD_RESET_HTML_TEMPLATE, {
    LOGO_SRC: `cid:${LOGO_CID}`,
    ACCOUNT_ROLE: accountRole,
    USER_EMAIL: email,
    RESET_URL: resetUrl
  });

  const text = [
    'SOLVENCY INC. — PORTAL PASSWORD RESET',
    '---------------------------------------------',
    `Account Type: ${accountRole}`,
    `Email:        ${email}`,
    '',
    'Reset your Solvency Portal password (valid for 30 minutes):',
    resetUrl,
    '',
    'If you did not request this password reset, please ignore this email.'
  ].join('\n');

  return sendEmail({
    from: fromAddr,
    to: email,
    subject: 'Reset Your Solvency Portal Password',
    html,
    text
  });
}

module.exports = {
  sendEmail,
  sendTimesheetReportEmail,
  sendEmployeeCredentialsEmail,
  sendPasswordResetEmail,
  resolvePortalBaseUrl,
  isEmailProviderConfigured,
  splitEmailList
};
