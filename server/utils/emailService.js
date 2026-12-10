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

/**
 * Send email using Resend HTTPS API (Port 443 - works on Render Free Tier),
 * Brevo HTTPS API (Port 443 - works on Render Free Tier),
 * or Nodemailer SMTP (works locally / paid servers).
 */
async function sendEmail({ from, to, replyTo, subject, html, text, attachments = [] }) {
  const fromAddr = from || process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toAddr = to || process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';

  // 1. Resend HTTPS API (Port 443)
  if (process.env.RESEND_API_KEY) {
    const senderFormatted = fromAddr.includes('<') ? fromAddr : `Solvency Timesheets <${fromAddr}>`;
    const payload = {
      from: senderFormatted,
      to: Array.isArray(toAddr) ? toAddr : [toAddr],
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
    const recipient = parseAddress(toAddr, 'Solvency Admin');
    const payload = {
      sender,
      to: [recipient],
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
      to: toAddr,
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

function isEmailProviderConfigured() {
  return Boolean(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || isSmtpConfigured());
}

async function sendTimesheetReportEmail({ employee, entry, file, calendarDate }) {
  const fromEmail = process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const toEmail = process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';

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
  const submittedUtc = now.toISOString();
  const submittedIst = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const submittedEst = now.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET';

  const subject = `Timesheet Report Submitted — ${fullName} (${employeeId}) — ${dateLabel}`;

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; background:#f4f6f9; padding:24px; color:#1f2937;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:10px; overflow:hidden; border:1px solid #e5e7eb;">
      <div style="background:#003366; color:#ffffff; padding:20px 24px; border-bottom:4px solid #F7931E;">
        <h2 style="margin:0; font-size:20px;">Solvency Inc. — Timesheet Report Submission</h2>
        <p style="margin:6px 0 0; font-size:13px; color:#dbeafe;">Automated notification from Employee Portal</p>
      </div>

      <div style="padding:24px;">
        <p style="margin:0 0 16px; font-size:14px;">
          An employee has uploaded a timesheet report attachment. Full submission details and timestamps are below:
        </p>

        <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold; width:38%;">Employee Name</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(fullName)}</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Employee ID</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(employeeId)}</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Employee Email</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(employeeEmail)}</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Designation</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(designation)}</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Phone</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(phone)}</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Timesheet Date</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;"><strong>${escapeHtml(dateLabel)}</strong></td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Logged Hours</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(workingHours)} hrs</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Attached File</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">${escapeHtml(fileName)} (${escapeHtml(fileSize)})</td>
          </tr>
          <tr>
            <td style="padding:9px 12px; background:#f8fafc; border:1px solid #e5e7eb; font-weight:bold;">Submitted Timestamp</td>
            <td style="padding:9px 12px; border:1px solid #e5e7eb;">
              ${escapeHtml(submittedEst)}<br/>
              ${escapeHtml(submittedIst)}<br/>
              <span style="color:#6b7280; font-size:12px;">UTC: ${escapeHtml(submittedUtc)}</span>
            </td>
          </tr>
        </table>

        ${entry?.fileUrl && entry.fileUrl.startsWith('http') ? `
          <p style="margin:0 0 12px;">
            <a href="${escapeHtml(entry.fileUrl)}" style="display:inline-block; background:#003366; color:#ffffff; text-decoration:none; padding:10px 18px; border-radius:6px; font-weight:bold; font-size:14px;">
              Download File from Portal Storage
            </a>
          </p>
        ` : ''}

        <p style="margin:16px 0 0; font-size:12px; color:#6b7280;">
          Signed download link expires in 1 hour. You can also access this report anytime inside Admin Portal → Reports.
        </p>
      </div>
    </div>
  </div>`;

  const text = [
    'SOLVENCY INC. — TIMESHEET REPORT SUBMISSION',
    '------------------------------------------',
    `Employee Name:       ${fullName}`,
    `Employee ID:         ${employeeId}`,
    `Employee Email:      ${employeeEmail}`,
    `Designation:         ${designation}`,
    `Phone:               ${phone}`,
    `Timesheet Date:      ${dateLabel}`,
    `Logged Hours:        ${workingHours} hrs`,
    `Attached File:       ${fileName} (${fileSize})`,
    `Submitted (ET):      ${submittedEst}`,
    `Submitted (IST):     ${submittedIst}`,
    `Submitted (UTC):     ${submittedUtc}`,
    entry?.fileUrl ? `Download Link (1h):  ${entry.fileUrl}` : ''
  ].filter(Boolean).join('\n');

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
  isEmailProviderConfigured
};
