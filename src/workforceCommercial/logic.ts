import {
  WfcAdvanceRecord,
  WfcBillingEligibilityRow,
  WfcExpenseClaim,
  WfcRolePerspective,
  WfcState,
  WfcTeamRecord,
} from './types';

export function detectFullTimeTeamConflict(
  teams: WfcTeamRecord[],
  empId: string,
  targetTeamId: string
): { hasConflict: boolean; reason: string } {
  const existing = teams.find((t) => t.id !== targetTeamId && t.fullTimeMemberIds.includes(empId));
  if (existing) {
    return {
      hasConflict: true,
      reason: `Conflict: ${empId} is already assigned full-time to ${existing.name}. Authorise temporary overlap to proceed.`,
    };
  }
  return { hasConflict: false, reason: 'No conflicting full-time team assignment.' };
}

export function detectDuplicateReceiptHash(
  expenses: WfcExpenseClaim[],
  receiptHash: string,
  excludeId?: string
): boolean {
  if (!receiptHash) return false;
  return expenses.some((e) => e.id !== excludeId && e.receiptHash === receiptHash);
}

export function computeAdvanceSettlement(adv: WfcAdvanceRecord): {
  remainingBalanceInr: number;
  refundDueInr: number;
  extraReimbursementInr: number;
} {
  const diff = adv.approvedAdvanceInr - adv.actualVerifiedInr;
  return {
    remainingBalanceInr: diff,
    refundDueInr: diff > 0 ? diff : 0,
    extraReimbursementInr: diff < 0 ? Math.abs(diff) : 0,
  };
}

export function canApproveCommercialOrExpense(
  actorRole: WfcRolePerspective,
  actorName: string,
  submittedBy: string
): { allowed: boolean; reason: string } {
  if (actorRole === 'Super Administrator') {
    return { allowed: false, reason: 'Super Administrator cannot approve financial, expense, or invoice transactions.' };
  }
  if (actorName.toLowerCase() === submittedBy.toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: submitter cannot approve their own claim.' };
  }
  if (!['Finance Manager', 'Regional Manager', 'District Manager', 'Project Manager', 'CEO / Director', 'Government Authority'].includes(actorRole)) {
    return { allowed: false, reason: `Role ${actorRole} is not authorised to approve this transaction.` };
  }
  return { allowed: true, reason: 'Authorised.' };
}

export function evaluateBillingEligibility(row: WfcBillingEligibilityRow): {
  eligible: boolean;
  blockers: string[];
} {
  const blockers: string[] = [];
  if (!row.evidenceComplete) blockers.push('Required contractual evidence is incomplete.');
  if (!row.technicalApproved) blockers.push('Technical verification/approval is pending.');
  if (row.stage === 'Installation' && row.workProgressPct < 100 && !row.partialPermitted) {
    blockers.push('Incomplete installation cannot be billed unless contract permits partial billing.');
  }
  return { eligible: blockers.length === 0, blockers };
}

export function computeBudgetUtilisationPct(approved: number, committed: number, actualPaid: number): number {
  if (approved <= 0) return 0;
  return Number((((committed + actualPaid) / approved) * 100).toFixed(1));
}

