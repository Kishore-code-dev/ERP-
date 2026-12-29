export type SmSection =
  | 'dashboard'
  | 'profile-school'
  | 'plant-overview'
  | 'live-monitoring'
  | 'installation'
  | 'deliveries'
  | 'complaints'
  | 'maintenance'
  | 'inspections'
  | 'handover'
  | 'reports'
  | 'documents'
  | 'notifications'
  | 'account-settings';

export type SmActionPerm =
  | 'view'
  | 'create'
  | 'edit'
  | 'submit'
  | 'acknowledge'
  | 'approve'
  | 'reject'
  | 'export';

export interface SmAdditionalFlags {
  manageMultipleBuildings: boolean;
  accessAdditionalPlants: boolean;
  modifySchoolInfo: boolean;
  manageAdditionalAdmins: boolean;
  accessDetailedConsumption: boolean;
  viewAdditionalTechMonitoring: boolean;
  approveDeliveryRecords: boolean;
  approveServiceCompletion: boolean;
  accessAdditionalDocs: boolean;
  exportAdditionalReports: boolean;
  accessAdditionalFinancialInfo: boolean;
}

export interface SmPermissionConfig {
  roleCode: 'SCHOOL_ADMIN';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedSchool: string;
  assignedBuildings: string[];
  assignedPlants: string[];
  actions: Record<SmActionPerm, boolean>;
  additional: SmAdditionalFlags;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface SmSchoolProfile {
  schoolName: string;
  schoolId: string;
  regInfo: string;
  address: string;
  district: string;
  region: string;
  adminName: string;
  contactPhone: string;
  contactEmail: string;
  buildings: string;
  projectCode: string;
}

export interface SmPlantInfo {
  plantName: string;
  capacityKw: string;
  installDate: string;
  commissioningDate: string;
  panelDetails: string;
  inverterDetails: string;
  equipmentInfo: string;
  warrantyInfo: string;
  operationalStatus: string;
  iotConnected: boolean;
}

export interface SmDeliveryRecord {
  id: string;
  itemName: string;
  scheduleDate: string;
  status: 'Expected' | 'Dispatched' | 'Delivered' | 'Acknowledged' | 'Missing Reported' | 'Damaged Reported';
  remarks: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  history: string[];
}

export interface SmComplaintRecord {
  id: string;
  category:
    | 'Solar Plant Issue'
    | 'Inverter Problem'
    | 'Equipment Damage'
    | 'Generation Issue'
    | 'Electrical / Wiring'
    | 'Safety Concern';
  title: string;
  description: string;
  status: 'Open' | 'Assigned' | 'In Progress' | 'Resolved';
  assignedTeam: string;
  createdAt: string;
  history: string[];
}

export interface SmMaintenanceRecord {
  id: string;
  type: 'Preventive' | 'Corrective';
  title: string;
  scheduledDate: string;
  technician: string;
  visitConfirmed: boolean;
  completionAcknowledged: boolean;
  status: 'Scheduled' | 'Pending' | 'Completed';
}

export interface SmInspectionRecord {
  id: string;
  scheduledDate: string;
  title: string;
  observations: string;
  schoolObservation: string;
  clearanceStatus: 'Pending' | 'Cleared';
  correctiveActionStatus: string;
}

export interface SmHandoverRecord {
  id: string;
  requestDate: string;
  completionSummary: string;
  schoolStatus: 'Pending Review' | 'Acknowledged' | 'Objection Submitted' | 'Correction Requested';
  govtAcceptanceStatus: 'Pending Government Acceptance' | 'Accepted' | 'Rejected';
  observation: string;
  history: string[];
}

export interface SmDocumentRecord {
  id: string;
  category: string;
  title: string;
  fileRef: string;
  uploadedAt: string;
}

export interface SmNotificationRecord {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}

export interface SmState {
  school: SmSchoolProfile;
  plant: SmPlantInfo;
  installationStage: {
    sitePrep: number;
    structure: number;
    panels: number;
    inverter: number;
    wiring: number;
    testing: number;
  };
  deliveries: SmDeliveryRecord[];
  complaints: SmComplaintRecord[];
  maintenance: SmMaintenanceRecord[];
  inspections: SmInspectionRecord[];
  handovers: SmHandoverRecord[];
  documents: SmDocumentRecord[];
  notifications: SmNotificationRecord[];
  accountSettings: {
    language: 'en' | 'ta' | 'te';
    alertsEnabled: boolean;
  };
  auditTrail: { id: string; entity: string; action: string; actor: string; timestamp: string }[];
}
