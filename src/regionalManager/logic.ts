import {
  RmApprovalItem,
  RmBill,
  RmExpense,
  RmPermissionConfig,
  RmProject,
} from './types';

export const RM_PERM_STORAGE_KEY = 'enil_rm_perms_v1';
export const RM_STATE_STORAGE_KEY = 'enil_rm_state_v1';

export const DEFAULT_RM_PERMISSIONS: RmPermissionConfig = {
  roleCode: 'REGIONAL_MANAGER',
  assignmentType: 'permanent',
  expiryDate: '2027-12-31',
  assignedZones: ['Chennai & North Zone', 'Madurai & South Zone'],
  assignedDistricts: ['Chennai', 'Vellore', 'Madurai'],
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
    accessOutsideZones: false,
    viewInternalFinancials: false,
    accessContractDetails: true,
    modifyExecutionRecords: true,
    approveAdditionalMilestones: false,
    accessProcurementSuppliers: false,
    approveMaterialRequests: false,
    viewConfidentialWorkforce: false,
    accessAdditionalFinancialReports: false,
    manageAdditionalDistricts: false,
    accessAdditionalAdminFunctions: false,
  },
  financial: {
    viewFinancialRecords: true,
    createExpenseSubmissions: true,
    editExpenseSubmissions: true,
    verifyExpenses: true,
    approveRegionalVerification: true,
    rejectSubmissions: true,
    forwardToGovt: true,
    viewInvoices: true,
    viewConfidentialFinancials: false,
    accessBudgetReports: true,
    exportFinancialReports: true,
  },
  changeHistory: [
    {
      id: 'RMPH-1',
      timestamp: '2026-12-28 23:45',
      changedBy: 'Aishvarya S (SUPER_ADMIN)',
      detail: 'Initialized default Regional Manager operational & financial permissions.',
    },
  ],
};

