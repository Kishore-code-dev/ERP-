export type GovSection =
  | 'dashboard'
  | 'proof-dossier'
  | 'live-solar'
  | 'projects'
  | 'schools'
  | 'inspections'
  | 'handovers'
  | 'acceptance'
  | 'reports'
  | 'documents'
  | 'notifications'
  | 'profile'
  | 'maintenance';

export type GovActionPerm = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'reject' | 'export';

export interface GovConfigurableFlags {
  viewInternalCosts: boolean;
  viewSalaryConfidential: boolean;
  modifyInstallationRecords: boolean;
  modifyTechnicalReadings: boolean;
  modifyContractorProcurement: boolean;
  modifyProjectExecutionData: boolean;
  approveInternalPayments: boolean;
  accessOutOfScopeProjects: boolean;
  accessAdditionalAdminReporting: boolean;
}

export interface GovPermissionConfig {
  roleCode: 'GOV_AUTHORITY';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedZones: string[];
  assignedDistricts: string[];
  assignedSchools: string[];
  actions: Record<GovActionPerm, boolean>;
  additional: GovConfigurableFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface GovOfficialAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  designation: string;
  department: string;
  badgeId: string;
  assignedZones: string[];
  assignedDistricts: string[];
  language: 'en' | 'ta' | 'te';
  notificationsEnabled: {
    inspections: boolean;
    handovers: boolean;
    acceptance: boolean;
    delays: boolean;
  };
}

export interface GovProject {
  id: string;
  code: string;
  schoolId: string;
  schoolName: string;
  district: string;
  zone: string;
  buildingName: string;
  plantName: string;
  capacityKw: number;
  installationStatus: 'Completed' | 'In Progress' | 'Delayed';
  commissioningStatus: 'Commissioned' | 'Pending' | 'Not Started';
  handoverStatus: 'Pending Approval' | 'Approved' | 'Rejected' | 'Not Ready';
  acceptanceStatus: 'Pending Acceptance' | 'Accepted' | 'Rejected' | 'Not Ready';
  progressPct: number;
  contractor: string;
  subcontractor: string;
  internalCostINR: number;
  startDate: string;
  targetDate: string;
  schoolAcknowledged: boolean;
  qaCleared: boolean;
  commissioningReportReady: boolean;
  completionReportReady: boolean;
  docsVerified: boolean;
  milestones: { label: string; status: 'done' | 'active' | 'delayed'; date: string }[];
  statusHistory: { date: string; note: string; actor: string }[];
  evidenceLabel: string;
  delayReason?: string;
}

export interface GovInspection {
  id: string;
  projectId: string;
  projectCode: string;
  schoolName: string;
  scheduledDate: string;
  completedDate?: string;
  status: 'Scheduled' | 'Completed' | 'Action Required';
  inspector: string;
  technicalSummary: string;
  photoCount: number;
  remarks: { id: string; author: string; date: string; text: string }[];
  observations: string[];
  correctiveActions: {
    id: string;
    issue: string;
    requestedBy: string;
    status: 'Open' | 'In Progress' | 'Resolved';
    dueDate: string;
  }[];
}

export interface GovDocument {
  id: string;
  code: string;
  title: string;
  category:
    | 'Inspection Report'
    | 'Installation Completion'
    | 'Commissioning Certificate'
    | 'Quality Clearance'
    | 'Handover Document'
    | 'Acceptance Certificate';
  projectCode: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending Verification' | 'Rejected';
}

export interface GovNotification {
  id: string;
  type: 'inspection' | 'submission' | 'handover' | 'acceptance' | 'corrective' | 'delay' | 'system';
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface GovApprovalRecord {
  id: string;
  projectId: string;
  projectCode: string;
  stage: 'handover' | 'acceptance';
  decision: 'Approved' | 'Rejected';
  actor: string;
  timestamp: string;
  remarks: string;
}

export interface GovState {
  projects: GovProject[];
  inspections: GovInspection[];
  documents: GovDocument[];
  notifications: GovNotification[];
  approvalHistory: GovApprovalRecord[];
  official: GovOfficialAccount;
}
