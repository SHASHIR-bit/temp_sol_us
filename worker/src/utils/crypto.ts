import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

export interface AuthTokenPayload {
  id: string;
  email: string;
  role: 'admin' | 'employee';
  employeeId?: string;
}

const PBKDF2_PREFIX = '$pbkdf2-sha256$';
const PBKDF2_ITERATIONS = 100000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export function newId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function randomTokenHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function timingSafeCompare(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b))
  ]);
  return crypto.subtle.timingSafeEqual(hashA, hashB);
}

/**
 * Native WebCrypto PBKDF2-SHA256 hashing runs in BoringSSL outside JS CPU limits (~0.5ms).
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256
  );

  return `${PBKDF2_PREFIX}${PBKDF2_ITERATIONS}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(derived))}`;
}

/**
 * Supports both native PBKDF2-SHA256 hashes and legacy bcrypt ($2a$/$2b$/$2y$) hashes.
 * Returns { valid, needsRehash } so legacy bcrypt passwords can upgrade automatically on login.
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!plainPassword || !storedHash) {
    return { valid: false, needsRehash: false };
  }

  if (storedHash.startsWith(PBKDF2_PREFIX)) {
    const rest = storedHash.slice(PBKDF2_PREFIX.length);
    const parts = rest.split('$');
    if (parts.length !== 3) return { valid: false, needsRehash: false };

    const iterations = Number(parts[0]);
    const salt = base64ToBytes(parts[1]);
    const expectedB64 = parts[2];
    if (!iterations || !salt.length || !expectedB64) {
      return { valid: false, needsRehash: false };
    }

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(plainPassword),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      keyMaterial,
      256
    );
    const actualB64 = bytesToBase64(new Uint8Array(derived));
    const valid = await timingSafeCompare(actualB64, expectedB64);
    return { valid, needsRehash: false };
  }

  if (/^\$2[aby]\$/.test(storedHash)) {
    const valid = bcrypt.compareSync(plainPassword, storedHash);
    return { valid, needsRehash: valid };
  }

  return { valid: false, needsRehash: false };
}

export async function generateJwt(
  payload: AuthTokenPayload,
  jwtSecret: string,
  expiresIn = '7d'
): Promise<string> {
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const secretKey = new TextEncoder().encode(jwtSecret);
  return new SignJWT({
    id: payload.id,
    email: payload.email,
    role: payload.role,
    ...(payload.employeeId ? { employeeId: payload.employeeId } : {})
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn || '7d')
    .sign(secretKey);
}

export async function verifyJwt(token: string, jwtSecret: string): Promise<AuthTokenPayload> {
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const secretKey = new TextEncoder().encode(jwtSecret);
  const { payload } = await jwtVerify(token, secretKey, { algorithms: ['HS256'] });
  return {
    id: String(payload.id || ''),
    email: String(payload.email || ''),
    role: payload.role === 'admin' ? 'admin' : 'employee',
    ...(payload.employeeId ? { employeeId: String(payload.employeeId) } : {})
  };
}
