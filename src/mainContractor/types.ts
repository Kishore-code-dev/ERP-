export type McSection =
  | 'dashboard'
  | 'projects'
  | 'sites'
  | 'subcontractors'
  | 'workforce'
  | 'installation'
  | 'materials'
  | 'procurement'
  | 'logistics'
  | 'quality'
  | 'commissioning'
  | 'documents'
  | 'billing'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'maintenance';

export type McActionPerm = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'reject' | 'export';

export interface McAdditionalFlags {
  viewInternalFinancials: boolean;
  manageContracts: boolean;
  accessProcurementSuppliers: boolean;
  createModifyPurchaseRequests: boolean;
  approveMaterialRequests: boolean;
  modifyExecutionRecords: boolean;
  approveInstallationMilestones: boolean;
  accessOutOfScopeAreas: boolean;
  viewConfidentialDocs: boolean;
  accessBillingPayments: boolean;
  approveAdditionalSubcontractorWork: boolean;
}

export interface McPermissionConfig {
  roleCode: 'MAIN_CONTRACTOR';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedZones: string[];
  assignedProjects: string[];
  actions: Record<McActionPerm, boolean>;
  additional: McAdditionalFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface McProject {
  id: string;
  code: string;
  schoolName: string;
  district: string;
  zone: string;
  latLng: string;
  building: string;
  capacityKw: number;
  status: 'Active' | 'Completed' | 'Awaiting Approval' | 'Delayed';
  progressPct: number;
  deadline: string;
  siteReady: boolean;
  accessNotes: string;
  surveyStatus: string;
  contractValueINR: number;
  govtApproved: boolean;
  stages: {
    structure: number;
    panels: number;
    inverter: number;
    wiring: number;
  };
  dependencies: string;
  delayReason?: string;
}

export interface McTask {
  id: string;
  projectCode: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Delayed' | 'Done';
}

export interface McSubcontractor {
  id: string;
  name: string;
  specialty: string;
  teamSize: number;
  assignedProjects: string[];
  allocatedTask: string;
  progressPct: number;
  rating: number;
  submissionStatus: 'Pending Review' | 'Approved' | 'Rejected';
  submittedBy: string;
  evidenceNote: string;
}

export interface McWorker {
  id: string;
  name: string;
  role: 'Supervisor' | 'Installer' | 'Electrician';
  team: string;
  site: string;
  available: boolean;
  presentToday: boolean;
  productivityPct: number;
}

export interface McMaterialReq {
  id: string;
  projectCode: string;
  item: string;
  qty: string;
  status: 'Requested' | 'Allocated' | 'Dispatched' | 'Delivered' | 'Damaged';
  issueNote: string;
}

export interface McPurchaseOrder {
  id: string;
  poNumber: string;
  projectCode: string;
  supplier: string;
  itemSummary: string;
  expectedDate: string;
  status: 'Approved' | 'In Transit' | 'Delayed' | 'Delivered';
  shortageFlag?: string;
}

export interface McDelivery {
  id: string;
  projectCode: string;
  vehicleNo: string;
  driver: string;
  status: 'Scheduled' | 'Dispatched' | 'Received' | 'Damaged';
  eta: string;
  evidence?: string;
}

export interface McQualityItem {
  id: string;
  projectCode: string;
  scheduleDate: string;
  checklist: string;
  defect?: string;
  correctiveAction?: string;
  caStatus: 'None' | 'Open' | 'Submitted' | 'Cleared';
  clearanceStatus: 'Pending' | 'Cleared';
}

export interface McCommissioning {
  id: string;
  projectCode: string;
  testDate: string;
  engineer: string;
  progressPct: number;
  pendingCorrections: string;
  approvalStatus: 'Scheduled' | 'Testing' | 'Govt Pending' | 'Approved';
}

export interface McInvoice {
  id: string;
  projectCode: string;
  milestone: string;
  amountINR: number;
  status: 'Pending' | 'Submitted' | 'Approved' | 'Paid';
  subcontractorPayout?: number;
}

export interface McDocument {
  id: string;
  code: string;
  title: string;
  category: string;
  projectCode: string;
  confidential?: boolean;
  updatedAt: string;
}

export interface McNotification {
  id: string;
  type: 'announcement' | 'subcontractor' | 'task' | 'material' | 'inspection' | 'approval' | 'delay';
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface McState {
  company: {
    name: string;
    regNo: string;
    representative: string;
    email: string;
    phone: string;
    language: 'en' | 'ta' | 'te';
    alertsEnabled: boolean;
  };
  projects: McProject[];
  tasks: McTask[];
  subcontractors: McSubcontractor[];
  workers: McWorker[];
  materials: McMaterialReq[];
  purchaseOrders: McPurchaseOrder[];
  deliveries: McDelivery[];
  quality: McQualityItem[];
  commissioning: McCommissioning[];
  invoices: McInvoice[];
  documents: McDocument[];
  notifications: McNotification[];
  approvalHistory: { id: string; entity: string; decision: string; actor: string; time: string }[];
}
