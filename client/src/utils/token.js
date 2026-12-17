/**
 * Session token utilities.
 * Uses a single sessionStorage key per browser tab so cross-tenant token reuse
 * can be detected and rejected by the tenant-isolation guard.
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
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a fake JWT-like base64 JSON payload: { userId, tenantId, role, exp }
 */
export function encodeToken({ userId, tenantId, role, ttlMs = 1000 * 60 * 60 * 4 }) {
  const payload = {
    userId,
    tenantId,
    role,
    exp: Date.now() + ttlMs,
  };
  return toBase64(JSON.stringify(payload));
}

export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const json = fromBase64(token.trim());
    const parsed = JSON.parse(json);
    if (!parsed || !parsed.userId || !parsed.tenantId || !parsed.role || !parsed.exp) {
      return null;
    }
    return parsed;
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
