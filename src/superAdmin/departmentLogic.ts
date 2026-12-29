import {
  Department,
  DepartmentTransferEntry,
  Designation,
  SARole,
  SAUser,
} from './types';

export const DEPARTMENT_CATEGORIES = [
  'Governance & IT',
  'Engineering & Design',
  'Field Operations & O&M',
  'Finance & Billing',
  'Quality & Liaison',
  'Supply Chain & Logistics',
  'SCADA & Monitoring',
] as const;

export const ENRICHED_DEFAULT_DEPARTMENTS: Record<string, Partial<Department>> = {
  'dep-it': {
    description: 'Central ERP administration, identity governance, cybersecurity and platform reliability.',
    category: 'Governance & IT',
    responsibleManager: 'Aishvarya S',
    headUserId: 'u-admin',
    zoneIds: ['ALL'],
    districtIds: ['ALL'],
    contactEmail: 'it.admin@enilsolar.org',
    contactPhone: '+91 44 2815 4401',
    location: 'Chennai HQ — Floor 4',
    createdAt: '2025-04-01',
    updatedAt: '2026-12-28',
    roleIds: ['role-sa', 'role-ceo'],
    roleResponsibilities: {
      'role-sa': 'User lifecycle, RBAC governance, org hierarchy & immutable audit monitoring',
      'role-ceo': 'Strategic platform visibility and executive governance',
    },
    accessScope: 'All Zones / Organisation-Wide',
    operationalRecordsCount: 18,
    enabled: true,
    activityLog: [
      { id: 'da-it-1', time: '2026-12-28 22:45', actor: 'Aishvarya S', action: 'Updated role-to-department governance mapping' },
    ],
  },
  'dep-eng': {
    description: 'Rooftop solar site engineering, PVsyst modeling, SLD drawings and structural BOM specs.',
    category: 'Engineering & Design',
    responsibleManager: 'Ramesh Krishnan',
    zoneIds: ['z-north', 'z-south', 'z-ap'],
    districtIds: ['dt-chn', 'dt-mdu', 'dt-vzg'],
    contactEmail: 'engineering@enilsolar.org',
    contactPhone: '+91 44 2815 4410',
    location: 'Chennai Technical Center',
    createdAt: '2025-04-12',
    updatedAt: '2026-12-20',
    roleIds: ['role-design', 'role-survey', 'role-pm'],
    roleResponsibilities: {
      'role-design': 'SLD preparation, inverter sizing & structural layouts',
      'role-survey': 'Rooftop survey logs & shading assessments',
    },
    accessScope: 'Assigned Zones & Active Solar Projects',
    operationalRecordsCount: 42,
    enabled: true,
    activityLog: [
      { id: 'da-eng-1', time: '2026-12-20 11:20', actor: 'Ramesh Krishnan', action: 'Added Survey Engineer role scope to department' },
    ],
  },
  'dep-ops': {
    description: 'End-to-end solar installation execution, district supervision, maintenance and field technicians.',
    category: 'Field Operations & O&M',
    responsibleManager: 'Karthik Subramanian',
    headUserId: 'u-rm1',
    zoneIds: ['z-north', 'z-south', 'z-ap'],
    districtIds: ['dt-chn', 'dt-vlr', 'dt-mdu', 'dt-vzg'],
    contactEmail: 'operations@enilsolar.org',
    contactPhone: '+91 44 2815 4425',
    location: 'Regional Hub — Guindy & Madurai',
    createdAt: '2025-04-15',
    updatedAt: '2026-12-26',
    roleIds: ['role-rm', 'role-dm', 'role-inst-sup', 'role-field', 'role-mc', 'role-sc'],
    roleResponsibilities: {
      'role-rm': 'Regional progress oversight, escalations & expense verification',
      'role-dm': 'District school monitoring & ticket verification',
      'role-field': 'On-site installation, fault troubleshooting & PM checklists',
    },
    accessScope: 'Assigned Zone / District / School Hierarchy',
    operationalRecordsCount: 114,
    enabled: true,
    activityLog: [
      { id: 'da-ops-1', time: '2026-12-26 15:00', actor: 'Aishvarya S', action: 'Mapped Madurai & Vellore districts under Field Ops' },
    ],
  },
  'dep-fin': {
    description: 'Project billing verification, contractor payouts, maintenance budgets and payment reconciliation.',
    category: 'Finance & Billing',
    responsibleManager: 'Deepa Lakshmi',
    headUserId: 'u-fin1',
    zoneIds: ['ALL'],
    districtIds: ['ALL'],
    contactEmail: 'finance@enilsolar.org',
    contactPhone: '+91 44 2815 4440',
    location: 'Chennai HQ — Floor 2',
    createdAt: '2025-05-01',
    updatedAt: '2026-12-18',
    roleIds: ['role-fin', 'role-proc'],
    roleResponsibilities: {
      'role-fin': 'Payment release only after Government Approval stage',
      'role-proc': 'PO commitments and vendor invoice tracking',
    },
    accessScope: 'All Financial Ledgers (Role-Gated)',
    operationalRecordsCount: 63,
    enabled: true,
    activityLog: [
      { id: 'da-fin-1', time: '2026-12-18 10:12', actor: 'Deepa Lakshmi', action: 'Verified FY26-27 billing workflow mapping' },
    ],
  },
  'dep-qa': {
    description: 'Quality clearance audits, grid testing, commissioning sign-offs and government nodal coordination.',
    category: 'Quality & Liaison',
    responsibleManager: 'Dr. Sundar V',
    headUserId: 'u-ce1',
    parentDepartmentId: 'dep-eng',
    zoneIds: ['z-north', 'z-south'],
    districtIds: ['dt-chn', 'dt-mdu'],
    contactEmail: 'quality@enilsolar.org',
    contactPhone: '+91 44 2815 4455',
    location: 'Chennai HQ — Floor 3',
    createdAt: '2025-05-10',
    updatedAt: '2026-12-27',
    roleIds: ['role-qa', 'role-ce', 'role-gov'],
    roleResponsibilities: {
      'role-qa': 'NCR management & quality inspection clearance',
      'role-ce': 'Authorised commissioning sign-off certificates',
      'role-gov': 'Government nodal handover acceptance',
    },
    accessScope: 'Assigned Schools & Commissioning Packages',
    operationalRecordsCount: 38,
    enabled: true,
    activityLog: [
      { id: 'da-qa-1', time: '2026-12-27 14:30', actor: 'Dr. Sundar V', action: 'Linked QA Liaison as child unit of Engineering' },
    ],
  },
};

