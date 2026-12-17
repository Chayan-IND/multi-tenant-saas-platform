import { DEFAULT_TENANTS } from './tenants';

/**
 * Generates YYYY-MM-DD date string relative to today so seeded boards
 * always have realistic overdue, today, and upcoming tasks.
 */
function relativeDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hoursAgoIso(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

/**
 * Tenant-scoped auth directory.
 * Users from one tenant can never authenticate on another tenant's subdomain.
 */
export const SEED_CREDENTIALS = {
  acme: [
    {
      id: 'acme-u1',
      tenantId: 'acme',
      name: 'Maya Chen',
      email: 'admin@acme.com',
      password: 'Admin@123',
      role: 'Admin',
      title: 'VP of Engineering',
    },
    {
      id: 'acme-u2',
      tenantId: 'acme',
      name: 'Liam Rivera',
      email: 'manager@acme.com',
      password: 'Manager@123',
      role: 'Manager',
      title: 'Engineering Manager',
    },
    {
      id: 'acme-u3',
      tenantId: 'acme',
      name: 'Noah Patel',
      email: 'viewer@acme.com',
      password: 'Viewer@123',
      role: 'Viewer',
      title: 'Product Analyst',
    },
  ],
  globex: [
    {
      id: 'globex-u1',
      tenantId: 'globex',
      name: 'Marcus Sterling',
      email: 'admin@globex.com',
      password: 'Admin@123',
      role: 'Admin',
      title: 'Director of Operations',
    },
    {
      id: 'globex-u2',
      tenantId: 'globex',
      name: 'Priya Nair',
      email: 'manager@globex.com',
      password: 'Manager@123',
      role: 'Manager',
      title: 'Logistics Lead',
    },
    {
      id: 'globex-u3',
      tenantId: 'globex',
      name: 'Lucas Weber',
      email: 'viewer@globex.com',
      password: 'Viewer@123',
      role: 'Viewer',
      title: 'Compliance Auditor',
    },
  ],
};

function getSeedMembers(tenantSlug) {
  if (tenantSlug === 'globex') {
    return [
      {
        id: 'globex-u1',
        name: 'Marcus Sterling',
        email: 'admin@globex.com',
        role: 'Admin',
        status: 'Active',
        department: 'Executive Ops',
        joinedAt: '2025-02-10',
      },
      {
        id: 'globex-u2',
        name: 'Priya Nair',
        email: 'manager@globex.com',
        role: 'Manager',
        status: 'Active',
        department: 'Freight & Routing',
        joinedAt: '2025-04-18',
      },
      {
        id: 'globex-u3',
        name: 'Lucas Weber',
        email: 'viewer@globex.com',
        role: 'Viewer',
        status: 'Active',
        department: 'Risk & Audit',
        joinedAt: '2025-06-03',
      },
      {
        id: 'globex-u4',
        name: 'Sofia Alvarez',
        email: 'sofia.alvarez@globex.com',
        role: 'Manager',
        status: 'Active',
        department: 'EMEA Hubs',
        joinedAt: '2025-08-22',
      },
    ];
  }

  return [
    {
      id: 'acme-u1',
      name: 'Maya Chen',
      email: 'admin@acme.com',
      role: 'Admin',
      status: 'Active',
      department: 'Platform',
      joinedAt: '2025-01-15',
    },
    {
      id: 'acme-u2',
      name: 'Liam Rivera',
      email: 'manager@acme.com',
      role: 'Manager',
      status: 'Active',
      department: 'Core Product',
      joinedAt: '2025-03-04',
    },
    {
      id: 'acme-u3',
      name: 'Noah Patel',
      email: 'viewer@acme.com',
      role: 'Viewer',
      status: 'Active',
      department: 'Analytics',
      joinedAt: '2025-05-19',
    },
    {
      id: 'acme-u4',
      name: 'Elena Vance',
      email: 'elena.vance@acme.com',
      role: 'Manager',
      status: 'Active',
      department: 'Design Systems',
      joinedAt: '2025-07-11',
    },
  ];
}

function getSeedTasks(tenantSlug) {
  if (tenantSlug === 'globex') {
    return [
      {
        id: 'globex-t1',
        title: 'Audit Singapore port customs SLA',
        description: 'Review Q4 clearance latency across Tier-1 maritime carriers and publish mitigation notes.',
        status: 'todo',
        priority: 'High',
        assigneeId: 'globex-u2',
        dueDate: relativeDate(-2),
        tags: ['Customs', 'APAC'],
        createdAt: hoursAgoIso(72),
      },
      {
        id: 'globex-t2',
        title: 'Onboard Rotterdam cold-chain hub',
        description: 'Finalize warehouse API credentials and verify temperature telemetry webhook alerts.',
        status: 'in_progress',
        priority: 'High',
        assigneeId: 'globex-u4',
        dueDate: relativeDate(1),
        tags: ['EMEA', 'Telemetry'],
        createdAt: hoursAgoIso(60),
      },
      {
        id: 'globex-t3',
        title: 'Renew carrier insurance certificates',
        description: 'Collect updated liability PDFs from regional trucking partners before renewal cutoff.',
        status: 'todo',
        priority: 'Medium',
        assigneeId: 'globex-u3',
        dueDate: relativeDate(4),
        tags: ['Compliance'],
        createdAt: hoursAgoIso(48),
      },
      {
        id: 'globex-t4',
        title: 'Deploy fleet GPS firmware v3.4',
        description: 'Roll out battery-saving ping intervals across 420 North American long-haul units.',
        status: 'in_progress',
        priority: 'Medium',
        assigneeId: 'globex-u1',
        dueDate: relativeDate(2),
        tags: ['Fleet', 'Hardware'],
        createdAt: hoursAgoIso(36),
      },
      {
        id: 'globex-t5',
        title: 'Calibrate fuel surcharge matrix',
        description: 'Update automated billing multipliers for Q1 diesel index thresholds.',
        status: 'done',
        priority: 'Low',
        assigneeId: 'globex-u2',
        dueDate: relativeDate(-4),
        tags: ['Billing'],
        createdAt: hoursAgoIso(110),
      },
      {
        id: 'globex-t6',
        title: 'Standardize hazardous freight manifests',
        description: 'Ensure IMDG codes map cleanly in the customs EDI export pipeline.',
        status: 'todo',
        priority: 'High',
        assigneeId: 'globex-u1',
        dueDate: relativeDate(-1),
        tags: ['Safety', 'EDI'],
        createdAt: hoursAgoIso(28),
      },
      {
        id: 'globex-t7',
        title: 'Quarterly supplier scorecard review',
        description: 'Compile on-time arrival metrics for top 15 container partners.',
        status: 'done',
        priority: 'Medium',
        assigneeId: 'globex-u4',
        dueDate: relativeDate(-3),
        tags: ['Vendors'],
        createdAt: hoursAgoIso(96),
      },
      {
        id: 'globex-t8',
        title: 'Archive legacy dispatch spreadsheets',
        description: 'Migrate remaining regional manifests from CSV archives into TenantOS.',
        status: 'done',
        priority: 'Low',
        assigneeId: 'globex-u3',
        dueDate: relativeDate(-5),
        tags: ['Operations'],
        createdAt: hoursAgoIso(130),
      },
      {
        id: 'globex-t9',
        title: 'Test automated dock scheduling alerts',
        description: 'Simulate peak arrival windows at the Chicago distribution center.',
        status: 'in_progress',
        priority: 'Medium',
        assigneeId: 'globex-u2',
        dueDate: relativeDate(6),
        tags: ['Automation'],
        createdAt: hoursAgoIso(14),
      },
    ];
  }

  // Acme Corp realistic engineering & product tasks
  return [
    {
      id: 'acme-t1',
      title: 'Enforce strict JWT tenant claim check',
      description: 'Verify subdomain slug matches signed session token tenantId on all gateway endpoints.',
      status: 'in_progress',
      priority: 'High',
      assigneeId: 'acme-u1',
      dueDate: relativeDate(1),
      tags: ['Security', 'Auth'],
      createdAt: hoursAgoIso(52),
    },
    {
      id: 'acme-t2',
      title: 'Ship workspace theme token generator',
      description: 'Compute accessible hover and soft background tints dynamically from custom hex inputs.',
      status: 'done',
      priority: 'Medium',
      assigneeId: 'acme-u4',
      dueDate: relativeDate(-2),
      tags: ['Design', 'UI'],
      createdAt: hoursAgoIso(84),
    },
    {
      id: 'acme-t3',
      title: 'Resolve SSO SAML redirect loop',
      description: 'Investigate IdP relay state mismatch reported by two enterprise pilot accounts.',
      status: 'todo',
      priority: 'High',
      assigneeId: 'acme-u2',
      dueDate: relativeDate(-2),
      tags: ['SSO', 'Urgent'],
      createdAt: hoursAgoIso(65),
    },
    {
      id: 'acme-t4',
      title: 'Optimize Kanban drag-and-drop persistence',
      description: 'Debounce optimistic column updates and handle rollback gracefully on 403 errors.',
      status: 'in_progress',
      priority: 'Medium',
      assigneeId: 'acme-u2',
      dueDate: relativeDate(3),
      tags: ['Frontend'],
      createdAt: hoursAgoIso(32),
    },
    {
      id: 'acme-t5',
      title: 'Publish Q1 API rate-limit documentation',
      description: 'Document metered usage headers and retry-after semantics for developer portal.',
      status: 'todo',
      priority: 'Low',
      assigneeId: 'acme-u3',
      dueDate: relativeDate(7),
      tags: ['Docs', 'API'],
      createdAt: hoursAgoIso(24),
    },
    {
      id: 'acme-t6',
      title: 'Design metered billing usage widget',
      description: 'Create clean read-only quota progress card for workspace administrators.',
      status: 'done',
      priority: 'Medium',
      assigneeId: 'acme-u4',
      dueDate: relativeDate(-4),
      tags: ['Billing', 'UI'],
      createdAt: hoursAgoIso(120),
    },
    {
      id: 'acme-t7',
      title: 'Audit WCAG contrast in dark surfaces',
      description: 'Validate muted label legibility across cards, tables, and modal overlays.',
      status: 'todo',
      priority: 'Medium',
      assigneeId: 'acme-u4',
      dueDate: relativeDate(-1),
      tags: ['Accessibility'],
      createdAt: hoursAgoIso(40),
    },
    {
      id: 'acme-t8',
      title: 'Benchmark Postgres tenant row-level policies',
      description: 'Run pgbench load tests with 500 concurrent multi-tenant workspace queries.',
      status: 'in_progress',
      priority: 'High',
      assigneeId: 'acme-u1',
      dueDate: relativeDate(2),
      tags: ['Database', 'Scale'],
      createdAt: hoursAgoIso(18),
    },
    {
      id: 'acme-t9',
      title: 'Configure automated weekly digest emails',
      description: 'Send summary of overdue and completed sprint items every Monday at 08:00 UTC.',
      status: 'done',
      priority: 'Low',
      assigneeId: 'acme-u2',
      dueDate: relativeDate(-6),
      tags: ['Notifications'],
      createdAt: hoursAgoIso(145),
    },
  ];
}

function getSeedActivity(tenantSlug) {
  if (tenantSlug === 'globex') {
    return [
      {
        id: 'globex-a1',
        actor: 'Priya Nair',
        action: 'completed task',
        target: 'Calibrate fuel surcharge matrix',
        timestamp: hoursAgoIso(3),
      },
      {
        id: 'globex-a2',
        actor: 'Sofia Alvarez',
        action: 'moved to In Progress',
        target: 'Onboard Rotterdam cold-chain hub',
        timestamp: hoursAgoIso(6),
      },
      {
        id: 'globex-a3',
        actor: 'Marcus Sterling',
        action: 'updated priority on',
        target: 'Standardize hazardous freight manifests',
        timestamp: hoursAgoIso(12),
      },
      {
        id: 'globex-a4',
        actor: 'Lucas Weber',
        action: 'archived',
        target: 'Archive legacy dispatch spreadsheets',
        timestamp: hoursAgoIso(22),
      },
    ];
  }

  return [
    {
      id: 'acme-a1',
      actor: 'Elena Vance',
      action: 'completed task',
      target: 'Ship workspace theme token generator',
      timestamp: hoursAgoIso(2),
    },
    {
      id: 'acme-a2',
      actor: 'Maya Chen',
      action: 'started work on',
      target: 'Enforce strict JWT tenant claim check',
      timestamp: hoursAgoIso(5),
    },
    {
      id: 'acme-a3',
      actor: 'Liam Rivera',
      action: 'moved to In Progress',
      target: 'Optimize Kanban drag-and-drop persistence',
      timestamp: hoursAgoIso(9),
    },
    {
      id: 'acme-a4',
      actor: 'Maya Chen',
      action: 'benchmarked',
      target: 'Benchmark Postgres tenant row-level policies',
      timestamp: hoursAgoIso(16),
    },
  ];
}

function storageKey(tenantSlug, resource) {
  return `tenantos:${tenantSlug}:${resource}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function ensureTenantSeeded(tenantSlug) {
  if (!DEFAULT_TENANTS[tenantSlug]) return null;

  const brandingKey = storageKey(tenantSlug, 'branding');
  const tasksKey = storageKey(tenantSlug, 'tasks');
  const membersKey = storageKey(tenantSlug, 'members');
  const activityKey = storageKey(tenantSlug, 'activity');

  if (!readJson(brandingKey, null)) {
    writeJson(brandingKey, { ...DEFAULT_TENANTS[tenantSlug] });
  }
  if (!readJson(tasksKey, null)) {
    writeJson(tasksKey, getSeedTasks(tenantSlug));
  }
  if (!readJson(membersKey, null)) {
    writeJson(membersKey, getSeedMembers(tenantSlug));
  }
  if (!readJson(activityKey, null)) {
    writeJson(activityKey, getSeedActivity(tenantSlug));
  }

  return true;
}

export function readTenantBranding(tenantSlug) {
  ensureTenantSeeded(tenantSlug);
  return readJson(storageKey(tenantSlug, 'branding'), DEFAULT_TENANTS[tenantSlug] || null);
}

export function writeTenantBranding(tenantSlug, branding) {
  writeJson(storageKey(tenantSlug, 'branding'), branding);
}

export function readTenantTasks(tenantSlug) {
  ensureTenantSeeded(tenantSlug);
  return readJson(storageKey(tenantSlug, 'tasks'), []);
}

export function writeTenantTasks(tenantSlug, tasks) {
  writeJson(storageKey(tenantSlug, 'tasks'), tasks);
}

export function readTenantMembers(tenantSlug) {
  ensureTenantSeeded(tenantSlug);
  return readJson(storageKey(tenantSlug, 'members'), []);
}

export function writeTenantMembers(tenantSlug, members) {
  writeJson(storageKey(tenantSlug, 'members'), members);
}

export function readTenantActivity(tenantSlug) {
  ensureTenantSeeded(tenantSlug);
  return readJson(storageKey(tenantSlug, 'activity'), []);
}

export function appendTenantActivity(tenantSlug, entry) {
  const existing = readTenantActivity(tenantSlug);
  const next = [
    {
      id: `${tenantSlug}-act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...entry,
    },
    ...existing,
  ].slice(0, 12);
  writeJson(storageKey(tenantSlug, 'activity'), next);
  return next;
}
