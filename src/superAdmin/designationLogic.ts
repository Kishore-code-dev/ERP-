import {
  Department,
  Designation,
  DesignationHistoryEntry,
  SARole,
  SAUser,
} from './types';

export const DESIGNATION_CATEGORIES = [
  'Executive Leadership',
  'Platform Governance',
  'Regional & District Management',
  'Project Management',
  'Engineering & Technical',
  'Quality & Commissioning',
  'Field Operations',
  'Finance & Commercial',
  'Archival / Legacy',
] as const;

export const EMPLOYMENT_CATEGORIES = [
  'Full-Time',
  'Contract',
  'Consultant',
  'Government Liaison',
  'Third-Party Vendor',
] as const;

export const DESIGNATION_LEVELS = [
  'L0 - Executive',
  'L1 - System',
  'L2 - Zone',
  'L2 - Finance',
  'L3 - District',
  'L3 - Project',
  'L3 - Technical',
  'L4 - Engineering',
  'L4 - Field',
  'L5 - Support',
] as const;

export const ENRICHED_DEFAULT_DESIGNATIONS: Record<string, Partial<Designation>> = {
  'dg-sa': {
    description: 'Leads platform administration, user lifecycle governance, RBAC hygiene, and immutable audit monitoring.',
    category: 'Platform Governance',
    reportingDesignationId: 'dg-ceo',
    reportingAuthority: 'CEO / Director',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Maintain portal uptime, enforce role separation, review access requests, and protect audit logs.',
    createdAt: '2025-04-01',
    updatedAt: '2026-12-28',
    suggestedRoleIds: ['role-sa'],
    accessRecommendations: 'Assign SUPER_ADMIN only after executive approval; never bundle business approval permissions.',
    roleResponsibilities: {
      'role-sa': 'User registration, RBAC configuration, hierarchy management & read-only audit oversight',
    },
    historicalRecordsCount: 12,
    enabled: true,
    activityLog: [
      { id: 'dga-sa-1', time: '2026-12-28 21:00', actor: 'Aishvarya S', action: 'Verified role suggestion boundary (no auto-grant)' },
    ],
  },
  'dg-rm': {
    description: 'Accountable for regional solar deployment, district performance, escalations, and zone-level governance.',
    category: 'Regional & District Management',
    reportingDesignationId: 'dg-ceo',
    reportingAuthority: 'CEO / Director',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Monitor regional projects, oversee District Managers, review escalations, and verify maintenance budgets.',
    createdAt: '2025-04-10',
    updatedAt: '2026-12-26',
    suggestedRoleIds: ['role-rm'],
    accessRecommendations: 'Restrict data scope to assigned region/zone only.',
    roleResponsibilities: {
      'role-rm': 'Zone progress tracking, contractor oversight & regional escalation management',
    },
    historicalRecordsCount: 28,
    enabled: true,
    activityLog: [
      { id: 'dga-rm-1', time: '2026-12-26 15:20', actor: 'Aishvarya S', action: 'Mapped reporting line under CEO / Director' },
    ],
  },
  'dg-dm': {
    description: 'Supervises assigned district schools, project milestones, field inspections, and district maintenance tickets.',
    category: 'Regional & District Management',
    reportingDesignationId: 'dg-rm',
    reportingAuthority: 'Regional Manager',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Coordinate school onboarding, verify district work progress, and escalate blocked sites.',
    createdAt: '2025-04-14',
    updatedAt: '2026-12-24',
    suggestedRoleIds: ['role-dm'],
    accessRecommendations: 'Scope access strictly to assigned district schools.',
    roleResponsibilities: {
      'role-dm': 'District tracking, ticket assignment & maintenance bill verification',
    },
    historicalRecordsCount: 19,
    enabled: true,
    activityLog: [
      { id: 'dga-dm-1', time: '2026-12-24 10:10', actor: 'Aishvarya S', action: 'Linked reporting designation to Regional Manager' },
    ],
  },
  'dg-ce': {
    description: 'Authorised technical signatory responsible for solar plant testing, grid sync validation, and commissioning.',
    category: 'Quality & Commissioning',
    reportingDesignationId: 'dg-ceo',
    reportingAuthority: 'CEO / Director',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Conduct IV curve verification, safety audits, and issue formal commissioning certificates.',
    createdAt: '2025-05-05',
    updatedAt: '2026-12-27',
    suggestedRoleIds: ['role-ce', 'role-qa'],
    accessRecommendations: 'Independent technical sign-off role; maintain separation from billing approvals.',
    roleResponsibilities: {
      'role-ce': 'Grid testing, safety clearance & commissioning approval',
      'role-qa': 'Quality audit checklist review & NCR disposition',
    },
    historicalRecordsCount: 34,
    enabled: true,
    activityLog: [
      { id: 'dga-ce-1', time: '2026-12-27 14:40', actor: 'Dr. Sundar V', action: 'Updated multi-role suggestion (Commissioning & QA)' },
    ],
  },
  'dg-fc': {
    description: 'Controls project budgets, billing verification, contractor milestone payouts, and payment reconciliation.',
    category: 'Finance & Commercial',
    reportingDesignationId: 'dg-ceo',
    reportingAuthority: 'CEO / Director',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Audit invoices, approve eligible payouts after government acceptance, and manage financial compliance.',
    createdAt: '2025-05-08',
    updatedAt: '2026-12-19',
    suggestedRoleIds: ['role-fin', 'role-proc'],
    accessRecommendations: 'Strictly segregated from Super Admin and field record creation.',
    roleResponsibilities: {
      'role-fin': 'Financial reconciliation & post-acceptance payment approval',
    },
    historicalRecordsCount: 22,
    enabled: true,
    activityLog: [
      { id: 'dga-fc-1', time: '2026-12-19 16:05', actor: 'Deepa Lakshmi', action: 'Confirmed separation-of-duties note' },
    ],
  },
  'dg-se': {
    description: 'Executes on-site solar installation checks, preventive maintenance, fault troubleshooting, and field logging.',
    category: 'Field Operations',
    reportingDesignationId: 'dg-pe',
    reportingAuthority: 'Project Engineer',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Attend assigned site visits, execute checklists, upload photographic evidence, and close field repairs.',
    createdAt: '2025-05-12',
    updatedAt: '2026-12-21',
    suggestedRoleIds: ['role-field'],
    accessRecommendations: 'Restrict to assigned schools and active work orders.',
    roleResponsibilities: {
      'role-field': 'On-site inspection, troubleshooting & checklist submission',
    },
    historicalRecordsCount: 41,
    enabled: true,
    activityLog: [
      { id: 'dga-se-1', time: '2026-12-21 11:30', actor: 'Aishvarya S', action: 'Nested Field Maintenance Engineer under Project Engineer' },
    ],
  },
};

