import { DEFAULT_TENANTS } from '../data/tenants';
import { readTenantBranding } from '../data/mockDb';
import { getTenantSlug, isKnownTenant } from '../utils/getTenant';
import {
  clearStoredToken,
  decodeToken,
  getStoredToken,
  isTokenExpired,
  setStoredToken,
} from '../utils/token';
import { isOverdue } from '../utils/formatDate';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(message, status = 400, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function notifySessionInvalidated(reason, code) {
  clearStoredToken();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('tenantos:session-invalidated', {
        detail: { message: reason, code },
      })
    );
  }
}

/** Client-side check of the stored token (the server also checks it). */
export function verifySessionIsolation() {
  const token = getStoredToken();
  if (!token) {
    throw new ApiError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED');
  }
  const decoded = decodeToken(token);
  if (!decoded) {
    notifySessionInvalidated('Your session token is invalid. Please sign in again.', 'INVALID_TOKEN');
    throw new ApiError('Invalid session token', 401, 'INVALID_TOKEN');
  }
  if (isTokenExpired(decoded)) {
    notifySessionInvalidated('Your session expired. Please sign in again.', 'TOKEN_EXPIRED');
    throw new ApiError('Session expired', 401, 'TOKEN_EXPIRED');
  }
  const currentTenant = getTenantSlug();
  if (decoded.tenantId !== currentTenant) {
    const msg = `Tenant mismatch: session belongs to "${decoded.tenantId}" workspace and cannot access "${currentTenant}".`;
    notifySessionInvalidated(msg, 'TENANT_MISMATCH');
    throw new ApiError('Tenant mismatch', 403, 'TENANT_MISMATCH');
  }
  return { token, decoded, tenantSlug: currentTenant };
}

async function realFetch(endpoint, options = {}) {
  const token = getStoredToken();
  const tenantSlug = getTenantSlug();

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-tenant': tenantSlug,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running on port 5000?', 0, 'NETWORK');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed (${response.status})`;
    if (response.status === 403 && /tenant mismatch/i.test(message)) {
      notifySessionInvalidated(message, 'TENANT_MISMATCH');
    } else if (response.status === 401 && endpoint !== '/auth/login') {
      notifySessionInvalidated(message, 'UNAUTHORIZED');
    }
    throw new ApiError(message, response.status, data?.code || 'API_ERROR');
  }
  return data;
}

// ---- Backend <-> frontend shape mappers ----
const cap = (s) =>
  s ? String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase() : s;

function mapUser(u) {
  if (!u) return u;
  const fromToken = decodeToken(getStoredToken())?.userId;
  return {
    id: u.id || u._id || fromToken || u.email,
    name: u.name,
    email: u.email,
    role: cap(u.role),
    tenantId: getTenantSlug(),
    title: u.title || '',
    status: u.status || 'Active',
    department: u.department || 'Team Member',
  };
}

function mapTenant(t) {
  return {
    slug: t.slug,
    name: t.name,
    tagline: t.tagline || 'Team workspace',
    logo: t.logo || '🚀',
    primary: t.primaryColor || t.primary || '#4f46e5',
    accent: t.accentColor || t.accent || '#8b5cf6',
  };
}

const STATUS_MAP = {
  todo: 'todo',
  in_progress: 'in_progress',
  inprogress: 'in_progress',
  'in-progress': 'in_progress',
  done: 'done',
};

function mapTask(t) {
  return {
    id: t._id || t.id,
    title: t.title,
    description: t.description || '',
    status: STATUS_MAP[t.status] || 'todo',
    priority: cap(t.priority) || 'Medium',
    assigneeId: t.assigneeId || t.createdBy || '',
    dueDate: t.dueDate || '',
    tags: t.tags || [],
    createdAt: t.createdAt,
  };
}

function toApiTask(c) {
  const out = { ...c };
  if (out.priority) out.priority = String(out.priority).toLowerCase();
  return out;
}

// ---- Auth ----
export async function login(email, password) {
  const res = await realFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
    }),
  });
  if (res?.token) setStoredToken(res.token);
  return {
    token: res.token,
    user: mapUser(res.user),
    tenant: res.tenant ? mapTenant(res.tenant) : null,
  };
}

export async function restoreSession() {
  const res = await realFetch('/auth/me', { method: 'GET' });
  return mapUser(res.user || res);
}

// ---- Tenant / branding ----
export function peekTenantConfig(slug = getTenantSlug()) {
  if (!isKnownTenant(slug)) return null;
  return readTenantBranding(slug); // instant first paint; real config replaces it
}

export async function getTenantConfig() {
  return mapTenant(await realFetch('/tenant/config', { method: 'GET' }));
}

export async function updateBranding(data) {
  const body = {
    ...data,
    primaryColor: data.primary ?? data.primaryColor,
    accentColor: data.accent ?? data.accentColor,
  };
  const r = await realFetch('/tenant/branding', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return mapTenant(r.tenant || r);
}

export async function resetBranding() {
  const defaults = DEFAULT_TENANTS[getTenantSlug()];
  if (!defaults) throw new ApiError('Workspace not found', 404, 'WORKSPACE_NOT_FOUND');
  return updateBranding({
    name: defaults.name,
    tagline: defaults.tagline,
    logo: defaults.logo,
    primary: defaults.primary,
    accent: defaults.accent,
  });
}

// ---- Tasks ----
export async function getTasks() {
  const r = await realFetch('/tasks', { method: 'GET' });
  return (Array.isArray(r) ? r : r.tasks || []).map(mapTask);
}

export async function createTask(task) {
  const r = await realFetch('/tasks', {
    method: 'POST',
    body: JSON.stringify(toApiTask(task)),
  });
  return mapTask(r.task || r);
}

export async function updateTask(id, changes) {
  const r = await realFetch(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(toApiTask(changes)),
  });
  return mapTask(r.task || r);
}

export async function deleteTask(id) {
  await realFetch(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return { deletedId: id };
}

// ---- Members (backend endpoint comes later; falls back to current user) ----
export async function getMembers() {
  try {
    const r = await realFetch('/users', { method: 'GET' });
    return (Array.isArray(r) ? r : r.users || []).map(mapUser);
  } catch {
    const me = await restoreSession();
    return [me];
  }
}

export async function inviteMember(data) {
  const r = await realFetch('/users/invite', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return mapUser(r.user || r);
}

export async function updateMemberRole(id, role) {
  const r = await realFetch(`/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role: String(role).toLowerCase() }),
  });
  return mapUser(r.user || r);
}

// ---- Dashboard (calculated from real tasks, no new endpoint needed) ----
export async function getDashboardStats() {
  const [tasks, members] = await Promise.all([getTasks(), getMembers()]);

  const count = (fn) => tasks.filter(fn).length;
  const upcomingTasks = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')))
    .slice(0, 4);

  return {
    counts: {
      open: count((t) => t.status === 'todo'),
      inProgress: count((t) => t.status === 'in_progress'),
      completed: count((t) => t.status === 'done'),
      overdue: count((t) => isOverdue(t.dueDate, t.status)),
      total: tasks.length,
    },
    priorityCounts: {
      High: count((t) => t.priority === 'High'),
      Medium: count((t) => t.priority === 'Medium'),
      Low: count((t) => t.priority === 'Low'),
    },
    membersCount: members.length,
    members,
    activity: [],
    upcomingTasks,
  };
}