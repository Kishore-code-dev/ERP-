import { DmPermissionConfig, DmProject } from './types';

export const DM_PERM_STORAGE_KEY = 'enil_dm_perms_v1';
export const DM_STATE_STORAGE_KEY = 'enil_dm_state_v1';

export const DEFAULT_DM_PERMISSIONS: DmPermissionConfig = {
  roleCode: 'DISTRICT_MANAGER',
  assignmentType: 'permanent',
  expiryDate: '2027-12-31',
  assignedDistrict: 'Madurai',
  assignedSchools: ['Model Govt. HSS, Tallakulam', 'Govt. Boys HSS, Melur'],
  actions: {
    view: true,
    create: true,
    edit: true,
    delete: false,
    approve: false,
    reject: true,
    verify: true,
    export: true,
  },
  additional: {
    accessOutsideDistrict: false,
    viewConfidentialFinancials: false,
    modifyInstallationRecords: false,
    manageContractorInfo: false,
    approveAdditionalMilestones: false,
    approveExpenseSubmissions: false,
    approveBills: false,
    accessProcurementSuppliers: false,
    viewDetailedWorkforce: true,
    accessAdditionalFinancialReports: false,
    manageAdditionalSchools: false,
  },
  changeHistory: [
    {
      id: 'DMPH-1',
      timestamp: '2026-12-28 23:48',
      changedBy: 'Aishvarya S (SUPER_ADMIN)',
      detail: 'Initialized default District Manager permissions (Madurai).',
    },
  ],
};

export function loadDmPermissions(): DmPermissionConfig {
  try {
    const raw = localStorage.getItem(DM_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_DM_PERMISSIONS;
}

export function saveDmPermissions(cfg: DmPermissionConfig): void {
  try {
    localStorage.setItem(DM_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function filterDmProjects(
  projects: DmProject[],
  perms: DmPermissionConfig
): DmProject[] {
  if (perms.additional.accessOutsideDistrict) return projects;
  return projects.filter(
    (p) => p.district.toLowerCase() === perms.assignedDistrict.toLowerCase()
  );
}

export function canVerifyDistrictRecord(
  submittedBy: string,
  actorName: string,
  currentStatus: string,
  perms: DmPermissionConfig
): { allowed: boolean; error?: string } {
  if (currentStatus === 'RM Approved' || currentStatus === 'Govt Approved') {
    return {
      allowed: false,
      error: 'Regional/Government-approved records are locked and cannot be altered.',
    };
  }
  if (submittedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Self-approval is strictly blocked.' };
  }
  if (!perms.actions.verify) {
    return { allowed: false, error: 'Verify permission is disabled by Super Admin.' };
  }
  return { allowed: true };
}

export function buildDmReportCsv(projects: DmProject[], includeFinancials: boolean): string {
  const headers = [
    'Code',
    'School',
    'District',
    'Capacity kW',
    'Status',
    'Progress %',
    'Commissioning',
    'Handover',
    ...(includeFinancials ? ['Budget INR', 'Actual INR'] : []),
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = projects.map((p) =>
    [
      p.code,
      p.schoolName,
      p.district,
      p.capacityKw,
      p.status,
      p.progressPct,
      p.commissioning,
      p.handover,
      ...(includeFinancials ? [p.budgetINR, p.actualINR] : []),
    ]
      .map(esc)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
