export type SurveyStatus =
  | 'Planned'
  | 'Scheduled'
  | 'In Progress'
  | 'Submitted'
  | 'Under Verification'
  | 'Under Technical Approval'
  | 'Approved'
  | 'Returned for Correction'
  | 'Rejected'
  | 'Rescheduled'
  | 'Cancelled'
  | 'Overdue';

export type SurveyPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type RoofType = 'RCC' | 'Metal Sheet' | 'Tiled' | 'Asbestos' | 'Other';

export type NetworkStatus = 'Available' | 'Weak' | 'Unavailable' | 'Not Tested';

export type SyncStatus = 'Synchronized' | 'Saved Locally' | 'Pending Sync' | 'Failed' | 'Conflict';

export type SurveyRolePerspective =
  | 'Super Administrator'
  | 'Regional Manager'
  | 'District Manager'
  | 'Project Manager'
  | 'Survey Engineer'
  | 'Design Engineer';

export type SurveySectionView =
  | 'dashboard'
  | 'planning'
  | 'scheduling'
  | 'teams'
  | 'targets'
  | 'checklist'
  | 'forms'
  | 'field-survey'
  | 'offline-sync'
  | 'bom-drawings'
  | 'doc-versions'
  | 'submissions'
  | 'verification'
  | 'approvals'
  | 'corrections'
  | 'resurveys'
  | 'delays'
  | 'reports-pdf'
  | 'certificates'
  | 'productivity'
  | 'mis';

export interface SurveyTeam {
  id: string;
  code: string;
  name: string;
  zone: string;
  district: string;
  leaderName: string;
  engineerIds: string[];
  technicians: string[];
  dailyCapacity: number;
  activeAssignments: number;
  completedToday: number;
  availability: 'Available' | 'On Field' | 'Busy' | 'Leave';
  history: { id: string; time: string; note: string }[];
}

export interface SurveyEngineer {
  id: string;
  empId: string;
  name: string;
  designation: string;
  phone: string;
  email: string;
  zone: string;
  district: string;
  teamId: string;
  dailyTarget: number;
  completedToday: number;
  monthlyTarget: number;
  completedMonth: number;
  firstTimeAcceptRate: number;
  rejectedCount: number;
  resurveyCount: number;
  avgCompletionHrs: number;
  availability: 'Available' | 'On Site' | 'En Route' | 'Leave';
}

export interface DailySurveyTarget {
  id: string;
  date: string;
  engineerId: string;
  teamId: string;
  district: string;
  targetCount: number;
  completedCount: number;
  pendingCount: number;
  missedCount: number;
  rescheduledCount: number;
  distanceKm: number;
}

export interface BuildingRecord {
  id: string;
  name: string;
  buildingType: string;
  material: string;
  floors: number;
  heightMeters: number;
  roofAccess: 'Permanent Staircase' | 'Metal Ladder' | 'Restricted' | 'External Access Required';
  structuralCondition: 'Good' | 'Fair' | 'Needs Repair' | 'Unsafe';
  visibleDamage: string;
  totalRoofSqm: number;
  usableRoofSqm: number;
  obstructedSqm: number;
  lengthM: number;
  widthM: number;
}

export interface ChecklistItem {
  id: string;
  category:
    | 'School Infrastructure'
    | 'Rooftop'
    | 'Electrical'
    | 'Structural'
    | 'Solar Feasibility'
    | 'Equipment Locations'
    | 'Cable Routes'
    | 'Earthing'
    | 'Lightning Protection'
    | 'IoT Connectivity';
  prompt: string;
  responseType: 'Yes/No' | 'Pass/Fail' | 'Dropdown' | 'Measurement' | 'Text' | 'Attachment';
  mandatory: boolean;
  options?: string[];
  value: string;
  status: 'Completed' | 'Pending' | 'Skipped' | 'Failed';
  supervisorRemark?: string;
}

export interface SurveyEvidence {
  id: string;
  category:
    | 'School Exterior'
    | 'Rooftop'
    | 'Electrical Panel'
    | 'Energy Meter'
    | 'Cable Route'
    | 'Proposed Equipment Location'
    | 'Shading'
    | 'Representative Ack'
    | 'Other';
  fileName: string;
  mediaType: 'Photo' | 'Video' | 'Document';
  lat: number;
  lng: number;
  capturedAt: string;
  uploadStatus: 'Uploaded' | 'Pending' | 'Failed';
  verificationStatus: 'Verified' | 'Pending' | 'Rejected';
}