export function loadRmPermissions(): RmPermissionConfig {
  try {
    const raw = localStorage.getItem(RM_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_RM_PERMISSIONS;
}

export function saveRmPermissions(cfg: RmPermissionConfig): void {
  try {
    localStorage.setItem(RM_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function filterRmProjects(
  projects: RmProject[],
  perms: RmPermissionConfig
): RmProject[] {
  if (perms.additional.accessOutsideZones) return projects;
  return projects.filter((p) => perms.assignedZones.includes(p.zone));
}

export function canVerifyRegionalSubmission(
  submittedBy: string,
  actorName: string,
  govtLocked: boolean,
  perms: RmPermissionConfig
): { allowed: boolean; error?: string } {
  if (govtLocked) {
    return { allowed: false, error: 'Government-approved records cannot be overridden.' };
  }
  if (submittedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Self-approval is strictly blocked.' };
  }
  if (!perms.actions.approve || !perms.financial.approveRegionalVerification) {
    return {
      allowed: false,
      error: 'Regional verification approval is disabled by Super Admin.',
    };
  }
  return { allowed: true };
}

export function canApproveOperationalItem(
  item: RmApprovalItem,
  actorName: string,
  perms: RmPermissionConfig
): { allowed: boolean; error?: string } {
  if (item.govtLocked) {
    return { allowed: false, error: 'Cannot override Government-approved record.' };
  }
  if (item.submittedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, error: 'Self-approval is strictly blocked.' };
  }
  if (!perms.actions.approve) {
    return { allowed: false, error: 'Approve permission is disabled by Super Admin.' };
  }
  return { allowed: true };
}

export function canForwardToGovt(perms: RmPermissionConfig): boolean {
  return perms.financial.forwardToGovt && perms.financial.verifyExpenses;
}

export function detectDuplicateBills(bills: RmBill[]): Set<string> {
  const seen = new Map<string, string[]>();
  for (const b of bills) {
    const key = `${b.projectCode}|${b.vendorName.toLowerCase()}|${b.milestone.toLowerCase()}|${b.amountINR}`;
    const list = seen.get(key) || [];
    list.push(b.id);
    seen.set(key, list);
  }
  const dupIds = new Set<string>();
  for (const ids of seen.values()) {
    if (ids.length > 1) ids.forEach((id) => dupIds.add(id));
  }
  return dupIds;
}

export function computeFinancialSummary(expenses: RmExpense[], bills: RmBill[]) {
  const totalSubmitted =
    expenses.reduce((s, e) => s + e.requestedINR, 0) + bills.reduce((s, b) => s + b.amountINR, 0);
  const pendingRegional =
    expenses.filter((e) => e.status === 'Pending Regional').reduce((s, e) => s + e.requestedINR, 0) +
    bills.filter((b) => b.status === 'Pending Regional').reduce((s, b) => s + b.amountINR, 0);
  const pendingGovt =
    expenses.filter((e) => e.status === 'Forwarded to Govt').reduce((s, e) => s + e.requestedINR, 0) +
    bills.filter((b) => b.status === 'Forwarded to Govt').reduce((s, b) => s + b.amountINR, 0);
  const govtApproved =
    expenses
      .filter((e) => e.status === 'Govt Approved' || e.status === 'Paid' || e.status === 'Finance Processing')
      .reduce((s, e) => s + (e.approvedINR ?? e.requestedINR), 0) +
    bills
      .filter((b) => b.status === 'Govt Approved' || b.status === 'Paid' || b.status === 'Finance Processing')
      .reduce((s, b) => s + b.amountINR, 0);
  const partiallyApproved = expenses
    .filter((e) => e.status === 'Govt Partially Approved')
    .reduce((s, e) => s + (e.approvedINR ?? 0), 0);
  const rejected =
    expenses
      .filter((e) => e.status === 'Rejected' || e.status === 'Govt Rejected')
      .reduce((s, e) => s + e.requestedINR, 0) +
    bills
      .filter((b) => b.status === 'Rejected' || b.status === 'Govt Rejected')
      .reduce((s, b) => s + b.amountINR, 0);
  const labour = expenses.filter((e) => e.category === 'Labour').reduce((s, e) => s + e.requestedINR, 0);
  const spareParts = expenses
    .filter((e) => e.category === 'Spare Parts')
    .reduce((s, e) => s + e.requestedINR, 0);
  const other = expenses.filter((e) => e.category === 'Other').reduce((s, e) => s + e.requestedINR, 0);
  const verifiedTotal =
    expenses
      .filter((e) => !['Pending Regional', 'Clarification Req.', 'Rejected', 'Govt Rejected'].includes(e.status))
      .reduce((s, e) => s + e.requestedINR, 0) +
    bills
      .filter((b) => !['Pending Regional', 'Clarification Req.', 'Rejected', 'Govt Rejected'].includes(b.status))
      .reduce((s, b) => s + b.amountINR, 0);

  return {
    totalSubmitted,
    verifiedTotal,
    pendingRegional,
    pendingGovt,
    govtApproved,
    partiallyApproved,
    rejected,
    labour,
    spareParts,
    other,
    mainContractorBills: bills
      .filter((b) => b.vendorType === 'Main Contractor')
      .reduce((s, b) => s + b.amountINR, 0),
    subcontractorBills: bills
      .filter((b) => b.vendorType === 'Subcontractor')
      .reduce((s, b) => s + b.amountINR, 0),
  };
}

export function buildRmReportCsv(projects: RmProject[], includeFinancials: boolean): string {
  const headers = [
    'Code',
    'School',
    'District',
    'Zone',
    'Capacity kW',
    'Status',
    'Progress %',
    'Deadline',
    ...(includeFinancials ? ['Budget INR', 'Actual INR'] : []),
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = projects.map((p) =>
    [
      p.code,
      p.schoolName,
      p.district,
      p.zone,
      p.capacityKw,
      p.status,
      p.progressPct,
      p.deadline,
      ...(includeFinancials ? [p.budgetINR, p.actualINR] : []),
    ]
      .map(esc)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
