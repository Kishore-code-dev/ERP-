import {
  GovOfficialAccount,
  GovPermissionConfig,
  GovProject,
} from './types';

export const GOV_PERM_STORAGE_KEY = 'enil_gov_authority_perms_v1';
export const GOV_STATE_STORAGE_KEY = 'enil_gov_authority_state_v1';

export const DEFAULT_GOV_PERMISSIONS: GovPermissionConfig = {
  roleCode: 'GOV_AUTHORITY',
  assignmentType: 'permanent',
  expiryDate: '2027-12-31',
  assignedZones: ['Chennai & North Zone', 'Madurai & South Zone'],
  assignedDistricts: ['Chennai', 'Vellore', 'Madurai'],
  assignedSchools: ['SCH-CHN-001', 'SCH-VLR-014', 'SCH-MDU-008'],
  actions: {
    view: true,
    create: false,
    edit: false,
    delete: false,
    approve: true,
    reject: true,
    export: true,
  },
  additional: {
    viewInternalCosts: false,
    viewSalaryConfidential: false,
    modifyInstallationRecords: false,
    modifyTechnicalReadings: false,
    modifyContractorProcurement: false,
    modifyProjectExecutionData: false,
    approveInternalPayments: false,
    accessOutOfScopeProjects: false,
    accessAdditionalAdminReporting: false,
  },
  changeHistory: [
    {
      id: 'GPH-1',
      timestamp: '2026-12-28 18:00',
      changedBy: 'Aishvarya S (SUPER_ADMIN)',
      detail: 'Initialized default Government Authority permissions (restricted internal costs & edits).',
    },
  ],
};

export function loadGovPermissions(): GovPermissionConfig {
  try {
    const raw = localStorage.getItem(GOV_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_GOV_PERMISSIONS;
}

export function saveGovPermissions(cfg: GovPermissionConfig): void {
  try {
    localStorage.setItem(GOV_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function filterVisibleProjects(
  projects: GovProject[],
  perms: GovPermissionConfig
): GovProject[] {
  if (perms.additional.accessOutOfScopeProjects) {
    return projects;
  }
  return projects.filter(
    (p) =>
      perms.assignedDistricts.includes(p.district) ||
      perms.assignedSchools.includes(p.schoolId)
  );
}

export function authenticateGovOfficial(
  account: GovOfficialAccount,
  email: string,
  password: string
): { ok: boolean; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Enter both Official Email ID and Password.' };
  }
  if (cleanEmail === account.email.toLowerCase() && password === account.password) {
    return { ok: true };
  }
  return { ok: false, error: 'Invalid Government Authority credentials.' };
}

export function canDecideStage(
  project: GovProject,
  stage: 'handover' | 'acceptance',
  actorName: string,
  decision: 'Approved' | 'Rejected',
  perms: GovPermissionConfig
): { allowed: boolean; error?: string } {
  if (decision === 'Approved' && !perms.actions.approve) {
    return { allowed: false, error: 'Approve permission is disabled by Super Admin.' };
  }
  if (decision === 'Rejected' && !perms.actions.reject) {
    return { allowed: false, error: 'Reject permission is disabled by Super Admin.' };
  }
  if (stage === 'handover' && project.handoverStatus !== 'Pending Approval') {
    return { allowed: false, error: 'Handover decision is already recorded and locked.' };
  }
  if (stage === 'acceptance' && project.acceptanceStatus !== 'Pending Acceptance') {
    return { allowed: false, error: 'Acceptance decision is already recorded and locked.' };
  }
  if (project.contractor.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Self-approval is strictly prohibited.' };
  }
  return { allowed: true };
}

export function buildProjectsCsv(projects: GovProject[], includeCosts: boolean): string {
  const headers = [
    'Project Code',
    'School',
    'District',
    'Zone',
    'Capacity (kW)',
    'Installation Status',
    'Commissioning',
    'Handover',
    'Acceptance',
    'Progress %',
    ...(includeCosts ? ['Internal Cost (INR)'] : []),
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = projects.map((p) =>
    [
      p.code,
      p.schoolName,
      p.district,
      p.zone,
      p.capacityKw,
      p.installationStatus,
      p.commissioningStatus,
      p.handoverStatus,
      p.acceptanceStatus,
      p.progressPct,
      ...(includeCosts ? [p.internalCostINR] : []),
    ]
      .map(esc)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
