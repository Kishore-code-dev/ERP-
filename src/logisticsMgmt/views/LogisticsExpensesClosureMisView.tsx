import React from 'react';
import { BarChart3, Download, Lock, Receipt, ShieldCheck } from 'lucide-react';
import { LogisticsMgmtState, LogisticsSectionView } from '../types';
import {
  canApproveTripOrExpense,
  canCloseTrip,
  computeExpenseBreakdown,
  exportLogisticsCsv,
} from '../logic';

interface Props {
  state: LogisticsMgmtState;
  view: Extract<LogisticsSectionView, 'expenses' | 'trip-closure' | 'reports-mis'>;
  onApproveExpense: (id: string, approvedAmount: number) => void;
  onCloseTrip: (tripId: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const LogisticsExpensesClosureMisView: React.FC<Props> = ({
  state,
  view,
  onApproveExpense,
  onCloseTrip,
  onNotify,
}) => {
  const totals = computeExpenseBreakdown(state.expenses);

  if (view === 'expenses') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Fuel Expenses</div><div className="text-xl font-bold font-mono text-white mt-1">₹{totals.fuel.toLocaleString('en-IN')}</div></div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Toll & Parking</div><div className="text-xl font-bold font-mono text-cyan-300 mt-1">₹{totals.toll.toLocaleString('en-IN')}</div></div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Vehicle Rental</div><div className="text-xl font-bold font-mono text-amber-300 mt-1">₹{totals.rental.toLocaleString('en-IN')}</div></div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Approved Total</div><div className="text-xl font-bold font-mono text-emerald-300 mt-1">₹{totals.approved.toLocaleString('en-IN')}</div></div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Receipt className="w-4 h-4 text-emerald-400" /> Trip Expense Approval Workspace (No Self-Approval)</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Ref / Trip</th><th className="p-3">Category / Details</th><th className="p-3">Claimed</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.expenses.map((e) => (
                <tr key={e.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{e.refNo}</div><div className="font-mono text-[10px] text-slate-400">{e.tripRef} • {e.submittedBy}</div></td>
                  <td className="p-3"><div className="font-semibold text-white">{e.category}</div><div className="text-[10px] text-slate-400">{e.details}</div></td>
                  <td className="p-3 font-mono text-white">₹{e.claimedAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${e.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{e.status}</span></td>
                  <td className="p-3">
                    {e.status === 'Pending Approval' && (
                      <button
                        onClick={() => {
                          const check = canApproveTripOrExpense(state.rolePerspective, e.submittedBy, state.rolePerspective);
                          if (!check.allowed) return onNotify(check.reason, 'err');
                          onApproveExpense(e.id, e.claimedAmount);
                          onNotify(`Expense ${e.refNo} approved cleanly.`);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'trip-closure') {
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>Closure control rule: A trip cannot be marked delivered/closed merely because the vehicle reached its destination. All stop ePODs, exceptions, and trip expenses must be cleared.</span>
        </div>
        {state.trips.map((t) => {
          const openExc = state.discrepancies.filter((d) => d.tripRef === t.tripRef && d.status !== 'Resolved').length + state.failedDeliveries.filter((f) => f.tripRef === t.tripRef && f.status !== 'Resolved').length;
          const pendExp = state.expenses.filter((e) => e.tripRef === t.tripRef && e.status === 'Pending Approval').length;
          const check = canCloseTrip(t, openExc, pendExp);
          return (
            <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="font-bold text-white flex flex-wrap items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{t.tripRef} — {t.warehouseCode}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] ${t.status === 'Closed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-cyan-300'}`}>{t.status}</span>
                </div>
                {t.status === 'Closed' ? (
                  <div className="text-slate-400 text-[11px]">Closed & immutable — no further edits permitted.</div>
                ) : check.allowed ? (
                  <div className="text-emerald-300 text-[11px]">Ready for authorised closure.</div>
                ) : (
                  <div className="text-rose-300 text-[11px]">Blockers: {check.blockers.join(' • ')}</div>
                )}
              </div>
              {t.status !== 'Closed' && (
                <button
                  onClick={() => {
                    if (!check.allowed) return onNotify(check.blockers[0], 'err');
                    onCloseTrip(t.id);
                    onNotify(`Trip ${t.tripRef} closed and locked.`);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shrink-0 self-start sm:self-center"
                >
                  Submit Closure
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // reports-mis
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Consolidated Logistics MIS & Transporter Performance</h3>
        <button
          onClick={() => exportLogisticsCsv('enil-logistics-mis.csv', ['Transporter', 'GST', 'Coverage', 'On-Time %', 'Status'], state.transporters.map((t) => [t.name, t.gstNo, t.coverage, t.onTimePct, t.status]))}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Transporter</th><th className="p-3">Coverage</th><th className="p-3">Agreement Valid</th><th className="p-3">On-Time %</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.transporters.map((tr) => (
              <tr key={tr.id}>
                <td className="p-3"><div className="font-semibold text-white">{tr.name}</div><div className="font-mono text-[10px] text-slate-400">{tr.gstNo}</div></td>
                <td className="p-3 text-slate-300">{tr.coverage}</td>
                <td className="p-3 font-mono text-slate-400">{tr.agreementValidTill}</td>
                <td className="p-3 font-mono font-bold text-emerald-300">{tr.onTimePct}%</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">{tr.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
