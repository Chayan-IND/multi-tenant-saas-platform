import { DEFAULT_TENANTS } from '../data/tenants';
import {
  SEED_CREDENTIALS,
  appendTenantActivity,
  readTenantActivity,
  readTenantBranding,
  readTenantMembers,
  readTenantTasks,
  writeTenantBranding,
  writeTenantMembers,
  writeTenantTasks,
} from '../data/mockDb';
import { getTenantSlug, isKnownTenant } from '../utils/getTenant';
import { PERMISSIONS, can } from '../utils/permissions';
import {
  clearStoredToken,
  decodeToken,
  encodeToken,
  getStoredToken,
  isTokenExpired,
  setStoredToken,
} from '../utils/token';
import { isOverdue } from '../utils/formatDate';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const MOCK_LATENCY_MS = 280;

export class ApiError extends Error {
  constructor(message, status = 400, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function delay(ms = MOCK_LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

/**
 * Verifies token validity and enforces strict cross-tenant isolation.
 * If the session token's tenantId does not match the active subdomain/tenant,
 * rejects with 403 "Tenant mismatch", clears session, and notifies AuthContext.
 */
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

  const members = readTenantMembers(currentTenant);
  const currentUser = members.find((m) => m.id === decoded.userId) || {
    id: decoded.userId,
    name: 'Workspace User',
    email: `user@${currentTenant}.com`,
    role: decoded.role,
  };

  return {
    token,
    decoded,
    tenantSlug: currentTenant,
    user: {
      ...currentUser,
      role: decoded.role,
      tenantId: currentTenant,
    },
  };
}

async function realFetch(endpoint, options = {}) {
  const token = getStoredToken();
  const tenantSlug = getTenantSlug();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Slug': tenantSlug,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    if (response.status === 403 && /tenant mismatch/i.test(message)) {
      notifySessionInvalidated(message, 'TENANT_MISMATCH');
    } else if (response.status === 401) {
      notifySessionInvalidated(message, 'UNAUTHORIZED');
    }
    throw new ApiError(message, response.status, data?.code || 'API_ERROR');
  }

  return data;
}

/**
 * POST /api/auth/login
 * Authenticates user exclusively within the current tenant's directory.
 */
export async function login(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!USE_MOCK) {
    const res = await realFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
    });
    if (res?.token) {
      setStoredToken(res.token);
    }
    return res;
  }

  await delay();
  const tenantSlug = getTenantSlug();
  if (!isKnownTenant(tenantSlug)) {
    throw new ApiError('Workspace not found', 404, 'WORKSPACE_NOT_FOUND');
  }

  const tenantUsers = SEED_CREDENTIALS[tenantSlug] || [];
  const matched = tenantUsers.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPassword
  );

  // Also allow invited members to sign in with default demo password if added, while strictly scoped to this tenant
  if (!matched) {
    throw new ApiError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  // Pull latest role from members list in case an Admin updated their role
  const members = readTenantMembers(tenantSlug);
  const memberRecord = members.find((m) => m.email.toLowerCase() === cleanEmail);
  const effectiveRole = memberRecord?.role || matched.role;

  const token = encodeToken({
    userId: matched.id,
    tenantId: tenantSlug,
    role: effectiveRole,
  });

  setStoredToken(token);

  const user = {
    id: matched.id,
    tenantId: tenantSlug,
    name: memberRecord?.name || matched.name,
    email: matched.email,
    role: effectiveRole,
    title: matched.title,
  };

  return { token, user, tenant: readTenantBranding(tenantSlug) };
}

/**
 * GET /api/auth/me
 * Restores authenticated user session while enforcing tenant isolation.
 */
export async function restoreSession() {
  if (!USE_MOCK) {
    return realFetch('/auth/me', { method: 'GET' });
  }
  const { user } = verifySessionIsolation();
  return user;
}

/**
 * Synchronous initial branding read for zero-flash first paint in TenantProvider.
 */
export function peekTenantConfig(slug = getTenantSlug()) {
  if (!isKnownTenant(slug)) return null;
  return readTenantBranding(slug);
}

/**
 * GET /api/tenant/config
 * Loads tenant branding, theme colors, and plan metadata for the active subdomain.
 */
export async function getTenantConfig() {
  if (!USE_MOCK) {
    return realFetch('/tenant/config', { method: 'GET' });
  }

  const tenantSlug = getTenantSlug();
  if (!isKnownTenant(tenantSlug)) {
    throw new ApiError(`Workspace "${tenantSlug}" not found`, 404, 'WORKSPACE_NOT_FOUND');
  }
  return readTenantBranding(tenantSlug);
}

/**
 * PATCH /api/tenant/branding
 * Updates workspace name, logo, primary color, or accent color (Admin only).
 */
