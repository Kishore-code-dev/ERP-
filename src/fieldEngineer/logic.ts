import {
  FeAlert,
  FeAssignment,
  FePermissionConfig,
  FeReportType,
  FeState,
} from './types';

export const FE_PERM_STORAGE_KEY = 'enil_fe_perms_v1';
export const FE_STATE_STORAGE_KEY = 'enil_fe_state_v1';

/**
 * Intentionally empty initial state — zero default, fake, or simulated engineering/IoT data.
 */
export const EMPTY_FE_STATE: FeState = {
  assignments: [],
  surveys: [],
  feasibilities: [],
  installations: [],
  inspections: [],
  commissionings: [],
  equipment: [],
  iotReadings: [],
  maintenance: [],
  materialRequests: [],
  visits: [],
  documents: [],
  auditTrail: [],
  profile: {
    fullName: '',
    employeeId: '',
    designation: 'Field Engineer',
    department: 'Field Engineering & Commissioning',
    qualifications: '',
    email: '',
    phone: '',
    language: 'en',
    notifyAssignments: true,
    notifyIssues: true,
    notifyApprovals: true,
  },
};

export const DEFAULT_FE_PERMISSIONS: FePermissionConfig = {
  roleCode: 'FIELD_ENGINEER',
  assignmentType: 'permanent',
  expiryDate: '',
  assignedProjects: [],
  assignedDistricts: [],
  assignedSchools: [],
  assignedPlants: [],
  actions: {
    view: true,
    create: true,
    edit: true,
    submit: true,
    verify: true,
    approve: false,
    reject: false,
    export: true,
  },
  additional: {
    accessAdditionalProjects: false,
    modifySubmittedSurveys: false,
    approveSurveySubmissions: false,
    approveInstallationInspections: false,
    approveCommissioningReports: false,
    modifyEquipmentAssets: false,
    manageFaultCodes: false,
    approveSpareRequests: false,
    accessAdditionalIot: false,
    accessConfidentialDocs: false,
    generateAdditionalReports: false,
  },
  changeHistory: [],
};