export const EXTRA_SEED_DEPARTMENTS: Department[] = [
  {
    id: 'dep-log',
    code: 'DEP-LOG',
    name: 'Supply Chain & Logistics',
    head: '',
    description: 'Central warehouse coordination, dispatch planning, fleet logistics and spare-parts fulfillment.',
    category: 'Supply Chain & Logistics',
    parentDepartmentId: 'dep-ops',
    responsibleManager: 'Unassigned',
    zoneIds: ['z-north', 'z-south'],
    districtIds: ['dt-chn', 'dt-mdu'],
    contactEmail: 'logistics@enilsolar.org',
    contactPhone: '+91 44 2815 4460',
    location: 'Guindy Central Warehouse',
    createdAt: '2026-12-22',
    updatedAt: '2026-12-22',
    roleIds: ['role-proc', 'role-wm', 'role-log', 'role-drv'],
    roleResponsibilities: {
      'role-wm': 'GRN, batch tracking, spare parts issue & transfers',
      'role-log': 'Dispatch routes & consignment delivery tracking',
    },
    accessScope: 'Assigned Warehouses & Transfer Routes',
    operationalRecordsCount: 9,
    enabled: true,
    activityLog: [
      { id: 'da-log-1', time: '2026-12-22 09:30', actor: 'Aishvarya S', action: 'Registered department (pending Department Head assignment)' },
    ],
  },
  {
    id: 'dep-iot',
    code: 'DEP-IOT',
    name: 'SCADA & Legacy Telemetry',
    head: '',
    description: 'Legacy telemetry monitoring desk retained for archival reporting during SCADA transition.',
    category: 'SCADA & Monitoring',
    parentDepartmentId: 'dep-it',
    responsibleManager: 'Archival Review',
    zoneIds: ['z-ap'],
    districtIds: ['dt-vzg'],
    contactEmail: 'iot.legacy@enilsolar.org',
    contactPhone: '+91 44 2815 4488',
    location: 'Visakhapatnam Satellite Office',
    createdAt: '2025-08-14',
    updatedAt: '2026-12-10',
    roleIds: ['role-iot'],
    roleResponsibilities: {
      'role-iot': 'Read-only inverter telemetry & comm-loss triage',
    },
    accessScope: 'Read-Only Telemetry Feeds',
    operationalRecordsCount: 0,
    enabled: false,
    activityLog: [
      { id: 'da-iot-1', time: '2026-12-10 16:40', actor: 'Aishvarya S', action: 'Deactivated legacy desk pending consolidation' },
    ],
  },
];

