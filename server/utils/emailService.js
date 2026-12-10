const nodemailer = require('nodemailer');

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

// Standard, fixed HTML & plain-text email template (only dynamic field values change)
const STANDARD_HTML_TEMPLATE = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#f8fafc; padding:24px; color:#111827;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:8px; overflow:hidden;">
    <div style="background:#003366; color:#ffffff; padding:18px 24px; border-bottom:3px solid #F7931E;">
      <div style="font-size:16px; font-weight:700; letter-spacing:0.2px;">Solvency Inc.</div>
      <div style="font-size:13px; color:#cbd5e1; margin-top:2px;">Timesheet Report Notification</div>
    </div>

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

function renderStandardTemplate(fields) {
  let html = STANDARD_HTML_TEMPLATE;
  for (const [key, value] of Object.entries(fields)) {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), escapeHtml(value));
  }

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

  // 1. Resend HTTPS API (Port 443)
  if (process.env.RESEND_API_KEY) {
    const senderFormatted = fromAddr.includes('<') ? fromAddr : `Solvency Timesheets <${fromAddr}>`;
    const payload = {
      from: senderFormatted,
      to: toList,
      ...(ccList.length > 0 && { cc: ccList }),
      subject,
      html,
      text,
      ...(replyTo && { reply_to: replyTo }),
      ...(attachments.length > 0 && {
        attachments: attachments.map((att) => ({
          filename: att.filename,
          content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : att.content
        }))
      })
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
    const payload = {
      sender,
      to: toList.map((email) => parseAddress(email, 'Solvency Admin')),
      ...(ccList.length > 0 && { cc: ccList.map((email) => parseAddress(email, 'Solvency Team')) }),
      subject,
      htmlContent: html,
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

    const info = await transporter.sendMail({
      from: fromAddr.includes('<') ? fromAddr : `"Solvency Timesheets" <${fromAddr}>`,
      to: toList,
      ...(ccList.length > 0 && { cc: ccList }),
      ...(replyTo && { replyTo }),
      subject,
      text,
      html,
      attachments: attachments.map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType
      }))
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
  const workingHours = entry?.workingHours ?? 0;
  const dateLabel = String(calendarDate || entry?.date || '').slice(0, 10) || 'N/A';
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
    LOGGED_HOURS: `${workingHours} hrs`,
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

module.exports = {
  sendEmail,
  sendTimesheetReportEmail,
  isEmailProviderConfigured,
  splitEmailList
};