export async function updateBranding(data) {
  if (!USE_MOCK) {
    return realFetch('/tenant/branding', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  await delay();
  const { tenantSlug, user } = verifySessionIsolation();

  if (!can(user.role, PERMISSIONS.BRANDING_EDIT)) {
    throw new ApiError('You do not have permission to edit workspace branding.', 403, 'FORBIDDEN');
  }

  const current = readTenantBranding(tenantSlug);
  const next = {
    ...current,
    name: String(data.name ?? current.name).trim() || current.name,
    tagline: String(data.tagline ?? current.tagline).trim(),
    logo: String(data.logo ?? current.logo).trim() || current.logo,
    primary: String(data.primary ?? current.primary).trim() || current.primary,
    accent: String(data.accent ?? current.accent).trim() || current.accent,
  };

  writeTenantBranding(tenantSlug, next);
  appendTenantActivity(tenantSlug, {
    actor: user.name,
    action: 'updated branding for',
    target: next.name,
  });

  return next;
}

/**
 * Reset branding to tenant defaults (mapped to PATCH /api/tenant/branding).
 */
export async function resetBranding() {
  const tenantSlug = getTenantSlug();
  const defaults = DEFAULT_TENANTS[tenantSlug];
  if (!defaults) {
    throw new ApiError('Workspace not found', 404, 'WORKSPACE_NOT_FOUND');
  }
  return updateBranding({
    name: defaults.name,
    tagline: defaults.tagline,
    logo: defaults.logo,
    primary: defaults.primary,
    accent: defaults.accent,
  });
}

/**
 * GET /api/tasks
 * Returns all tasks isolated to the current tenant workspace.
 */
export async function getTasks() {
  if (!USE_MOCK) {
    return realFetch('/tasks', { method: 'GET' });
  }

  await delay();
  const { tenantSlug } = verifySessionIsolation();
  return readTenantTasks(tenantSlug);
}

/**
 * POST /api/tasks
 * Creates a new task inside the current tenant workspace.
 */
export async function createTask(task) {
  if (!USE_MOCK) {
    return realFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  await delay();
  const { tenantSlug, user } = verifySessionIsolation();
  if (!can(user.role, PERMISSIONS.TASKS_CREATE)) {
    throw new ApiError('You do not have permission to create tasks.', 403, 'FORBIDDEN');
  }

  const title = String(task.title || '').trim();
  if (!title) {
    throw new ApiError('Task title is required.', 400, 'VALIDATION_ERROR');
  }

  const newTask = {
    id: `${tenantSlug}-t-${Date.now()}`,
    title,
    description: String(task.description || '').trim(),
    status: ['todo', 'in_progress', 'done'].includes(task.status) ? task.status : 'todo',
    priority: ['Low', 'Medium', 'High'].includes(task.priority) ? task.priority : 'Medium',
    assigneeId: task.assigneeId || user.id,
    dueDate: String(task.dueDate || '').trim(),
    tags: Array.isArray(task.tags)
      ? task.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 4)
      : [],
    createdAt: new Date().toISOString(),
  };

  const tasks = readTenantTasks(tenantSlug);
  const next = [newTask, ...tasks];
  writeTenantTasks(tenantSlug, next);
  appendTenantActivity(tenantSlug, {
    actor: user.name,
    action: 'created task',
    target: newTask.title,
  });

  return newTask;
}

/**
 * PATCH /api/tasks/:id
 * Updates task fields or column status inside the current tenant workspace.
 */
export async function updateTask(id, changes) {
  if (!USE_MOCK) {
    return realFetch(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    });
  }

  await delay(240);
  const { tenantSlug, user } = verifySessionIsolation();
  if (!can(user.role, PERMISSIONS.TASKS_EDIT)) {
    throw new ApiError('You do not have permission to edit tasks.', 403, 'FORBIDDEN');
  }

  const tasks = readTenantTasks(tenantSlug);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    throw new ApiError('Task not found in this workspace.', 404, 'NOT_FOUND');
  }

  const current = tasks[idx];
  const updated = {
    ...current,
    ...changes,
    title: changes.title !== undefined ? String(changes.title).trim() : current.title,
    description:
      changes.description !== undefined ? String(changes.description).trim() : current.description,
    tags:
      changes.tags !== undefined
        ? (Array.isArray(changes.tags) ? changes.tags : [])
            .map((t) => String(t).trim())
            .filter(Boolean)
            .slice(0, 4)
        : current.tags,
  };

  if (!updated.title) {
    throw new ApiError('Task title cannot be empty.', 400, 'VALIDATION_ERROR');
  }

  const next = [...tasks];
  next[idx] = updated;
  writeTenantTasks(tenantSlug, next);

  if (changes.status && changes.status !== current.status) {
    const labelMap = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
    appendTenantActivity(tenantSlug, {
      actor: user.name,
      action: `moved to ${labelMap[changes.status] || changes.status}`,
      target: updated.title,
    });
  } else {
    appendTenantActivity(tenantSlug, {
      actor: user.name,
      action: 'updated task',
      target: updated.title,
    });
  }

  return updated;
}

/**
 * DELETE /api/tasks/:id
 * Deletes a task from the current tenant workspace.
 */
