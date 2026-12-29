import {
  DISTRICT_ROLLUPS,
  GANTT_MILESTONES,
  ROLE_ZONE_SCOPE,
  SCHOOL_SITES,
  ZONE_ROLLUPS,
} from './logic';
import { MisRolePerspective } from './types';
import {
  ForecastAccuracyRecord,
  ForecastAssumptions,
  ForecastConfidenceLevel,
  ForecastGlobalFilters,
  ForecastRevisionEntry,
  ForecastScheduleStatus,
  ForecastVersionSnapshot,
  ForecastWorkflowStatus,
  ProjectForecastRecord,
} from './forecastTypes';

export const FORECAST_STORAGE_KEY = 'enil_project_completion_forecasts_v1';

export const FORECAST_PROJECTS_CATALOG = [
  { code: 'PRJ-TN-SOL-01', name: 'TN North School Rooftop Phase-I', zoneId: 'z-chennai' },
  { code: 'PRJ-TN-SOL-02', name: 'Chennai & Tiruvallur Urban Cluster', zoneId: 'z-chennai' },
  { code: 'PRJ-TN-SOL-03', name: 'Madurai & Southern Coastal Package', zoneId: 'z-madurai' },
  { code: 'PRJ-TN-SOL-04', name: 'Coimbatore & West Industrial Belt', zoneId: 'z-coimbatore' },
  { code: 'PRJ-AP-SOL-05', name: 'Coastal Andhra Schools Phase-I', zoneId: 'z-vizag' },
];

export const FORECAST_APPROVER_ROLES: MisRolePerspective[] = [
  'CEO / Director',
  'Project Manager',
  'Regional Manager',
  'Government Authority',
];

export function canApproveForecast(role: MisRolePerspective): boolean {
  return FORECAST_APPROVER_ROLES.includes(role);
}

/**
 * Transparent, assumption-driven schedule calculation.
 * Explicitly separates configurable assumptions from any fixed proprietary algorithm:
 * takes remaining scope (100 - actualCompletionPct), active teams, material lead,
 * inspection/approval lag, and weather/exam buffer to estimate expected completion date
 * and projected variance vs baselineCompletionDate.
 */
export function computeCalculatedForecast(params: {
  baselineCompletionDate: string;
  baselineCompletionPct: number;
  actualCompletionPct: number;
  capacityKw: number;
  assumptions: ForecastAssumptions;
  dataCompletenessPct: number;
}): {
  expectedCompletionDate: string;
  projectedDelayDays: number;
  forecastCompletionPct: number;
  scheduleStatus: ForecastScheduleStatus;
  confidenceLevel: ForecastConfidenceLevel;
} {
  const remainingPct = Math.max(0, 100 - params.actualCompletionPct);
  const remainingKw = (remainingPct / 100) * Math.max(10, params.capacityKw);
  const teams = Math.max(1, params.assumptions.activeTeamsAssigned);
  const ratePerTeam = Math.max(4, params.assumptions.weeklyCapacityKwRate);
  const workWeeks = remainingKw / (teams * ratePerTeam);
  const executionDays = Math.round(workWeeks * 7);
  const bufferDays =
    params.assumptions.materialLeadBufferDays +
    params.assumptions.approvalInspectionLagDays +
    params.assumptions.weatherOrExamBufferDays;

  // Reference anchor date: 2026-12-29 (current snapshot)
  const anchor = new Date('2026-12-29T00:00:00Z');
  const expectedDate = new Date(anchor.getTime() + (executionDays + bufferDays) * 86400000);
  const baselineDate = new Date(`${params.baselineCompletionDate}T00:00:00Z`);

  const diffDays = Math.round((expectedDate.getTime() - baselineDate.getTime()) / 86400000);
  const projectedDelayDays = remainingPct === 0 ? 0 : diffDays;

  let scheduleStatus: ForecastScheduleStatus = 'On Schedule';
  if (projectedDelayDays <= -5) scheduleStatus = 'Early';
  else if (projectedDelayDays > 21) scheduleStatus = 'Attention Required';
  else if (projectedDelayDays > 3) scheduleStatus = 'Delayed';

  // Forecasted completion at end of FY / baseline target window
  const forecastCompletionPct = Math.min(
    100,
    Math.max(
      params.actualCompletionPct,
      Math.round(100 - Math.max(0, projectedDelayDays) * 0.45)
    )
  );

  const confidenceLevel: ForecastConfidenceLevel =
    params.dataCompletenessPct >= 85
      ? 'High'
      : params.dataCompletenessPct >= 65
        ? 'Moderate'
        : 'Low';

  return {
    expectedCompletionDate: expectedDate.toISOString().slice(0, 10),
    projectedDelayDays,
    forecastCompletionPct,
    scheduleStatus,
    confidenceLevel,
  };
}

export function deriveScheduleStatus(
  projectedDelayDays: number,
  missingProgressUpdate: boolean
): ForecastScheduleStatus {
  if (missingProgressUpdate || projectedDelayDays > 21) return 'Attention Required';
  if (projectedDelayDays <= -5) return 'Early';
  if (projectedDelayDays > 3) return 'Delayed';
  return 'On Schedule';
}

export function filterForecasts(
  forecasts: ProjectForecastRecord[],
  filters: ForecastGlobalFilters,
  role: MisRolePerspective
): ProjectForecastRecord[] {
  const roleZone = ROLE_ZONE_SCOPE[role];
  return forecasts.filter((f) => {
    if (roleZone && f.zoneId !== roleZone) return false;
    if (filters.financialYear !== 'All FY' && f.financialYear !== filters.financialYear) return false;
    if (filters.zoneId !== 'ALL' && f.zoneId !== filters.zoneId) return false;
    if (filters.districtId !== 'ALL' && f.districtId !== filters.districtId) return false;
    if (filters.schoolCode !== 'ALL' && f.schoolCode !== filters.schoolCode) return false;
    if (filters.projectCode !== 'ALL' && f.projectCode !== filters.projectCode) return false;
    if (filters.workflowStatus !== 'ALL' && f.workflowStatus !== filters.workflowStatus) return false;
    return true;
  });
}