export interface SiteBomLine {
  id: string;
  itemCode: string;
  description: string;
  category: string;
  specs: string;
  qty: number;
  boqQty?: number;
  uom: string;
  estimatedUnitCostInr: number;
  buildingName?: string;
}

export interface SurveyDrawing {
  id: string;
  title: string;
  drawingNo: string;
  type: 'SLD' | 'Rooftop Layout' | 'Panel Arrangement' | 'Cable Routing';
  format: 'PDF' | 'PNG' | 'JPG';
  revision: string;
  uploadedBy: string;
  uploadedAt: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Superseded';
  remarks: string;
  buildingRef?: string;
}

export interface SurveyDocVersion {
  id: string;
  docName: string;
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Superseded';
  revisionRemarks: string;
  isCurrentApproved: boolean;
}

export interface ApprovalStageEntry {
  stage: 'Survey Engineer Submission' | 'Supervisor Verification' | 'Design Engineer / Technical Review' | 'Authorised Technical Approval';
  role: string;
  actor: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Returned' | 'Skipped';
  timestamp?: string;
  remarks: string;
}

export interface CapacityRuleConfig {
  id: string;
  label: string;
  sqmPerKwPlaceholder: number;
  deratingFactorPlaceholder: number;
  note: string;
  updatedBy: string;
  updatedAt: string;
  approved: boolean;
}

export interface ResurveyLink {
  id: string;
  originalRef: string;
  resurveyRef: string;
  reason: 'Incomplete Info' | 'Incorrect Measurements' | 'GPS Mismatch' | 'Changed Site Conditions' | 'Technical Clarification' | 'Updated Requirements';
  assignedEngineerId: string;
  scheduledDate: string;
  priority: SurveyPriority;
  status: 'Requested' | 'Scheduled' | 'In Progress' | 'Completed';
  previousUsableSqm: number;
  updatedUsableSqm?: number;
  previousCapacityKw: number;
  updatedCapacityKw?: number;
  remarks: string;
}

export interface DelayRecord {
  id: string;
  surveyRef: string;
  schoolName: string;
  zone: string;
  district: string;
  engineerName: string;
  scheduledDate: string;
  revisedDate: string;
  delayDays: number;
  reason:
    | 'School Unavailable'
    | 'Weather Conditions'
    | 'Access Restrictions'
    | 'Engineer Unavailability'
    | 'Network Issues'
    | 'Incomplete Information'
    | 'Other';
  explanation: string;
  escalationStatus: 'Normal' | 'Escalated to DM' | 'Escalated to RM';
  managementRemark: string;
  pendingExplanation: boolean;
}

export interface SurveyCertificate {
  id: string;
  certificateNo: string;
  surveyRef: string;
  schoolName: string;
  udiseCode: string;
  district: string;
  zone: string;
  completedDate: string;
  engineerName: string;
  supervisorName: string;
  approverName: string;
  status: 'Issued' | 'Pending Approval' | 'Revoked' | 'Reissued';
  issuedAt?: string;
  version: string;
}

export interface FormTemplateField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'dropdown' | 'checkbox' | 'radio' | 'date' | 'measurement' | 'photo' | 'document';
  section: string;
  mandatory: boolean;
  conditionalOn?: string;
  options?: string[];
}

export interface ConfigurableFormTemplate {
  id: string;
  code: string;
  name: string;
  schoolCategory: string;
  buildingType: string;
  version: string;
  status: 'Published' | 'Draft' | 'Archived';
  updatedAt: string;
  fields: FormTemplateField[];
  history: { id: string; time: string; actor: string; summary: string }[];
}

