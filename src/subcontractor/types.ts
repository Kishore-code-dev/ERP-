export type SubSection =
  | 'dashboard'
  | 'projects'
  | 'tasks'
  | 'installation'
  | 'workforce'
  | 'materials'
  | 'evidence'
  | 'quality'
  | 'issues'
  | 'documents'
  | 'reports'
  | 'notifications'
  | 'billing'
  | 'profile'
  | 'maintenance';

export type SubActionPerm =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'submit'
  | 'approve'
  | 'reject'
  | 'export';

export interface SubAdditionalFlags {
  accessAdditionalProjects: boolean;
  manageWorkforceRecords: boolean;
  modifySubmittedRecords: boolean;
  accessMaterialInventory: boolean;
  submitManageInvoices: boolean;
  viewContractFinancials: boolean;
  approveAssignedWork: boolean;
  manageAdditionalInstallation: boolean;
  accessAdditionalDocsReports: boolean;
}

export interface SubPermissionConfig {
  roleCode: 'SUBCONTRACTOR';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedProjects: string[];
  assignedSites: string[];
  actions: Record<SubActionPerm, boolean>;
  additional: SubAdditionalFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface SubProject {
  id: string;
  code: string;
  schoolName: string;
  district: string;
  siteName: string;
  mainContractor: string;
  mainContractorContact: string;
  scope: string;
  specs: string;
  allocation: string;
  timeline: string;
  milestones: string[];
  progressPct: number;
  deadline: string;
  status: 'Active' | 'Completed' | 'Awaiting Review';
  govtApproved: boolean;
  ownerSubcontractor: string;
  contractValueINR: number;
  stages: {
    structure: number;
    panels: number;
    inverter: number;
    wiring: number;
  };
  checklistDone: boolean;
  dailyNote: string;
  photoCount: number;
}

export interface SubTask {
  id: string;
  projectCode: string;
  site: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  dependencies: string;
  status: 'Not Started' | 'In Progress' | 'Paused' | 'Completed' | 'Submitted' | 'Rejected';
  verificationStatus: 'Pending' | 'Under Review' | 'Verified' | 'Correction Required';
  rejectionRemark?: string;
}

export interface SubWorker {
  id: string;
  name: string;
  role: 'Lead' | 'Fitter' | 'Welder' | 'Electrician' | 'Helper';
  team: string;
  site: string;
  taskAssigned: string;
  presentToday: boolean;
  available: boolean;
  productivityPct: number;
}

export interface SubMaterial {
  id: string;
  projectCode: string;
  item: string;
  spec: string;
  qtyAllocated: string;
  qtyUsed: string;
  deliveryStatus: 'Requested' | 'In Transit' | 'Delivered' | 'Receipt Confirmed' | 'Damaged' | 'Missing';
  issueNote?: string;
}

export interface SubEvidenceSubmission {
  id: string;
  projectCode: string;
  title: string;
  description: string;
  photoCount: number;
  docName: string;
  submittedBy: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  remark?: string;
  govtLocked?: boolean;
}

export interface SubQualityItem {
  id: string;
  projectCode: string;
  scheduleDate: string;
  checklist: string;
  observation: string;
  defect?: string;
  caRequest?: string;
  caStatus: 'None' | 'Open' | 'Correction Submitted' | 'Cleared';
  clearanceStatus: 'Pending' | 'Ready for Inspection' | 'Cleared';
}

export interface SubIssue {
  id: string;
  projectCode: string;
  category: 'Site' | 'Technical' | 'Material' | 'Workforce' | 'Delay';
  title: string;
  description: string;
  attachment?: string;
  status: 'Open' | 'In Review' | 'Resolved';
  mcResponse?: string;
  reportedAt: string;
}

export interface SubDocument {
  id: string;
  code: string;
  title: string;
  category: string;
  projectCode: string;
  restricted?: boolean;
  updatedAt: string;
}

export interface SubInvoice {
  id: string;
  workOrderNo: string;
  projectCode: string;
  milestone: string;
  amountINR: number;
  completionVerified: boolean;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Paid';
  paidDate?: string;
}

export interface SubNotification {
  id: string;
  type: 'announcement' | 'task' | 'deadline' | 'material' | 'inspection' | 'approval' | 'rejection' | 'issue' | 'message';
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface SubState {
  company: {
    name: string;
    regNo: string;
    representative: string;
    email: string;
    phone: string;
    mainContractor: string;
    language: 'en' | 'ta' | 'te';
    alertsEnabled: boolean;
  };
  projects: SubProject[];
  tasks: SubTask[];
  workers: SubWorker[];
  materials: SubMaterial[];
  submissions: SubEvidenceSubmission[];
  quality: SubQualityItem[];
  issues: SubIssue[];
  documents: SubDocument[];
  invoices: SubInvoice[];
  notifications: SubNotification[];
}
