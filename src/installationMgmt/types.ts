export type InstallationSectionView =
  | 'dashboard'
  | 'schedule'
  | 'school-planning'
  | 'workforce'
  | 'readiness'
  | 'execution'
  | 'electrical-iot'
  | 'assets-qr'
  | 'materials'
  | 'evidence'
  | 'daily-reports'
  | 'stoppages-issues'
  | 'inspections'
  | 'completion-workflow'
  | 'rework'
  | 'reports-mis';

export type InstallRolePerspective =
  | 'Super Administrator'
  | 'Regional Manager'
  | 'District Manager'
  | 'Project Manager'
  | 'Installation Supervisor'
  | 'Quality Engineer'
  | 'Site Engineer';

export type ActivityStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'On Hold'
  | 'Delayed'
  | 'Rework';

export type VerificationStatus = 'Pending' | 'Submitted' | 'Verified' | 'Approved' | 'Rejected';

export type ReadinessStatus = 'Ready' | 'Partially Ready' | 'Not Ready' | 'On Hold';

export type DelayReasonCategory =
  | 'Material shortage'
  | 'Site not ready'
  | 'Permission pending'
  | 'Weather conditions'
  | 'Workforce shortage'
  | 'Equipment unavailability'
  | 'Technical issue'
  | 'School access restrictions'
  | 'Civil work delay'
  | 'Grid interconnection delay'
  | 'Other reasons';

export interface ActivityDefinition {
  key: string;
  phase: 'Preparation' | 'Civil & Mech' | 'DC/AC Equipment' | 'Cabling & Grid' | 'IoT & Protection' | 'Inspection';
  label: string;
  dependsOn: string[];
  defaultWeight: number;
}

export interface ActivityRecord {
  key: string;
  status: ActivityStatus;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  plannedQty: number;
  completedQty: number;
  uom: string;
  assignedEngineer: string;
  assignedSupervisor: string;
  progressPct: number;
  verification: VerificationStatus;
  verifiedBy?: string;
  remarks: string;
  evidenceCount: number;
  history: { ts: string; actor: string; note: string }[];
}

export interface PermissionItem {
  id: string;
  type: 'Site Access' | 'School Authority' | 'Electrical Shutdown';
  requestDate: string;
  approvalDate?: string;
  validTill?: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Expired';
  authorityName: string;
  docRef: string;
}

export interface SiteReadinessRecord {
  siteAccessible: boolean;
  rooftopAccessible: boolean;
  structuralReady: boolean;
  storageReady: boolean;
  safetyReady: boolean;
  materialVerified: boolean;
  onHoldReason?: string;
  permissions: PermissionItem[];
}

export interface MaterialLineItem {
  id: string;
  code: string;
  name: string;
  uom: string;
  bomQty: number;
  issuedQty: number;
  consumedQty: number;
  returnedUnusedQty: number;
  damagedQty: number;
  warehouseRef: string;
}

export interface AdditionalMaterialRequest {
  id: string;
  schoolId: string;
  itemCode: string;
  itemName: string;
  qty: number;
  uom: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedBy: string;
  requestedAt: string;
}

export interface InstalledAsset {
  id: string;
  assetTag: string;
  category: 'Solar Panel' | 'Inverter' | 'ACDB' | 'DCDB' | 'Energy Meter' | 'CT' | 'SPD' | 'IoT Gateway' | 'IoT Enclosure';
  oem: string;
  model: string;
  serialNumber: string;
  schoolId: string;
  building: string;
  installedDate: string;
  warrantyMonths: number;
  status: 'Installed' | 'Verified' | 'Defect Logged';
}

export interface EvidenceItem {
  id: string;
  schoolId: string;
  stage: 'Before' | 'During' | 'After';
  activityKey: string;
  caption: string;
  lat: number;
  lng: number;
  timestamp: string;
  uploadedBy: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  remarks?: string;
}

export interface QualityCheckItem {
  id: string;
  label: string;
  result: 'Pass' | 'Fail' | 'Not Applicable' | 'Pending';
  inspector: string;
  date: string;
  remarks: string;
}

export interface SafetyCheckItem {
  id: string;
  label: string;
  result: 'Pass' | 'Fail' | 'Not Applicable' | 'Pending';
  inspector: string;
  date: string;
  remarks: string;
}

