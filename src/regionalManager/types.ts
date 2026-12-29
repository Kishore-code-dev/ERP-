export type RmSection =
  | 'dashboard'
  | 'projects'
  | 'districts'
  | 'schools'
  | 'contractors'
  | 'subcontractors'
  | 'workforce'
  | 'approvals'
  | 'materials'
  | 'quality'
  | 'issues'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'labour-costs'
  | 'spare-parts'
  | 'other-expenses'
  | 'billing'
  | 'govt-approvals'
  | 'financial-dashboard'
  | 'workflow'
  | 'financial-permissions'
  | 'maintenance';

export type RmActionPerm = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'reject' | 'export';

export interface RmAdditionalFlags {
  accessOutsideZones: boolean;
  viewInternalFinancials: boolean;
  accessContractDetails: boolean;
  modifyExecutionRecords: boolean;
  approveAdditionalMilestones: boolean;
  accessProcurementSuppliers: boolean;
  approveMaterialRequests: boolean;
  viewConfidentialWorkforce: boolean;
  accessAdditionalFinancialReports: boolean;
  manageAdditionalDistricts: boolean;
  accessAdditionalAdminFunctions: boolean;
}

export interface RmFinancialFlags {
  viewFinancialRecords: boolean;
  createExpenseSubmissions: boolean;
  editExpenseSubmissions: boolean;
  verifyExpenses: boolean;
  approveRegionalVerification: boolean;
  rejectSubmissions: boolean;
  forwardToGovt: boolean;
  viewInvoices: boolean;
  viewConfidentialFinancials: boolean;
  accessBudgetReports: boolean;
  exportFinancialReports: boolean;
}

export interface RmPermissionConfig {
  roleCode: 'REGIONAL_MANAGER';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedZones: string[];
  assignedDistricts: string[];
  actions: Record<RmActionPerm, boolean>;
  additional: RmAdditionalFlags;
  financial: RmFinancialFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface RmDistrict {
  id: string;
  name: string;
  zone: string;
  manager: string;
  schools: number;
  projects: number;
  progressPct: number;
  workforce: number;
  pendingApprovals: number;
  issuesOpen: number;
}

export interface RmProject {
  id: string;
  code: string;
  schoolName: string;
  district: string;
  zone: string;
  capacityKw: number;
  contractor: string;
  subcontractor: string;
  status: 'Active' | 'Completed' | 'Awaiting Approval' | 'Delayed';
  progressPct: number;
  commissioning: string;
  handover: string;
  budgetINR: number;
  actualINR: number;
  govtApproved: boolean;
  dependencies: string;
  deadline: string;
  milestones: string[];
  photoCount: number;
}

export interface RmContractor {
  id: string;
  name: string;
  contact: string;
  districts: string[];
  projects: string[];
  progressPct: number;
  workforce: number;
  subcontractors: string[];
  compliance: 'Compliant' | 'Action Needed';
  issues: number;
}

export interface RmSubcontractor {
  id: string;
  name: string;
  mainContractor: string;
  projects: string[];
  activity: string;
  progressPct: number;
  workforce: number;
  qaStatus: 'Cleared' | 'Pending' | 'Correction Req.';
  issues: number;
}

export interface RmApprovalItem {
  id: string;
  projectCode: string;
  district: string;
  title: string;
  submittedBy: string;
  type: 'District Report' | 'Zone Plan' | 'Milestone';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Clarification Req.';
  remark?: string;
  govtLocked?: boolean;
}

export interface RmMaterialItem {
  id: string;
  district: string;
  item: string;
  required: string;
  available: string;
  dispatchStatus: 'Allocated' | 'In Transit' | 'Delayed' | 'Shortage' | 'Delivered';
  utilisationPct: number;
}

export interface RmQualityItem {
  id: string;
  projectCode: string;
  district: string;
  status: 'Cleared' | 'Observation' | 'Non-Compliance';
  detail: string;
  caStatus: 'None' | 'Open' | 'Cleared';
  commissioningPct: number;
}

export interface RmIssue {
  id: string;
  projectCode: string;
  district: string;
  source: 'District' | 'Contractor' | 'Subcontractor' | 'Material' | 'Technical' | 'Delay';
  title: string;
  assignee: string;
  escalated: boolean;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export type ExpenseCategory = 'Labour' | 'Spare Parts' | 'Other';
export type ExpenseWorkflowStatus =
  | 'Pending Regional'
  | 'Clarification Req.'
  | 'Rejected'
  | 'Forwarded to Govt'
  | 'Govt Approved'
  | 'Govt Partially Approved'
  | 'Govt Rejected'
  | 'Finance Processing'
  | 'Paid';

export interface RmExpense {
  id: string;
  projectCode: string;
  district: string;
  category: ExpenseCategory;
  subType: string;
  description: string;
  submittedBy: string;
  budgetINR: number;
  requestedINR: number;
  approvedINR?: number;
  docRef: string;
  status: ExpenseWorkflowStatus;
  remark?: string;
  updatedAt: string;
}

export interface RmBill {
  id: string;
  projectCode: string;
  district: string;
  vendorName: string;
  vendorType: 'Main Contractor' | 'Subcontractor';
  milestone: string;
  amountINR: number;
  budgetINR: number;
  workVerified: boolean;
  mcVerified: boolean;
  submittedBy: string;
  status: ExpenseWorkflowStatus;
  remark?: string;
}

export interface RmNotification {
  id: string;
  type: 'announcement' | 'progress' | 'approval' | 'delay' | 'inspection' | 'material' | 'escalation';
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface RmState {
  profile: {
    name: string;
    designation: string;
    department: string;
    email: string;
    phone: string;
    language: 'en' | 'ta' | 'te';
    alertsEnabled: boolean;
  };
  districts: RmDistrict[];
  projects: RmProject[];
  contractors: RmContractor[];
  subcontractors: RmSubcontractor[];
  approvals: RmApprovalItem[];
  materials: RmMaterialItem[];
  quality: RmQualityItem[];
  issues: RmIssue[];
  expenses: RmExpense[];
  bills: RmBill[];
  notifications: RmNotification[];
  auditHistory: { id: string; entity: string; action: string; actor: string; time: string }[];
}