export const EXTRA_SEED_DESIGNATIONS: Designation[] = [
  {
    id: 'dg-ceo',
    code: 'DES-00',
    name: 'CEO / Director',
    level: 'L0 - Executive',
    departmentId: 'dep-it',
    description: 'Apex executive leadership overseeing ENIL strategy, state solar partnerships, and overall organisational governance.',
    category: 'Executive Leadership',
    reportingAuthority: 'Board of Directors',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Strategic direction, programme governance, executive reporting, and policy oversight.',
    createdAt: '2025-04-01',
    updatedAt: '2026-12-15',
    suggestedRoleIds: ['role-ceo'],
    accessRecommendations: 'Executive read-only oversight; business approvals routed through delegated functional authorities.',
    roleResponsibilities: {
      'role-ceo': 'Organisation-wide executive visibility and governance oversight',
    },
    historicalRecordsCount: 5,
    enabled: true,
    activityLog: [
      { id: 'dga-ceo-1', time: '2026-12-15 09:00', actor: 'Aishvarya S', action: 'Established root designation for reporting hierarchy' },
    ],
  },
  {
    id: 'dg-pm',
    code: 'DES-07',
    name: 'Project Manager',
    level: 'L3 - Project',
    departmentId: 'dep-eng',
    description: 'Manages end-to-end solar project delivery schedules, dependencies, contractor milestones, and site readiness.',
    category: 'Project Management',
    reportingDesignationId: 'dg-dm',
    reportingAuthority: 'District Manager',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'WBS scheduling, task tracking, subcontractor coordination, and milestone reporting.',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-26',
    suggestedRoleIds: ['role-pm'],
    accessRecommendations: 'Grant project-scoped access for assigned school packages only.',
    roleResponsibilities: {
      'role-pm': 'Execution plan control, dependency tracking & milestone updates',
    },
    historicalRecordsCount: 4,
    enabled: true,
    activityLog: [
      { id: 'dga-pm-1', time: '2026-12-20 14:15', actor: 'Aishvarya S', action: 'Registered Project Manager under District Manager' },
    ],
  },
  {
    id: 'dg-pe',
    code: 'DES-08',
    name: 'Project Engineer',
    level: 'L4 - Engineering',
    departmentId: 'dep-eng',
    description: 'Translates engineering drawings to site execution and supervises Field Maintenance Engineers on technical quality.',
    category: 'Engineering & Technical',
    reportingDesignationId: 'dg-pm',
    reportingAuthority: 'Project Manager',
    employmentCategory: 'Full-Time',
    responsibilityDescription: 'Technical site supervision, BOQ verification, drawing compliance, and field team mentoring.',
    createdAt: '2026-12-22',
    updatedAt: '2026-12-25',
    suggestedRoleIds: ['role-design', 'role-inst-sup'],
    accessRecommendations: 'Grant engineering view/submit rights for assigned sites only.',
    roleResponsibilities: {
      'role-design': 'SLD compliance checks & minor layout revisions',
      'role-inst-sup': 'On-site installation verification & safety briefings',
    },
    historicalRecordsCount: 2,
    enabled: true,
    activityLog: [
      { id: 'dga-pe-1', time: '2026-12-22 10:00', actor: 'Aishvarya S', action: 'Registered Project Engineer reporting to Project Manager' },
    ],
  },
  {
    id: 'dg-leg',
    code: 'DES-09',
    name: 'Legacy Telemetry Operator',
    level: 'L5 - Support',
    departmentId: 'dep-iot',
    description: 'Decommissioned designation previously assigned to legacy SCADA monitoring desks.',
    category: 'Archival / Legacy',
    reportingDesignationId: 'dg-sa',
    reportingAuthority: 'Super Administrator',
    employmentCategory: 'Contract',
    responsibilityDescription: 'Historical read-only telemetry shift monitoring (phased out).',
    createdAt: '2025-08-20',
    updatedAt: '2026-12-10',
    suggestedRoleIds: ['role-iot'],
    accessRecommendations: 'Inactive designation — do not suggest for new hires.',
    roleResponsibilities: {
      'role-iot': 'Legacy read-only monitoring feeds',
    },
    historicalRecordsCount: 0,
    enabled: false,
    activityLog: [
      { id: 'dga-leg-1', time: '2026-12-10 17:00', actor: 'Aishvarya S', action: 'Deactivated legacy designation pending archival cleanup' },
    ],
  },
];

