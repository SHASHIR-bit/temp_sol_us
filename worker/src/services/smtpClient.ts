import { connect } from 'cloudflare:sockets';

export interface SmtpAttachment {
  filename: string;
  content: Uint8Array;
  contentType: string;
  cid?: string;
}

export interface SmtpSendOptions {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromName?: string;
  fromEmail: string;
  to: string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  attachments?: SmtpAttachment[];
}

function bytesToBase64Chunks(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  const b64 = btoa(binary);
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }
  return lines.join('\r\n');
}

function encodeUtf8Base64(text: string): string {
  return bytesToBase64Chunks(new TextEncoder().encode(text));
}

function sanitizeHeaderValue(value: string): string {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function encodeSubjectHeader(subject: string): string {
  const clean = sanitizeHeaderValue(subject);
  if (/^[\x20-\x7e]*$/.test(clean)) return clean;
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(clean)));
  return `=?UTF-8?B?${b64}?=`;
}

function randomBoundary(prefix: string): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `----=${prefix}_${hex}`;
}

function dotStuffMime(mime: string): string {
  return mime
    .replace(/\r?\n/g, '\r\n')
    .replace(/(^|\r\n)\./g, '$1..');
}

export function buildMimeMessage(opts: SmtpSendOptions): string {
  const messageIdBytes = new Uint8Array(10);
  crypto.getRandomValues(messageIdBytes);
  const msgIdHex = Array.from(messageIdBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const domain = opts.fromEmail.split('@')[1] || 'solvency.us';

  const mixedBoundary = randomBoundary('Mixed');
  const relatedBoundary = randomBoundary('Related');
  const altBoundary = randomBoundary('Alt');

  const inlineAtts = (opts.attachments || []).filter((a) => Boolean(a.cid));
  const regularAtts = (opts.attachments || []).filter((a) => !a.cid);

  const fromHeader = opts.fromName
    ? `"${sanitizeHeaderValue(opts.fromName).replace(/"/g, '\\"')}" <${sanitizeHeaderValue(opts.fromEmail)}>`
    : sanitizeHeaderValue(opts.fromEmail);

  const headers: string[] = [
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${msgIdHex}@${domain}>`,
    `From: ${fromHeader}`,
    `To: ${opts.to.map(sanitizeHeaderValue).join(', ')}`,
    ...(opts.cc && opts.cc.length > 0 ? [`Cc: ${opts.cc.map(sanitizeHeaderValue).join(', ')}`] : []),
    ...(opts.replyTo ? [`Reply-To: ${sanitizeHeaderValue(opts.replyTo)}`] : []),
    `Subject: ${encodeSubjectHeader(opts.subject)}`,
    'MIME-Version: 1.0'
  ];

  const altPart = [
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    encodeUtf8Base64(opts.text),
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    encodeUtf8Base64(opts.html),
    `--${altBoundary}--`
  ].join('\r\n');

  let bodySection = altPart;
  if (inlineAtts.length > 0) {
    const inlineSections = inlineAtts.map((att) => [
      `--${relatedBoundary}`,
      `Content-Type: ${sanitizeHeaderValue(att.contentType)}; name="${sanitizeHeaderValue(att.filename)}"`,
      'Content-Transfer-Encoding: base64',
      `Content-ID: <${sanitizeHeaderValue(att.cid || '')}>`,
      `Content-Disposition: inline; filename="${sanitizeHeaderValue(att.filename)}"`,
      '',
      bytesToBase64Chunks(att.content)
    ].join('\r\n'));

    bodySection = [
      `Content-Type: multipart/related; type="multipart/alternative"; boundary="${relatedBoundary}"`,
      '',
      `--${relatedBoundary}`,
      altPart,
      ...inlineSections,
      `--${relatedBoundary}--`
    ].join('\r\n');
  }

  if (regularAtts.length > 0) {
    const attSections = regularAtts.map((att) => [
      `--${mixedBoundary}`,
      `Content-Type: ${sanitizeHeaderValue(att.contentType)}; name="${sanitizeHeaderValue(att.filename)}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${sanitizeHeaderValue(att.filename)}"`,
      '',
      bytesToBase64Chunks(att.content)
    ].join('\r\n'));

    return [
      ...headers,
      `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
      '',
      `--${mixedBoundary}`,
      bodySection,
      ...attSections,
      `--${mixedBoundary}--`,
      ''
    ].join('\r\n');
  }

  return [...headers, bodySection, ''].join('\r\n');
}

