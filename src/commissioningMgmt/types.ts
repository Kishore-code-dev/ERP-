export type CommRolePerspective =
  | 'Super Administrator'
  | 'Commissioning Engineer'
  | 'Quality Engineer'
  | 'District Manager'
  | 'Regional Manager'
  | 'School Administrator'
  | 'Government Authority'
  | 'Main Contractor';

export type CommSectionView =
  | 'dashboard'
  | 'pending-handover'
  | 'schedule-engineers'
  | 'pre-comm-checklist'
  | 'mechanical-inspection'
  | 'dc-ac-testing'
  | 'insulation-earthing'
  | 'inverter-protection'
  | 'grid-sync-meter'
  | 'iot-verification'
  | 'field-vs-dashboard'
  | 'failures-capa'
  | 'recovery-alarms'
  | 'trial-runs'
  | 'punch-list'
  | 'joint-inspection'
  | 'reports-certs'
  | 'as-built-assets'
  | 'warranty-recon'
  | 'training'
  | 'handover-dossier'
  | 'final-acceptance'
  | 'mis';

export type TestResultStatus = 'Pass' | 'Fail' | 'Pending' | 'Not Applicable';

export type RecoveryState =
  | 'Pending'
  | 'In Progress'
  | 'Recovered'
  | 'Partially Recovered'
  | 'Failed'
  | 'Verified';

export type TrialRunStatus =
  | 'Planned'
  | 'Scheduled'
  | 'Ongoing'
  | 'Completed'
  | 'Failed'
  | 'On Hold';

export type PunchListStatus =
  | 'Open'
  | 'Assigned'
  | 'In Progress'
  | 'Rectified'
  | 'Reinspection Required'
  | 'Closed';

export interface TestingEngineer {
  id: string;
  empId: string;
  name: string;
  qualification: string;
  zone: string;
  district: string;
  availability: 'Available' | 'Allocated' | 'On Leave';
  activeAssignments: number;
  completedTests: number;
  assignedSchoolCodes: string[];
}

export interface TestingScheduleRecord {
  id: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  capacityKw: number;
  installationApproved: boolean;
  plannedStart: string;
  plannedEnd: string;
  engineerId: string;
  engineerName: string;
  status: 'Scheduled' | 'Ongoing' | 'Completed' | 'Delayed' | 'Postponed';
  rescheduleReason?: string;
}

export interface PreCommItem {
  id: string;
  schoolCode: string;
  category: string;
  label: string;
  mandatory: boolean;
  status: TestResultStatus;
  remarks: string;
  engineer: string;
  timestamp: string;
  evidenceRef?: string;
  capaRef?: string;
}

export interface ElectricalTestRecord {
  id: string;
  refNo: string;
  schoolCode: string;
  plantId: string;
  domain: 'Mechanical' | 'DC Voltage' | 'DC Current' | 'Polarity' | 'AC Voltage' | 'AC Current' | 'Frequency' | 'Phase Sequence' | 'Insulation' | 'Earth Resistance' | 'Earth Continuity';
  pointOrString: string;
  measuredValue: string;
  approvedLimitLabel: string;
  instrument: string;
  engineer: string;
  testedAt: string;
  mandatory: boolean;
  status: TestResultStatus;
  remarks: string;
  submittedBy: string;
  verifiedBy?: string;
}

export interface ProtectionSettingItem {
  id: string;
  schoolCode: string;
  parameter: string;
  configuredValue: string;
  approvedRefRange: string;
  sourceDoc: string;
  status: TestResultStatus;
  remarks: string;
}

export interface GridMeterCheck {
  id: string;
  schoolCode: string;
  gridAvailable: boolean;
  gridVoltageOk: boolean;
  gridFreqOk: boolean;
  phaseSeqOk: boolean;
  protectionVerified: boolean;
  syncStatus: 'Ready' | 'Sync Test Passed' | 'Pending' | 'Grid Approval Awaited';
  gridConnectionApproved: boolean;
  meterMakeModel: string;
  meterSerial: string;
  ctRatio: string;
  phaseMapping: string;
  initialReadingKwh: number;
  meterCommStatus: 'Verified' | 'Pending';
}

export interface IotVerifyRecord {
  id: string;
  schoolCode: string;
  gatewaySerial: string;
  inverterSerial: string;
  mappingStatus: 'Verified' | 'Duplicate Flag' | 'Missing';
  simNetwork: string;
  signalStrengthDbm: number;
  commProtocol: string;
  commStatus: 'Connected (Sim)' | 'Intermittent (Sim)' | 'Offline (Sim)';
  lastPacketAt: string;
  offlineRecoveryState: RecoveryState;
  missingPeriod?: string;
  recoveredTimestamps?: string;
  duplicateDataFlag?: boolean;
  remarks: string;
}

export interface AlarmVerifyRecord {
  id: string;
  schoolCode: string;
  alarmType: string;
  thresholdConfigured: string;
  expectedBehaviour: string;
  actualBehaviour: string;
  ticketTriggered: boolean;
  simulatedTicketRef?: string;
  ticketCategory?: string;
  ticketPriority?: 'Critical' | 'High' | 'Medium' | 'Low';
  duplicateDetected?: boolean;
  status: 'Verified' | 'Failed' | 'Pending';
  verifiedAt: string;
}

export interface FieldVsDashboardRow {
  id: string;
  schoolCode: string;
  deviceId: string;
  parameter: string;
  fieldValue: number;
  dashboardValue: number;
  unit: string;
  tolerancePct: number;
  fieldCapturedAt: string;
  dashboardCapturedAt: string;
  contextNote: string;
  status: 'Match' | 'Mismatch' | 'Pending Verification' | 'Non-Comparable Context';
}

