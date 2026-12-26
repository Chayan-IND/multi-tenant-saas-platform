/**
 * Session token utilities (works with both mock tokens and real JWTs).
 */

const TOKEN_STORAGE_KEY = 'tenantos:auth:token';

function toBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function fromBase64(base64) {
  // Accept both normal base64 and base64url (used by JWT)
  let b64 = base64.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function capitalize(s) {
  const v = String(s || '');
  return v ? v.charAt(0).toUpperCase() + v.slice(1).toLowerCase() : v;
}

/** Mock-mode token: { userId, tenantId, role, exp } */
export function encodeToken({ userId, tenantId, role, ttlMs = 1000 * 60 * 60 * 4 }) {
  const payload = { userId, tenantId, role, exp: Date.now() + ttlMs };
  return toBase64(JSON.stringify(payload));
}

export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.trim().split('.');
    // Real JWT has 3 parts; mock token has 1
    const payloadPart = parts.length === 3 ? parts[1] : parts[0];
    const p = JSON.parse(fromBase64(payloadPart));

    const userId = p.userId || p.id || p._id || p.sub;
    const tenantId = p.tenantId || p.tenantSlug || p.tenant || p.slug;
    const role = capitalize(p.role);
    let exp = Number(p.exp);

    if (!userId || !tenantId || !role || !exp) return null;
    if (exp < 1e12) exp *= 1000; // JWT exp is in seconds -> convert to ms

    return { userId, tenantId, role, exp };
  } catch {
    return null;
  }
}

export function isTokenExpired(decoded) {
  if (!decoded || typeof decoded.exp !== 'number') return true;
  return Date.now() >= decoded.exp;
}

export function getStoredToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}