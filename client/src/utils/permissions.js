/**
 * Role-Based Access Control (RBAC) permission matrix.
 * Enforces UI visibility and action guards across Admin, Manager, and Viewer roles.
 */

export const ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  VIEWER: 'Viewer',
};

export const PERMISSIONS = {
  TASKS_VIEW: 'tasks.view',
  TASKS_CREATE: 'tasks.create',
  TASKS_EDIT: 'tasks.edit',
  TASKS_DELETE: 'tasks.delete',
  MEMBERS_VIEW: 'members.view',
  MEMBERS_MANAGE: 'members.manage',
  BRANDING_EDIT: 'branding.edit',
  BILLING_VIEW: 'billing.view',
};

export const PERMISSION_MATRIX = {
  Admin: [
    'tasks.view',
    'tasks.create',
    'tasks.edit',
    'tasks.delete',
    'members.view',
    'members.manage',
    'branding.edit',
    'billing.view',
  ],
  Manager: [
    'tasks.view',
    'tasks.create',
    'tasks.edit',
    'tasks.delete',
    'members.view',
  ],
  Viewer: ['tasks.view'],
};

/**
 * Returns true if the given role includes the requested permission.
 */
export function can(role, permission) {
  if (!role || !permission) return false;
  const list = PERMISSION_MATRIX[role];
  if (!list) return false;
  return list.includes(permission);
}
