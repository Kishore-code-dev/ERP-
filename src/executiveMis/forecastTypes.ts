export type ForecastScheduleStatus =
  | 'On Schedule'
  | 'Early'
  | 'Delayed'
  | 'Attention Required';

export type ForecastWorkflowStatus =
  | 'Draft'
  | 'Submitted'
  | 'Approved'
  | 'Rejected'
  | 'Revised';

export type ForecastEstimationMode =
  | 'Calculated (Assumptions)'
  | 'Manual Estimate';

export type ForecastDependencyStage =
  | 'Survey'
  | 'Material Delivery'
  | 'Installation'
  | 'Commissioning'
  | 'Handover';

export type ForecastDelayCategory =
  | 'Material Shortage'
  | 'Workforce Constraint'
  | 'Approval & Inspection Lag'
  | 'Site Access & Civil Readiness'
  | 'Grid & DISCOM Dependency'
  | 'Missing Progress Update';

export type ForecastConfidenceLevel = 'High' | 'Moderate' | 'Low';

export interface ForecastAssumptions {
  activeTeamsAssigned: number;
  materialLeadBufferDays: number;
  approvalInspectionLagDays: number;
  weatherOrExamBufferDays: number;
  weeklyCapacityKwRate: number;
  assumptionNotes: string;
}

export interface ForecastMilestoneItem {
  milestoneId: string; // references GANTT_MILESTONES id
  phaseLabel: string;
  baselineDate: string;
  actualOrCurrentPct: number;
  forecastDate: string;
  varianceDays: number;
  impactingForecast: boolean;
  remainingActivity: string;
  estimatedRemainingDays: number;
}

export interface ForecastVersionSnapshot {
  version: string;
  createdAt: string;
  createdBy: string;
  estimationMode: ForecastEstimationMode;
  forecastStartDate: string;
  expectedCompletionDate: string;
  forecastCompletionPct: number;
  projectedDelayDays: number;
  assumptions: ForecastAssumptions;
  remarks: string;
  supportingDocs: string[];
  workflowStatus: ForecastWorkflowStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewRemarks?: string;
}

export interface ForecastRevisionEntry {
  id: string;
  forecastId: string;
  projectCode: string;
  projectName: string;
  version: string;
  action:
    | 'Created'
    | 'Updated'
    | 'Submitted'
    | 'Approved'
    | 'Rejected'
    | 'Revised Version';
  actor: string;
  actorRole: string;
  timestamp: string;
  summary: string;
  remarks: string;
}

export interface ProjectForecastRecord {
  id: string;
  forecastCode: string;
  projectCode: string;
  projectName: string;
  financialYear: 'FY 2025-26' | 'FY 2026-27';
  // Authoritative references to existing Executive MIS / Master entities
  zoneId: string;
  districtId: string;
  schoolCode: string;
  baselineMilestoneIds: string[];
  // Baseline & Actual dates/progress
  baselineStartDate: string;
  baselineCompletionDate: string;
  actualStartDate: string;
  baselineCompletionPct: number;
  actualCompletionPct: number;
  // Current Forecast (active version)
  currentVersion: string;
  estimationMode: ForecastEstimationMode;
  forecastStartDate: string;
  expectedCompletionDate: string;
  forecastCompletionPct: number;
  projectedDelayDays: number; // positive = delayed, negative = early, 0 = on schedule
  scheduleStatus: ForecastScheduleStatus;
  workflowStatus: ForecastWorkflowStatus;
  // Data quality & transparency
  dataCompletenessPct: number;
  confidenceLevel: ForecastConfidenceLevel;
  missingProgressUpdate: boolean;
  lastProgressSync: string;
  // Dependencies & Risk
  pendingStage: ForecastDependencyStage;
  delayCategory: ForecastDelayCategory | 'None';
  responsibleDepartment: string;
  responsibleTeam: string;
  materialShortageItem?: string;
  workforceConstraintNote?: string;
  pendingInspectionNote?: string;
  // Ownership & Sign-off
  createdAt: string;
  createdBy: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewRemarks?: string;
  assumptions: ForecastAssumptions;
  remarks: string;
  supportingDocs: string[];
  milestones: ForecastMilestoneItem[];
  versions: ForecastVersionSnapshot[];
}

export interface ForecastAccuracyRecord {
  id: string;
  period: string;
  zoneId: string;
  zoneName: string;
  forecastsEvaluated: number;
  meanAbsErrorDays: number;
  onTimeHitRatePct: number;
  dataSufficiency: 'Verified Sample' | 'Limited Historical Data';
  notes: string;
}

export interface ForecastGlobalFilters {
  financialYear: 'FY 2025-26' | 'FY 2026-27' | 'All FY';
  zoneId: string;
  districtId: string;
  schoolCode: string;
  projectCode: string;
  workflowStatus: string;
}
