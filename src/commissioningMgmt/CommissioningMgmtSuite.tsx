import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { CommissioningState, CommRolePerspective, CommSectionView } from './types';
import { INITIAL_COMMISSIONING_STATE } from './logic';
import { CommDashboardTestingView } from './views/CommDashboardTestingView';
import { CommExecutionHandoverView } from './views/CommExecutionHandoverView';

const STORAGE_KEY = 'enil_commissioning_mgmt_v1';

const TABS: { id: CommSectionView; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'pending-handover', label: 'Pending Handover' },
  { id: 'schedule-engineers', label: 'Schedule & Engineers' },
  { id: 'pre-comm-checklist', label: 'Pre-Comm (15)' },
  { id: 'mechanical-inspection', label: 'Mechanical' },
  { id: 'dc-ac-testing', label: 'DC / AC Tests' },
  { id: 'insulation-earthing', label: 'IR & Earthing' },
  { id: 'inverter-protection', label: 'Protection' },
  { id: 'grid-sync-meter', label: 'Grid & Meter' },
  { id: 'iot-verification', label: 'IoT Verify' },
  { id: 'field-vs-dashboard', label: 'Field vs Dash' },
  { id: 'failures-capa', label: 'Failures / CAPA' },
  { id: 'recovery-alarms', label: 'Alarms & Auto-Tkt' },
  { id: 'trial-runs', label: 'Trial Runs' },
  { id: 'punch-list', label: 'Punch List' },
  { id: 'joint-inspection', label: 'Joint Inspection' },
  { id: 'reports-certs', label: 'Certificates' },
  { id: 'as-built-assets', label: 'As-Built & Assets' },
  { id: 'warranty-recon', label: 'Mat Recon' },
  { id: 'training', label: 'Training' },
  { id: 'handover-dossier', label: 'Dossier (A–H)' },
  { id: 'final-acceptance', label: 'Final Acceptance' },
  { id: 'mis', label: 'MIS & Audit' },
];

export const CommissioningMgmtSuite: React.FC<{ initialView?: CommSectionView; actorName?: string }> = ({
  initialView = 'dashboard',
  actorName = 'M. Elangovan',
}) => {
  const [view, setView] = useState<CommSectionView>(initialView);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [state, setState] = useState<CommissioningState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CommissioningState;
    } catch {
      // ignore
    }
    return INITIAL_COMMISSIONING_STATE;
  });

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 4000);
  };

  const testingViews = [
    'dashboard', 'pending-handover', 'schedule-engineers', 'pre-comm-checklist',
    'mechanical-inspection', 'dc-ac-testing', 'insulation-earthing', 'inverter-protection',
    'grid-sync-meter', 'iot-verification', 'field-vs-dashboard', 'failures-capa',
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            Testing, Pre-Commissioning & Final Handover Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pre-commissioning tests, trial runs, punch list rectification, joint inspections, handover dossier (A–H), certificates & separate govt acceptance.
          </p>
        </div>
        <select
          aria-label="Commissioning Role Perspective"
          value={state.rolePerspective}
          onChange={(e) => setState((prev) => ({ ...prev, rolePerspective: e.target.value as CommRolePerspective }))}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
        >
          {(['Super Administrator', 'Commissioning Engineer', 'Quality Engineer', 'District Manager', 'Regional Manager', 'School Administrator', 'Government Authority', 'Main Contractor'] as CommRolePerspective[]).map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {toast && (
        <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${toast.kind === 'err' ? 'bg-rose-500/15 border-rose-500/30 text-rose-200' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'}`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${view === t.id ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {testingViews.includes(view) ? (
        <CommDashboardTestingView
          state={state}
          view={view as any}
          onNavigate={setView}
          onUpdatePreComm={(id, status) =>
            setState((prev) => ({
              ...prev,
              preCommItems: prev.preCommItems.map((it) => (it.id === id ? { ...it, status } : it)),
            }))
          }
          onCloseCapa={(id) =>
            setState((prev) => ({
              ...prev,
              failuresCapa: prev.failuresCapa.map((f) => (f.id === id ? { ...f, status: 'Closed' } : f)),
              auditLog: [{ id: `ca-${Date.now()}`, timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: actorName, role: prev.rolePerspective, action: `Verified retest & closed CAPA ${id}`, target: id }, ...prev.auditLog],
            }))
          }
          onNotify={notify}
        />
      ) : (
        <CommExecutionHandoverView
          state={state}
          view={view as any}
          actorName={actorName}
          onClosePunch={(id) =>
            setState((prev) => ({
              ...prev,
              punchList: prev.punchList.map((p) => (p.id === id ? { ...p, status: 'Closed', closedBy: actorName, closedAt: new Date().toISOString().slice(0, 10) } : p)),
              auditLog: [{ id: `pl-${Date.now()}`, timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: actorName, role: prev.rolePerspective, action: `Closed punch list item ${id}`, target: id }, ...prev.auditLog],
            }))
          }
          onToggleTrainingAck={(id) =>
            setState((prev) => ({
              ...prev,
              trainings: prev.trainings.map((t) => (t.id === id ? { ...t, acknowledged: !t.acknowledged, status: !t.acknowledged ? 'Completed' : 'Awaiting Ack' } : t)),
            }))
          }
          onApproveGovt={(id) =>
            setState((prev) => ({
              ...prev,
              finalAcceptances: prev.finalAcceptances.map((f) => (f.id === id ? { ...f, govtAcceptanceApproved: true, govtApprovedBy: actorName, stage: 'Final Accepted' } : f)),
            }))
          }
          onNotify={notify}
        />
      )}
    </div>
  );
};
