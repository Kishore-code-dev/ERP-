import {
  SubEvidenceSubmission,
  SubPermissionConfig,
  SubProject,
} from './types';

export const SUB_PERM_STORAGE_KEY = 'enil_sub_perms_v1';
export const SUB_STATE_STORAGE_KEY = 'enil_sub_state_v1';

export const DEFAULT_SUB_PERMISSIONS: SubPermissionConfig = {
  roleCode: 'SUBCONTRACTOR',
  assignmentType: 'permanent',
  expiryDate: '2027-06-30',
  assignedProjects: ['SOL-CHN-001', 'SOL-MDU-008'],
  assignedSites: ['Academic Block A', 'Main Auditorium Roof'],
  actions: {
    view: true,
    create: true,
    edit: true,
    delete: false,
    submit: true,
    approve: false,
    reject: false,
    export: true,
  },
  additional: {
    accessAdditionalProjects: false,
    manageWorkforceRecords: true,
    modifySubmittedRecords: false,
    accessMaterialInventory: false,
    submitManageInvoices: true,
    viewContractFinancials: false,
    approveAssignedWork: false,
    manageAdditionalInstallation: false,
    accessAdditionalDocsReports: false,
  },
  changeHistory: [
    {
      id: 'SPH-1',
      timestamp: '2026-12-28 23:30',
      changedBy: 'Aishvarya S (SUPER_ADMIN)',
      detail: 'Initialized default Subcontractor permissions.',
    },
  ],
};

export function loadSubPermissions(): SubPermissionConfig {
  try {
    const raw = localStorage.getItem(SUB_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_SUB_PERMISSIONS;
}

export function saveSubPermissions(cfg: SubPermissionConfig): void {
  try {
    localStorage.setItem(SUB_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function filterSubProjects(
  projects: SubProject[],
  subcontractorName: string,
  perms: SubPermissionConfig
): SubProject[] {
  if (perms.additional.accessAdditionalProjects) return projects;
  return projects.filter(
    (p) =>
      perms.assignedProjects.includes(p.code) &&
      p.ownerSubcontractor.toLowerCase() === subcontractorName.toLowerCase()
  );
}

export function canApproveSubWork(
  submission: SubEvidenceSubmission,
  actorName: string,
  perms: SubPermissionConfig
): { allowed: boolean; error?: string } {
  if (submission.govtLocked) {
    return { allowed: false, error: 'Government-approved records cannot be modified or bypassed.' };
  }
  if (submission.submittedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Subcontractors cannot approve their own submitted work.' };
  }
  if (!perms.actions.approve || !perms.additional.approveAssignedWork) {
    return {
      allowed: false,
      error: 'Approval requires Main Contractor verification or Super Admin grant.',
    };
  }
  return { allowed: true };
}

export function canSubmitSubInvoice(perms: SubPermissionConfig): boolean {
  return perms.actions.submit && perms.additional.submitManageInvoices;
}

export function buildSubReportCsv(
  projects: SubProject[],
  includeFinancials: boolean
): string {
  const headers = [
    'Code',
    'School',
    'Site',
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
      p.siteName,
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
