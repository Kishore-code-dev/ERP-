export type FeSection =
  | 'dashboard'
  | 'assignments'
  | 'surveys'
  | 'feasibility'
  | 'installation'
  | 'inspections'
  | 'commissioning'
  | 'equipment'
  | 'iot'
  | 'maintenance'
  | 'materials'
  | 'visits'
  | 'documents'
  | 'reports'
  | 'notifications'
  | 'profile';

export type FeActionPerm =
  | 'view'
  | 'create'
  | 'edit'
  | 'submit'
  | 'verify'
  | 'approve'
  | 'reject'
  | 'export';

export interface FeAdditionalFlags {
  accessAdditionalProjects: boolean;
  modifySubmittedSurveys: boolean;
  approveSurveySubmissions: boolean;
  approveInstallationInspections: boolean;
  approveCommissioningReports: boolean;
  modifyEquipmentAssets: boolean;
  manageFaultCodes: boolean;
  approveSpareRequests: boolean;
  accessAdditionalIot: boolean;
  accessConfidentialDocs: boolean;
  generateAdditionalReports: boolean;
}

export interface FePermChangeEntry {
  id: string;
  timestamp: string;
  changedBy: string;
  detail: string;
}

export interface FePermissionConfig {
  roleCode: 'FIELD_ENGINEER';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedProjects: string[];
  assignedDistricts: string[];
  assignedSchools: string[];
  assignedPlants: string[];
  actions: Record<FeActionPerm, boolean>;
  additional: FeAdditionalFlags;
  changeHistory: FePermChangeEntry[];
}

export interface FeAssignment {
  id: string;
  projectCode: string;
  projectName: string;
  schoolName: string;
  district: string;
  location: string;
  siteContact: string;
  contractor: string;
  subcontractor: string;
  schedule: string;
  specs: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  deadline: string;
  status: 'Assigned' | 'Survey Pending' | 'In Progress' | 'Completed';
}

export interface FeSurvey {
  id: string;
  surveyNo: string;
  projectCode: string;
  schoolName: string;
  gpsCoords: string;
  rooftopDims: string;
  roofCondition: string;
  shadingNotes: string;
  availableSpaceSqm: string;
  electricalInfra: string;
  gridDetails: string;
  accessibility: string;
  photoRef: string;
  observations: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  createdBy: string;
  reviewedBy: string;
  editHistory: string[];
  createdAt: string;
}

export interface FeFeasibility {
  id: string;
  surveyRef: string;
  projectCode: string;
  proposedCapacityKw: string;
  suitability: 'Suitable' | 'Conditional' | 'Not Suitable';
  orientationTilt: string;
  shadingAssessment: string;
  limitations: string;
  requirements: string;
  observations: string;
  status: 'Submitted' | 'Approved' | 'Rejected';
  createdBy: string;
  reviewedBy: string;
  createdAt: string;
}

export interface FeInstallationLog {
  id: string;
  projectCode: string;
  stage: 'Structure' | 'Solar Panels' | 'Alignment' | 'Inverter' | 'DC/AC Wiring' | 'Earthing & Protection';
  progressPct: number;
  photoRef: string;
  defects: string;
  observations: string;
  status: 'In Progress' | 'Completed' | 'Defect Logged';
  createdAt: string;
}

export interface FeInspection {
  id: string;
  inspectionNo: string;
  projectCode: string;
  checklistSummary: string;
  specVerified: boolean;
  workmanshipRating: 'Pass' | 'Minor Issues' | 'Non-Compliant';
  measurements: string;
  defects: string;
  nonComplianceNotes: string;
  correctiveAction: string;
  correctionVerified: boolean;
  photoRef: string;
  status: 'Submitted' | 'Approved' | 'Rejected';
  createdBy: string;
  reviewedBy: string;
  createdAt: string;
}