export function computeForecastDashboardMetrics(forecasts: ProjectForecastRecord[]) {
  const total = forecasts.length;
  const onSchedule = forecasts.filter((f) => f.scheduleStatus === 'On Schedule').length;
  const early = forecasts.filter((f) => f.scheduleStatus === 'Early').length;
  const delayed = forecasts.filter(
    (f) => f.scheduleStatus === 'Delayed' || f.scheduleStatus === 'Attention Required'
  ).length;
  const attention = forecasts.filter(
    (f) => f.scheduleStatus === 'Attention Required' || f.missingProgressUpdate
  ).length;
  const missingUpdates = forecasts.filter((f) => f.missingProgressUpdate).length;

  const avg = (fn: (f: ProjectForecastRecord) => number) =>
    total ? Math.round(forecasts.reduce((acc, f) => acc + fn(f), 0) / total) : 0;

  return {
    total,
    onSchedule,
    early,
    delayed,
    attention,
    missingUpdates,
    avgBaselinePct: avg((f) => f.baselineCompletionPct),
    avgActualPct: avg((f) => f.actualCompletionPct),
    avgForecastPct: avg((f) => f.forecastCompletionPct),
    avgDataCompletenessPct: avg((f) => f.dataCompletenessPct),
    avgDelayDays: total
      ? Math.round(forecasts.reduce((acc, f) => acc + Math.max(0, f.projectedDelayDays), 0) / total)
      : 0,
  };
}

export function compareForecastVersions(
  prev: ForecastVersionSnapshot,
  curr: ForecastVersionSnapshot
) {
  const prevMs = new Date(`${prev.expectedCompletionDate}T00:00:00Z`).getTime();
  const currMs = new Date(`${curr.expectedCompletionDate}T00:00:00Z`).getTime();
  const completionDateShiftDays = Math.round((currMs - prevMs) / 86400000);
  const forecastPctDelta = curr.forecastCompletionPct - prev.forecastCompletionPct;
  const delayDaysDelta = curr.projectedDelayDays - prev.projectedDelayDays;
  return {
    completionDateShiftDays,
    forecastPctDelta,
    delayDaysDelta,
    modeChanged: prev.estimationMode !== curr.estimationMode,
  };
}

export function transitionForecastWorkflow(params: {
  record: ProjectForecastRecord;
  nextStatus: ForecastWorkflowStatus;
  actorName: string;
  actorRole: MisRolePerspective;
  remarks: string;
}): { ok: true; updated: ProjectForecastRecord; audit: ForecastRevisionEntry } | { ok: false; error: string } {
  const { record, nextStatus, actorName, actorRole, remarks } = params;
  const cleanRemarks = remarks.trim();

  if (nextStatus === 'Approved' || nextStatus === 'Rejected') {
    if (!canApproveForecast(actorRole)) {
      return {
        ok: false,
        error: `Role "${actorRole}" is not authorised to approve or reject completion forecasts.`,
      };
    }
    if (record.createdBy.toLowerCase() === actorName.toLowerCase()) {
      return {
        ok: false,
        error: 'Self-approval is blocked: the forecast creator cannot approve or reject their own submission.',
      };
    }
  }

  if ((nextStatus === 'Rejected' || nextStatus === 'Revised') && cleanRemarks.length < 8) {
    return {
      ok: false,
      error: 'Detailed review remarks (minimum 8 characters) are required when rejecting or requesting revision.',
    };
  }

  if (nextStatus === 'Submitted' && record.workflowStatus !== 'Draft' && record.workflowStatus !== 'Revised' && record.workflowStatus !== 'Rejected') {
    return {
      ok: false,
      error: 'Only Draft, Rejected, or Revised forecasts can be submitted for approval.',
    };
  }

  if ((nextStatus === 'Approved' || nextStatus === 'Rejected') && record.workflowStatus !== 'Submitted') {
    return {
      ok: false,
      error: 'Forecast must be in Submitted status before review sign-off.',
    };
  }

  const now = '2026-12-29 14:20';
  const versions = record.versions.map((v, i) =>
    i === 0
      ? {
          ...v,
          workflowStatus: nextStatus,
          reviewedBy: nextStatus === 'Approved' || nextStatus === 'Rejected' ? actorName : v.reviewedBy,
          reviewedAt: nextStatus === 'Approved' || nextStatus === 'Rejected' ? now : v.reviewedAt,
          reviewRemarks: cleanRemarks || v.reviewRemarks,
        }
      : v
  );

  const updated: ProjectForecastRecord = {
    ...record,
    workflowStatus: nextStatus,
    reviewedBy: nextStatus === 'Approved' || nextStatus === 'Rejected' ? actorName : record.reviewedBy,
    reviewedAt: nextStatus === 'Approved' || nextStatus === 'Rejected' ? now : record.reviewedAt,
    reviewRemarks: cleanRemarks || record.reviewRemarks,
    versions,
  };

  const actionMap: Record<ForecastWorkflowStatus, ForecastRevisionEntry['action']> = {
    Draft: 'Updated',
    Submitted: 'Submitted',
    Approved: 'Approved',
    Rejected: 'Rejected',
    Revised: 'Revised Version',
  };

  return {
    ok: true,
    updated,
    audit: {
      id: `frev-${Date.now()}`,
      forecastId: record.id,
      projectCode: record.projectCode,
      projectName: record.projectName,
      version: record.currentVersion,
      action: actionMap[nextStatus],
      actor: actorName,
      actorRole,
      timestamp: now,
      summary: `Forecast ${record.forecastCode} (${record.currentVersion}) moved from ${record.workflowStatus} to ${nextStatus}.`,
      remarks: cleanRemarks || 'Workflow transition confirmed.',
    },
  };
}

function makeMilestonesForSchool(schoolCode: string, delayDays: number): ProjectForecastRecord['milestones'] {
  const site = SCHOOL_SITES.find((s) => s.schoolCode === schoolCode);
  return GANTT_MILESTONES.slice(0, 5).map((gm, idx) => {
    const baseMonth = 4 + Math.min(8, Math.round(gm.baselineEnd / 4.5));
    const fcMonth = 4 + Math.min(11, Math.round((gm.baselineEnd + Math.max(0, Math.round(delayDays / 7))) / 4.2));
    const baseDate = `${baseMonth > 12 ? 2027 : 2026}-${String(((baseMonth - 1) % 12) + 1).padStart(2, '0')}-20`;
    const fcDate = `${fcMonth > 12 ? 2027 : 2026}-${String(((fcMonth - 1) % 12) + 1).padStart(2, '0')}-22`;
    const variance = idx >= 2 ? delayDays : Math.round(delayDays * 0.25);
    const donePct = site
      ? idx === 0
        ? site.surveyDone ? 100 : 40
        : idx === 1
          ? site.materialDelivered ? 100 : 45
          : idx === 2
            ? site.installDone ? 100 : site.progressPct
            : idx === 3
              ? site.commissioned ? 100 : Math.max(0, site.progressPct - 15)
              : site.handedOver ? 100 : 25
      : gm.completionPct;

    return {
      milestoneId: gm.id,
      phaseLabel: gm.phase,
      baselineDate: baseDate,
      actualOrCurrentPct: donePct,
      forecastDate: fcDate,
      varianceDays: variance,
      impactingForecast: donePct < 100 && variance > 0,
      remainingActivity: donePct >= 100 ? 'Completed' : `Complete ${gm.phase.toLowerCase()}`,
      estimatedRemainingDays: donePct >= 100 ? 0 : Math.max(4, Math.round((100 - donePct) * 0.35)),
    };
  });
}