export function loadFePermissions(): FePermissionConfig {
  try {
    const raw = localStorage.getItem(FE_PERM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_FE_PERMISSIONS,
        ...parsed,
        actions: { ...DEFAULT_FE_PERMISSIONS.actions, ...(parsed.actions || {}) },
        additional: { ...DEFAULT_FE_PERMISSIONS.additional, ...(parsed.additional || {}) },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_FE_PERMISSIONS;
}

export function saveFePermissions(cfg: FePermissionConfig): void {
  try {
    localStorage.setItem(FE_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function loadFeState(): FeState {
  try {
    const raw = localStorage.getItem(FE_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...EMPTY_FE_STATE,
        ...parsed,
        profile: { ...EMPTY_FE_STATE.profile, ...(parsed.profile || {}) },
      };
    }
  } catch {
    // ignore
  }
  return EMPTY_FE_STATE;
}

export function saveFeState(state: FeState): void {
  try {
    localStorage.setItem(FE_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function isProjectAllowed(projectCode: string, perms: FePermissionConfig): boolean {
  if (perms.additional.accessAdditionalProjects || perms.assignedProjects.length === 0) {
    return true;
  }
  const code = projectCode.trim().toUpperCase();
  return perms.assignedProjects.some((p) => p.trim().toUpperCase() === code);
}

export function filterVisibleAssignments(
  assignments: FeAssignment[],
  perms: FePermissionConfig
): FeAssignment[] {
  if (perms.additional.accessAdditionalProjects || perms.assignedProjects.length === 0) {
    return assignments;
  }
  const allowed = new Set(perms.assignedProjects.map((p) => p.trim().toUpperCase()));
  return assignments.filter((a) => allowed.has(a.projectCode.trim().toUpperCase()));
}

/**
 * Security Rule: Field Engineers must NEVER modify original IoT readings.
 */
export function canModifyIotReading(): { allowed: false; reason: string } {
  return {
    allowed: false,
    reason: 'Original IoT technical readings are strictly read-only and cannot be modified by Field Engineers.',
  };
}

/**
 * Security Rule: Changes to submitted surveys require explicit Super Admin permission.
 */
export function canEditSubmittedSurvey(
  status: string,
  perms: FePermissionConfig
): { allowed: boolean; reason?: string } {
  if (status === 'Draft') return { allowed: perms.actions.edit };
  if (status === 'Approved' || status === 'Rejected') {
    return { allowed: false, reason: 'Approved/rejected surveys are locked to retain approval history.' };
  }
  if (!perms.additional.modifySubmittedSurveys) {
    return { allowed: false, reason: 'Super Admin permission required to modify submitted survey records.' };
  }
  return { allowed: true };
}

/**
 * Security Rules:
 * - Engineers cannot approve their own submissions.
 * - Approved technical reports must retain their approval history.
 */
export function canApproveFeSubmission(
  submission: { status: string; createdBy: string },
  reviewer: string,
  flagKey: 'approveSurveySubmissions' | 'approveInstallationInspections' | 'approveCommissioningReports',
  perms: FePermissionConfig
): { allowed: boolean; reason?: string } {
  if (submission.status === 'Approved' || submission.status === 'Rejected') {
    return { allowed: false, reason: 'Record is already finalized and locked to preserve approval history.' };
  }
  if (!perms.actions.approve || !perms.additional[flagKey]) {
    return { allowed: false, reason: `Super Admin has not granted "${flagKey}" approval permission.` };
  }
  if (submission.createdBy.trim().toLowerCase() === reviewer.trim().toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: engineers cannot approve their own submissions.' };
  }
  return { allowed: true };
}

export function computeFeAlerts(state: FeState): FeAlert[] {
  const alerts: FeAlert[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const a of state.assignments) {
    if (a.status === 'Survey Pending') {
      alerts.push({ id: `fa-as-${a.id}`, severity: 'info', category: 'Site Survey Assignment', message: `${a.projectCode} (${a.schoolName}) awaits site survey.`, ref: a.projectCode });
    }
  }
  for (const v of state.visits) {
    if (v.status === 'Scheduled' && v.visitDate === today) {
      alerts.push({ id: `fa-vs-${v.id}`, severity: 'info', category: 'Site Visit Today', message: `${v.schoolName} (${v.projectCode}) scheduled today.`, ref: v.projectCode });
    }
  }
  for (const ins of state.inspections) {
    if (ins.correctiveAction && !ins.correctionVerified) {
      alerts.push({ id: `fa-ca-${ins.id}`, severity: 'warning', category: 'Corrective Action', message: `${ins.inspectionNo}: ${ins.correctiveAction}`, ref: ins.inspectionNo });
    }
  }
  for (const mt of state.maintenance) {
    if (mt.status === 'Open' || mt.status === 'Escalated') {
      alerts.push({ id: `fa-mt-${mt.id}`, severity: mt.status === 'Escalated' ? 'critical' : 'warning', category: 'Technical Issue', message: `${mt.ticketNo} (${mt.affectedComponent}): ${mt.faultDescription}`, ref: mt.ticketNo });
    }
  }
  for (const mr of state.materialRequests) {
    if (mr.status === 'Pending') {
      alerts.push({ id: `fa-mr-${mr.id}`, severity: 'info', category: 'Material Request', message: `${mr.reqNo}: ${mr.qty} × ${mr.itemName} pending.`, ref: mr.reqNo });
    }
  }
  for (const cm of state.commissionings) {
    if (cm.status === 'Submitted') {
      alerts.push({ id: `fa-cm-${cm.id}`, severity: 'info', category: 'Commissioning Approval', message: `${cm.reportNo} (${cm.projectCode}) awaiting review.`, ref: cm.reportNo });
    }
  }
  return alerts;
}

export function computeFeDashboardMetrics(state: FeState, perms: FePermissionConfig) {
  const today = new Date().toISOString().slice(0, 10);
  const visible = filterVisibleAssignments(state.assignments, perms);
  return {
    totalProjects: visible.length,
    assignedSchools: new Set(visible.map((v) => v.schoolName).filter(Boolean)).size,
    todayVisits: state.visits.filter((v) => v.visitDate === today).length,
    pendingSurveys: state.surveys.filter((s) => s.status === 'Draft' || s.status === 'Submitted').length,
    completedSurveys: state.surveys.filter((s) => s.status === 'Approved').length,
    pendingInspections: state.inspections.filter((i) => i.status === 'Submitted').length,
    installInProgress: state.installations.filter((i) => i.status === 'In Progress').length,
    pendingCommissioning: state.commissionings.filter((c) => c.status === 'Submitted').length,
    openIssues: state.maintenance.filter((m) => m.status !== 'Completed').length,
    pendingReports:
      state.surveys.filter((s) => s.status === 'Draft').length +
      state.feasibilities.filter((f) => f.status === 'Submitted').length +
      state.commissionings.filter((c) => c.status === 'Submitted').length,
  };
}

export function buildFeReportCsv(
  state: FeState,
  reportType: FeReportType,
  _perms: FePermissionConfig
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const row = (cols: unknown[]) => cols.map(esc).join(',');

  switch (reportType) {
    case 'site-surveys':
      return [
        row(['Survey No', 'Project', 'School', 'GPS', 'Roof Dims', 'Condition', 'Shading', 'Status', 'Created By']),
        ...state.surveys.map((s) => row([s.surveyNo, s.projectCode, s.schoolName, s.gpsCoords, s.rooftopDims, s.roofCondition, s.shadingNotes, s.status, s.createdBy])),
      ].join('\n');
    case 'feasibility':
      return [
        row(['Survey Ref', 'Project', 'Proposed kW', 'Suitability', 'Orientation/Tilt', 'Limitations', 'Status']),
        ...state.feasibilities.map((f) => row([f.surveyRef, f.projectCode, f.proposedCapacityKw, f.suitability, f.orientationTilt, f.limitations, f.status])),
      ].join('\n');
    case 'inspections':
    case 'corrective-actions':
      return [
        row(['Inspection No', 'Project', 'Workmanship', 'Measurements', 'Defects', 'Corrective Action', 'Verified', 'Status']),
        ...state.inspections.map((i) => row([i.inspectionNo, i.projectCode, i.workmanshipRating, i.measurements, i.defects, i.correctiveAction, i.correctionVerified ? 'Yes' : 'No', i.status])),
      ].join('\n');
    case 'equipment':
      return [
        row(['Project', 'Type', 'Serial No', 'Manufacturer', 'Qty', 'Install Date', 'Warranty', 'Condition']),
        ...state.equipment.map((e) => row([e.projectCode, e.equipmentType, e.serialNumber, e.manufacturer, e.qty, e.installDate, e.warrantyInfo, e.condition])),
      ].join('\n');
    case 'commissioning':
      return [
        row(['Report No', 'Project', 'Inverter', 'Strings', 'V/I', 'Insulation', 'Earthing Ohm', 'Grid Sync', 'Status']),
        ...state.commissionings.map((c) => row([c.reportNo, c.projectCode, c.inverterInfo, c.stringInfo, c.voltageCurrent, c.insulationResistance, c.earthingOhm, c.gridSyncOk ? 'Yes' : 'No', c.status])),
      ].join('\n');
    case 'maintenance':
    case 'technical-issues':
      return [
        row(['Ticket No', 'Project', 'Component', 'Fault', 'Diagnosis', 'Replaced Spares', 'Status', 'Date']),
        ...state.maintenance.map((m) => row([m.ticketNo, m.projectCode, m.affectedComponent, m.faultDescription, m.diagnosis, m.replacedSpares, m.status, m.createdAt])),
      ].join('\n');
    case 'site-progress':
      return [
        row(['Project', 'Stage', 'Progress %', 'Status', 'Defects', 'Date']),
        ...state.installations.map((i) => row([i.projectCode, i.stage, i.progressPct, i.status, i.defects, i.createdAt])),
      ].join('\n');
    default:
      return [
        row(['Date', 'Project', 'School', 'Arrival', 'Departure', 'Team', 'Daily Report', 'Status']),
        ...state.visits.map((v) => row([v.visitDate, v.projectCode, v.schoolName, v.arrivalTime, v.departureTime, v.teamDetails, v.dailyReport, v.status])),
      ].join('\n');
  }
}
