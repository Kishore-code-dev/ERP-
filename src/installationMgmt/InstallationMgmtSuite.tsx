import React, { useEffect, useState } from 'react';
import { CheckCircle2, Hammer, XCircle } from 'lucide-react';
import {
  InstallRolePerspective,
  InstallationMgmtState,
  InstallationSectionView,
  SchoolInstallationRecord,
} from './types';
import { loadInstallationState, saveInstallationState } from './logic';
import { InstallationDashboardScheduleView } from './views/InstallationDashboardScheduleView';
import { InstallationExecutionTechView } from './views/InstallationExecutionTechView';
import { InstallationQualityWorkflowView } from './views/InstallationQualityWorkflowView';
import { InstallationReportsView } from './views/InstallationReportsView';

interface Props {
  initialView?: InstallationSectionView;
}

const SUBNAV: Array<{ id: InstallationSectionView; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'schedule', label: 'Master Schedule' },
  { id: 'school-planning', label: 'School Planning' },
  { id: 'workforce', label: 'Workforce' },
  { id: 'readiness', label: 'Site Readiness' },
  { id: 'execution', label: 'Execution (19 Stages)' },
  { id: 'electrical-iot', label: 'SPD, Grid & IoT' },
  { id: 'assets-qr', label: 'Assets & QR' },
  { id: 'materials', label: 'BOM vs Actual' },
  { id: 'evidence', label: 'Evidence Gallery' },
  { id: 'daily-reports', label: 'Daily Reports' },
  { id: 'stoppages-issues', label: 'Stoppages & Issues' },
  { id: 'inspections', label: 'QA & Safety' },
  { id: 'rework', label: 'Rework' },
  { id: 'completion-workflow', label: 'Approvals & Report' },
  { id: 'reports-mis', label: 'MIS & Config' },
];

export const InstallationMgmtSuite: React.FC<Props> = ({ initialView = 'dashboard' }) => {
  const [state, setState] = useState<InstallationMgmtState>(() => loadInstallationState());
  const [view, setView] = useState<InstallationSectionView>(initialView);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => { setView(initialView); }, [initialView]);
  useEffect(() => { saveInstallationState(state); }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 3200);
  };

  const selectedSchool = state.schools.find((s) => s.id === state.selectedSchoolId) || state.schools[0];

  const updateSchool = (id: string, fn: (s: SchoolInstallationRecord) => SchoolInstallationRecord) => {
    setState((prev) => ({
      ...prev,
      schools: prev.schools.map((s) => (s.id === id ? fn(s) : s)),
      auditTrail: [
        { id: `iaud-${Date.now()}`, ts: '2026-12-29 11:00', actor: prev.rolePerspective, role: prev.rolePerspective, schoolId: id, action: 'Updated Installation Record', details: `Modified under ${view} view` },
        ...prev.auditTrail.slice(0, 29),
      ],
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Hammer className="w-5 h-5 text-emerald-400" />
            <span>Installation Planning & Execution Management</span>
          </h2>
          <p className="text-xs text-slate-400">
            End-to-end solar installation tracking across civil, mechanical, electrical, SPD/grid, IoT gateway, asset QR, QA/safety & approvals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Active School"
            value={selectedSchool.id}
            onChange={(e) => setState((p) => ({ ...p, selectedSchoolId: e.target.value }))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white max-w-[240px]"
          >
            {state.schools.map((s) => (
              <option key={s.id} value={s.id}>{s.planCode} — {s.district}</option>
            ))}
          </select>
          <select
            aria-label="Installation Role Perspective"
            value={state.rolePerspective}
            onChange={(e) => setState((p) => ({ ...p, rolePerspective: e.target.value as InstallRolePerspective }))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-emerald-300"
          >
            {(['Super Administrator', 'Regional Manager', 'District Manager', 'Project Manager', 'Installation Supervisor', 'Quality Engineer', 'Site Engineer'] as const).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900/80 border border-slate-800">
        {SUBNAV.map((t) => (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${view === t.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {(view === 'dashboard' || view === 'schedule' || view === 'school-planning' || view === 'workforce' || view === 'readiness') && (
        <InstallationDashboardScheduleView
          state={state}
          view={view}
          selectedSchool={selectedSchool}
          onSelectSchool={(id) => setState((p) => ({ ...p, selectedSchoolId: id }))}
          onNavigate={setView}
          onUpdateSchool={updateSchool}
          onNotify={notify}
        />
      )}

      {(view === 'execution' || view === 'electrical-iot' || view === 'assets-qr' || view === 'materials') && (
        <InstallationExecutionTechView
          state={state}
          view={view}
          selectedSchool={selectedSchool}
          onUpdateSchool={updateSchool}
          onAddAsset={(assetTag, category, oem, model, serialNumber) =>
            setState((p) => ({
              ...p,
              assets: [{ id: `as-${Date.now()}`, assetTag, category, oem, model, serialNumber, schoolId: selectedSchool.id, building: selectedSchool.building, installedDate: '2026-12-29', warrantyMonths: 120, status: 'Installed' }, ...p.assets],
            }))
          }
          onAddMaterialRequest={(code, name, qty, uom, reason) =>
            setState((p) => ({
              ...p,
              additionalMaterialRequests: [{ id: `amr-${Date.now()}`, schoolId: selectedSchool.id, itemCode: code, itemName: name, qty, uom, reason, status: 'Pending', requestedBy: p.rolePerspective, requestedAt: '2026-12-29' }, ...p.additionalMaterialRequests],
            }))
          }
          onNotify={notify}
        />
      )}

      {(view === 'evidence' || view === 'daily-reports' || view === 'stoppages-issues' || view === 'inspections' || view === 'completion-workflow' || view === 'rework') && (
        <InstallationQualityWorkflowView
          state={state}
          view={view}
          selectedSchool={selectedSchool}
          onUpdateSchool={updateSchool}
          onVerifyEvidence={(id, status) =>
            setState((p) => ({ ...p, evidence: p.evidence.map((e) => (e.id === id ? { ...e, status } : e)) }))
          }
          onAddDailyReport={(completedSummary, materialsUsed, pendingSummary) =>
            setState((p) => ({
              ...p,
              dailyReports: [{ id: `dpr-${Date.now()}`, date: '2026-12-29', schoolId: selectedSchool.id, teamName: selectedSchool.teamName, headcount: 6, completedSummary, materialsUsed, pendingSummary, remarks: '', status: 'Submitted' }, ...p.dailyReports],
            }))
          }
          onAdvanceRework={(id, next) =>
            setState((p) => ({ ...p, reworks: p.reworks.map((r) => (r.id === id ? { ...r, status: next } : r)) }))
          }
          onNotify={notify}
        />
      )}

      {view === 'reports-mis' && (
        <InstallationReportsView
          state={state}
          onSetProgressMode={(progressMode) => setState((p) => ({ ...p, progressMode }))}
          onUpdateWeight={(k, w) => setState((p) => ({ ...p, activityWeights: { ...p.activityWeights, [k]: w } }))}
        />
      )}
    </div>
  );
};
