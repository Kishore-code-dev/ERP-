export type WfcRolePerspective =
  | 'Super Administrator'
  | 'CEO / Director'
  | 'Project Manager'
  | 'Regional Manager'
  | 'District Manager'
  | 'Finance Manager'
  | 'Government Authority'
  | 'Main Contractor'
  | 'Field Engineer';

export type WfcSectionView =
  | 'workforce-dashboard'
  | 'employees-skills'
  | 'teams-deployment'
  | 'tasks-productivity'
  | 'attendance-timesheets'
  | 'expenses-claims'
  | 'advances-settlement'
  | 'budgets-cost-centres'
  | 'contracts-milestones'
  | 'billing-eligibility'
  | 'invoices-payments'
  | 'retention-deposits'
  | 'cashflow-finance-mis';

export interface WfcEmployeeProfile {
  id: string;
  empId: string;
  name: string;
  designation: string;
  department: string;
  zone: string;
  district: string;
  teamName: string;
  manager: string;
  skills: { name: string; level: 'Basic' | 'Intermediate' | 'Expert'; verified: boolean }[];
  deploymentStatus: 'Deployed' | 'Available' | 'On Leave' | 'Between Projects';
  currentProject: string;
  attendanceDaysPresent: number;
  attendanceHours: number;
  productiveTaskHours: number;
  tasksAssigned: number;
  tasksVerified: number;
  reworkCount: number;
  expenseClaimedInr: number;
}

export interface WfcTeamRecord {
  id: string;
  teamId: string;
  name: string;
  category: 'Survey Team' | 'Installation Team' | 'Electrical Team' | 'Maintenance Team' | 'Commissioning Team' | 'Logistics Team';
  leader: string;
  zone: string;
  district: string;
  memberCount: number;
  activeTasks: number;
  completedTasks: number;
  verifiedTasks: number;
  fullTimeMemberIds: string[];
}

export interface WfcAttendanceRecord {
  id: string;
  empId: string;
  empName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  attendanceDurationHrs: number;
  breakHrs: number;
  productiveTaskHrs: number;
  distanceMeters: number;
  locationStatus: 'Verified (Sim)' | 'Location Mismatch (Sim)' | 'Missing Check-out';
  timesheetStatus: 'Draft' | 'Submitted' | 'Approved' | 'Correction Required';
}

export interface WfcExpenseClaim {
  id: string;
  claimId: string;
  empName: string;
  category: 'Travel' | 'Food' | 'Accommodation' | 'Fuel' | 'Toll & Parking' | 'Miscellaneous';
  date: string;
  projectCode: string;
  zone: string;
  district: string;
  schoolCode: string;
  amountInr: number;
  receiptHash: string;
  receiptAttached: boolean;
  approvalStatus: 'Submitted' | 'Approved' | 'Partially Approved' | 'Rejected' | 'Correction Required';
  reimbursementStatus: 'Pending Approval' | 'Pending Reimbursement' | 'Partially Reimbursed' | 'Completed';
  advanceRef?: string;
}

export interface WfcAdvanceRecord {
  id: string;
  advanceId: string;
  empName: string;
  projectCode: string;
  approvedAdvanceInr: number;
  actualVerifiedInr: number;
  settlementStatus: 'Pending' | 'Partially Settled' | 'Settled' | 'Overdue';
}

export interface WfcProjectBudget {
  id: string;
  projectCode: string;
  zone: string;
  district: string;
  costCentreId: string;
  approvedBudgetInr: number;
  committedInr: number;
  actualPaidInr: number;
  submittedPendingInr: number;
}

export interface WfcContractRecord {
  id: string;
  contractId: string;
  contractorName: string;
  projectCode: string;
  originalValueInr: number;
  revisedValueInr: number;
  retentionPct: number;
  securityDepositInr: number;
  status: 'Active' | 'Amended' | 'Closed';
}

export interface WfcBillingEligibilityRow {
  id: string;
  milestoneId: string;
  stage: 'Survey' | 'Delivery' | 'Installation' | 'Commissioning';
  schoolCode: string;
  contractId: string;
  eligibleAmountInr: number;
  evidenceComplete: boolean;
  technicalApproved: boolean;
  govtFinalAccepted: boolean;
  partialPermitted: boolean;
  workProgressPct: number;
  status: 'Eligible' | 'Blocked' | 'Billed';
}

export interface WfcInvoiceRecord {
  id: string;
  invoiceNo: string;
  contractorName: string;
  contractId: string;
  milestoneId: string;
  zone: string;
  district: string;
  amountInr: number;
  retentionDeductedInr: number;
  paidAmountInr: number;
  dueDate: string;
  approvalStatus: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid';
}

export interface WfcCashFlowRow {
  month: string;
  type: 'Actual' | 'Forecast';
  inflowInr: number;
  outflowInr: number;
}

export interface WfcState {
  rolePerspective: WfcRolePerspective;
  standardWorkingHrs: number;
  employees: WfcEmployeeProfile[];
  teams: WfcTeamRecord[];
  attendance: WfcAttendanceRecord[];
  expenses: WfcExpenseClaim[];
  advances: WfcAdvanceRecord[];
  budgets: WfcProjectBudget[];
  contracts: WfcContractRecord[];
  billingEligibility: WfcBillingEligibilityRow[];
  invoices: WfcInvoiceRecord[];
  cashFlow: WfcCashFlowRow[];
}