export const INITIAL_FORECAST_RECORDS: ProjectForecastRecord[] = [
  {
    id: 'fc-1',
    forecastCode: 'FC-2026-001',
    projectCode: 'PRJ-TN-SOL-01',
    projectName: 'TN North School Rooftop Phase-I',
    financialYear: 'FY 2026-27',
    zoneId: 'z-chennai',
    districtId: 'd-chn',
    schoolCode: 'SCH-CHN-001',
    baselineMilestoneIds: ['gm-1', 'gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-04-15',
    baselineCompletionDate: '2027-01-15',
    actualStartDate: '2026-04-18',
    baselineCompletionPct: 95,
    actualCompletionPct: 92,
    currentVersion: 'v2.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-01-19',
    forecastCompletionPct: 98,
    projectedDelayDays: 4,
    scheduleStatus: 'On Schedule',
    workflowStatus: 'Approved',
    dataCompletenessPct: 96,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 10:05',
    pendingStage: 'Handover',
    delayCategory: 'Approval & Inspection Lag',
    responsibleDepartment: 'Commissioning & Govt Liaison',
    responsibleTeam: 'Chennai Handover Cell',
    pendingInspectionNote: 'Govt Authority final acceptance dossier sign-off queued',
    createdAt: '2026-12-20',
    createdBy: 'V. Aravind',
    reviewedBy: 'R. Karthikeyan',
    reviewedAt: '2026-12-24 16:40',
    reviewRemarks: 'Approved with 4-day Govt sign-off buffer verified against commissioning checklist.',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 5,
      weatherOrExamBufferDays: 2,
      weeklyCapacityKwRate: 12,
      assumptionNotes: 'Dossier Parts A–H uploaded; only State Acceptance counter-signature pending.',
    },
    remarks: 'Minor 4-day shift due to year-end Directorate inspection slot.',
    supportingDocs: ['GHSS_Saidapet_Dossier_Rev2.pdf', 'CEIG_Inspection_Ack.pdf'],
    milestones: makeMilestonesForSchool('SCH-CHN-001', 4),
    versions: [
      {
        version: 'v2.0',
        createdAt: '2026-12-20',
        createdBy: 'V. Aravind',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-01-19',
        forecastCompletionPct: 98,
        projectedDelayDays: 4,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 0, approvalInspectionLagDays: 5, weatherOrExamBufferDays: 2, weeklyCapacityKwRate: 12, assumptionNotes: 'Govt acceptance slot scheduled Jan 15.' },
        remarks: 'Updated with final commissioning pass certificate.',
        supportingDocs: ['GHSS_Saidapet_Dossier_Rev2.pdf'],
        workflowStatus: 'Approved',
        reviewedBy: 'R. Karthikeyan',
        reviewedAt: '2026-12-24 16:40',
        reviewRemarks: 'Approved for Q4 closure tracking.',
      },
      {
        version: 'v1.0',
        createdAt: '2026-11-12',
        createdBy: 'V. Aravind',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-11-15',
        expectedCompletionDate: '2027-01-15',
        forecastCompletionPct: 95,
        projectedDelayDays: 0,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 2, approvalInspectionLagDays: 4, weatherOrExamBufferDays: 3, weeklyCapacityKwRate: 11, assumptionNotes: 'Initial Q3 forecast.' },
        remarks: 'Initial baseline alignment forecast.',
        supportingDocs: ['Baseline_Schedule_PRJ01.xlsx'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-2',
    forecastCode: 'FC-2026-002',
    projectCode: 'PRJ-TN-SOL-02',
    projectName: 'Chennai & Tiruvallur Urban Cluster',
    financialYear: 'FY 2026-27',
    zoneId: 'z-chennai',
    districtId: 'd-trl',
    schoolCode: 'SCH-TRL-008',
    baselineMilestoneIds: ['gm-1', 'gm-3', 'gm-4', 'gm-6'],
    baselineStartDate: '2026-05-01',
    baselineCompletionDate: '2027-01-25',
    actualStartDate: '2026-05-08',
    baselineCompletionPct: 78,
    actualCompletionPct: 64,
    currentVersion: 'v2.1',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-02-09',
    forecastCompletionPct: 86,
    projectedDelayDays: 15,
    scheduleStatus: 'Delayed',
    workflowStatus: 'Submitted',
    dataCompletenessPct: 89,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 08:30',
    pendingStage: 'Installation',
    delayCategory: 'Site Access & Civil Readiness',
    responsibleDepartment: 'Installation Execution',
    responsibleTeam: 'HelioTech Crew-B',
    workforceConstraintNote: 'Civil waterproofing crew split across 2 Tiruvallur blocks',
    createdAt: '2026-12-27',
    createdBy: 'M. Deepa',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 2,
      approvalInspectionLagDays: 8,
      weatherOrExamBufferDays: 5,
      weeklyCapacityKwRate: 9,
      assumptionNotes: 'Roof waterproofing curing completes Jan 04; stringing follows.',
    },
    remarks: 'Revised expected completion by +15 days following civil waterproofing hold.',
    supportingDocs: ['Tiruvallur_Roof_Clearance_Note.pdf', 'HelioTech_Recovery_Plan.pdf'],
    milestones: makeMilestonesForSchool('SCH-TRL-008', 15),
    versions: [
      {
        version: 'v2.1',
        createdAt: '2026-12-27',
        createdBy: 'M. Deepa',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-02-09',
        forecastCompletionPct: 86,
        projectedDelayDays: 15,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 2, approvalInspectionLagDays: 8, weatherOrExamBufferDays: 5, weeklyCapacityKwRate: 9, assumptionNotes: 'Waterproofing clearance hold included.' },
        remarks: 'Submitted for Regional Manager sign-off.',
        supportingDocs: ['Tiruvallur_Roof_Clearance_Note.pdf'],
        workflowStatus: 'Submitted',
      },
      {
        version: 'v1.0',
        createdAt: '2026-11-18',
        createdBy: 'M. Deepa',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-11-20',
        expectedCompletionDate: '2027-01-28',
        forecastCompletionPct: 92,
        projectedDelayDays: 3,
        assumptions: { activeTeamsAssigned: 3, materialLeadBufferDays: 2, approvalInspectionLagDays: 6, weatherOrExamBufferDays: 2, weeklyCapacityKwRate: 10, assumptionNotes: 'Prior to civil hold.' },
        remarks: 'Initial submitted forecast.',
        supportingDocs: [],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-3',
    forecastCode: 'FC-2026-003',
    projectCode: 'PRJ-TN-SOL-01',
    projectName: 'TN North School Rooftop Phase-I',
    financialYear: 'FY 2026-27',
    zoneId: 'z-chennai',
    districtId: 'd-vlr',
    schoolCode: 'SCH-VLR-022',
    baselineMilestoneIds: ['gm-1', 'gm-2', 'gm-3', 'gm-4'],
    baselineStartDate: '2026-06-10',
    baselineCompletionDate: '2027-02-28',
    actualStartDate: '2026-06-12',
    baselineCompletionPct: 52,
    actualCompletionPct: 24,
    currentVersion: 'v1.0',
    estimationMode: 'Manual Estimate',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-03-26',
    forecastCompletionPct: 72,
    projectedDelayDays: 26,
    scheduleStatus: 'Attention Required',
    workflowStatus: 'Draft',
    dataCompletenessPct: 58,
    confidenceLevel: 'Low',
    missingProgressUpdate: true,
    lastProgressSync: '2026-12-16 17:15',
    pendingStage: 'Material Delivery',
    delayCategory: 'Missing Progress Update',
    responsibleDepartment: 'Logistics & Procurement',
    responsibleTeam: 'Vellore Dispatch Unit',
    materialShortageItem: 'Module dispatch & contractor allocation pending',
    createdAt: '2026-12-28',
    createdBy: 'G. Prakash',
    assumptions: {
      activeTeamsAssigned: 1,
      materialLeadBufferDays: 14,
      approvalInspectionLagDays: 10,
      weatherOrExamBufferDays: 4,
      weeklyCapacityKwRate: 7,
      assumptionNotes: 'Manual estimate entered pending contractor onboarding and fresh site update.',
    },
    remarks: 'Manual estimate: contractor assignment and material dispatch schedule awaited.',
    supportingDocs: ['Katpadi_Survey_Report.pdf'],
    milestones: makeMilestonesForSchool('SCH-VLR-022', 26),
    versions: [
      {
        version: 'v1.0',
        createdAt: '2026-12-28',
        createdBy: 'G. Prakash',
        estimationMode: 'Manual Estimate',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-03-26',
        forecastCompletionPct: 72,
        projectedDelayDays: 26,
        assumptions: { activeTeamsAssigned: 1, materialLeadBufferDays: 14, approvalInspectionLagDays: 10, weatherOrExamBufferDays: 4, weeklyCapacityKwRate: 7, assumptionNotes: 'Manual override until BOM dispatch.' },
        remarks: 'Draft forecast pending material reservation.',
        supportingDocs: ['Katpadi_Survey_Report.pdf'],
        workflowStatus: 'Draft',
      },
    ],
  },
  {
    id: 'fc-4',
    forecastCode: 'FC-2026-004',
    projectCode: 'PRJ-TN-SOL-03',
    projectName: 'Madurai & Southern Coastal Package',
    financialYear: 'FY 2026-27',
    zoneId: 'z-madurai',
    districtId: 'd-tnv',
    schoolCode: 'SCH-TNV-019',
    baselineMilestoneIds: ['gm-1', 'gm-4', 'gm-5', 'gm-6'],
    baselineStartDate: '2026-04-20',
    baselineCompletionDate: '2027-01-10',
    actualStartDate: '2026-04-25',
    baselineCompletionPct: 92,
    actualCompletionPct: 81,
    currentVersion: 'v2.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-01-24',
    forecastCompletionPct: 91,
    projectedDelayDays: 14,
    scheduleStatus: 'Delayed',
    workflowStatus: 'Approved',
    dataCompletenessPct: 92,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-28 18:40',
    pendingStage: 'Commissioning',
    delayCategory: 'Grid & DISCOM Dependency',
    responsibleDepartment: 'Testing & Commissioning',
    responsibleTeam: 'Tirunelveli Comm Team',
    pendingInspectionNote: 'TANGEDCO net-meter seal & synchronization clearance queued',
    createdAt: '2026-12-22',
    createdBy: 'A. Rajendran',
    reviewedBy: 'P. Meenakshi',
    reviewedAt: '2026-12-26 11:20',
    reviewRemarks: 'Verified DISCOM meter token receipt; 14-day extension approved.',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 12,
      weatherOrExamBufferDays: 2,
      weeklyCapacityKwRate: 10,
      assumptionNotes: 'DC/AC testing passed; net-meter installation slated for Jan 18.',
    },
    remarks: 'Installation finished; forecast tracks DISCOM meter sealing lead time.',
    supportingDocs: ['DISCOM_Application_TNV019.pdf'],
    milestones: makeMilestonesForSchool('SCH-TNV-019', 14),
    versions: [
      {
        version: 'v2.0',
        createdAt: '2026-12-22',
        createdBy: 'A. Rajendran',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-01-24',
        forecastCompletionPct: 91,
        projectedDelayDays: 14,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 0, approvalInspectionLagDays: 12, weatherOrExamBufferDays: 2, weeklyCapacityKwRate: 10, assumptionNotes: 'DISCOM lag updated.' },
        remarks: 'Updated with TANGEDCO schedule.',
        supportingDocs: ['DISCOM_Application_TNV019.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-5',
    forecastCode: 'FC-2026-005',
    projectCode: 'PRJ-TN-SOL-03',
    projectName: 'Madurai & Southern Coastal Package',
    financialYear: 'FY 2026-27',
    zoneId: 'z-madurai',
    districtId: 'd-rmd',
    schoolCode: 'SCH-RMD-011',
    baselineMilestoneIds: ['gm-2', 'gm-3', 'gm-5', 'gm-6'],
    baselineStartDate: '2026-05-15',
    baselineCompletionDate: '2027-01-30',
    actualStartDate: '2026-05-28',
    baselineCompletionPct: 74,
    actualCompletionPct: 36,
    currentVersion: 'v1.2',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-03-04',
    forecastCompletionPct: 78,
    projectedDelayDays: 33,
    scheduleStatus: 'Attention Required',
    workflowStatus: 'Submitted',
    dataCompletenessPct: 81,
    confidenceLevel: 'Moderate',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-28 15:20',
    pendingStage: 'Material Delivery',
    delayCategory: 'Material Shortage',
    responsibleDepartment: 'Multi-Warehouse & Logistics',
    responsibleTeam: 'Madurai Hub-3 Replenishment',
    materialShortageItem: 'Hot-dip galvanized mounting rails (Hub-3 stock below min level)',
    workforceConstraintNote: 'Subcontractor crew waiting on rail delivery',
    createdAt: '2026-12-26',
    createdBy: 'N. Selvam',
    assumptions: {
      activeTeamsAssigned: 1,
      materialLeadBufferDays: 18,
      approvalInspectionLagDays: 9,
      weatherOrExamBufferDays: 4,
      weeklyCapacityKwRate: 7,
      assumptionNotes: 'Includes 18-day rail replenishment lead from Coimbatore central buffer.',
    },
    remarks: 'Critical path blocked by mounting rail shortage at Madurai Hub-3.',
    supportingDocs: ['RW_MDU03_Stockout_Memo.pdf'],
    milestones: makeMilestonesForSchool('SCH-RMD-011', 33),
    versions: [
      {
        version: 'v1.2',
        createdAt: '2026-12-26',
        createdBy: 'N. Selvam',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-03-04',
        forecastCompletionPct: 78,
        projectedDelayDays: 33,
        assumptions: { activeTeamsAssigned: 1, materialLeadBufferDays: 18, approvalInspectionLagDays: 9, weatherOrExamBufferDays: 4, weeklyCapacityKwRate: 7, assumptionNotes: 'Rail replenishment ETA Jan 16.' },
        remarks: 'Escalated for inter-hub stock transfer approval.',
        supportingDocs: ['RW_MDU03_Stockout_Memo.pdf'],
        workflowStatus: 'Submitted',
      },
      {
        version: 'v1.0',
        createdAt: '2026-11-05',
        createdBy: 'N. Selvam',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-11-08',
        expectedCompletionDate: '2027-02-05',
        forecastCompletionPct: 90,
        projectedDelayDays: 6,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 4, approvalInspectionLagDays: 7, weatherOrExamBufferDays: 3, weeklyCapacityKwRate: 9, assumptionNotes: 'Baseline warehouse ETA.' },
        remarks: 'Initial version before Hub-3 rail depletion.',
        supportingDocs: [],
        workflowStatus: 'Revised',
      },
    ],
  },
  {
    id: 'fc-6',
    forecastCode: 'FC-2026-006',
    projectCode: 'PRJ-TN-SOL-04',
    projectName: 'Coimbatore & West Industrial Belt',
    financialYear: 'FY 2026-27',
    zoneId: 'z-coimbatore',
    districtId: 'd-cbe',
    schoolCode: 'SCH-CBE-009',
    baselineMilestoneIds: ['gm-1', 'gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-04-05',
    baselineCompletionDate: '2027-01-08',
    actualStartDate: '2026-04-04',
    baselineCompletionPct: 98,
    actualCompletionPct: 100,
    currentVersion: 'v2.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2026-12-28',
    forecastCompletionPct: 100,
    projectedDelayDays: -11,
    scheduleStatus: 'Early',
    workflowStatus: 'Approved',
    dataCompletenessPct: 100,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 10:12',
    pendingStage: 'Handover',
    delayCategory: 'None',
    responsibleDepartment: 'Commissioning & Handover',
    responsibleTeam: 'Kongu Sun Energy Team-1',
    createdAt: '2026-12-15',
    createdBy: 'R. Priya',
    reviewedBy: 'S. Natarajan',
    reviewedAt: '2026-12-22 14:10',
    reviewRemarks: 'Completed 11 days ahead of baseline; handover dossier signed.',
    assumptions: {
      activeTeamsAssigned: 3,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 0,
      weatherOrExamBufferDays: 0,
      weeklyCapacityKwRate: 14,
      assumptionNotes: 'All milestones closed ahead of baseline.',
    },
    remarks: 'Completed and handed over early.',
    supportingDocs: ['Peelamedu_Final_Handover_Cert.pdf'],
    milestones: makeMilestonesForSchool('SCH-CBE-009', -11),
    versions: [
      {
        version: 'v2.0',
        createdAt: '2026-12-15',
        createdBy: 'R. Priya',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2026-12-28',
        forecastCompletionPct: 100,
        projectedDelayDays: -11,
        assumptions: { activeTeamsAssigned: 3, materialLeadBufferDays: 0, approvalInspectionLagDays: 0, weatherOrExamBufferDays: 0, weeklyCapacityKwRate: 14, assumptionNotes: 'Closed early.' },
        remarks: 'Final closure forecast.',
        supportingDocs: ['Peelamedu_Final_Handover_Cert.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-7',
    forecastCode: 'FC-2026-007',
    projectCode: 'PRJ-TN-SOL-04',
    projectName: 'Coimbatore & West Industrial Belt',
    financialYear: 'FY 2026-27',
    zoneId: 'z-coimbatore',
    districtId: 'd-slm',
    schoolCode: 'SCH-SLM-003',
    baselineMilestoneIds: ['gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-04-12',
    baselineCompletionDate: '2027-01-12',
    actualStartDate: '2026-04-12',
    baselineCompletionPct: 94,
    actualCompletionPct: 95,
    currentVersion: 'v1.1',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-01-05',
    forecastCompletionPct: 99,
    projectedDelayDays: -7,
    scheduleStatus: 'Early',
    workflowStatus: 'Approved',
    dataCompletenessPct: 95,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 10:08',
    pendingStage: 'Handover',
    delayCategory: 'None',
    responsibleDepartment: 'Commissioning & Handover',
    responsibleTeam: 'Salem Field Unit',
    pendingInspectionNote: 'School representative final acknowledgment queued',
    createdAt: '2026-12-19',
    createdBy: 'D. Kumar',
    reviewedBy: 'S. Natarajan',
    reviewedAt: '2026-12-23 10:00',
    reviewRemarks: 'On track for early closure once school rep ack completes.',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 3,
      weatherOrExamBufferDays: 1,
      weeklyCapacityKwRate: 12,
      assumptionNotes: 'Commissioned ahead of schedule.',
    },
    remarks: '7 days ahead of original baseline.',
    supportingDocs: ['Salem_Grid_Sync_Report.pdf'],
    milestones: makeMilestonesForSchool('SCH-SLM-003', -7),
    versions: [
      {
        version: 'v1.1',
        createdAt: '2026-12-19',
        createdBy: 'D. Kumar',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-01-05',
        forecastCompletionPct: 99,
        projectedDelayDays: -7,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 0, approvalInspectionLagDays: 3, weatherOrExamBufferDays: 1, weeklyCapacityKwRate: 12, assumptionNotes: 'Early completion expected.' },
        remarks: 'Updated post grid sync.',
        supportingDocs: ['Salem_Grid_Sync_Report.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-8',
    forecastCode: 'FC-2026-008',
    projectCode: 'PRJ-TN-SOL-04',
    projectName: 'Coimbatore & West Industrial Belt',
    financialYear: 'FY 2026-27',
    zoneId: 'z-coimbatore',
    districtId: 'd-erd',
    schoolCode: 'SCH-ERD-016',
    baselineMilestoneIds: ['gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-04-20',
    baselineCompletionDate: '2027-01-22',
    actualStartDate: '2026-04-21',
    baselineCompletionPct: 85,
    actualCompletionPct: 86,
    currentVersion: 'v1.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-01-23',
    forecastCompletionPct: 96,
    projectedDelayDays: 1,
    scheduleStatus: 'On Schedule',
    workflowStatus: 'Approved',
    dataCompletenessPct: 91,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-28 19:00',
    pendingStage: 'Commissioning',
    delayCategory: 'None',
    responsibleDepartment: 'Testing & Commissioning',
    responsibleTeam: 'Erode Comm Crew',
    createdAt: '2026-12-21',
    createdBy: 'L. Mohan',
    reviewedBy: 'S. Natarajan',
    reviewedAt: '2026-12-24 12:15',
    reviewRemarks: 'Aligned with baseline pre-commissioning window.',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 7,
      weatherOrExamBufferDays: 2,
      weeklyCapacityKwRate: 11,
      assumptionNotes: 'Pre-comm tests scheduled Jan 06.',
    },
    remarks: 'Tracking within 1 day of baseline target.',
    supportingDocs: ['Perundurai_Install_Signoff.pdf'],
    milestones: makeMilestonesForSchool('SCH-ERD-016', 1),
    versions: [
      {
        version: 'v1.0',
        createdAt: '2026-12-21',
        createdBy: 'L. Mohan',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-01-23',
        forecastCompletionPct: 96,
        projectedDelayDays: 1,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 0, approvalInspectionLagDays: 7, weatherOrExamBufferDays: 2, weeklyCapacityKwRate: 11, assumptionNotes: 'On schedule.' },
        remarks: 'Baseline aligned.',
        supportingDocs: ['Perundurai_Install_Signoff.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-9',
    forecastCode: 'FC-2026-009',
    projectCode: 'PRJ-AP-SOL-05',
    projectName: 'Coastal Andhra Schools Phase-I',
    financialYear: 'FY 2026-27',
    zoneId: 'z-vizag',
    districtId: 'd-gnt',
    schoolCode: 'SCH-GNT-012',
    baselineMilestoneIds: ['gm-1', 'gm-2', 'gm-3', 'gm-5'],
    baselineStartDate: '2026-06-01',
    baselineCompletionDate: '2027-02-20',
    actualStartDate: '2026-06-22',
    baselineCompletionPct: 58,
    actualCompletionPct: 8,
    currentVersion: 'v1.1',
    estimationMode: 'Manual Estimate',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-04-06',
    forecastCompletionPct: 68,
    projectedDelayDays: 45,
    scheduleStatus: 'Attention Required',
    workflowStatus: 'Rejected',
    dataCompletenessPct: 48,
    confidenceLevel: 'Low',
    missingProgressUpdate: true,
    lastProgressSync: '2026-12-10 16:00',
    pendingStage: 'Survey',
    delayCategory: 'Site Access & Civil Readiness',
    responsibleDepartment: 'Survey & Field Operations',
    responsibleTeam: 'Guntur Survey Team-2',
    workforceConstraintNote: 'Survey access postponed by school exam calendar; missing revised site photo sync',
    createdAt: '2026-12-23',
    createdBy: 'Y. Padma',
    reviewedBy: 'K. Venkatesh',
    reviewedAt: '2026-12-27 17:45',
    reviewRemarks: 'Rejected: revise with confirmed Jan 04 school re-opening date and assign 2nd survey crew.',
    assumptions: {
      activeTeamsAssigned: 1,
      materialLeadBufferDays: 12,
      approvalInspectionLagDays: 10,
      weatherOrExamBufferDays: 14,
      weeklyCapacityKwRate: 6,
      assumptionNotes: 'Manual estimate with 14-day exam block buffer; low data completeness until site re-entry.',
    },
    remarks: 'Exam access block delayed initial survey kickoff.',
    supportingDocs: ['Guntur_Exam_Access_Letter.pdf'],
    milestones: makeMilestonesForSchool('SCH-GNT-012', 45),
    versions: [
      {
        version: 'v1.1',
        createdAt: '2026-12-23',
        createdBy: 'Y. Padma',
        estimationMode: 'Manual Estimate',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-04-06',
        forecastCompletionPct: 68,
        projectedDelayDays: 45,
        assumptions: { activeTeamsAssigned: 1, materialLeadBufferDays: 12, approvalInspectionLagDays: 10, weatherOrExamBufferDays: 14, weeklyCapacityKwRate: 6, assumptionNotes: 'Single team manual estimate.' },
        remarks: 'Submitted manual forecast.',
        supportingDocs: ['Guntur_Exam_Access_Letter.pdf'],
        workflowStatus: 'Rejected',
        reviewedBy: 'K. Venkatesh',
        reviewedAt: '2026-12-27 17:45',
        reviewRemarks: 'Rejected: allocate 2nd survey team and refresh field telemetry.',
      },
    ],
  },
  {
    id: 'fc-10',
    forecastCode: 'FC-2026-010',
    projectCode: 'PRJ-AP-SOL-05',
    projectName: 'Coastal Andhra Schools Phase-I',
    financialYear: 'FY 2026-27',
    zoneId: 'z-vizag',
    districtId: 'd-nlr',
    schoolCode: 'SCH-NLR-007',
    baselineMilestoneIds: ['gm-3', 'gm-5', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-05-10',
    baselineCompletionDate: '2027-01-28',
    actualStartDate: '2026-05-18',
    baselineCompletionPct: 76,
    actualCompletionPct: 51,
    currentVersion: 'v2.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-29',
    expectedCompletionDate: '2027-02-22',
    forecastCompletionPct: 83,
    projectedDelayDays: 25,
    scheduleStatus: 'Attention Required',
    workflowStatus: 'Revised',
    dataCompletenessPct: 84,
    confidenceLevel: 'Moderate',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-28 14:45',
    pendingStage: 'Installation',
    delayCategory: 'Material Shortage',
    responsibleDepartment: 'Procurement & Logistics',
    responsibleTeam: 'Vizag Volt Systems',
    materialShortageItem: '10 kW Hybrid Inverter batch rescheduled by OEM',
    createdAt: '2026-12-25',
    createdBy: 'B. Harish',
    reviewedBy: 'K. Venkatesh',
    reviewedAt: '2026-12-28 11:00',
    reviewRemarks: 'Marked for revision with alternate inverter dispatch ETA.',
    assumptions: {
      activeTeamsAssigned: 1,
      materialLeadBufferDays: 14,
      approvalInspectionLagDays: 8,
      weatherOrExamBufferDays: 3,
      weeklyCapacityKwRate: 8,
      assumptionNotes: 'Inverter delivery rescheduled to Jan 12; electrical crew ready.',
    },
    remarks: 'Revised to reflect rescheduled 10 kW inverter lot.',
    supportingDocs: ['OEM_Inverter_Dispatch_Advisory.pdf'],
    milestones: makeMilestonesForSchool('SCH-NLR-007', 25),
    versions: [
      {
        version: 'v2.0',
        createdAt: '2026-12-25',
        createdBy: 'B. Harish',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-29',
        expectedCompletionDate: '2027-02-22',
        forecastCompletionPct: 83,
        projectedDelayDays: 25,
        assumptions: { activeTeamsAssigned: 1, materialLeadBufferDays: 14, approvalInspectionLagDays: 8, weatherOrExamBufferDays: 3, weeklyCapacityKwRate: 8, assumptionNotes: 'OEM dispatch delay added.' },
        remarks: 'Revised post OEM advisory.',
        supportingDocs: ['OEM_Inverter_Dispatch_Advisory.pdf'],
        workflowStatus: 'Revised',
      },
      {
        version: 'v1.0',
        createdAt: '2026-11-10',
        createdBy: 'B. Harish',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-11-12',
        expectedCompletionDate: '2027-02-02',
        forecastCompletionPct: 93,
        projectedDelayDays: 5,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 3, approvalInspectionLagDays: 6, weatherOrExamBufferDays: 2, weeklyCapacityKwRate: 10, assumptionNotes: 'Initial estimate.' },
        remarks: 'Prior to OEM dispatch reschedule.',
        supportingDocs: [],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-11',
    forecastCode: 'FC-2026-011',
    projectCode: 'PRJ-TN-SOL-03',
    projectName: 'Madurai & Southern Coastal Package',
    financialYear: 'FY 2025-26',
    zoneId: 'z-madurai',
    districtId: 'd-mdu',
    schoolCode: 'SCH-MDU-005',
    baselineMilestoneIds: ['gm-1', 'gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2025-11-01',
    baselineCompletionDate: '2026-03-20',
    actualStartDate: '2025-11-01',
    baselineCompletionPct: 100,
    actualCompletionPct: 100,
    currentVersion: 'v1.0',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-03-01',
    expectedCompletionDate: '2026-03-18',
    forecastCompletionPct: 100,
    projectedDelayDays: -2,
    scheduleStatus: 'On Schedule',
    workflowStatus: 'Approved',
    dataCompletenessPct: 100,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 10:01',
    pendingStage: 'Handover',
    delayCategory: 'None',
    responsibleDepartment: 'Commissioning & Handover',
    responsibleTeam: 'Kaveri Solar Works',
    createdAt: '2026-03-01',
    createdBy: 'T. Kavitha',
    reviewedBy: 'P. Meenakshi',
    reviewedAt: '2026-03-05 15:00',
    reviewRemarks: 'FY 2025-26 Phase-0 package handed over on schedule.',
    assumptions: {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 0,
      weatherOrExamBufferDays: 0,
      weeklyCapacityKwRate: 12,
      assumptionNotes: 'Historical FY 2025-26 closed project.',
    },
    remarks: 'Completed within FY 2025-26 baseline window.',
    supportingDocs: ['Tallakulam_Handover_Archive.pdf'],
    milestones: makeMilestonesForSchool('SCH-MDU-005', -2),
    versions: [
      {
        version: 'v1.0',
        createdAt: '2026-03-01',
        createdBy: 'T. Kavitha',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-03-01',
        expectedCompletionDate: '2026-03-18',
        forecastCompletionPct: 100,
        projectedDelayDays: -2,
        assumptions: { activeTeamsAssigned: 2, materialLeadBufferDays: 0, approvalInspectionLagDays: 0, weatherOrExamBufferDays: 0, weeklyCapacityKwRate: 12, assumptionNotes: 'Closed on time.' },
        remarks: 'Historical closed record.',
        supportingDocs: ['Tallakulam_Handover_Archive.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
  {
    id: 'fc-12',
    forecastCode: 'FC-2026-012',
    projectCode: 'PRJ-AP-SOL-05',
    projectName: 'Coastal Andhra Schools Phase-I',
    financialYear: 'FY 2026-27',
    zoneId: 'z-vizag',
    districtId: 'd-vzg',
    schoolCode: 'SCH-VZG-004',
    baselineMilestoneIds: ['gm-4', 'gm-6', 'gm-7'],
    baselineStartDate: '2026-04-08',
    baselineCompletionDate: '2027-01-12',
    actualStartDate: '2026-04-06',
    baselineCompletionPct: 96,
    actualCompletionPct: 100,
    currentVersion: 'v1.1',
    estimationMode: 'Calculated (Assumptions)',
    forecastStartDate: '2026-12-20',
    expectedCompletionDate: '2026-12-27',
    forecastCompletionPct: 100,
    projectedDelayDays: -16,
    scheduleStatus: 'Early',
    workflowStatus: 'Approved',
    dataCompletenessPct: 98,
    confidenceLevel: 'High',
    missingProgressUpdate: false,
    lastProgressSync: '2026-12-29 07:10',
    pendingStage: 'Handover',
    delayCategory: 'None',
    responsibleDepartment: 'Commissioning & Handover',
    responsibleTeam: 'Vizag Volt Team-A',
    createdAt: '2026-12-18',
    createdBy: 'P. Srinivas',
    reviewedBy: 'K. Venkatesh',
    reviewedAt: '2026-12-21 10:30',
    reviewRemarks: 'Handover finished 16 days ahead of baseline.',
    assumptions: {
      activeTeamsAssigned: 3,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 0,
      weatherOrExamBufferDays: 0,
      weeklyCapacityKwRate: 13,
      assumptionNotes: 'Completed early.',
    },
    remarks: 'Early project closure achieved.',
    supportingDocs: ['Anakapalle_Acceptance_Cert.pdf'],
    milestones: makeMilestonesForSchool('SCH-VZG-004', -16),
    versions: [
      {
        version: 'v1.1',
        createdAt: '2026-12-18',
        createdBy: 'P. Srinivas',
        estimationMode: 'Calculated (Assumptions)',
        forecastStartDate: '2026-12-20',
        expectedCompletionDate: '2026-12-27',
        forecastCompletionPct: 100,
        projectedDelayDays: -16,
        assumptions: { activeTeamsAssigned: 3, materialLeadBufferDays: 0, approvalInspectionLagDays: 0, weatherOrExamBufferDays: 0, weeklyCapacityKwRate: 13, assumptionNotes: 'Closed.' },
        remarks: 'Final approval.',
        supportingDocs: ['Anakapalle_Acceptance_Cert.pdf'],
        workflowStatus: 'Approved',
      },
    ],
  },
];

export const INITIAL_FORECAST_REVISIONS: ForecastRevisionEntry[] = [
  {
    id: 'fr-1',
    forecastId: 'fc-1',
    projectCode: 'PRJ-TN-SOL-01',
    projectName: 'TN North School Rooftop Phase-I',
    version: 'v2.0',
    action: 'Approved',
    actor: 'R. Karthikeyan',
    actorRole: 'Regional Manager',
    timestamp: '2026-12-24 16:40',
    summary: 'Approved FC-2026-001 (v2.0) for GHSS Saidapet (+4d variance).',
    remarks: 'Commissioning passed; awaiting Govt Authority signature.',
  },
  {
    id: 'fr-2',
    forecastId: 'fc-2',
    projectCode: 'PRJ-TN-SOL-02',
    projectName: 'Chennai & Tiruvallur Urban Cluster',
    version: 'v2.1',
    action: 'Submitted',
    actor: 'M. Deepa',
    actorRole: 'District Manager',
    timestamp: '2026-12-27 14:15',
    summary: 'Submitted revised forecast FC-2026-002 (v2.1) with +15d waterproofing delay.',
    remarks: 'Roof curing schedule verified with school head.',
  },
  {
    id: 'fr-3',
    forecastId: 'fc-9',
    projectCode: 'PRJ-AP-SOL-05',
    projectName: 'Coastal Andhra Schools Phase-I',
    version: 'v1.1',
    action: 'Rejected',
    actor: 'K. Venkatesh',
    actorRole: 'Regional Manager',
    timestamp: '2026-12-27 17:45',
    summary: 'Rejected FC-2026-009 (v1.1) due to missing progress sync & single-crew bottleneck.',
    remarks: 'Assign 2nd survey crew after Jan 04 school re-opening.',
  },
  {
    id: 'fr-4',
    forecastId: 'fc-10',
    projectCode: 'PRJ-AP-SOL-05',
    projectName: 'Coastal Andhra Schools Phase-I',
    version: 'v2.0',
    action: 'Revised Version',
    actor: 'B. Harish',
    actorRole: 'District Manager',
    timestamp: '2026-12-28 11:00',
    summary: 'Issued v2.0 for ZPHS Kavali reflecting rescheduled 10 kW OEM inverter delivery.',
    remarks: 'Variance shifted from +5d to +25d.',
  },
];

export const FORECAST_ACCURACY_HISTORY: ForecastAccuracyRecord[] = [
  {
    id: 'acc-1',
    period: 'Q1 FY 2026-27 (Apr–Jun)',
    zoneId: 'z-coimbatore',
    zoneName: 'Coimbatore & West Zone',
    forecastsEvaluated: 142,
    meanAbsErrorDays: 3.4,
    onTimeHitRatePct: 91,
    dataSufficiency: 'Verified Sample',
    notes: 'High progress sync cadence across Coimbatore & Erode sites.',
  },
  {
    id: 'acc-2',
    period: 'Q2 FY 2026-27 (Jul–Sep)',
    zoneId: 'z-chennai',
    zoneName: 'Chennai & North Zone',
    forecastsEvaluated: 118,
    meanAbsErrorDays: 5.1,
    onTimeHitRatePct: 84,
    dataSufficiency: 'Verified Sample',
    notes: 'Minor DISCOM inspection variance added ~4 days vs initial estimate.',
  },
  {
    id: 'acc-3',
    period: 'Q2 FY 2026-27 (Jul–Sep)',
    zoneId: 'z-madurai',
    zoneName: 'Madurai & South Zone',
    forecastsEvaluated: 86,
    meanAbsErrorDays: 8.6,
    onTimeHitRatePct: 72,
    dataSufficiency: 'Verified Sample',
    notes: 'Hub-3 rail replenishment shifts impacted manual vs assumption divergence.',
  },
  {
    id: 'acc-4',
    period: 'Q3 FY 2026-27 (Oct–Dec)',
    zoneId: 'z-vizag',
    zoneName: 'Coastal Andhra Zone',
    forecastsEvaluated: 34,
    meanAbsErrorDays: 11.4,
    onTimeHitRatePct: 64,
    dataSufficiency: 'Limited Historical Data',
    notes: 'Partial cycle only: missing survey syncs in Guntur reduce confidence.',
  },
];

export function computeZoneForecastRollups(forecasts: ProjectForecastRecord[]) {
  return ZONE_ROLLUPS.map((z) => {
    const items = forecasts.filter((f) => f.zoneId === z.id);
    const metrics = computeForecastDashboardMetrics(items);
    return {
      zone: z,
      count: items.length,
      ...metrics,
    };
  });
}

export function computeDistrictForecastRollups(forecasts: ProjectForecastRecord[]) {
  return DISTRICT_ROLLUPS.map((d) => {
    const items = forecasts.filter((f) => f.districtId === d.id);
    const metrics = computeForecastDashboardMetrics(items);
    const maxDelay = items.length ? Math.max(...items.map((x) => x.projectedDelayDays)) : 0;
    return {
      district: d,
      count: items.length,
      maxDelay,
      ...metrics,
    };
  }).sort((a, b) => b.maxDelay - a.maxDelay);
}
