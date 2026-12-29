import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GitCompare,
  History,
  Lock,
  Plus,
  RefreshCw,
  Send,
  Sliders,
  XCircle,
} from 'lucide-react';
import { ExecMisSectionView, MisRolePerspective } from '../types';
import { DISTRICT_ROLLUPS, GANTT_MILESTONES, SCHOOL_SITES, ZONE_ROLLUPS } from '../logic';
import {
  FORECAST_PROJECTS_CATALOG,
  canApproveForecast,
  compareForecastVersions,
  computeCalculatedForecast,
  deriveScheduleStatus,
} from '../forecastLogic';
import {
  ForecastAssumptions,
  ForecastDelayCategory,
  ForecastDependencyStage,
  ForecastEstimationMode,
  ForecastRevisionEntry,
  ForecastVersionSnapshot,
  ForecastWorkflowStatus,
  ProjectForecastRecord,
} from '../forecastTypes';

interface Props {
  view: Extract<
    ExecMisSectionView,
    'fc-all' | 'fc-create' | 'fc-drafts' | 'fc-submitted' | 'fc-approved' | 'fc-history'
  >;
  forecasts: ProjectForecastRecord[];
  revisions: ForecastRevisionEntry[];
  selectedForecastId: string | null;
  role: MisRolePerspective;
  actorName: string;
  onSelectForecast: (id: string | null) => void;
  onSaveForecast: (record: ProjectForecastRecord, isNew: boolean, revisionEntry: ForecastRevisionEntry) => void;
  onWorkflowAction: (forecastId: string, nextStatus: ForecastWorkflowStatus, remarks: string) => void;
  onNavigate: (view: ExecMisSectionView) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const ForecastMgmtAndConfigView: React.FC<Props> = ({
  view,
  forecasts,
  revisions,
  selectedForecastId,
  role,
  actorName,
  onSelectForecast,
  onSaveForecast,
  onWorkflowAction,
  onNavigate,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | ForecastWorkflowStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [compareIds, setCompareIds] = useState<{ prevIdx: number; currIdx: number }>({ prevIdx: 1, currIdx: 0 });
  const [reviewRemarksInput, setReviewRemarksInput] = useState('');

  // Create / Revise Configuration Form State
  const editingRecord = useMemo(
    () => (view === 'fc-create' && selectedForecastId ? forecasts.find((f) => f.id === selectedForecastId) || null : null),
    [view, selectedForecastId, forecasts]
  );

  const [projectCode, setProjectCode] = useState(editingRecord?.projectCode || FORECAST_PROJECTS_CATALOG[0].code);
  const [zoneId, setZoneId] = useState(editingRecord?.zoneId || 'z-chennai');
  const [districtId, setDistrictId] = useState(editingRecord?.districtId || 'd-chn');
  const [schoolCode, setSchoolCode] = useState(editingRecord?.schoolCode || 'SCH-CHN-001');
  const [estimationMode, setEstimationMode] = useState<ForecastEstimationMode>(
    editingRecord?.estimationMode || 'Calculated (Assumptions)'
  );
  const [forecastStartDate, setForecastStartDate] = useState(editingRecord?.forecastStartDate || '2026-12-29');
  const [manualExpectedDate, setManualExpectedDate] = useState(editingRecord?.expectedCompletionDate || '2027-01-25');
  const [manualForecastPct, setManualForecastPct] = useState(editingRecord?.forecastCompletionPct ?? 88);
  const [selectedMilestones, setSelectedMilestones] = useState<string[]>(
    editingRecord?.baselineMilestoneIds || ['gm-1', 'gm-4', 'gm-6', 'gm-7']
  );
  const [pendingStage, setPendingStage] = useState<ForecastDependencyStage>(editingRecord?.pendingStage || 'Installation');
  const [delayCategory, setDelayCategory] = useState<ForecastDelayCategory | 'None'>(editingRecord?.delayCategory || 'None');
  const [assumptions, setAssumptions] = useState<ForecastAssumptions>(
    editingRecord?.assumptions || {
      activeTeamsAssigned: 2,
      materialLeadBufferDays: 3,
      approvalInspectionLagDays: 7,
      weatherOrExamBufferDays: 2,
      weeklyCapacityKwRate: 10,
      assumptionNotes: 'Aligned with current contractor crew mobilization and hub dispatch calendar.',
    }
  );
  const [remarks, setRemarks] = useState(editingRecord?.remarks || '');
  const [docRef, setDocRef] = useState('Baseline_Schedule_Signoff.pdf');
  const [formError, setFormError] = useState<string | null>(null);

  const selectedSite = SCHOOL_SITES.find((s) => s.schoolCode === schoolCode) || SCHOOL_SITES[0];
  const calculatedPreview = computeCalculatedForecast({
    baselineCompletionDate: editingRecord?.baselineCompletionDate || '2027-01-20',
    baselineCompletionPct: editingRecord?.baselineCompletionPct || 84,
    actualCompletionPct: selectedSite?.progressPct ?? 64,
    capacityKw: selectedSite?.capacityKw ?? 15,
    assumptions,
    dataCompletenessPct: selectedSite?.delayedDays && selectedSite.delayedDays > 10 ? 78 : 92,
  });

  const handleLoadRecordIntoConfig = (rec: ProjectForecastRecord) => {
    onSelectForecast(rec.id);
    setProjectCode(rec.projectCode);
    setZoneId(rec.zoneId);
    setDistrictId(rec.districtId);
    setSchoolCode(rec.schoolCode);
    setEstimationMode(rec.estimationMode);
    setForecastStartDate(rec.forecastStartDate);
    setManualExpectedDate(rec.expectedCompletionDate);
    setManualForecastPct(rec.forecastCompletionPct);
    setSelectedMilestones(rec.baselineMilestoneIds);
    setPendingStage(rec.pendingStage);
    setDelayCategory(rec.delayCategory);
    setAssumptions(rec.assumptions);
    setRemarks(rec.remarks);
    setFormError(null);
    onNavigate('fc-create');
  };

  const actionTone = (action: string) => {
    if (action === 'Approved') return 'text-[#8ec5e8]';
    if (action === 'Rejected') return 'text-[#e86a38]';
    if (action === 'Submitted') return 'text-[#d6e9f7]';
    return 'text-[#f6d48f]';
  };

  const workflowTone = (status: ForecastWorkflowStatus) => {
    if (status === 'Approved') return 'text-[#8ec5e8]';
    if (status === 'Submitted') return 'text-[#d6e9f7]';
    if (status === 'Rejected') return 'text-[#e86a38]';
    if (status === 'Revised') return 'text-[#f6d48f]';
    return 'text-[#b5a89c]';
  };

  // Forecast History Log View
  if (view === 'fc-history') {
    return (
      <div className="space-y-4">
        <div className="lg-glass rounded-[26px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-[#8ec5e8]" /> Forecast Revision &amp; Approval History ({revisions.length})
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">Immutable version and workflow audit log across all project forecasts.</p>
          </div>
          <button
            onClick={() => onNavigate('fc-all')}
            className="px-3.5 py-1.5 rounded-xl bg-white/15 border border-[#a39589]/35 hover:bg-white/25 text-xs font-semibold text-white whitespace-nowrap"
          >
            Back to Register
          </button>
        </div>

        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Project / Version</th>
                <th className="p-3">Action</th>
                <th className="p-3">Actor &amp; Role</th>
                <th className="p-3">Summary &amp; Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {revisions.map((r) => (
                <tr key={r.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{r.timestamp}</td>
                  <td className="p-3">
                    <div className="font-semibold text-white">{r.projectName}</div>
                    <div className="text-[11px] font-mono text-[#d6e9f7]">{r.projectCode} · {r.version}</div>
                  </td>
                  <td className="p-3">
                    <span className={`text-xs font-semibold whitespace-nowrap ${actionTone(r.action)}`}>
                      {r.action}
                    </span>
                  </td>
                  <td className="p-3 text-[#dfd7ce]">
                    {r.actor}
                    <div className="text-[11px] text-[#b5a89c]">{r.actorRole}</div>
                  </td>
                  <td className="p-3">
                    <div className="text-white/90">{r.summary}</div>
                    <div className="text-[11px] text-[#b5a89c] mt-0.5">Remark: {r.remarks}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Create / Configure Forecast View
  if (view === 'fc-create') {
    const filteredDistricts = DISTRICT_ROLLUPS.filter((d) => d.zoneId === zoneId);
    const filteredSchools = SCHOOL_SITES.filter((s) => s.districtId === districtId);

    const handleSubmitForm = (submitNow: boolean) => {
      if (!remarks.trim() || remarks.trim().length < 6) {
        setFormError('Enter forecast remarks and justification (minimum 6 characters).');
        return;
      }
      if (selectedMilestones.length === 0) {
        setFormError('Select at least one baseline project milestone.');
        return;
      }
      const chosenExpected =
        estimationMode === 'Calculated (Assumptions)'
          ? calculatedPreview.expectedCompletionDate
          : manualExpectedDate;
      if (chosenExpected < forecastStartDate) {
        setFormError('Expected completion date cannot be earlier than the forecast start date.');
        return;
      }

      const baselineDate = editingRecord?.baselineCompletionDate || '2027-01-20';
      const baselineMs = new Date(`${baselineDate}T00:00:00Z`).getTime();
      const chosenMs = new Date(`${chosenExpected}T00:00:00Z`).getTime();
      const delayDays =
        estimationMode === 'Calculated (Assumptions)'
          ? calculatedPreview.projectedDelayDays
          : Math.round((chosenMs - baselineMs) / 86400000);
      const fcPct =
        estimationMode === 'Calculated (Assumptions)'
          ? calculatedPreview.forecastCompletionPct
          : manualForecastPct;

      const nextVersion = editingRecord
        ? `v${(parseFloat(editingRecord.currentVersion.replace('v', '')) + 0.1).toFixed(1)}`
        : 'v1.0';
      const workflowStatus: ForecastWorkflowStatus = submitNow ? 'Submitted' : 'Draft';
      const nowStr = '2026-12-29';
      const docs = docRef.trim() ? [docRef.trim()] : [];

      const snapshot: ForecastVersionSnapshot = {
        version: nextVersion,
        createdAt: nowStr,
        createdBy: actorName,
        estimationMode,
        forecastStartDate,
        expectedCompletionDate: chosenExpected,
        forecastCompletionPct: fcPct,
        projectedDelayDays: delayDays,
        assumptions: { ...assumptions },
        remarks: remarks.trim(),
        supportingDocs: docs,
        workflowStatus,
      };

      const projectMeta = FORECAST_PROJECTS_CATALOG.find((p) => p.code === projectCode) || FORECAST_PROJECTS_CATALOG[0];
      const nextRecord: ProjectForecastRecord = editingRecord
        ? {
            ...editingRecord,
            projectCode: projectMeta.code,
            projectName: projectMeta.name,
            zoneId,
            districtId,
            schoolCode,
            baselineMilestoneIds: selectedMilestones,
            currentVersion: nextVersion,
            estimationMode,
            forecastStartDate,
            expectedCompletionDate: chosenExpected,
            forecastCompletionPct: fcPct,
            projectedDelayDays: delayDays,
            scheduleStatus: deriveScheduleStatus(delayDays, editingRecord.missingProgressUpdate),
            workflowStatus: submitNow ? 'Submitted' : 'Revised',
            pendingStage,
            delayCategory,
            assumptions: { ...assumptions },
            remarks: remarks.trim(),
            supportingDocs: docs,
            versions: [snapshot, ...editingRecord.versions],
          }
        : {
            id: `fc-${Date.now()}`,
            forecastCode: `FC-2026-${String(forecasts.length + 1).padStart(3, '0')}`,
            projectCode: projectMeta.code,
            projectName: projectMeta.name,
            financialYear: 'FY 2026-27',
            zoneId,
            districtId,
            schoolCode,
            baselineMilestoneIds: selectedMilestones,
            baselineStartDate: '2026-05-01',
            baselineCompletionDate: baselineDate,
            actualStartDate: '2026-05-06',
            baselineCompletionPct: 84,
            actualCompletionPct: selectedSite?.progressPct ?? 60,
            currentVersion: nextVersion,
            estimationMode,
            forecastStartDate,
            expectedCompletionDate: chosenExpected,
            forecastCompletionPct: fcPct,
            projectedDelayDays: delayDays,
            scheduleStatus: deriveScheduleStatus(delayDays, false),
            workflowStatus,
            dataCompletenessPct: 90,
            confidenceLevel: calculatedPreview.confidenceLevel,
            missingProgressUpdate: false,
            lastProgressSync: '2026-12-29 14:00',
            pendingStage,
            delayCategory,
            responsibleDepartment: 'Project Planning & Execution',
            responsibleTeam: selectedSite?.contractor || 'Field Execution Team',
            createdAt: nowStr,
            createdBy: actorName,
            assumptions: { ...assumptions },
            remarks: remarks.trim(),
            supportingDocs: docs,
            milestones: GANTT_MILESTONES.filter((g) => selectedMilestones.includes(g.id)).map((g) => ({
              milestoneId: g.id,
              phaseLabel: g.phase,
              baselineDate,
              actualOrCurrentPct: g.completionPct,
              forecastDate: chosenExpected,
              varianceDays: delayDays,
              impactingForecast: delayDays > 0,
              remainingActivity: `Complete ${g.phase}`,
              estimatedRemainingDays: Math.max(2, Math.round((100 - g.completionPct) * 0.4)),
            })),
            versions: [snapshot],
          };

      onSaveForecast(nextRecord, !editingRecord, {
        id: `frev-${Date.now()}`,
        forecastId: nextRecord.id,
        projectCode: nextRecord.projectCode,
        projectName: nextRecord.projectName,
        version: nextVersion,
        action: editingRecord ? 'Revised Version' : submitNow ? 'Submitted' : 'Created',
        actor: actorName,
        actorRole: role,
        timestamp: '2026-12-29 14:25',
        summary: `${editingRecord ? 'Saved new revision' : 'Created'} ${nextRecord.forecastCode} (${nextVersion}) in ${estimationMode} mode.`,
        remarks: remarks.trim(),
      });
      setFormError(null);
      onSelectForecast(nextRecord.id);
      onNavigate('fc-all');
      onNotify(
        `Saved ${nextRecord.forecastCode} (${nextVersion}) as ${nextRecord.workflowStatus}.`,
        'ok'
      );
    };

    return (
      <div className="space-y-4">
        <div className="lg-glass rounded-[26px] p-4 sm:px-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#f6d48f]" />
              {editingRecord
                ? `Create Revised Forecast Version for ${editingRecord.forecastCode} (${editingRecord.currentVersion})`
                : 'Create & Configure Project Completion Forecast'}
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">
              Clearly separates assumption-driven schedule calculations from manual estimates · Responsible User: <strong className="text-[#8ec5e8]">{actorName}</strong> ({role})
            </p>
          </div>
          {editingRecord && (
            <button
              onClick={() => {
                onSelectForecast(null);
                setRemarks('');
              }}
              className="px-3 py-1.5 rounded-xl bg-white/15 border border-[#a39589]/35 hover:bg-white/25 text-xs font-semibold text-white whitespace-nowrap"
            >
              Switch to Blank Forecast
            </button>
          )}
        </div>

        {formError && (
          <div className="px-4 py-2.5 rounded-2xl bg-[#e86a38]/15 border border-[#e86a38]/45 text-xs text-[#f6c4ae] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {formError}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 p-5 rounded-[26px] lg-glass space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Project</span>
                <select
                  value={projectCode}
                  onChange={(e) => {
                    const p = FORECAST_PROJECTS_CATALOG.find((x) => x.code === e.target.value);
                    setProjectCode(e.target.value);
                    if (p) setZoneId(p.zoneId);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
                >
                  {FORECAST_PROJECTS_CATALOG.map((p) => (
                    <option key={p.code} value={p.code}>{p.code} — {p.name}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Zone</span>
                <select
                  value={zoneId}
                  onChange={(e) => {
                    const nextZ = e.target.value;
                    setZoneId(nextZ);
                    const firstD = DISTRICT_ROLLUPS.find((d) => d.zoneId === nextZ);
                    if (firstD) {
                      setDistrictId(firstD.id);
                      const firstS = SCHOOL_SITES.find((s) => s.districtId === firstD.id);
                      if (firstS) setSchoolCode(firstS.schoolCode);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
                >
                  {ZONE_ROLLUPS.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">District</span>
                <select
                  value={districtId}
                  onChange={(e) => {
                    const nextD = e.target.value;
                    setDistrictId(nextD);
                    const firstS = SCHOOL_SITES.find((s) => s.districtId === nextD);
                    if (firstS) setSchoolCode(firstS.schoolCode);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
                >
                  {filteredDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">School / Plant</span>
                <select
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
                >
                  {(filteredSchools.length ? filteredSchools : SCHOOL_SITES).map((s) => (
                    <option key={s.schoolCode} value={s.schoolCode}>
                      {s.schoolCode} — {s.schoolName} ({s.capacityKw} kW)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Estimation Mode Toggle */}
            <div className="p-3.5 rounded-2xl lg-tile space-y-2">
              <div className="text-[11px] font-bold uppercase text-[#b5a89c]">Forecast Estimation Method</div>
              <div className="flex flex-wrap gap-2">
                {(['Calculated (Assumptions)', 'Manual Estimate'] as ForecastEstimationMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setEstimationMode(mode)}
                    className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors whitespace-nowrap ${
                      estimationMode === mode
                        ? 'lg-primary-btn border-transparent'
                        : 'bg-[#0a0908]/60 text-[#dfd7ce] border-[#a39589]/30 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#b5a89c]">
                {estimationMode === 'Calculated (Assumptions)'
                  ? 'Uses recorded actual progress + remaining school kW + your configured team, material lead, and inspection lag assumptions below.'
                  : 'Manual Override: enter expected completion date and completion percentage directly with written justification.'}
              </p>
            </div>

            {/* Configurable Assumptions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Forecast Start</span>
                <input type="date" value={forecastStartDate} onChange={(e) => setForecastStartDate(e.target.value)} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Active Teams</span>
                <input type="number" min={1} max={10} value={assumptions.activeTeamsAssigned} onChange={(e) => setAssumptions((a) => ({ ...a, activeTeamsAssigned: Number(e.target.value) || 1 }))} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Material Lead (d)</span>
                <input type="number" min={0} max={60} value={assumptions.materialLeadBufferDays} onChange={(e) => setAssumptions((a) => ({ ...a, materialLeadBufferDays: Number(e.target.value) || 0 }))} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Inspection Lag (d)</span>
                <input type="number" min={0} max={45} value={assumptions.approvalInspectionLagDays} onChange={(e) => setAssumptions((a) => ({ ...a, approvalInspectionLagDays: Number(e.target.value) || 0 }))} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
              </label>
            </div>

            {estimationMode === 'Manual Estimate' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-2xl lg-tile border-[#f6d48f]/40">
                <label className="space-y-1">
                  <span className="text-[#f6d48f] font-semibold">Manual Expected Completion Date</span>
                  <input type="date" value={manualExpectedDate} onChange={(e) => setManualExpectedDate(e.target.value)} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#f6d48f]/40 text-white font-mono" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#f6d48f] font-semibold">Manual Forecast Completion %</span>
                  <input type="number" min={0} max={100} value={manualForecastPct} onChange={(e) => setManualForecastPct(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} className="w-full px-2.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#f6d48f]/40 text-white font-mono" />
                </label>
              </div>
            )}

            {/* Baseline Milestones Selection */}
            <div className="space-y-1.5">
              <div className="text-[#b5a89c] font-semibold">Referenced Approved Baseline Milestones</div>
              <div className="flex flex-wrap gap-1.5">
                {GANTT_MILESTONES.map((gm) => {
                  const active = selectedMilestones.includes(gm.id);
                  return (
                    <button
                      key={gm.id}
                      type="button"
                      onClick={() =>
                        setSelectedMilestones((prev) =>
                          prev.includes(gm.id) ? prev.filter((id) => id !== gm.id) : [...prev, gm.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-[#5a89ad]/25 border-[#8ec5e8]/45 text-[#8ec5e8]'
                          : 'lg-tile text-[#b5a89c] hover:text-white'
                      }`}
                    >
                      {active ? '✓ ' : ''}{gm.phase}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Pending Dependency Stage</span>
                <select value={pendingStage} onChange={(e) => setPendingStage(e.target.value as ForecastDependencyStage)} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white">
                  <option>Survey</option><option>Material Delivery</option><option>Installation</option><option>Commissioning</option><option>Handover</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Delay Risk Category</span>
                <select value={delayCategory} onChange={(e) => setDelayCategory(e.target.value as ForecastDelayCategory | 'None')} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white">
                  <option value="None">None</option>
                  <option>Material Shortage</option>
                  <option>Workforce Constraint</option>
                  <option>Approval &amp; Inspection Lag</option>
                  <option>Site Access &amp; Civil Readiness</option>
                  <option>Grid &amp; DISCOM Dependency</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#b5a89c] font-semibold">Supporting Document Ref</span>
                <input value={docRef} onChange={(e) => setDocRef(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white" />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[#b5a89c] font-semibold">Forecast Remarks &amp; Justification *</span>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Document baseline schedule assumptions, pending dependencies, or manual override rationale..."
                className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
              />
            </label>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#a39589]/25">
              <button
                type="button"
                onClick={() => handleSubmitForm(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 border border-[#a39589]/35 hover:bg-white/25 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSubmitForm(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl lg-primary-btn font-semibold"
              >
                <Send className="w-3.5 h-3.5" /> Save &amp; Submit for Approval
              </button>
            </div>
          </div>

          {/* Live Calculation Preview Card */}
          <div className="p-5 rounded-[26px] lg-glass space-y-3 text-xs h-fit">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#8ec5e8]">
              Live Schedule Output Preview
            </h4>
            <div className="p-3.5 rounded-2xl lg-tile space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#b5a89c]">Selected Site</span>
                <span className="font-semibold text-white">{selectedSite?.schoolName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#b5a89c]">Actual Recorded %</span>
                <span className="font-mono tabular-nums font-bold text-[#d6e9f7]">{selectedSite?.progressPct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#b5a89c]">Plant Capacity</span>
                <span className="font-mono tabular-nums text-white/90">{selectedSite?.capacityKw} kW</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl lg-tile border-[#8ec5e8]/35 space-y-2">
              <div className="text-[11px] font-bold uppercase text-[#8ec5e8]">
                {estimationMode}
              </div>
              <div className="flex justify-between">
                <span className="text-[#dfd7ce]">Expected Completion</span>
                <span className="font-mono tabular-nums font-bold text-white">
                  {estimationMode === 'Calculated (Assumptions)' ? calculatedPreview.expectedCompletionDate : manualExpectedDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#dfd7ce]">Forecast Completion %</span>
                <span className="font-mono tabular-nums font-bold text-[#8ec5e8]">
                  {estimationMode === 'Calculated (Assumptions)' ? calculatedPreview.forecastCompletionPct : manualForecastPct}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#dfd7ce]">Projected Variance</span>
                <span className="font-mono tabular-nums font-bold text-[#f6d48f]">
                  {calculatedPreview.projectedDelayDays > 0 ? `+${calculatedPreview.projectedDelayDays}d` : `${calculatedPreview.projectedDelayDays}d`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#dfd7ce]">Data Confidence</span>
                <span className="font-semibold text-[#d6e9f7]">{calculatedPreview.confidenceLevel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Register + Workflow Views (`fc-all`, `fc-drafts`, `fc-submitted`, `fc-approved`)
  const routeDefaultStatus: 'ALL' | ForecastWorkflowStatus =
    view === 'fc-drafts'
      ? 'Draft'
      : view === 'fc-submitted'
        ? 'Submitted'
        : view === 'fc-approved'
          ? 'Approved'
          : statusFilter;

  const filteredList = forecasts.filter((f) => {
    if (routeDefaultStatus !== 'ALL' && f.workflowStatus !== routeDefaultStatus) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        f.forecastCode.toLowerCase().includes(q) ||
        f.projectName.toLowerCase().includes(q) ||
        f.schoolCode.toLowerCase().includes(q) ||
        f.createdBy.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeDetail =
    forecasts.find((f) => f.id === selectedForecastId) || filteredList[0] || null;
  const approverEligible = canApproveForecast(role);

  const vCurr = activeDetail?.versions[compareIds.currIdx] || activeDetail?.versions[0];
  const vPrev = activeDetail?.versions[compareIds.prevIdx] || activeDetail?.versions[1];
  const versionDiff = vCurr && vPrev ? compareForecastVersions(vPrev, vCurr) : null;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg-glass rounded-2xl p-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Draft', 'Submitted', 'Approved', 'Rejected', 'Revised'] as const).map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                if (view !== 'fc-all') onNavigate('fc-all');
              }}
              className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors whitespace-nowrap ${
                routeDefaultStatus === st
                  ? 'lg-primary-btn border-transparent'
                  : 'lg-tile text-[#dfd7ce] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search forecast, project, school..."
            className="px-3 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white w-56"
          />
          <button
            onClick={() => {
              onSelectForecast(null);
              onNavigate('fc-create');
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl lg-primary-btn font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Create Forecast
          </button>
        </div>
      </div>

      {/* Register Table */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              <th className="p-3">Forecast / Ver</th>
              <th className="p-3">Project &amp; School</th>
              <th className="p-3">Mode</th>
              <th className="p-3">Baseline → Expected</th>
              <th className="p-3">Variance</th>
              <th className="p-3">Created By</th>
              <th className="p-3">Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-[#b5a89c]">
                  No forecast records match this status or search filter.
                </td>
              </tr>
            ) : (
              filteredList.map((f) => {
                const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                const selected = activeDetail?.id === f.id;
                return (
                  <tr
                    key={f.id}
                    onClick={() => onSelectForecast(f.id)}
                    className={`cursor-pointer transition-colors ${selected ? 'bg-[#5a89ad]/20' : 'hover:bg-white/5'}`}
                  >
                    <td className="p-3 font-mono font-bold text-white whitespace-nowrap">
                      {f.forecastCode}
                      <div className="text-[11px] text-[#d6e9f7] font-normal">{f.currentVersion} · {f.confidenceLevel} conf.</div>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                      <div className="text-[11px] text-[#b5a89c]">{f.projectName}</div>
                    </td>
                    <td className="p-3 text-[11px] text-[#dfd7ce]">{f.estimationMode}</td>
                    <td className="p-3 font-mono tabular-nums text-[11px] whitespace-nowrap">
                      <span className="text-[#b5a89c]">{f.baselineCompletionDate}</span> → <span className="text-white font-bold">{f.expectedCompletionDate}</span>
                    </td>
                    <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                      <span className={f.projectedDelayDays > 3 ? 'text-[#e86a38]' : f.projectedDelayDays < 0 ? 'text-[#d6e9f7]' : 'text-[#8ec5e8]'}>
                        {f.projectedDelayDays > 0 ? `+${f.projectedDelayDays}d` : `${f.projectedDelayDays}d`}
                      </span>
                    </td>
                    <td className="p-3 text-[#dfd7ce]">
                      {f.createdBy}
                      <div className="text-[11px] text-[#b5a89c]">{f.createdAt}</div>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-semibold whitespace-nowrap ${workflowTone(f.workflowStatus)}`}>
                        {f.workflowStatus}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Forecast Detail, Version Comparison & Approval Panel */}
      {activeDetail && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="p-5 rounded-[26px] lg-glass space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#8ec5e8]" /> {activeDetail.forecastCode} · Review &amp; Approval Workflow
              </h4>
              <button
                onClick={() => handleLoadRecordIntoConfig(activeDetail)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 hover:bg-white/25 text-[#d6e9f7] font-semibold whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3" /> Revise / New Version
              </button>
            </div>

            <div className="p-3.5 rounded-2xl lg-tile space-y-1.5">
              <div className="text-[#dfd7ce]"><strong className="text-white">Remarks:</strong> {activeDetail.remarks}</div>
              <div className="text-[#b5a89c]"><strong className="text-[#dfd7ce]">Assumptions:</strong> {activeDetail.assumptions.activeTeamsAssigned} teams · {activeDetail.assumptions.materialLeadBufferDays}d material lead · {activeDetail.assumptions.approvalInspectionLagDays}d inspection lag · {activeDetail.assumptions.assumptionNotes}</div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-bold uppercase text-[#b5a89c]">Docs:</span>
                {activeDetail.supportingDocs.length === 0 ? (
                  <span className="text-[11px] text-[#8b8178]">None attached</span>
                ) : (
                  activeDetail.supportingDocs.map((d) => (
                    <span key={d} className="inline-flex items-center gap-1 text-[#dfd7ce] text-[11px]">
                      <FileText className="w-3 h-3 text-[#8ec5e8]" /> {d}
                    </span>
                  ))
                )}
              </div>
              {activeDetail.reviewedBy && (
                <div className="text-[11px] text-[#8ec5e8] pt-1">
                  Reviewed by <strong>{activeDetail.reviewedBy}</strong> ({activeDetail.reviewedAt}): {activeDetail.reviewRemarks}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <input
                value={reviewRemarksInput}
                onChange={(e) => setReviewRemarksInput(e.target.value)}
                placeholder="Enter review / rejection / revision remarks (min 8 chars for reject/revise)..."
                className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
              />
              <div className="flex flex-wrap items-center gap-2">
                {(activeDetail.workflowStatus === 'Draft' || activeDetail.workflowStatus === 'Revised' || activeDetail.workflowStatus === 'Rejected') && (
                  <button
                    onClick={() => {
                      onWorkflowAction(activeDetail.id, 'Submitted', reviewRemarksInput || 'Submitted for review.');
                      setReviewRemarksInput('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#d6e9f7]/20 border border-[#d6e9f7]/40 hover:bg-[#d6e9f7]/30 text-[#d6e9f7] font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> Submit Forecast
                  </button>
                )}

                {activeDetail.workflowStatus === 'Submitted' && (
                  <>
                    <button
                      disabled={!approverEligible}
                      onClick={() => {
                        onWorkflowAction(activeDetail.id, 'Approved', reviewRemarksInput || 'Approved after schedule review.');
                        setReviewRemarksInput('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl lg-primary-btn disabled:opacity-45 font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      disabled={!approverEligible}
                      onClick={() => {
                        onWorkflowAction(activeDetail.id, 'Rejected', reviewRemarksInput);
                        setReviewRemarksInput('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#e86a38]/20 border border-[#e86a38]/45 hover:bg-[#e86a38]/30 disabled:opacity-45 text-[#f6c4ae] font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      onClick={() => {
                        onWorkflowAction(activeDetail.id, 'Revised', reviewRemarksInput);
                        setReviewRemarksInput('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#f6d48f]/20 border border-[#f6d48f]/45 hover:bg-[#f6d48f]/30 text-[#f6d48f] font-semibold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Mark Revised
                    </button>
                  </>
                )}

                {!approverEligible && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#f6d48f]">
                    <Lock className="w-3 h-3" /> Role "{role}" cannot approve forecasts (requires Director / PM / RM / Govt Auth).
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Version Comparison Panel */}
          <div className="p-5 rounded-[26px] lg-glass space-y-3 text-xs">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[#d6e9f7]" /> Forecast Version Comparison ({activeDetail.versions.length} versions)
            </h4>

            {activeDetail.versions.length < 2 ? (
              <div className="p-4 rounded-2xl lg-tile text-[#b5a89c]">
                Single version (<strong className="text-white">{activeDetail.currentVersion}</strong>) recorded so far. Click <strong className="text-[#d6e9f7]">Revise / New Version</strong> to create a comparative revision.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={compareIds.prevIdx}
                    onChange={(e) => setCompareIds((c) => ({ ...c, prevIdx: Number(e.target.value) }))}
                    className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-[#dfd7ce]"
                  >
                    {activeDetail.versions.map((v, idx) => (
                      <option key={v.version} value={idx}>Previous: {v.version} ({v.createdAt})</option>
                    ))}
                  </select>
                  <select
                    value={compareIds.currIdx}
                    onChange={(e) => setCompareIds((c) => ({ ...c, currIdx: Number(e.target.value) }))}
                    className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"
                  >
                    {activeDetail.versions.map((v, idx) => (
                      <option key={v.version} value={idx}>Revised: {v.version} ({v.createdAt})</option>
                    ))}
                  </select>
                </div>

                {vPrev && vCurr && versionDiff && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-2xl lg-tile">
                      <div className="text-[11px] text-[#b5a89c]">Completion Date Shift</div>
                      <div className={`text-sm font-mono tabular-nums font-bold mt-0.5 ${versionDiff.completionDateShiftDays > 0 ? 'text-[#e86a38]' : 'text-[#8ec5e8]'}`}>
                        {versionDiff.completionDateShiftDays > 0 ? `+${versionDiff.completionDateShiftDays}d` : `${versionDiff.completionDateShiftDays}d`}
                      </div>
                      <div className="text-[11px] text-[#b5a89c]">{vPrev.expectedCompletionDate} → {vCurr.expectedCompletionDate}</div>
                    </div>
                    <div className="p-3 rounded-2xl lg-tile">
                      <div className="text-[11px] text-[#b5a89c]">Forecast % Delta</div>
                      <div className={`text-sm font-mono tabular-nums font-bold mt-0.5 ${versionDiff.forecastPctDelta < 0 ? 'text-[#f6d48f]' : 'text-[#8ec5e8]'}`}>
                        {versionDiff.forecastPctDelta > 0 ? `+${versionDiff.forecastPctDelta}%` : `${versionDiff.forecastPctDelta}%`}
                      </div>
                      <div className="text-[11px] text-[#b5a89c]">{vPrev.forecastCompletionPct}% → {vCurr.forecastCompletionPct}%</div>
                    </div>
                    <div className="p-3 rounded-2xl lg-tile">
                      <div className="text-[11px] text-[#b5a89c]">Mode</div>
                      <div className="text-[11px] font-semibold text-[#d6e9f7] mt-0.5">{vCurr.estimationMode}</div>
                      <div className="text-[11px] text-[#b5a89c]">By {vCurr.createdBy}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