export function enrichDepartmentsList(existing: Department[]): Department[] {
  const byId = new Map<string, Department>();
  for (const d of existing) {
    const patch = ENRICHED_DEFAULT_DEPARTMENTS[d.id] || {};
    byId.set(d.id, {
      ...patch,
      ...d,
      enabled: d.enabled ?? patch.enabled ?? true,
      description: d.description ?? patch.description ?? `${d.name} operational department`,
      category: d.category ?? patch.category ?? 'Field Operations & O&M',
      createdAt: d.createdAt ?? patch.createdAt ?? '2026-01-01',
      updatedAt: d.updatedAt ?? patch.updatedAt ?? '2026-12-28',
      roleIds: d.roleIds ?? patch.roleIds ?? [],
      roleResponsibilities: d.roleResponsibilities ?? patch.roleResponsibilities ?? {},
      zoneIds: d.zoneIds ?? patch.zoneIds ?? [],
      districtIds: d.districtIds ?? patch.districtIds ?? [],
      accessScope: d.accessScope ?? patch.accessScope ?? 'Assigned Units Only',
      activityLog: d.activityLog ?? patch.activityLog ?? [],
    });
  }
  for (const extra of EXTRA_SEED_DEPARTMENTS) {
    if (!byId.has(extra.id) && !existing.some((e) => e.code.toUpperCase() === extra.code.toUpperCase())) {
      byId.set(extra.id, extra);
    }
  }
  return Array.from(byId.values());
}

export function computeDepartmentDashboard(
  departments: Department[],
  users: SAUser[]
) {
  const active = departments.filter((d) => d.enabled !== false).length;
  const inactive = departments.length - active;
  const withoutHead = departments.filter((d) => !d.head || !d.head.trim() || d.head === 'Unassigned' || d.head === 'TBD').length;
  const totalEmployees = users.filter((u) => departments.some((d) => d.id === u.departmentId)).length;
  const recentlyCreated = [...departments]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 4);
  const recentlyModified = [...departments]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 4);

  return {
    total: departments.length,
    active,
    inactive,
    totalEmployees,
    withoutHead,
    recentlyCreated,
    recentlyModified,
  };
}

export function validateDepartmentInput(
  input: { name: string; code: string; parentDepartmentId?: string },
  existing: Department[],
  editingId?: string
): { valid: boolean; error?: string } {
  const name = input.name.trim();
  const code = input.code.trim().toUpperCase();
  if (!name) return { valid: false, error: 'Department name is required.' };
  if (!code || code.length < 3) return { valid: false, error: 'Unique department code (min 3 chars) is required.' };

  const dupCode = existing.find((d) => d.code.toUpperCase() === code && d.id !== editingId);
  if (dupCode) return { valid: false, error: `Department code "${code}" is already used by ${dupCode.name}.` };

  if (editingId && input.parentDepartmentId) {
    if (input.parentDepartmentId === editingId) {
      return { valid: false, error: 'A department cannot be its own parent department.' };
    }
    // Check circular ancestry
    let cursor = input.parentDepartmentId;
    const seen = new Set<string>([editingId]);
    while (cursor) {
      if (seen.has(cursor)) {
        return { valid: false, error: 'Circular parent-child department hierarchy is not allowed.' };
      }
      seen.add(cursor);
      const node = existing.find((d) => d.id === cursor);
      cursor = node?.parentDepartmentId || '';
    }
  }

  return { valid: true };
}

export function canDeleteDepartment(
  dept: Department,
  users: SAUser[],
  designations: Designation[],
  allDepts: Department[]
): { allowed: boolean; reason?: string } {
  const empCount = users.filter((u) => u.departmentId === dept.id).length;
  if (empCount > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${dept.name}" — ${empCount} employee(s) are assigned. Deactivate or reassign them first.`,
    };
  }
  const desigCount = designations.filter((d) => d.departmentId === dept.id).length;
  if (desigCount > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${dept.name}" — ${desigCount} designation(s) are mapped. Reassign or deactivate instead.`,
    };
  }
  const childCount = allDepts.filter((d) => d.parentDepartmentId === dept.id).length;
  if (childCount > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${dept.name}" — ${childCount} child department(s) report to it.`,
    };
  }
  if ((dept.operationalRecordsCount || 0) > 0) {
    return {
      allowed: false,
      reason: `Cannot delete "${dept.name}" — ${dept.operationalRecordsCount} operational record(s) exist. Use deactivation to preserve audit integrity.`,
    };
  }
  return { allowed: true };
}