export interface SurveyRecord {
  id: string;
  refNo: string;
  schoolId: string;
  schoolName: string;
  udiseCode: string;
  schoolCategory: string;
  address: string;
  zone: string;
  district: string;
  registeredLat: number;
  registeredLng: number;
  existingSolarKw: number;
  previousSurveyRef?: string;
  isDuplicateFlag?: boolean;
  priority: SurveyPriority;
  status: SurveyStatus;
  scheduledDate: string;
  expectedCompletionDate: string;
  completedDate?: string;
  assignedTeamId: string;
  assignedEngineerId: string;
  syncStatus: SyncStatus;
  offlineSavedAt?: string;
  lastSyncedAt?: string;
  syncError?: string;
  locked: boolean;
  version: string;
  gpsCheck: {
    checkInAt?: string;
    checkOutAt?: string;
    recordedLat?: number;
    recordedLng?: number;
    distanceMeters?: number;
    state: 'Not Started' | 'Checked In' | 'In Progress' | 'Checked Out';
    mismatchFlag: boolean;
    verificationStatus: 'Verified' | 'Pending' | 'Mismatched';
    remarks: string;
    history: { id: string; time: string; event: string; coords: string }[];
  };
  representative: {
    name: string;
    designation: string;
    phone: string;
    status: 'Acknowledged' | 'Pending' | 'Unavailable';
    acknowledgedAt?: string;
    signatureLabel?: string;
    remarks: string;
  };
  infrastructure: {
    buildingCount: number;
    floorCount: number;
    constructionType: string;
    approxAgeYears: number;
    structuralCondition: 'Good' | 'Fair' | 'Needs Repair';
    electricityAvailable: boolean;
    existingEquipment: string;
    accessibility: string;
    constraints: string;
  };
  buildings: BuildingRecord[];
  rooftop: {
    type: RoofType;
    surfaceCondition: string;
    structuralObservations: string;
    visibleDamage: string;
    suitability: 'Suitable' | 'Conditional' | 'Not Suitable';
    totalAreaSqm: number;
    usableAreaSqm: number;
    obstructedAreaSqm: number;
    lengthM: number;
    widthM: number;
    orientation: string;
    proposedPanelOrientation: string;
    tiltDeg: number;
    shadingLevel: 'None' | 'Low' | 'Moderate' | 'Severe';
    shadingObstructions: string;
    riskRemarks: string;
  };
  capacity: {
    ruleId: string;
    calculatedKw: number;
    recommendedKw: number;
    technicallyFeasibleKw: number;
    approvalStatus: 'Draft' | 'Pending Review' | 'Verified';
    verifiedBy?: string;
    notes: string;
  };
  electrical: {
    ebAvailable: boolean;
    supplyType: '3-Phase LT' | '1-Phase LT' | 'HT';
    sanctionedLoadKw: number;
    connectedLoadKw: number;
    meterNo: string;
    meterType: string;
    panelCondition: string;
    mdbCondition: string;
    existingProtection: string;
    remarks: string;
  };
  equipmentLocations: {
    inverterLoc: string;
    acdbLoc: string;
    dcdbLoc: string;
    monitoringLoc: string;
    iotGatewayLoc: string;
    safetyNotes: string;
  };
  cableRoutes: {
    acRouteDesc: string;
    acLengthM: number;
    dcRouteDesc: string;
    dcLengthM: number;
    routeType: string;
    obstacles: string;
  };
  earthingCivil: {
    existingEarthing: string;
    additionalEarthingReq: string;
    lightningProtectionReq: string;
    civilFoundationReq: string;
    mountingSupportReq: string;
    remarks: string;
  };
  iotNetwork: {
    gatewayLocation: string;
    operators: string[];
    signalStrengthDbm: number;
    availability: NetworkStatus;
    remarks: string;
  };
  checklist: ChecklistItem[];
  evidence: SurveyEvidence[];
  bomStatus: 'Draft' | 'Pending Review' | 'Approved' | 'Revised';
  bomLines: SiteBomLine[];
  drawings: SurveyDrawing[];
  docVersions: SurveyDocVersion[];
  approvalTrail: ApprovalStageEntry[];
  correctionCategory?: string;
  correctionSections?: string[];
  correctionRemarks?: string;
  submissionRemarks?: string;
  updatedAt: string;
}

export interface SurveyMgmtState {
  rolePerspective: SurveyRolePerspective;
  offlineMode: boolean;
  lastGlobalSyncAt: string;
  capacityRule: CapacityRuleConfig;
  teams: SurveyTeam[];
  engineers: SurveyEngineer[];
  targets: DailySurveyTarget[];
  surveys: SurveyRecord[];
  resurveys: ResurveyLink[];
  delays: DelayRecord[];
  certificates: SurveyCertificate[];
  formTemplates: ConfigurableFormTemplate[];
}
