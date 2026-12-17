# TenantOS Workspace

Multi-tenant B2B SaaS team task board built with React, Vite, React Router v6, and `styled-components`. Each organization (tenant) gets an isolated, branded workspace resolved from its subdomain (or `?tenant=` query fallback), separate `localStorage` data partitions, strict cross-tenant session isolation, role-based access control (RBAC), and live CSS-variable re-theming.

## Quick Start

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if you want to customize environment flags:

```env
VITE_USE_MOCK=true
VITE_API_URL=http://localhost:5000/api
```

## Testing Multiple Tenants

### Option 1: Subdomain URLs (Localhost)
Modern browsers resolve `*.localhost` directly to `127.0.0.1` without editing `/etc/hosts`:
- **Acme Corp** (Indigo / Cyan, 🚀): `http://acme.localhost:3000` (or port `5173` if configured)
- **Globex Inc** (Emerald / Sky, 🌍): `http://globex.localhost:3000`
- **Unknown workspace test**: `http://unknown.localhost:3000` (renders the **Workspace not found** screen)

### Option 2: Query Parameter / Switcher
When running on a single preview domain without subdomains, use the top workspace switcher on `/login` or append `?tenant=acme` / `?tenant=globex` (or `?tenant=unknown`).

## Demo Accounts

Users are strictly scoped per tenant. Attempting to sign into **Acme Corp** with a **Globex Inc** email returns `Invalid credentials`.

| Workspace | Role    | Email                | Password      | Permissions |
|-----------|---------|----------------------|---------------|-------------|
| Acme Corp | Admin   | `admin@acme.com`     | `Admin@123`   | Full access (tasks, team management, branding, billing) |
| Acme Corp | Manager | `manager@acme.com`   | `Manager@123` | Create/edit/delete tasks, view team |
| Acme Corp | Viewer  | `viewer@acme.com`    | `Viewer@123`  | Read-only dashboard & board |
| Globex Inc | Admin  | `admin@globex.com`   | `Admin@123`   | Full access (tasks, team management, branding, billing) |
| Globex Inc | Manager| `manager@globex.com` | `Manager@123` | Create/edit/delete tasks, view team |
| Globex Inc | Viewer | `viewer@globex.com`  | `Viewer@123`  | Read-only dashboard & board |

## Cross-Tenant Isolation Test

1. Sign into **Acme Corp** (`?tenant=acme` or `acme.localhost`).
2. Copy `sessionStorage.getItem('tenantos:auth:token')` or switch directly to `?tenant=globex` in the same tab.
3. Both app initialization and every API call compare `token.tenantId` against the active tenant slug, reject mismatches with `403 Tenant mismatch`, clear the session, and redirect to `/login` with a clear security alert.

## API Layer Mapping (`src/api/client.js`)

Toggle `VITE_USE_MOCK=false` to route requests to `VITE_API_URL` with `Authorization: Bearer <token>` and `X-Tenant-Slug`.

| Function | Future REST Endpoint | Description |
|----------|----------------------|-------------|
| `login(email, password)` | `POST /api/auth/login` | Authenticates user within current tenant and returns token |
| `restoreSession()` | `GET /api/auth/me` | Validates active session token and tenant isolation |
| `getTenantConfig()` | `GET /api/tenant/config` | Fetches tenant branding, colors, and plan metadata |
| `updateBranding(data)` | `PATCH /api/tenant/branding` | Updates workspace name, logo, primary, and accent colors |
| `getTasks()` | `GET /api/tasks` | Lists tasks isolated to the active tenant |
| `createTask(task)` | `POST /api/tasks` | Creates a new Kanban task |
| `updateTask(id, changes)` | `PATCH /api/tasks/:id` | Updates task details or column status |
| `deleteTask(id)` | `DELETE /api/tasks/:id` | Deletes a task from the workspace |
| `getMembers()` | `GET /api/users` | Lists workspace team members |
| `inviteMember(data)` | `POST /api/users/invite` | Invites a new member with a specific role |
| `updateMemberRole(id, role)` | `PATCH /api/users/:id/role` | Updates a team member's RBAC role |
| `getDashboardStats()` | `GET /api/dashboard/stats` | Computes status counts, priority breakdown, and activity |
