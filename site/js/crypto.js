// Key derivation and encryption shared by the browser engine and the build
// script (tools/build.mjs), so the game file format is defined in one place.
// Uses only WebCrypto (crypto.subtle), available in browsers on HTTPS or
// localhost and in Node 20+. See docs/SECURITY.md for the design.

const subtle = globalThis.crypto.subtle;
const utf8 = new TextEncoder();

export const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

// Answers: accents removed, lowercased, only a-z and 0-9 kept.
export function normalizeAnswer(text) {
  return String(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// Access codes: 16 Crockford Base32 characters. Case, dashes and spaces are
// ignored and the usual look-alikes accepted. Returns null if not valid.
export function normalizeCode(text) {
  const code = String(text)
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (code.length !== 16) return null;
  for (const ch of code) if (!CROCKFORD.includes(ch)) return null;
  return code;
}

export function formatCode(code) {
  return code.match(/.{1,4}/g).join('-');
}

export function toB64(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

export function fromB64(text) {
  const s = atob(text);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

export function randomBytes(n) {
  return globalThis.crypto.getRandomValues(new Uint8Array(n));
}

export async function pbkdf2(password, salt, iterations) {
  const base = await subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, 256);
  return new Uint8Array(bits);
}

export async function hkdf(keyBytes, info) {
  const base = await subtle.importKey('raw', keyBytes, 'HKDF', false, ['deriveBits']);
  const bits = await subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: utf8.encode(info) },
    base,
    256,
  );
  return new Uint8Array(bits);
}

async function aesKey(keyBytes, usage) {
  return subtle.importKey('raw', keyBytes, 'AES-GCM', false, [usage]);
}

// AES-256-GCM with a random 96-bit IV. The aad string binds a box to its
// place in the game file, so boxes cannot be swapped around.
export async function seal(keyBytes, plainBytes, aad) {
  const iv = randomBytes(12);
  const ct = await subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: utf8.encode(aad) },
    await aesKey(keyBytes, 'encrypt'),
    plainBytes,
  );
  return { iv: toB64(iv), ct: toB64(new Uint8Array(ct)) };
}

// Throws if the key is wrong (the GCM tag does not verify).
export async function open(keyBytes, box, aad) {
  const pt = await subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(box.iv), additionalData: utf8.encode(aad) },
    await aesKey(keyBytes, 'decrypt'),
    fromB64(box.ct),
  );
  return new Uint8Array(pt);
}

// --- Game file derivations -------------------------------------------------

export const aad = {
  start: 'polaris:start',
  content: (stageId) => `polaris:content:${stageId}`,
  gate: (stageId) => `polaris:gate:${stageId}`,
};

// K0 from the card's access code, then the key that wraps the first stage key.
export async function startKey(code, salt, iterations) {
  const k0 = await pbkdf2(code, salt, iterations);
  return hkdf(k0, 'stage:start');
}

export function contentKey(stageKey) {
  return hkdf(stageKey, 'content');
}

// W for an answer typed at the riddle in stage stageId. The secret stage key
// is the salt, so a guess cannot be tested without it.
export async function gateKey(stageKey, stageId, answer, iterations) {
  const salt = await hkdf(stageKey, `gate:${stageId}`);
  return pbkdf2(normalizeAnswer(answer), salt, iterations);
}

export function encodeJson(value) {
  return utf8.encode(JSON.stringify(value));
}

export function decodeJson(bytes) {
  return JSON.parse(new TextDecoder().decode(bytes));
}