export function filterSortPaginateDepartments(
  departments: Department[],
  users: SAUser[],
  opts: {
    search?: string;
    status?: 'all' | 'active' | 'inactive';
    category?: string;
    zoneId?: string;
    missingHeadOnly?: boolean;
    sortBy?: 'name' | 'code' | 'employeeCount' | 'createdAt' | 'updatedAt';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }
) {
  const q = (opts.search || '').trim().toLowerCase();
  const filtered = departments.filter((d) => {
    const matchQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      (d.head || '').toLowerCase().includes(q) ||
      (d.location || '').toLowerCase().includes(q) ||
      (d.contactEmail || '').toLowerCase().includes(q);
    const active = d.enabled !== false;
    const matchStatus =
      !opts.status || opts.status === 'all' || (opts.status === 'active' ? active : !active);
    const matchCat = !opts.category || opts.category === 'all' || d.category === opts.category;
    const matchZone =
      !opts.zoneId ||
      opts.zoneId === 'all' ||
      (d.zoneIds || []).includes('ALL') ||
      (d.zoneIds || []).includes(opts.zoneId);
    const matchHead = !opts.missingHeadOnly || !d.head || !d.head.trim() || d.head === 'Unassigned' || d.head === 'TBD';
    return matchQ && matchStatus && matchCat && matchZone && matchHead;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const sortBy = opts.sortBy || 'name';
  const empCounts = new Map<string, number>();
  for (const d of departments) {
    empCounts.set(d.id, users.filter((u) => u.departmentId === d.id).length);
  }

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'employeeCount') return ((empCounts.get(a.id) || 0) - (empCounts.get(b.id) || 0)) * dir;
    return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
  });

  const pageSize = opts.pageSize || 5;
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

export function transferEmployeeDepartment(
  user: SAUser,
  toDepartmentId: string,
  reason: string,
  actor: string
): { allowed: boolean; error?: string; updatedUser?: SAUser; entry?: DepartmentTransferEntry } {
  if (user.departmentId === toDepartmentId) {
    return { allowed: false, error: 'Employee is already assigned to the selected department.' };
  }
  const cleanReason = reason.trim();
  if (cleanReason.length < 4) {
    return { allowed: false, error: 'A transfer reason (minimum 4 characters) is mandatory.' };
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const entry: DepartmentTransferEntry = {
    id: `dtr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: user.id,
    userName: user.name,
    empId: user.empId,
    fromDepartmentId: user.departmentId,
    toDepartmentId,
    reason: cleanReason,
    actor,
    time: now,
  };
  return {
    allowed: true,
    // Intentionally never modifies roleId or permissionOverrides!
    updatedUser: {
      ...user,
      departmentId: toDepartmentId,
      activityLog: [
        { id: `al-${Date.now()}`, time: now, action: `Transferred department (${cleanReason}) — Role & permissions unchanged` },
        ...user.activityLog,
      ],
    },
    entry,
  };
}

export type DeptReportType =
  | 'employee_count'
  | 'status_report'
  | 'head_report'
  | 'role_distribution'
  | 'transfer_history'
  | 'activity_report';

export function buildDepartmentReportCsv(
  type: DeptReportType,
  departments: Department[],
  users: SAUser[],
  roles: SARole[],
  designations: Designation[],
  transfers: DepartmentTransferEntry[]
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name || id;
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name || id;

  if (type === 'employee_count') {
    const rows = departments.map((d) => [
      d.code,
      d.name,
      d.category || '',
      users.filter((u) => u.departmentId === d.id).length,
      designations.filter((dg) => dg.departmentId === d.id).length,
      d.enabled === false ? 'Inactive' : 'Active',
    ]);
    return [['Code', 'Department', 'Category', 'Employees', 'Designations', 'Status'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'status_report') {
    const rows = departments.map((d) => [d.code, d.name, d.enabled === false ? 'Inactive' : 'Active', d.createdAt || '', d.updatedAt || '', d.location || '']);
    return [['Code', 'Department', 'Status', 'Created', 'Updated', 'Location'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'head_report') {
    const rows = departments.map((d) => [d.code, d.name, d.head || 'UNASSIGNED', d.responsibleManager || '', d.contactEmail || '', d.contactPhone || '']);
    return [['Code', 'Department', 'Department Head', 'Responsible Manager', 'Email', 'Phone'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'role_distribution') {
    const rows: unknown[][] = [];
    for (const d of departments) {
      for (const rId of d.roleIds || []) {
        rows.push([d.code, d.name, roleName(rId), users.filter((u) => u.departmentId === d.id && u.roleId === rId).length, d.roleResponsibilities?.[rId] || '']);
      }
    }
    return [['Code', 'Department', 'Mapped Role', 'Assigned Users', 'Responsibility'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'transfer_history') {
    const rows = transfers.map((t) => [t.time, t.empId, t.userName, deptName(t.fromDepartmentId), deptName(t.toDepartmentId), t.reason, t.actor]);
    return [['Time', 'Emp ID', 'Employee', 'From Dept', 'To Dept', 'Reason', 'Actor'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  const rows: unknown[][] = [];
  for (const d of departments) {
    for (const a of d.activityLog || []) {
      rows.push([a.time, d.code, d.name, a.actor, a.action]);
    }
  }
  return [['Time', 'Code', 'Department', 'Actor', 'Action'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
}