class BufferedLineReader {
  private reader: ReadableStreamDefaultReader<Uint8Array>;
  private decoder = new TextDecoder();
  private buffer = '';

  constructor(readable: ReadableStream<Uint8Array>) {
    this.reader = readable.getReader();
  }

  async readSmtpResponse(): Promise<{ code: number; message: string }> {
    const lines: string[] = [];
    while (true) {
      let nlIndex = this.buffer.indexOf('\n');
      while (nlIndex === -1) {
        const { value, done } = await this.reader.read();
        if (done) {
          throw new Error(`SMTP connection closed unexpectedly (${lines.join(' | ')})`);
        }
        this.buffer += this.decoder.decode(value, { stream: true });
        nlIndex = this.buffer.indexOf('\n');
      }

      const line = this.buffer.slice(0, nlIndex).replace(/\r$/, '');
      this.buffer = this.buffer.slice(nlIndex + 1);
      lines.push(line);

      if (/^\d{3}\s/.test(line) || /^\d{3}$/.test(line)) {
        const code = Number(line.slice(0, 3));
        return { code, message: lines.join('\n') };
      }
    }
  }

  release(): void {
    try {
      this.reader.releaseLock();
    } catch {
      // Ignore release errors when upgrading socket
    }
  }
}

export async function sendSmtpViaCloudflareSocket(opts: SmtpSendOptions): Promise<{ id: string }> {
  const isImplicitTls = opts.port === 465;
  let socket = connect(
    { hostname: opts.host, port: opts.port },
    { secureTransport: isImplicitTls ? 'on' : 'starttls', allowHalfOpen: false }
  );

  let reader = new BufferedLineReader(socket.readable);
  let writer = socket.writable.getWriter();
  const encoder = new TextEncoder();

  const sendLine = async (cmd: string) => {
    await writer.write(encoder.encode(`${cmd}\r\n`));
  };

  const expectCode = async (expectedPrefix: number) => {
    const res = await reader.readSmtpResponse();
    if (Math.floor(res.code / 100) !== expectedPrefix && res.code !== expectedPrefix) {
      throw new Error(`SMTP error (${res.code}): ${res.message}`);
    }
    return res;
  };

  try {
    await expectCode(220);

    await sendLine('EHLO solvency.us');
    const ehloRes = await expectCode(250);

    if (!isImplicitTls && ehloRes.message.toUpperCase().includes('STARTTLS')) {
      await sendLine('STARTTLS');
      await expectCode(220);
      reader.release();
      try {
        writer.releaseLock();
      } catch {
        // Ignore writer lock release errors
      }
      socket = socket.startTls();
      reader = new BufferedLineReader(socket.readable);
      writer = socket.writable.getWriter();

      await sendLine('EHLO solvency.us');
      await expectCode(250);
    }

    // Authenticate using AUTH LOGIN (broadly supported by GoDaddy / secureserver.net)
    await sendLine('AUTH LOGIN');
    await expectCode(334);
    await sendLine(btoa(String.fromCharCode(...encoder.encode(opts.user))));
    await expectCode(334);
    await sendLine(btoa(String.fromCharCode(...encoder.encode(opts.pass))));
    await expectCode(235);

    await sendLine(`MAIL FROM:<${opts.fromEmail}>`);
    await expectCode(250);

    const recipients = [...opts.to, ...(opts.cc || [])];
    for (const rcpt of recipients) {
      await sendLine(`RCPT TO:<${rcpt}>`);
      await expectCode(250);
    }

    await sendLine('DATA');
    await expectCode(354);

    const mime = dotStuffMime(buildMimeMessage(opts));
    await writer.write(encoder.encode(`${mime}\r\n.\r\n`));
    const dataRes = await expectCode(250);

    try {
      await sendLine('QUIT');
    } catch {
      // Ignore QUIT timeout
    }

    return { id: dataRes.message };
  } finally {
    try {
      await socket.close();
    } catch {
      // Ignore close error
    }
  }
}