export async function deleteTask(id) {
  if (!USE_MOCK) {
    return realFetch(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  await delay();
  const { tenantSlug, user } = verifySessionIsolation();
  if (!can(user.role, PERMISSIONS.TASKS_DELETE)) {
    throw new ApiError('You do not have permission to delete tasks.', 403, 'FORBIDDEN');
  }

  const tasks = readTenantTasks(tenantSlug);
  const target = tasks.find((t) => t.id === id);
  if (!target) {
    throw new ApiError('Task not found in this workspace.', 404, 'NOT_FOUND');
  }

  writeTenantTasks(
    tenantSlug,
    tasks.filter((t) => t.id !== id)
  );
  appendTenantActivity(tenantSlug, {
    actor: user.name,
    action: 'deleted task',
    target: target.title,
  });

  return { deletedId: id };
}

/**
 * GET /api/users
 * Returns workspace members for the active tenant.
 */
export async function getMembers() {
  if (!USE_MOCK) {
    return realFetch('/users', { method: 'GET' });
  }

  await delay();
  const { tenantSlug } = verifySessionIsolation();
  return readTenantMembers(tenantSlug);
}

/**
 * POST /api/users/invite
 * Invites a new member into the active tenant workspace (Admin only).
 */
export async function inviteMember(data) {
  if (!USE_MOCK) {
    return realFetch('/users/invite', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  await delay();
  const { tenantSlug, user } = verifySessionIsolation();
  if (!can(user.role, PERMISSIONS.MEMBERS_MANAGE)) {
    throw new ApiError('You do not have permission to invite members.', 403, 'FORBIDDEN');
  }

  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const role = ['Admin', 'Manager', 'Viewer'].includes(data.role) ? data.role : 'Viewer';

  if (!name || !email) {
    throw new ApiError('Name and email are required.', 400, 'VALIDATION_ERROR');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError('Please enter a valid email address.', 400, 'VALIDATION_ERROR');
  }

  const members = readTenantMembers(tenantSlug);
  if (members.some((m) => m.email.toLowerCase() === email)) {
    throw new ApiError('A member with this email already exists in this workspace.', 409, 'DUPLICATE_MEMBER');
  }

  const invited = {
    id: `${tenantSlug}-u-${Date.now()}`,
    name,
    email,
    role,
    status: 'Invited',
    department: 'Team Member',
    joinedAt: new Date().toISOString().slice(0, 10),
  };

  writeTenantMembers(tenantSlug, [...members, invited]);
  appendTenantActivity(tenantSlug, {
    actor: user.name,
    action: `invited ${invited.name} as ${invited.role} to`,
    target: 'workspace team',
  });

  return invited;
}

/**
 * PATCH /api/users/:id/role
 * Updates a member's role inside the active tenant workspace (Admin only).
 */
export async function updateMemberRole(id, role) {
  if (!USE_MOCK) {
    return realFetch(`/users/${encodeURIComponent(id)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  }

  await delay();
  const { tenantSlug, user } = verifySessionIsolation();
  if (!can(user.role, PERMISSIONS.MEMBERS_MANAGE)) {
    throw new ApiError('You do not have permission to change member roles.', 403, 'FORBIDDEN');
  }

  if (!['Admin', 'Manager', 'Viewer'].includes(role)) {
    throw new ApiError('Invalid role specified.', 400, 'VALIDATION_ERROR');
  }

  const members = readTenantMembers(tenantSlug);
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) {
    throw new ApiError('Member not found.', 404, 'NOT_FOUND');
  }

  const updated = { ...members[idx], role };
  const next = [...members];
  next[idx] = updated;
  writeTenantMembers(tenantSlug, next);

  appendTenantActivity(tenantSlug, {
    actor: user.name,
    action: `changed role of ${updated.name} to`,
    target: role,
  });

  return updated;
}

/**
 * GET /api/dashboard/stats
 * Computes live dashboard KPIs, status breakdown, priority breakdown, and recent activity.
 */
export async function getDashboardStats() {
  if (!USE_MOCK) {
    return realFetch('/dashboard/stats', { method: 'GET' });
  }

  await delay();
  const { tenantSlug } = verifySessionIsolation();
  const tasks = readTenantTasks(tenantSlug);
  const members = readTenantMembers(tenantSlug);
  const activity = readTenantActivity(tenantSlug);

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;

  const priorityCounts = {
    High: tasks.filter((t) => t.priority === 'High').length,
    Medium: tasks.filter((t) => t.priority === 'Medium').length,
    Low: tasks.filter((t) => t.priority === 'Low').length,
  };

  const upcomingTasks = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')))
    .slice(0, 4);

  return {
    counts: {
      open: todoCount,
      inProgress: inProgressCount,
      completed: doneCount,
      overdue: overdueCount,
      total: tasks.length,
    },
    priorityCounts,
    membersCount: members.length,
    members,
    activity,
    upcomingTasks,
  };
}