export interface WorkStoppage {
  id: string;
  schoolId: string;
  activityKey: string;
  teamName: string;
  stoppedAt: string;
  restartedAt?: string;
  durationHrs: number;
  category: DelayReasonCategory;
  revisedEnd?: string;
  remarks: string;
  status: 'Active' | 'Resolved';
}

export interface SiteIssue {
  id: string;
  schoolId: string;
  activityKey: string;
  category: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  assignedTo: string;
  status: 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';
  correctiveAction: string;
  createdAt: string;
}

export interface ReworkItem {
  id: string;
  schoolId: string;
  activityKey: string;
  defectCategory: string;
  severity: 'Critical' | 'Major' | 'Minor';
  assignedTeam: string;
  deadline: string;
  status: 'Open' | 'In Progress' | 'Submitted' | 'Accepted' | 'Rejected';
  notes: string;
}

export interface DailyReport {
  id: string;
  date: string;
  schoolId: string;
  teamName: string;
  headcount: number;
  completedSummary: string;
  materialsUsed: string;
  pendingSummary: string;
  remarks: string;
  status: 'Submitted' | 'Verified';
}

export interface ApprovalStageEntry {
  stage:
    | 'Installation Team Submission'
    | 'Installation Supervisor Verification'
    | 'Quality Inspection Verification'
    | 'Technical Review'
    | 'Authorised Installation Approval';
  actor?: string;
  role?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Returned';
  timestamp?: string;
  remarks?: string;
}

export interface IotConfigRecord {
  gatewaySerial: string;
  oem: string;
  model: string;
  enclosureId: string;
  commCableSpec: string;
  commContinuity: 'Verified' | 'Pending';
  simId: string;
  carrier: string;
  signalStrength: 'Good' | 'Fair' | 'Weak' | 'Simulated Offline';
  configVersion: string;
  configDate: string;
  configuredBy: string;
  status: 'Configured (Simulated)' | 'Pending Config';
}

export interface SchoolInstallationRecord {
  id: string;
  planCode: string;
  udiseCode: string;
  schoolName: string;
  zone: string;
  district: string;
  building: string;
  capacityKw: number;
  surveyRef: string;
  boqRef: string;
  teamName: string;
  supervisor: string;
  leadEngineer: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: 'Scheduled' | 'In Progress' | 'Delayed' | 'Completed' | 'Pending Approval' | 'Approved';
  readiness: SiteReadinessRecord;
  activities: Record<string, ActivityRecord>;
  materials: MaterialLineItem[];
  gridUtility: string;
  gridPointId: string;
  gridStatus: 'Pending' | 'Ready' | 'Inspected';
  spdAcRating: string;
  spdDcRating: string;
  iot: IotConfigRecord;
  qualityChecklist: QualityCheckItem[];
  safetyChecklist: SafetyCheckItem[];
  approvals: ApprovalStageEntry[];
  completionDocVersion: 'Draft' | 'Submitted' | 'Verified' | 'Approved';
  scheduleRevisions: { ts: string; prevEnd: string; nextEnd: string; reason: string; by: string }[];
}

export interface WorkforceMember {
  id: string;
  empId: string;
  name: string;
  role: 'Installation Supervisor' | 'Engineer' | 'Technician' | 'Helper';
  teamName: string;
  skills: string;
  experienceYrs: number;
  zone: string;
  district: string;
  assignedSchoolId: string;
  startDate: string;
  endDate: string;
  attendance: 'Present' | 'Deployed' | 'On Leave' | 'Available';
  completedTasks: number;
}

export interface InstallationAuditEntry {
  id: string;
  ts: string;
  actor: string;
  role: string;
  schoolId: string;
  action: string;
  details: string;
}

export interface InstallationMgmtState {
  rolePerspective: InstallRolePerspective;
  selectedSchoolId: string;
  progressMode: 'weighted' | 'quantity';
  activityWeights: Record<string, number>;
  dailyTargetCount: number;
  dailyActualCount: number;
  schools: SchoolInstallationRecord[];
  workforce: WorkforceMember[];
  assets: InstalledAsset[];
  evidence: EvidenceItem[];
  additionalMaterialRequests: AdditionalMaterialRequest[];
  stoppages: WorkStoppage[];
  issues: SiteIssue[];
  reworks: ReworkItem[];
  dailyReports: DailyReport[];
  auditTrail: InstallationAuditEntry[];
}