export function enrichDesignationsList(existing: Designation[]): Designation[] {
  const byId = new Map<string, Designation>();
  for (const d of existing) {
    const patch = ENRICHED_DEFAULT_DESIGNATIONS[d.id] || {};
    byId.set(d.id, {
      ...patch,
      ...d,
      enabled: d.enabled ?? patch.enabled ?? true,
      description: d.description ?? patch.description ?? `${d.name} organisational designation`,
      category: d.category ?? patch.category ?? 'Field Operations',
      reportingDesignationId: d.reportingDesignationId ?? patch.reportingDesignationId,
      reportingAuthority: d.reportingAuthority ?? patch.reportingAuthority ?? '',
      employmentCategory: d.employmentCategory ?? patch.employmentCategory ?? 'Full-Time',
      responsibilityDescription: d.responsibilityDescription ?? patch.responsibilityDescription ?? '',
      createdAt: d.createdAt ?? patch.createdAt ?? '2026-01-01',
      updatedAt: d.updatedAt ?? patch.updatedAt ?? '2026-12-28',
      suggestedRoleIds: d.suggestedRoleIds ?? patch.suggestedRoleIds ?? [],
      accessRecommendations: d.accessRecommendations ?? patch.accessRecommendations ?? 'Controlled solely via RBAC & Permission Matrix.',
      roleResponsibilities: d.roleResponsibilities ?? patch.roleResponsibilities ?? {},
      historicalRecordsCount: d.historicalRecordsCount ?? patch.historicalRecordsCount ?? 0,
      activityLog: d.activityLog ?? patch.activityLog ?? [],
    });
  }
  for (const extra of EXTRA_SEED_DESIGNATIONS) {
    if (!byId.has(extra.id) && !existing.some((e) => e.code.toUpperCase() === extra.code.toUpperCase())) {
      byId.set(extra.id, extra);
    }
  }
  return Array.from(byId.values());
}