export interface FailureCapaRecord {
  id: string;
  schoolCode: string;
  testRef: string;
  equipment: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  mandatoryGate: boolean;
  assignedTo: string;
  status: 'Open' | 'In Correction' | 'Retest Scheduled' | 'Closed';
  originalReading: string;
  retestReading?: string;
  dueDate: string;
  evidenceNote?: string;
}

export interface TrialRunRecord {
  id: string;
  schoolCode: string;
  schoolName: string;
  capacityKw: number;
  engineerName: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  status: TrialRunStatus;
  observations: {
    id: string;
    at: string;
    generationKwh: number;
    dcV: number;
    acV: number;
    gridAvailable: boolean;
    iotCommOk: boolean;
    alarmsCount: number;
    remarks: string;
  }[];
}

export interface PunchListItem {
  id: string;
  refNo: string;
  schoolCode: string;
  schoolName: string;
  category: 'Electrical' | 'Mechanical' | 'Equipment Install' | 'Communication' | 'Documentation' | 'Safety' | 'Quality' | 'Other';
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  mandatory: boolean;
  assignedTo: string;
  dueDate: string;
  reportedBy: string;
  createdAt: string;
  rectificationNotes?: string;
  evidenceSubmitted?: boolean;
  status: PunchListStatus;
  closedBy?: string;
  closedAt?: string;
}

export interface JointInspectionRecord {
  id: string;
  refNo: string;
  schoolCode: string;
  schoolName: string;
  inspectionDate: string;
  location: string;
  purpose: string;
  outcome: 'Accepted' | 'Accepted with Observations' | 'Reinspection Required' | 'Rejected' | 'Scheduled';
  punchListRefs: string[];
  participants: {
    id: string;
    name: string;
    role: string;
    organisation: string;
    acknowledged: boolean;
    ackAt?: string;
    remarks?: string;
  }[];
}

export interface AsBuiltDrawingRecord {
  id: string;
  schoolCode: string;
  drawingNo: string;
  type: 'SLD' | 'Electrical Layout' | 'Panel Layout' | 'Mounting Structure' | 'Cable Routing' | 'Earthing & LP' | 'Inverter Layout' | 'IoT Architecture';
  designRef: string;
  revision: string;
  stage: 'Approved Design' | 'As-Built Draft' | 'As-Built Verified' | 'As-Built Approved';
  preparedBy: string;
  verifiedBy?: string;
  updatedAt: string;
}

export interface CommissionedAssetRecord {
  id: string;
  assetId: string;
  schoolCode: string;
  category: string;
  name: string;
  oem: string;
  model: string;
  serialNo: string;
  rating: string;
  commissionedDate: string;
  qrRef: string;
  warrantyCertNo: string;
  warrantyStart: string;
  warrantyEnd: string;
  warrantyStatus: 'Active' | 'Expiring Soon' | 'Expired' | 'Pending Doc';
  status: 'Active' | 'Under Review';
}

export interface MaterialReconRow {
  id: string;
  schoolCode: string;
  itemCode: string;
  itemName: string;
  uom: string;
  approvedBom: number;
  issued: number;
  additional: number;
  consumed: number;
  returnedGood: number;
  damaged: number;
  warehouseReceiptRef?: string;
  verified: boolean;
}

export interface CustomerTrainingRecord {
  id: string;
  schoolCode: string;
  schoolName: string;
  date: string;
  durationHrs: number;
  trainer: string;
  attendeesCount: number;
  topics: string[];
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  status: 'Completed' | 'Scheduled' | 'Awaiting Ack';
}

export interface DossierSectionItem {
  id: string;
  sectionCode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  sectionTitle: string;
  docTitle: string;
  mandatory: boolean;
  status: 'Verified' | 'Uploaded' | 'Missing';
  version: string;
  updatedAt: string;
}

export interface FinalAcceptanceRecord {
  id: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  capacityKw: number;
  commissioningApproved: boolean;
  commissioningApprovedBy?: string;
  punchListClosed: boolean;
  jointInspectionDone: boolean;
  dossierCompletePct: number;
  schoolAcknowledged: boolean;
  schoolAckBy?: string;
  govtAcceptanceApproved: boolean;
  govtApprovedBy?: string;
  certNumber?: string;
  certIssuedAt?: string;
  completionCertNumber?: string;
  stage:
    | 'Commissioning Completion'
    | 'Punch List Verification'
    | 'Joint Inspection'
    | 'Handover Dossier'
    | 'School Acknowledgment'
    | 'Government Review'
    | 'Final Accepted';
  remarks: string;
}

export interface CommAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}

export interface CommissioningState {
  rolePerspective: CommRolePerspective;
  selectedSchoolCode: string;
  engineers: TestingEngineer[];
  schedules: TestingScheduleRecord[];
  preCommItems: PreCommItem[];
  electricalTests: ElectricalTestRecord[];
  protectionSettings: ProtectionSettingItem[];
  gridMeterChecks: GridMeterCheck[];
  iotVerifications: IotVerifyRecord[];
  alarmVerifications: AlarmVerifyRecord[];
  fieldVsDashboard: FieldVsDashboardRow[];
  failuresCapa: FailureCapaRecord[];
  trialRuns: TrialRunRecord[];
  punchList: PunchListItem[];
  jointInspections: JointInspectionRecord[];
  asBuiltDrawings: AsBuiltDrawingRecord[];
  assets: CommissionedAssetRecord[];
  materialRecon: MaterialReconRow[];
  trainings: CustomerTrainingRecord[];
  dossierItems: DossierSectionItem[];
  finalAcceptances: FinalAcceptanceRecord[];
  auditLog: CommAuditEntry[];
}
