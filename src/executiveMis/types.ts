export type MisRolePerspective =
  | 'Super Administrator'
  | 'CEO / Director'
  | 'Government Authority'
  | 'Finance Manager'
  | 'Project Manager'
  | 'Regional Manager'
  | 'District Manager'
  | 'IoT Monitoring Engineer'
  | 'Maintenance Manager'
  | 'School Administrator';

export type ExecMisSectionView =
  // EXECUTIVE DASHBOARD
  | 'exec-state'
  | 'exec-central'
  | 'exec-zone'
  | 'exec-district'
  | 'exec-school'
  // PROJECT PERFORMANCE
  | 'perf-lifecycle'
  | 'perf-survey'
  | 'perf-warehouse'
  | 'perf-installation'
  | 'perf-commissioning'
  | 'perf-handover'
  | 'perf-milestones'
  | 'perf-gantt'
  | 'perf-scurve'
  // SOLAR OPERATIONS
  | 'solar-live'
  | 'solar-devices'
  | 'solar-tickets'
  | 'solar-maintenance'
  // RESOURCE & FINANCE
  | 'fin-manpower'
  | 'fin-expenses'
  | 'fin-billing'
  // GIS MONITORING
  | 'gis-projects'
  | 'gis-schools'
  | 'gis-status'
  // REPORTS & MIS
  | 'rep-daily'
  | 'rep-weekly'
  | 'rep-monthly'
  | 'rep-annual'
  | 'rep-school'
  | 'rep-district'
  | 'rep-zone'
  | 'rep-builder'
  | 'rep-templates'
  | 'rep-scheduled'
  | 'rep-history'
  // MANAGEMENT ALERTS
  | 'alert-center'
  | 'alert-critical'
  | 'alert-delays'
  | 'alert-approvals'
  | 'alert-escalations'
  // CONTROL ROOM
  | 'control-room'
  // PROJECT COMPLETION FORECASTING
  | 'fc-dashboard'
  | 'fc-all'
  | 'fc-create'
  | 'fc-drafts'
  | 'fc-submitted'
  | 'fc-approved'
  | 'fc-history'
  | 'fc-geo-state'
  | 'fc-geo-zone'
  | 'fc-geo-district'
  | 'fc-geo-school'
  | 'fc-cmp-actual'
  | 'fc-cmp-forecast'
  | 'fc-cmp-milestones'
  | 'fc-cmp-gantt'
  | 'fc-risk-delayed'
  | 'fc-risk-pending'
  | 'fc-risk-reasons'
  | 'fc-risk-overview'
  | 'fc-rep-forecast'
  | 'fc-rep-deviation'
  | 'fc-rep-accuracy'
  | 'fc-rep-history'
  // ADVANCED ANALYTICS (Sections 14-17)
  | 'adv-solar-energy'
  | 'adv-iot-analytics'
  | 'adv-maint-analytics'
  | 'adv-commercial';

export type SiteLifecycleStatus =
  | 'Survey Pending'
  | 'Survey Completed'
  | 'Installation Pending'
  | 'Installation Ongoing'
  | 'Installation Completed'
  | 'Commissioning Pending'
  | 'Commissioned'
  | 'Handover Pending'
  | 'Handed Over'
  | 'Maintenance Required';

export interface MisGlobalFilters {
  financialYear: 'FY 2025-26' | 'FY 2026-27' | 'All FY';
  dateRange: 'Last 7 Days' | 'Last 30 Days' | 'Quarter to Date' | 'Year to Date';
  zoneId: string; // 'ALL' or zone id
  districtId: string; // 'ALL' or district id
  schoolCode: string; // 'ALL' or school code
  status: string; // 'ALL' or SiteLifecycleStatus
}

export interface ZoneRollup {
  id: string;
  code: string;
  name: string;
  state: string;
  regionalManager: string;
  districtsCount: number;
  schoolsCount: number;
  plantsCount: number;
  capacityKw: number;
  surveyPct: number;
  deliveryPct: number;
  installPct: number;
  commPct: number;
  handoverPct: number;
  delayedSchools: number;
  onlineDevices: number;
  offlineDevices: number;
  commFailures: number;
  equipFailures: number;
  employeesCount: number;
  engineersCount: number;
  techniciansCount: number;
  deployedTeams: number;
  budgetCr: number;
  actualCr: number;
  energyMwhMonth: number;
}

export interface DistrictRollup {
  id: string;
  code: string;
  name: string;
  zoneId: string;
  zoneName: string;
  districtManager: string;
  schoolsCount: number;
  plantsCount: number;
  capacityKw: number;
  surveyPct: number;
  installPct: number;
  commPct: number;
  handoverPct: number;
  delayedSchools: number;
  employeesCount: number;
  budgetCr: number;
  actualCr: number;
  lat: number;
  lng: number;
}

