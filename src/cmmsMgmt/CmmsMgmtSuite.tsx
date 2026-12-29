import React, { useEffect, useState } from 'react';
import { CheckCircle2, Wrench } from 'lucide-react';
import { CmmsRolePerspective, CmmsSectionView, CmmsState } from './types';
import { INITIAL_CMMS_STATE } from './logic';
import { CmmsOpsView } from './views/CmmsOpsView';

const STORAGE_KEY = 'enil_cmms_mgmt_v1';

const TABS: { id: CmmsSectionView; label: string }[] = [
  { id: 'dashboard', label: 'CMMS Overview' },
  { id: 'assets-lifecycle', label: 'Assets & Lifecycle' },
  { id: 'pm-schedules', label: 'PM Schedules' },
  { id: 'work-orders-complaints', label: 'Work Orders' },
  { id: 'visits-gps-diagnosis', label: 'GPS Visits & Diag' },
  { id: 'spare-parts', label: 'Spare Parts' },
  { id: 'replacements-returns', label: 'Replace & RMA' },
  { id: 'warranty-amc', label: 'Warranty & AMC' },
  { id: 'reliability-mttr-mtbf', label: 'MTTR / MTBF' },
  { id: 'maintenance-costs', label: 'Maint. Costs' },
  { id: 'closure-approval', label: 'Closure Gate' },
  { id: 'reports-mis', label: 'MIS & Reports' },
];

export const CmmsMgmtSuite: React.FC<{ initialView?: CmmsSectionView; actorName?: string }> = ({
  initialView = 'dashboard',
  actorName = 'K. Rajan',
}) => {
  const [view, setView] = useState<CmmsSectionView>(initialView);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [state, setState] = useState<CmmsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CmmsState;
    } catch {
      // ignore
    }
    return INITIAL_CMMS_STATE;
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-emerald-400" />
            CMMS — Extended Maintenance, Reliability & Warranty Suite
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Asset lifecycle, PM schedules, spare parts approvals, equipment replacement & RMA returns, separate Warranty & AMC, MTTR/MTBF, maintenance costs & closure approvals.
          </p>
        </div>
        <select
          aria-label="CMMS Role Perspective"
          value={state.rolePerspective}
          onChange={(e) => setState((prev) => ({ ...prev, rolePerspective: e.target.value as CmmsRolePerspective }))}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
        >
          {(['Super Administrator', 'Maintenance Manager', 'Field Engineer', 'Warehouse Manager', 'School Administrator', 'Finance Manager', 'Regional Manager'] as CmmsRolePerspective[]).map((r) => (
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

      <CmmsOpsView
        state={state}
        view={view}
        actorName={actorName}
        onNavigate={setView}
        onApproveSpare={(id) =>
          setState((prev) => ({
            ...prev,
            spareParts: prev.spareParts.map((s) => (s.id === id ? { ...s, approvalStatus: 'Approved', approvedQty: s.requestedQty, warehouseStage: 'Reserved' } : s)),
          }))
        }
        onCloseWo={(id) =>
          setState((prev) => ({
            ...prev,
            workOrders: prev.workOrders.map((w) => (w.id === id ? { ...w, status: 'Closed' } : w)),
          }))
        }
        onNotify={notify}
      />
    </div>
  );
};
