import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2 } from 'lucide-react';
import { WfcRolePerspective, WfcSectionView, WfcState } from './types';
import { INITIAL_WFC_STATE } from './logic';
import { WfcPeopleAttendanceView } from './views/WfcPeopleAttendanceView';
import { WfcExpensesCommercialView } from './views/WfcExpensesCommercialView';

const STORAGE_KEY = 'enil_workforce_commercial_v1';

const TABS: { id: WfcSectionView; label: string }[] = [
  { id: 'workforce-dashboard', label: 'Dashboard' },
  { id: 'employees-skills', label: 'Employees (11 Tabs)' },
  { id: 'teams-deployment', label: 'Teams & Deploy' },
  { id: 'tasks-productivity', label: 'Productivity' },
  { id: 'attendance-timesheets', label: 'GPS Attendance' },
  { id: 'expenses-claims', label: 'Expense Claims' },
  { id: 'advances-settlement', label: 'Advances & Settle' },
  { id: 'budgets-cost-centres', label: 'Budgets & CC' },
  { id: 'contracts-milestones', label: 'Contracts' },
  { id: 'billing-eligibility', label: 'Billing Eligibility' },
  { id: 'invoices-payments', label: 'Invoices & Pay' },
  { id: 'retention-deposits', label: 'Retention & SD' },
  { id: 'cashflow-finance-mis', label: 'Cash Flow & MIS' },
];

export const WorkforceCommercialSuite: React.FC<{ initialView?: WfcSectionView; actorName?: string }> = ({
  initialView = 'workforce-dashboard',
  actorName = 'Meera Fin',
}) => {
  const [view, setView] = useState<WfcSectionView>(initialView);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [state, setState] = useState<WfcState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as WfcState;
    } catch {
      // ignore
    }
    return INITIAL_WFC_STATE;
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

  const peopleViews = ['workforce-dashboard', 'employees-skills', 'teams-deployment', 'tasks-productivity', 'attendance-timesheets'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-400" />
            Workforce, Expense & Project Commercial Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            11-tab employee profiles, teams, simulated GPS attendance, expense claims, advances, project budgets, contracts, billing eligibility, invoices, retention & cash flow.
          </p>
        </div>
        <select
          aria-label="Workforce & Commercial Role Perspective"
          value={state.rolePerspective}
          onChange={(e) => setState((prev) => ({ ...prev, rolePerspective: e.target.value as WfcRolePerspective }))}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
        >
          {(['Super Administrator', 'CEO / Director', 'Project Manager', 'Regional Manager', 'District Manager', 'Finance Manager', 'Government Authority', 'Main Contractor', 'Field Engineer'] as WfcRolePerspective[]).map((r) => (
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

      {peopleViews.includes(view) ? (
        <WfcPeopleAttendanceView state={state} view={view as any} onNavigate={setView} onNotify={notify} />
      ) : (
        <WfcExpensesCommercialView
          state={state}
          view={view as any}
          actorName={actorName}
          onApproveExpense={(id) =>
            setState((prev) => ({
              ...prev,
              expenses: prev.expenses.map((e) =>
                e.id === id ? { ...e, approvalStatus: 'Approved', reimbursementStatus: 'Pending Reimbursement' } : e
              ),
            }))
          }
          onNotify={notify}
        />
      )}
    </div>
  );
};
