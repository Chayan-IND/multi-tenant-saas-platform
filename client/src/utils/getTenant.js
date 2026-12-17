import { DEFAULT_TENANTS } from '../data/tenants';

const STORAGE_KEY = 'tenantSlug';

// Known cloud preview / static hosts that use multi-part hostnames without tenant subdomains
const HOSTING_SUFFIXES = [
  '.run.app',
  '.web.app',
  '.firebaseapp.com',
  '.vercel.app',
  '.netlify.app',
  '.github.io',
];

function isIpAddress(hostname) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname === '[::1]';
}

/**
 * Multi-tenant detection priority:
 * 1. Subdomain on window.location.hostname (e.g. "acme.localhost", "globex.example.com")
 * 2. Query string ?tenant=<slug> (also persisted to localStorage so route navigation retains it)
 * 3. localStorage "tenantSlug"
 * 4. Default fallback: "acme"
 */
export function getTenantSlug() {
  if (typeof window === 'undefined') return 'acme';

  const hostname = window.location.hostname.toLowerCase();

  // 1. Subdomain detection
  if (hostname.endsWith('.localhost')) {
    const sub = hostname.slice(0, -'.localhost'.length).split('.')[0];
    if (sub && sub !== 'www') {
      return sub;
    }
  } else if (
    hostname !== 'localhost' &&
    !isIpAddress(hostname) &&
    !HOSTING_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    const parts = hostname.split('.');
    if (parts.length >= 3 && parts[0] && parts[0] !== 'www') {
      return parts[0];
    }
  }

  // 2. Query string fallback (?tenant=acme)
  const params = new URLSearchParams(window.location.search);
  const queryTenant = params.get('tenant');
  if (queryTenant && queryTenant.trim()) {
    const normalized = queryTenant.trim().toLowerCase();
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage restrictions
    }
    return normalized;
  }

  // 3. localStorage fallback
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim().toLowerCase();
    }
  } catch {
    // Ignore storage restrictions
  }

  // 4. Default tenant
  return 'acme';
}

export function isKnownTenant(slug) {
  return Boolean(slug && Object.prototype.hasOwnProperty.call(DEFAULT_TENANTS, slug));
}

export function setStoredTenantSlug(slug) {
  try {
    window.localStorage.setItem(STORAGE_KEY, slug);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Generates a URL to switch to another workspace.
 * Uses subdomain switching when running on *.localhost, or ?tenant= otherwise.
 */
export function getTenantSwitchUrl(targetSlug, targetPath = '/login') {
  if (typeof window === 'undefined') return targetPath;
  const { protocol, hostname, port } = window.location;
  const portSuffix = port ? `:${port}` : '';

  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    return `${protocol}//${targetSlug}.localhost${portSuffix}${targetPath}`;
  }

  return `${targetPath}?tenant=${encodeURIComponent(targetSlug)}`;
}