export function computeDesignationDashboard(
  designations: Designation[],
  users: SAUser[],
  departments: Department[]
) {
  const active = designations.filter((d) => d.enabled !== false).length;
  const inactive = designations.length - active;
  const totalEmployees = users.filter((u) => designations.some((d) => d.id === u.designationId)).length;
  const unassignedDesignations = designations.filter(
    (d) => !users.some((u) => u.designationId === d.id)
  ).length;

  const byDepartment = departments
    .map((dept) => {
      const items = designations.filter((d) => d.departmentId === dept.id);
      return {
        departmentId: dept.id,
        departmentCode: dept.code,
        departmentName: dept.name,
        count: items.length,
        activeCount: items.filter((i) => i.enabled !== false).length,
      };
    })
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  const recentlyCreated = [...designations]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 4);

  const recentlyModified = [...designations]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 4);

  return {
    total: designations.length,
    active,
    inactive,
    totalEmployees,
    unassignedDesignations,
    byDepartment,
    recentlyCreated,
    recentlyModified,
  };
}

export function validateDesignationInput(
  input: { name: string; code: string; departmentId: string; reportingDesignationId?: string },
  existing: Designation[],
  editingId?: string
): { valid: boolean; error?: string } {
  const name = input.name.trim();
  const code = input.code.trim().toUpperCase();
  if (!name) return { valid: false, error: 'Designation name is required.' };
  if (!code || code.length < 3) return { valid: false, error: 'Unique designation code (min 3 characters) is required.' };
  if (!input.departmentId) return { valid: false, error: 'Associated department is required.' };

  const dup = existing.find((d) => d.code.toUpperCase() === code && d.id !== editingId);
  if (dup) return { valid: false, error: `Designation code "${code}" is already assigned to ${dup.name}.` };

  if (editingId && input.reportingDesignationId) {
    if (input.reportingDesignationId === editingId) {
      return { valid: false, error: 'A designation cannot report to itself.' };
    }
    let cursor = input.reportingDesignationId;
    const seen = new Set<string>([editingId]);
    while (cursor) {
      if (seen.has(cursor)) {
        return { valid: false, error: 'Circular reporting hierarchy is not allowed.' };
      }
      seen.add(cursor);
      const parent = existing.find((d) => d.id === cursor);
      cursor = parent?.reportingDesignationId || '';
    }
  }

  return { valid: true };
}

export function canDeleteDesignation(
  desig: Designation,
  users: SAUser[],
  allDesignations: Designation[]
): { allowed: boolean; reason?: string } {
  const empCount = users.filter((u) => u.designationId === desig.id).length;
  if (empCount > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${desig.name}" — ${empCount} employee(s) currently hold this designation. Reassign or deactivate instead.`,
    };
  }
  const childCount = allDesignations.filter((d) => d.reportingDesignationId === desig.id).length;
  if (childCount > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${desig.name}" — ${childCount} subordinate designation(s) report to it.`,
    };
  }
  if ((desig.historicalRecordsCount || 0) > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${desig.name}" — ${desig.historicalRecordsCount} historical record(s) reference it. Use controlled deactivation to preserve audit integrity.`,
    };
  }
  return { allowed: true };
}

