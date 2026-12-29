export type IotRolePerspective =
  | 'Super Administrator'
  | 'IoT Monitoring Engineer'
  | 'Regional Manager'
  | 'District Manager'
  | 'District Technical Supervisor'
  | 'Field Technician'
  | 'Central Maintenance Authority';

export type IotSectionView =
  | 'solar-plants'
  | 'dashboard'
  | 'offline-dashboard'
  | 'ticket-dashboard'
  | 'devices'
  | 'connectivity'
  | 'data-monitoring'
  | 'alerts'
  | 'tickets'
  | 'assignment'
  | 'acknowledgment'
  | 'escalation'
  | 'sla-aging'
  | 'recovery-closure'
  | 'recurring-faults'
  | 'reports-mis'
  | 'settings';

export type HeartbeatState = 'Healthy' | 'Delayed' | 'Intermittent' | 'Offline' | 'Unknown';
export type FreshnessState = 'Fresh' | 'Delayed' | 'Stale' | 'Critical Stale' | 'Unknown';
export type FaultCategory =
  | 'Power Failure'
  | 'Communication Failure'
  | 'Inverter Fault'
  | 'Meter Fault'
  | 'Gateway Fault'
  | 'Data Failure';
export type TicketPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type AckStatus = 'Awaiting Acknowledgment' | 'Acknowledged' | 'Rejected' | 'Reassignment Requested';
export type RecoveryStatus =
  | 'Recovery Not Detected'
  | 'Recovery Detected'
  | 'Communication Restored'
  | 'Data Restored'
  | 'Recovery Under Verification'
  | 'Recovery Confirmed';
export type TicketStatus =
  | 'New'
  | 'Unassigned'
  | 'Awaiting Acknowledgment'
  | 'Acknowledged'
  | 'In Progress'
  | 'Escalated'
  | 'Pending Verification'
  | 'Resolved'
  | 'Closed'
  | 'Reopened';

export interface IotDeviceRecord {
  id: string;
  deviceId: string;
  name: string;
  category: 'Inverter' | 'IoT Gateway' | 'Energy Meter' | 'Weather Sensor';
  oem: string;
  model: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  gatewayId: string;
  expectedHeartbeatMins: number;
  lastHeartbeatAt: string;
  lastCommAt: string;
  lastDataReceiptAt: string;
  lastDashboardUpdateAt: string;
  heartbeatState: HeartbeatState;
  commChannelUp: boolean;
  freshnessState: FreshnessState;
  offlineDurationMins: number;
  interruptionCount: number;
  completenessPct: number;
  missingParams: string[];
  recoveryStatus: RecoveryStatus;
  stableCommMinutes: number;
  suspectedFailureType?: FaultCategory;
}

export interface IotAlertRecord {
  id: string;
  alertRef: string;
  deviceId: string;
  schoolCode: string;
  category: FaultCategory;
  priority: TicketPriority;
  detectedAt: string;
  message: string;
  status: 'Active' | 'Acknowledged' | 'Resolved';
  linkedTicketRef?: string;
}

export interface TicketActivityEvent {
  id: string;
  time: string;
  actor: string;
  role: string;
  type:
    | 'Generation'
    | 'Auto Assign'
    | 'Manual Assign'
    | 'Acknowledgment'
    | 'Reassignment'
    | 'Escalation'
    | 'Update'
    | 'Evidence'
    | 'Verification'
    | 'Closure'
    | 'Reopen';
  remarks: string;
}

export interface IotTicketRecord {
  id: string;
  ticketRef: string;
  deviceId: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  category: FaultCategory;
  priority: TicketPriority;
  source: 'Auto (Simulated)' | 'Manual';
  status: TicketStatus;
  assignedTeam: string;
  assignedTechId?: string;
  assignedTechName?: string;
  assignedAt?: string;
  ackStatus: AckStatus;
  ackAt?: string;
  ackRemarks?: string;
  createdAt: string;
  responseSlaHrs: number;
  resolutionSlaHrs: number;
  actualResponseHrs?: number;
  slaPaused: boolean;
  slaPauseReason?: string;
  escalationLevel: number;
  escalationAuthority: string;
  escalationReason?: string;
  evidenceSubmitted: boolean;
  evidenceVerified: boolean;
  requiresPhysicalRepair: boolean;
  deviceRecoveryStatus: RecoveryStatus;
  reopenCount: number;
  parentAlertRef?: string;
  summary: string;
  activity: TicketActivityEvent[];
}

export interface TechWorkloadRecord {
  id: string;
  empId: string;
  name: string;
  designation: string;
  team: string;
  zone: string;
  district: string;
  skills: FaultCategory[];
  available: boolean;
  activeTickets: number;
  resolvedCount: number;
  reopenedCount: number;
  avgAckHrs: number;
  avgResolutionHrs: number;
  slaCompliancePct: number;
}

export interface EscalationMatrixRow {
  level: number;
  role: string;
  responsibility: string;
  ackThresholdHrs: number;
  resolutionThresholdHrs: number;
  notifyChannels: string[];
}

export interface AutoClosureConfig {
  enabled: boolean;
  eligibleCategories: FaultCategory[];
  minStableMinutes: number;
  requireTelemetryRecovery: boolean;
  requireNoDuplicateOpen: boolean;
  requireEvidenceVerified: boolean;
  delayMinutes: number;
}

export interface IotMonitoringState {
  rolePerspective: IotRolePerspective;
  ticketNumberPattern: string;
  globalOfflineIntervalMins: number;
  agingBuckets: string[];
  autoClosure: AutoClosureConfig;
  escalationMatrix: EscalationMatrixRow[];
  devices: IotDeviceRecord[];
  alerts: IotAlertRecord[];
  tickets: IotTicketRecord[];
  technicians: TechWorkloadRecord[];
  duplicateChecks: {
    id: string;
    time: string;
    deviceId: string;
    category: FaultCategory;
    existingTicketRef: string;
    result: 'Merged / Updated Existing' | 'Allowed New Ticket';
    reason: string;
  }[];
  reassignmentHistory: {
    id: string;
    time: string;
    ticketRef: string;
    fromAssignee: string;
    toAssignee: string;
    reason: string;
    by: string;
  }[];
}