export interface FeCommissioning {
  id: string;
  reportNo: string;
  projectCode: string;
  inverterInfo: string;
  stringInfo: string;
  safetyChecklistOk: boolean;
  voltageCurrent: string;
  insulationResistance: string;
  earthingOhm: string;
  inverterParams: string;
  gridSyncOk: boolean;
  generationTest: string;
  evidenceRef: string;
  status: 'Submitted' | 'Approved' | 'Rejected';
  createdBy: string;
  reviewedBy: string;
  createdAt: string;
}

export interface FeEquipment {
  id: string;
  projectCode: string;
  equipmentType: 'Solar Panel' | 'Inverter' | 'Structure' | 'DCDB/ACDB' | 'Cable' | 'Meter/Gateway' | 'Other';
  serialNumber: string;
  manufacturer: string;
  specs: string;
  qty: number;
  installDate: string;
  warrantyInfo: string;
  photoRef: string;
  condition: 'Verified' | 'Damaged' | 'Incorrect';
  remarks: string;
  createdAt: string;
}

export interface FeIotReading {
  id: string;
  plantCode: string;
  source: 'Live IoT' | 'Simulated';
  timestamp: string;
  powerKw: number;
  voltageV: number;
  currentA: number;
  mpptStatus: string;
  commStatus: 'Online' | 'Offline';
  alarm: string;
}

export interface FeMaintenanceTicket {
  id: string;
  ticketNo: string;
  projectCode: string;
  affectedComponent: string;
  faultDescription: string;
  diagnosis: string;
  replacedSpares: string;
  repairPhotoRef: string;
  recommendedAction: string;
  status: 'Open' | 'In Progress' | 'Completed' | 'Escalated';
  createdAt: string;
}

export interface FeMaterialRequest {
  id: string;
  reqNo: string;
  projectCode: string;
  itemType: 'Material' | 'Spare Part' | 'Damaged Replacement';
  itemName: string;
  qty: number;
  justification: string;
  photoRef: string;
  usedQty: number;
  status: 'Pending' | 'Approved' | 'Issued' | 'Rejected';
  createdBy: string;
  createdAt: string;
}

export interface FeVisitLog {
  id: string;
  visitDate: string;
  projectCode: string;
  schoolName: string;
  arrivalTime: string;
  departureTime: string;
  teamDetails: string;
  workforceNotes: string;
  photoRef: string;
  dailyReport: string;
  status: 'Scheduled' | 'Completed';
}

export interface FeDocument {
  id: string;
  title: string;
  category:
    | 'Site Survey'
    | 'Feasibility'
    | 'Engineering Drawing'
    | 'Equipment Spec'
    | 'Installation Guideline'
    | 'Inspection Checklist'
    | 'Testing Report'
    | 'Commissioning Report'
    | 'Maintenance Report'
    | 'Warranty Document'
    | 'Technical Photo';
  projectCode: string;
  refOrLink: string;
  confidential: boolean;
  uploadedAt: string;
}

export interface FeAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  module: string;
}

export interface FeProfile {
  fullName: string;
  employeeId: string;
  designation: string;
  department: string;
  qualifications: string;
  email: string;
  phone: string;
  language: 'en' | 'ta' | 'te';
  notifyAssignments: boolean;
  notifyIssues: boolean;
  notifyApprovals: boolean;
}

export interface FeState {
  assignments: FeAssignment[];
  surveys: FeSurvey[];
  feasibilities: FeFeasibility[];
  installations: FeInstallationLog[];
  inspections: FeInspection[];
  commissionings: FeCommissioning[];
  equipment: FeEquipment[];
  iotReadings: FeIotReading[]; // read-only; starts empty — zero simulated data
  maintenance: FeMaintenanceTicket[];
  materialRequests: FeMaterialRequest[];
  visits: FeVisitLog[];
  documents: FeDocument[];
  auditTrail: FeAuditEntry[];
  profile: FeProfile;
}

export interface FeAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  ref: string;
}

export type FeReportType =
  | 'daily-activity'
  | 'site-surveys'
  | 'feasibility'
  | 'inspections'
  | 'equipment'
  | 'commissioning'
  | 'maintenance'
  | 'technical-issues'
  | 'corrective-actions'
  | 'site-progress';