export function filterSortPaginateDesignations(
  designations: Designation[],
  users: SAUser[],
  departments: Department[],
  opts: {
    search?: string;
    status?: 'all' | 'active' | 'inactive';
    departmentId?: string;
    category?: string;
    level?: string;
    unassignedOnly?: boolean;
    sortBy?: 'name' | 'code' | 'level' | 'employeeCount' | 'createdAt' | 'updatedAt';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }
) {
  const q = (opts.search || '').trim().toLowerCase();
  const deptMap = new Map(departments.map((d) => [d.id, d.name]));
  const empCounts = new Map<string, number>();
  for (const d of designations) {
    empCounts.set(d.id, users.filter((u) => u.designationId === d.id).length);
  }

  const filtered = designations.filter((d) => {
    const deptName = deptMap.get(d.departmentId) || '';
    const matchQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.level.toLowerCase().includes(q) ||
      deptName.toLowerCase().includes(q) ||
      (d.reportingAuthority || '').toLowerCase().includes(q);
    const active = d.enabled !== false;
    const matchStatus = !opts.status || opts.status === 'all' || (opts.status === 'active' ? active : !active);
    const matchDept = !opts.departmentId || opts.departmentId === 'all' || d.departmentId === opts.departmentId;
    const matchCat = !opts.category || opts.category === 'all' || d.category === opts.category;
    const matchLevel = !opts.level || opts.level === 'all' || d.level === opts.level;
    const matchUnassigned = !opts.unassignedOnly || (empCounts.get(d.id) || 0) === 0;
    return matchQ && matchStatus && matchDept && matchCat && matchLevel && matchUnassigned;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const sortBy = opts.sortBy || 'name';
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'employeeCount') return ((empCounts.get(a.id) || 0) - (empCounts.get(b.id) || 0)) * dir;
    return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
  });

  const pageSize = opts.pageSize || 6;
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(1, opts.page || 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    rows: sorted.slice(start, start + pageSize),
    totalFiltered: sorted.length,
    page,
    pageSize,
    totalPages,
  };
}

export interface HierarchyNode {
  designation: Designation;
  employeeCount: number;
  children: HierarchyNode[];
}

export function buildDesignationHierarchyTree(
  designations: Designation[],
  users: SAUser[]
): HierarchyNode[] {
  const validIds = new Set(designations.map((d) => d.id));
  const childrenMap = new Map<string, Designation[]>();

  for (const d of designations) {
    const parentId = d.reportingDesignationId && validIds.has(d.reportingDesignationId) && d.reportingDesignationId !== d.id
      ? d.reportingDesignationId
      : '__ROOT__';
    const list = childrenMap.get(parentId) || [];
    list.push(d);
    childrenMap.set(parentId, list);
  }

  const buildNode = (d: Designation, seen: Set<string>): HierarchyNode => {
    const nextSeen = new Set(seen);
    nextSeen.add(d.id);
    const kids = (childrenMap.get(d.id) || [])
      .filter((k) => !nextSeen.has(k.id))
      .sort((a, b) => a.level.localeCompare(b.level) || a.name.localeCompare(b.name));
    return {
      designation: d,
      employeeCount: users.filter((u) => u.designationId === d.id).length,
      children: kids.map((k) => buildNode(k, nextSeen)),
    };
  };

  return (childrenMap.get('__ROOT__') || [])
    .sort((a, b) => a.level.localeCompare(b.level) || a.name.localeCompare(b.name))
    .map((root) => buildNode(root, new Set<string>()));
}