export interface SchoolSiteRecord {
  id: string;
  schoolCode: string;
  udiseCode: string;
  schoolName: string;
  zoneId: string;
  zoneName: string;
  districtId: string;
  districtName: string;
  plantId: string;
  capacityKw: number;
  status: SiteLifecycleStatus;
  progressPct: number;
  surveyDone: boolean;
  materialDelivered: boolean;
  installDone: boolean;
  commissioned: boolean;
  handedOver: boolean;
  delayedDays: number;
  delayReason?: string;
  deviceStatus: 'Online' | 'Comm Failure' | 'Equipment Fault' | 'Not Installed';
  dailyKwhSim: number;
  lastUpdated: string;
  lat: number;
  lng: number;
  mapX: number; // 0..100 SVG coordinate
  mapY: number; // 0..100 SVG coordinate
  contractor: string;
  sourceModule: string;
}

export interface GanttMilestone {
  id: string;
  phase: string;
  zoneName: string;
  baselineStart: number; // week 1..52
  baselineEnd: number;
  actualStart: number;
  actualEnd: number;
  completionPct: number;
  status: 'Completed' | 'On Track' | 'At Risk' | 'Delayed';
  owner: string;
  sourceRef: string;
}

export interface SCurvePoint {
  period: string;
  plannedPct: number;
  actualPct: number;
  forecastPct?: number;
}

export interface StandardReportDef {
  id: string;
  code: string;
  title: string;
  category:
    | 'Daily'
    | 'Weekly'
    | 'Monthly'
    | 'Annual'
    | 'School'
    | 'District'
    | 'Zone'
    | 'State'
    | 'Module';
  description: string;
  sourceModules: string[];
  requiresFinancialAccess: boolean;
  lastGenerated: string;
  rowCount: number;
}

export interface CustomReportTemplate {
  id: string;
  name: string;
  modules: string[];
  fields: string[];
  kpis: string[];
  groupBy: 'State' | 'Zone' | 'District' | 'School' | 'Status';
  sortBy: 'Progress Desc' | 'Delay Desc' | 'Capacity Desc' | 'Name Asc';
  layout: 'Table + Chart' | 'Table Only' | 'Chart Summary';
  dateRange: string;
  zoneFilter: string;
  emailScheduleEnabled: boolean; // configurable only, not active
  emailRecipients: string;
  scheduleFreq: 'None' | 'Daily' | 'Weekly' | 'Monthly';
  createdBy: string;
  createdAt: string;
}

export interface ReportHistoryEntry {
  id: string;
  reportName: string;
  format: 'PDF' | 'Excel' | 'CSV';
  generatedBy: string;
  generatedAt: string;
  scope: string;
  status: 'Generated (Demo)' | 'Download Ready' | 'Email Not Connected';
  rows: number;
}

export interface ExecutiveAlert {
  id: string;
  title: string;
  category:
    | 'Project Delay'
    | 'Milestone Missed'
    | 'Survey Backlog'
    | 'Material Shortage'
    | 'Warehouse Alert'
    | 'Delivery Delay'
    | 'Handover Delay'
    | 'IoT Critical Fault'
    | 'Ticket Escalation'
    | 'Overdue Maintenance'
    | 'Financial Approval';
  severity: 'Critical' | 'High' | 'Medium' | 'Info';
  department: string;
  location: string;
  zoneId: string;
  timestamp: string;
  sourceRef: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  requiresFinancialAccess?: boolean;
  detail: string;
}

export interface ExpenseBreakdownRow {
  category: 'Labour' | 'Transportation' | 'Material' | 'Maintenance' | 'Other Project';
  budgetLakh: number;
  actualLakh: number;
  committedLakh: number;
  sourceModule: string;
}

export interface InvoiceSummaryRow {
  id: string;
  party: string;
  partyType: 'Main Contractor' | 'Subcontractor' | 'Vendor';
  invoiceNo: string;
  stage: 'Submitted' | 'Verified' | 'Approved' | 'Rejected' | 'Pending Payment' | 'Paid';
  amountLakh: number;
  outstandingLakh: number;
  dueDate: string;
  zoneName: string;
}

export interface ExecMisState {
  role: MisRolePerspective;
  lastUpdated: string;
  refreshIntervalSec: number;
  autoRefreshSim: boolean;
  kpiOrder: string[];
  visibleKpis: string[];
  templates: CustomReportTemplate[];
  reportHistory: ReportHistoryEntry[];
  alerts: ExecutiveAlert[];
  auditTrail: { id: string; time: string; actor: string; action: string }[];
}
