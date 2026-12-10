const TOKEN_PREFIX = 'es:';
const VALID_JOB_ID = /^[A-Za-z0-9_-]+$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

function getCipherKey(secret?: string): string {
  return secret ?? import.meta.env.VITE_APPLY_TOKEN_KEY ?? 'employment-star-apply';
}

function checksum16(bytes: Uint8Array): [number, number] {
  let hash = 0x811c9dc5;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return [(hash >>> 8) & 0xff, hash & 0xff];
}

function keystream(length: number, key: string, salt0: number, salt1: number): Uint8Array {
  let state = 0x811c9dc5 ^ ((salt0 << 8) | salt1);
  for (let i = 0; i < key.length; i += 1) {
    state ^= key.charCodeAt(i);
    state = Math.imul(state, 0x01000193);
  }
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    out[i] = state & 0xff;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): Uint8Array | undefined {
  if (!token || !BASE64URL.test(token)) return undefined;
  const padded =
    token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (token.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return undefined;
  }
}

export function encodeJobId(jobId: string, secret?: string): string {
  const payload = new TextEncoder().encode(`${TOKEN_PREFIX}${jobId}`);
  const [c0, c1] = checksum16(payload);
  const stream = keystream(payload.length, getCipherKey(secret), c0, c1);
  const out = new Uint8Array(2 + payload.length);
  out[0] = c0;
  out[1] = c1;
  for (let i = 0; i < payload.length; i += 1) {
    out[2 + i] = payload[i] ^ stream[i];
  }
  return toBase64Url(out);
}

export function decodeJobId(token: string | undefined, secret?: string): string | undefined {
  if (!token) return undefined;
  const raw = fromBase64Url(token);
  if (!raw || raw.length <= 2 + TOKEN_PREFIX.length) return undefined;

  const c0 = raw[0];
  const c1 = raw[1];
  const encrypted = raw.subarray(2);
  const stream = keystream(encrypted.length, getCipherKey(secret), c0, c1);
  const payload = new Uint8Array(encrypted.length);
  for (let i = 0; i < encrypted.length; i += 1) {
    payload[i] = encrypted[i] ^ stream[i];
  }

  const [expected0, expected1] = checksum16(payload);
  if (c0 !== expected0 || c1 !== expected1) return undefined;

  const decoded = new TextDecoder().decode(payload);
  if (!decoded.startsWith(TOKEN_PREFIX)) return undefined;

  const jobId = decoded.slice(TOKEN_PREFIX.length);
  return VALID_JOB_ID.test(jobId) ? jobId : undefined;
}
