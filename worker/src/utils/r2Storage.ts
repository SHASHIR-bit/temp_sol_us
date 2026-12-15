import { timingSafeCompare } from './crypto';

const R2_SCHEME = 'r2://';
const LEGACY_STORAGE_SCHEME = 'storage://';

function sanitizeFolder(folder: string): string {
  return String(folder || 'general')
    .replace(/\\/g, '/')
    .replace(/[^a-zA-Z0-9/_-]/g, '_')
    .replace(/^\/+|\/+$/g, '');
}

function sanitizeExt(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx < 0) return '';
  return filename.slice(idx).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
}

function randomHex4(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function extractR2Key(storedUrl: string | null | undefined): string | null {
  if (!storedUrl || typeof storedUrl !== 'string') return null;

  if (storedUrl.startsWith(R2_SCHEME)) {
    const key = storedUrl.slice(R2_SCHEME.length).replace(/^\/+/, '');
    return isSafeObjectKey(key) ? key : null;
  }

  if (storedUrl.startsWith(LEGACY_STORAGE_SCHEME)) {
    const withoutScheme = storedUrl.slice(LEGACY_STORAGE_SCHEME.length);
    const slashIdx = withoutScheme.indexOf('/');
    if (slashIdx <= 0) return null;
    const key = withoutScheme.slice(slashIdx + 1).replace(/^\/+/, '');
    return isSafeObjectKey(key) ? key : null;
  }

  return null;
}

export function isSafeObjectKey(key: string): boolean {
  if (!key || key.includes('..') || key.startsWith('/')) return false;
  return key.startsWith('timesheets/') || key.startsWith('applications/');
}

export async function uploadFileToR2(
  bucket: R2Bucket,
  file: File,
  folder: string
): Promise<string> {
  const safeFolder = sanitizeFolder(folder);
  const ext = sanitizeExt(file.name || 'file');
  const key = `${safeFolder}/${Date.now()}-${randomHex4()}${ext}`;
  const buffer = await file.arrayBuffer();

  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: file.type || 'application/octet-stream'
    },
    customMetadata: {
      originalName: (file.name || 'file').slice(0, 200)
    }
  });

  return `${R2_SCHEME}${key}`;
}

export async function deleteFileFromR2(bucket: R2Bucket, storedUrl: string | null | undefined): Promise<void> {
  const key = extractR2Key(storedUrl);
  if (!key) return;
  try {
    await bucket.delete(key);
  } catch (err) {
    console.error(JSON.stringify({ message: 'r2 delete error', key, error: String(err) }));
  }
}

async function computeFileHmacHex(objectKey: string, expSeconds: number, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${objectKey}:${expSeconds}`)
  );
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function resolveR2SignedUrl(
  storedUrl: string | null | undefined,
  origin: string,
  secret: string,
  expiresInSeconds = 3600
): Promise<string> {
  if (!storedUrl) return '';
  if (storedUrl.startsWith('http://') || storedUrl.startsWith('https://')) {
    return storedUrl;
  }

  const key = extractR2Key(storedUrl);
  if (!key || !secret) return storedUrl;

  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const sig = await computeFileHmacHex(key, exp, secret);
  const cleanOrigin = origin.replace(/\/$/, '');
  return `${cleanOrigin}/api/files?key=${encodeURIComponent(key)}&exp=${exp}&sig=${sig}`;
}

export async function verifyR2SignedQuery(
  key: string,
  expStr: string,
  sig: string,
  secret: string
): Promise<boolean> {
  if (!isSafeObjectKey(key) || !expStr || !sig || !secret) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expectedSig = await computeFileHmacHex(key, exp, secret);
  return timingSafeCompare(sig, expectedSig);
}
