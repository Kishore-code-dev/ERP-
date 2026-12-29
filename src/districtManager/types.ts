export type DmSection =
  | 'dashboard'
  | 'projects'
  | 'schools'
  | 'contractors'
  | 'subcontractors'
  | 'installation'
  | 'inspections'
  | 'workforce'
  | 'materials'
  | 'expense-verify'
  | 'billing-verify'
  | 'issues'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'maintenance';

export type DmActionPerm =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'reject'
  | 'verify'
  | 'export';

export interface DmAdditionalFlags {
  accessOutsideDistrict: boolean;
  viewConfidentialFinancials: boolean;
  modifyInstallationRecords: boolean;
  manageContractorInfo: boolean;
  approveAdditionalMilestones: boolean;
  approveExpenseSubmissions: boolean;
  approveBills: boolean;
  accessProcurementSuppliers: boolean;
  viewDetailedWorkforce: boolean;
  accessAdditionalFinancialReports: boolean;
  manageAdditionalSchools: boolean;
}

export interface DmPermissionConfig {
  roleCode: 'DISTRICT_MANAGER';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedDistrict: string;
  assignedSchools: string[];
  actions: Record<DmActionPerm, boolean>;
  additional: DmAdditionalFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface DmProject {
  id: string;
  code: string;
  schoolName: string;
  schoolContact: string;
  district: string;
  building: string;
  capacityKw: number;
  contractor: string;
  subcontractor: string;
  status: 'Active' | 'Completed' | 'Awaiting Verification' | 'Delayed';
  progressPct: number;
  commissioning: 'Pending' | 'Scheduled' | 'Commissioned';
  handover: 'Not Ready' | 'Pending' | 'Approved';
  readiness: 'Ready' | 'In Prep';
  schedule: string;
  milestones: string[];
  photoCount: number;
  budgetINR: number;
  actualINR: number;
  stages: {
    structure: number;
    panels: number;
    inverter: number;
    wiring: number;
  };
  regionalFeedback?: string;
}

export interface DmContractor {
  id: string;
  name: string;
  contact: string;
  projects: string[];
  progressPct: number;
  workforce: number;
  subcontractors: string[];
  compliance: 'Compliant' | 'Action Needed';
  delayedCount: number;
  issues: number;
}

export interface DmSubcontractor {
  id: string;
  name: string;
  mainContractor: string;
  projects: string[];
  activity: string;
  workforce: number;
  progressPct: number;
  qaStatus: 'Verified' | 'Pending' | 'Correction Req.';
  evidenceCount: number;
}

export interface DmInspection {
  id: string;
  projectCode: string;
  schoolName: string;
  scheduledDate: string;
  status: 'Scheduled' | 'Submitted' | 'Action Required' | 'Verified';
  observations: string;
  deficiency?: string;
  caStatus: 'None' | 'Open' | 'Completed';
  remarks: string[];
  forwardedToRegional: boolean;
}

export interface DmWorker {
  id: string;
  name: string;
  role: string;
  org: string;
  site: string;
  presentToday: boolean;
  available: boolean;
  productivityPct: number;
}

export interface DmMaterial {
  id: string;
  projectCode: string;
  item: string;
  required: string;
  allocated: string;
  consumed: string;
  status: 'Delivered' | 'In Transit' | 'Shortage' | 'Damaged' | 'Missing';
  escalated: boolean;
}

export type DmVerifyStatus =
  | 'Pending District'
  | 'Clarification Req.'
  | 'Rejected'
  | 'Verified (Forwarded to RM)'
  | 'RM Approved'
  | 'Govt Approved';

export interface DmExpense {
  id: string;
  projectCode: string;
  category: 'Labour' | 'Spare Parts' | 'Logistics' | 'Maintenance';
  submittedBy: string;
  description: string;
  docRef: string;
  budgetINR: number;
  requestedINR: number;
  workVerified: boolean;
  status: DmVerifyStatus;
  remark?: string;
}

export interface DmBill {
  id: string;
  projectCode: string;
  vendorName: string;
  vendorType: 'Main Contractor' | 'Subcontractor';
  milestone: string;
  amountINR: number;
  budgetINR: number;
  discrepancy?: string;
  submittedBy: string;
  status: DmVerifyStatus;
  remark?: string;
}

export interface DmIssue {
  id: string;
  projectCode: string;
  category: 'School' | 'Delay' | 'Technical' | 'Contractor' | 'Material' | 'Quality';
  title: string;
  assignee: string;
  escalatedToRegional: boolean;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export interface DmNotification {
  id: string;
  type: 'regional' | 'school' | 'contractor' | 'inspection' | 'delay' | 'material' | 'expense' | 'billing' | 'escalation';
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface DmState {
  profile: {
    name: string;
    designation: string;
    department: string;
    district: string;
    email: string;
    phone: string;
    language: 'en' | 'ta' | 'te';
    alertsEnabled: boolean;
  };
  projects: DmProject[];
  contractors: DmContractor[];
  subcontractors: DmSubcontractor[];
  inspections: DmInspection[];
  workers: DmWorker[];
  materials: DmMaterial[];
  expenses: DmExpense[];
  bills: DmBill[];
  issues: DmIssue[];
  notifications: DmNotification[];
  auditHistory: { id: string; entity: string; action: string; actor: string; time: string }[];
}
