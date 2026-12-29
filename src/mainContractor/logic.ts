import { McPermissionConfig, McProject, McSubcontractor } from './types';

export const MC_PERM_STORAGE_KEY = 'enil_mc_perms_v1';
export const MC_STATE_STORAGE_KEY = 'enil_mc_state_v1';

export const DEFAULT_MC_PERMISSIONS: McPermissionConfig = {
  roleCode: 'MAIN_CONTRACTOR',
  assignmentType: 'permanent',
  expiryDate: '2027-12-31',
  assignedZones: ['Chennai & North Zone', 'Madurai & South Zone'],
  assignedProjects: ['SOL-CHN-001', 'SOL-VLR-014', 'SOL-MDU-008'],
  actions: {
    view: true,
    create: true,
    edit: true,
    delete: false,
    approve: true,
    reject: true,
    export: true,
  },
  additional: {
    viewInternalFinancials: false,
    manageContracts: false,
    accessProcurementSuppliers: true,
    createModifyPurchaseRequests: false,
    approveMaterialRequests: false,
    modifyExecutionRecords: true,
    approveInstallationMilestones: false,
    accessOutOfScopeAreas: false,
    viewConfidentialDocs: false,
    accessBillingPayments: true,
    approveAdditionalSubcontractorWork: false,
  },
  changeHistory: [
    {
      id: 'MPH-1',
      timestamp: '2026-12-28 20:00',
      changedBy: 'Aishvarya S (SUPER_ADMIN)',
      detail: 'Initialized default Main Contractor permissions.',
    },
  ],
};

export function loadMcPermissions(): McPermissionConfig {
  try {
    const raw = localStorage.getItem(MC_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_MC_PERMISSIONS;
}

export function saveMcPermissions(cfg: McPermissionConfig): void {
  try {
    localStorage.setItem(MC_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function filterMcProjects(
  projects: McProject[],
  perms: McPermissionConfig
): McProject[] {
  if (perms.additional.accessOutOfScopeAreas) return projects;
  return projects.filter((p) => perms.assignedProjects.includes(p.code));
}

export function canApproveSubcontractorSubmission(
  sub: McSubcontractor,
  actorName: string,
  perms: McPermissionConfig
): { allowed: boolean; error?: string } {
  if (!perms.actions.approve) {
    return { allowed: false, error: 'Approve permission is disabled by Super Admin.' };
  }
  if (sub.submissionStatus !== 'Pending Review') {
    return { allowed: false, error: 'Submission is already decided and locked in history.' };
  }
  if (sub.submittedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Self-approval is strictly blocked.' };
  }
  return { allowed: true };
}

export function buildMcReportCsv(projects: McProject[], includeFinancials: boolean): string {
  const headers = [
    'Code',
    'School',
    'District',
    'Capacity kW',
    'Status',
    'Progress %',
    'Deadline',
    ...(includeFinancials ? ['Contract Value INR'] : []),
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
      p.deadline,
      ...(includeFinancials ? [p.contractValueINR] : []),
    ]
      .map(esc)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