export function assignEmployeeDesignation(
  user: SAUser,
  toDesignationId: string,
  changeType: DesignationHistoryEntry['changeType'],
  reason: string,
  actor: string,
  departmentId?: string
): { allowed: boolean; error?: string; updatedUser?: SAUser; entry?: DesignationHistoryEntry } {
  const cleanReason = reason.trim();
  if (cleanReason.length < 4) {
    return { allowed: false, error: 'A clear reason (minimum 4 characters) is mandatory.' };
  }
  if (user.designationId === toDesignationId && (!departmentId || departmentId === user.departmentId)) {
    return { allowed: false, error: 'Employee already holds the selected designation.' };
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const entry: DesignationHistoryEntry = {
    id: `dgh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: user.id,
    userName: user.name,
    empId: user.empId,
    fromDesignationId: user.designationId,
    toDesignationId,
    changeType,
    reason: cleanReason,
    actor,
    time: now,
  };
  return {
    allowed: true,
    // Security invariant: never alters roleId or permissionOverrides!
    updatedUser: {
      ...user,
      designationId: toDesignationId,
      departmentId: departmentId || user.departmentId,
      activityLog: [
        {
          id: `al-${Date.now()}`,
          time: now,
          action: `${changeType} designation updated (${cleanReason}) — Role & permissions unchanged`,
        },
        ...user.activityLog,
      ],
    },
    entry,
  };
}

export type DesignationReportType =
  | 'dept_distribution'
  | 'employee_count'
  | 'reporting_hierarchy'
  | 'status_report'
  | 'employee_history'
  | 'role_mapping';

export function buildDesignationReportCsv(
  type: DesignationReportType,
  designations: Designation[],
  users: SAUser[],
  departments: Department[],
  roles: SARole[],
  history: DesignationHistoryEntry[]
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name || id;
  const desigName = (id?: string) => (id ? designations.find((d) => d.id === id)?.name || id : 'Top Level / None');
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name || id;

  if (type === 'dept_distribution') {
    const rows = departments.map((dept) => {
      const items = designations.filter((d) => d.departmentId === dept.id);
      return [
        dept.code,
        dept.name,
        items.length,
        items.filter((i) => i.enabled !== false).length,
        items.filter((i) => i.enabled === false).length,
      ];
    });
    return [['Dept Code', 'Department', 'Total Designations', 'Active', 'Inactive'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }
  if (type === 'employee_count') {
    const rows = designations.map((d) => [
      d.code,
      d.name,
      d.level,
      deptName(d.departmentId),
      users.filter((u) => u.designationId === d.id).length,
      d.enabled === false ? 'Inactive' : 'Active',
    ]);
    return [['Code', 'Designation', 'Level', 'Department', 'Assigned Employees', 'Status'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }
  if (type === 'reporting_hierarchy') {
    const rows = designations.map((d) => [
      d.code,
      d.name,
      d.level,
      deptName(d.departmentId),
      desigName(d.reportingDesignationId),
      d.reportingAuthority || '',
    ]);
    return [['Code', 'Designation', 'Level', 'Department', 'Reports To (Designation)', 'Reporting Authority'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }
  if (type === 'status_report') {
    const rows = designations.map((d) => [
      d.code,
      d.name,
      d.category || '',
      d.employmentCategory || '',
      d.enabled === false ? 'Inactive' : 'Active',
      d.createdAt || '',
      d.updatedAt || '',
    ]);
    return [['Code', 'Designation', 'Category', 'Employment Type', 'Status', 'Created', 'Updated'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }
  if (type === 'employee_history') {
    const rows = history.map((h) => [
      h.time,
      h.empId,
      h.userName,
      h.changeType,
      desigName(h.fromDesignationId),
      desigName(h.toDesignationId),
      h.reason,
      h.actor,
    ]);
    return [['Time', 'Emp ID', 'Employee', 'Change Type', 'From Designation', 'To Designation', 'Reason', 'Actor'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }
  const rows: unknown[][] = [];
  for (const d of designations) {
    for (const rId of d.suggestedRoleIds || []) {
      rows.push([
        d.code,
        d.name,
        roleName(rId),
        d.roleResponsibilities?.[rId] || '',
        d.accessRecommendations || '',
      ]);
    }
  }
  return [['Code', 'Designation', 'Suggested Role', 'Responsibility', 'Access Recommendation'], ...rows]
    .map((r) => r.map(esc).join(','))
    .join('\n');
}