export function exportWfcCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const INITIAL_WFC_STATE: WfcState = {
  rolePerspective: 'Finance Manager',
  standardWorkingHrs: 8,
  employees: [
    {
      id: 'emp-1',
      empId: 'EMP-2041',
      name: 'Dr. Sundar V',
      designation: 'Senior Commissioning Engineer',
      department: 'Testing & Commissioning',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      teamName: 'Chennai Comm Squad A',
      manager: 'M. Elangovan',
      skills: [
        { name: 'Testing & Commissioning', level: 'Expert', verified: true },
        { name: 'IoT Monitoring', level: 'Intermediate', verified: true },
      ],
      deploymentStatus: 'Deployed',
      currentProject: 'PRJ-TN-SOLAR-2026',
      attendanceDaysPresent: 22,
      attendanceHours: 184,
      productiveTaskHours: 162,
      tasksAssigned: 18,
      tasksVerified: 16,
      reworkCount: 0,
      expenseClaimedInr: 14850,
    },
    {
      id: 'emp-2',
      empId: 'EMP-3011',
      name: 'V. Aravind',
      designation: 'Senior Field Technician',
      department: 'Maintenance & O&M',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      teamName: 'Chennai Metro O&M Team',
      manager: 'K. Rajan',
      skills: [
        { name: 'Electrical Maintenance', level: 'Expert', verified: true },
        { name: 'Inverter Troubleshooting', level: 'Expert', verified: true },
      ],
      deploymentStatus: 'Deployed',
      currentProject: 'PRJ-TN-SOLAR-2026',
      attendanceDaysPresent: 21,
      attendanceHours: 176,
      productiveTaskHours: 151,
      tasksAssigned: 24,
      tasksVerified: 21,
      reworkCount: 1,
      expenseClaimedInr: 9400,
    },
    {
      id: 'emp-3',
      empId: 'EMP-3044',
      name: 'R. Senthamizh',
      designation: 'Field Technician',
      department: 'Maintenance & O&M',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      teamName: 'Madurai South Maintenance Team',
      manager: 'K. Rajan',
      skills: [{ name: 'Solar Installation', level: 'Intermediate', verified: true }],
      deploymentStatus: 'Between Projects',
      currentProject: 'PRJ-TN-SOUTH-2026',
      attendanceDaysPresent: 19,
      attendanceHours: 152,
      productiveTaskHours: 118,
      tasksAssigned: 16,
      tasksVerified: 11,
      reworkCount: 3,
      expenseClaimedInr: 11200,
    },
  ],
  teams: [
    { id: 'tm-1', teamId: 'TM-CHN-COM-01', name: 'Chennai Comm Squad A', category: 'Commissioning Team', leader: 'Dr. Sundar V', zone: 'Chennai & North Zone', district: 'Chennai', memberCount: 4, activeTasks: 6, completedTasks: 22, verifiedTasks: 20, fullTimeMemberIds: ['EMP-2041'] },
    { id: 'tm-2', teamId: 'TM-CHN-OM-02', name: 'Chennai Metro O&M Team', category: 'Maintenance Team', leader: 'V. Aravind', zone: 'Chennai & North Zone', district: 'Chennai', memberCount: 5, activeTasks: 8, completedTasks: 41, verifiedTasks: 38, fullTimeMemberIds: ['EMP-3011'] },
    { id: 'tm-3', teamId: 'TM-MDU-OM-01', name: 'Madurai South Maintenance Team', category: 'Maintenance Team', leader: 'R. Senthamizh', zone: 'Madurai & South Zone', district: 'Madurai', memberCount: 4, activeTasks: 9, completedTasks: 29, verifiedTasks: 23, fullTimeMemberIds: ['EMP-3044'] },
  ],
  attendance: [
    { id: 'att-1', empId: 'EMP-2041', empName: 'Dr. Sundar V', date: '2026-12-28', checkIn: '08:55', checkOut: '17:45', attendanceDurationHrs: 8.8, breakHrs: 0.8, productiveTaskHrs: 7.4, distanceMeters: 24, locationStatus: 'Verified (Sim)', timesheetStatus: 'Approved' },
    { id: 'att-2', empId: 'EMP-3044', empName: 'R. Senthamizh', date: '2026-12-28', checkIn: '09:42', checkOut: '18:10', attendanceDurationHrs: 8.5, breakHrs: 1.0, productiveTaskHrs: 5.8, distanceMeters: 420, locationStatus: 'Location Mismatch (Sim)', timesheetStatus: 'Correction Required' },
  ],
  expenses: [
    { id: 'ex-1', claimId: 'EXP-2026-410', empName: 'Dr. Sundar V', category: 'Fuel', date: '2026-12-27', projectCode: 'PRJ-TN-SOLAR-2026', zone: 'Chennai & North Zone', district: 'Chennai', schoolCode: 'SCH-CHN-001', amountInr: 2450, receiptHash: 'RCP-99102', receiptAttached: true, approvalStatus: 'Submitted', reimbursementStatus: 'Pending Approval' },
    { id: 'ex-2', claimId: 'EXP-2026-411', empName: 'V. Aravind', category: 'Travel', date: '2026-12-26', projectCode: 'PRJ-TN-SOLAR-2026', zone: 'Chennai & North Zone', district: 'Chennai', schoolCode: 'SCH-CHN-004', amountInr: 1850, receiptHash: 'RCP-99105', receiptAttached: true, approvalStatus: 'Approved', reimbursementStatus: 'Pending Reimbursement' },
    { id: 'ex-3', claimId: 'EXP-2026-412', empName: 'R. Senthamizh', category: 'Accommodation', date: '2026-12-25', projectCode: 'PRJ-TN-SOUTH-2026', zone: 'Madurai & South Zone', district: 'Madurai', schoolCode: 'SCH-MDU-012', amountInr: 3600, receiptHash: 'RCP-99102', receiptAttached: true, approvalStatus: 'Correction Required', reimbursementStatus: 'Pending Approval', advanceRef: 'ADV-2026-102' },
  ],
  advances: [
    { id: 'adv-1', advanceId: 'ADV-2026-102', empName: 'R. Senthamizh', projectCode: 'PRJ-TN-SOUTH-2026', approvedAdvanceInr: 10000, actualVerifiedInr: 6850, settlementStatus: 'Partially Settled' },
    { id: 'adv-2', advanceId: 'ADV-2026-105', empName: 'Dr. Sundar V', projectCode: 'PRJ-TN-SOLAR-2026', approvedAdvanceInr: 5000, actualVerifiedInr: 6450, settlementStatus: 'Pending' },
  ],
  budgets: [
    { id: 'bg-1', projectCode: 'PRJ-TN-SOLAR-2026', zone: 'Chennai & North Zone', district: 'Chennai', costCentreId: 'CC-CHN-001', approvedBudgetInr: 25000000, committedInr: 6400000, actualPaidInr: 14200000, submittedPendingInr: 1850000 },
    { id: 'bg-2', projectCode: 'PRJ-TN-SOUTH-2026', zone: 'Madurai & South Zone', district: 'Madurai', costCentreId: 'CC-MDU-002', approvedBudgetInr: 18000000, committedInr: 4200000, actualPaidInr: 9100000, submittedPendingInr: 950000 },
  ],
  contracts: [
    { id: 'ct-1', contractId: 'CTR-EPC-2026-01', contractorName: 'Apex Solar EPC Pvt Ltd', projectCode: 'PRJ-TN-SOLAR-2026', originalValueInr: 22000000, revisedValueInr: 24500000, retentionPct: 5, securityDepositInr: 1225000, status: 'Amended' },
    { id: 'ct-2', contractId: 'CTR-EPC-2026-02', contractorName: 'Southern Infra Energy', projectCode: 'PRJ-TN-SOUTH-2026', originalValueInr: 16500000, revisedValueInr: 16500000, retentionPct: 5, securityDepositInr: 825000, status: 'Active' },
  ],
  billingEligibility: [
    { id: 'be-1', milestoneId: 'MS-SRV-01', stage: 'Survey', schoolCode: 'SCH-CHN-001', contractId: 'CTR-EPC-2026-01', eligibleAmountInr: 150000, evidenceComplete: true, technicalApproved: true, govtFinalAccepted: false, partialPermitted: false, workProgressPct: 100, status: 'Eligible' },
    { id: 'be-2', milestoneId: 'MS-INS-03', stage: 'Installation', schoolCode: 'SCH-MDU-012', contractId: 'CTR-EPC-2026-02', eligibleAmountInr: 680000, evidenceComplete: false, technicalApproved: false, govtFinalAccepted: false, partialPermitted: false, workProgressPct: 74, status: 'Blocked' },
    { id: 'be-3', milestoneId: 'MS-COM-04', stage: 'Commissioning', schoolCode: 'SCH-CHN-001', contractId: 'CTR-EPC-2026-01', eligibleAmountInr: 420000, evidenceComplete: true, technicalApproved: true, govtFinalAccepted: false, partialPermitted: false, workProgressPct: 100, status: 'Eligible' },
  ],
  invoices: [
    { id: 'inv-1', invoiceNo: 'INV-APEX-2026-088', contractorName: 'Apex Solar EPC Pvt Ltd', contractId: 'CTR-EPC-2026-01', milestoneId: 'MS-SRV-01', zone: 'Chennai & North Zone', district: 'Chennai', amountInr: 150000, retentionDeductedInr: 7500, paidAmountInr: 142500, dueDate: '2026-12-20', approvalStatus: 'Approved', paymentStatus: 'Paid' },
    { id: 'inv-2', invoiceNo: 'INV-APEX-2026-094', contractorName: 'Apex Solar EPC Pvt Ltd', contractId: 'CTR-EPC-2026-01', milestoneId: 'MS-COM-04', zone: 'Chennai & North Zone', district: 'Chennai', amountInr: 420000, retentionDeductedInr: 21000, paidAmountInr: 150000, dueDate: '2027-01-10', approvalStatus: 'Approved', paymentStatus: 'Partially Paid' },
  ],
  cashFlow: [
    { month: 'Oct 2026', type: 'Actual', inflowInr: 8200000, outflowInr: 6450000 },
    { month: 'Nov 2026', type: 'Actual', inflowInr: 9500000, outflowInr: 7900000 },
    { month: 'Dec 2026', type: 'Actual', inflowInr: 7100000, outflowInr: 6850000 },
    { month: 'Jan 2027', type: 'Forecast', inflowInr: 11200000, outflowInr: 8400000 },
  ],
};
