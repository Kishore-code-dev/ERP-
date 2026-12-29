import React from 'react';
import {
  Briefcase,
  Download,
  IndianRupee,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { MisRolePerspective, ZoneRollup } from '../types';
import {
  EXPENSE_BREAKDOWN,
  INVOICE_SUMMARY,
  canViewFinancials,
  exportMisCsv,
} from '../logic';
import { computeCommercialRollup } from '../analyticsLogic';

interface Props {
  role: MisRolePerspective;
  zones: ZoneRollup[];
  onRecordExport: (name: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const AdvCommercialView: React.FC<Props> = ({
  role,
  zones,
  onRecordExport,
  onNotify,
}) => {
  if (!canViewFinancials(role)) {
    return (
      <div className="p-10 rounded-2xl bg-slate-900 border border-rose-500/30 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6 text-rose-300" />
        </div>
        <h3 className="text-base font-bold text-white">Restricted Commercial &amp; Financial Analytics</h3>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          Your active role (<span className="text-amber-300 font-semibold">{role}</span>) cannot access confidential contract values, recorded cash flows, retention pools, or invoice payables. Switch to CEO / Director, Finance Manager, or Government Authority.
        </p>
      </div>
    );
  }

  const rollup = computeCommercialRollup(zones.map((z) => z.id));

  return (
    <div className="space-y-4">
      <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <strong>Consolidated Commercial MIS:</strong> Cash flow figures reflect recorded/posted ledger transactions only • Authorised Role: {role}
        </span>
        <button
          onClick={() => {
            exportMisCsv(
              'enil-commercial-analytics.csv',
              ['Contract No', 'Contractor', 'Zone', 'Value Cr', 'Billed Cr', 'Paid Cr', 'Retention L', 'Security Deposit L', 'Milestone'],
              rollup.contracts.map((c) => [c.contractNo, c.contractor, c.zoneName, c.contractValueCr, c.billedToDateCr, c.paidToDateCr, c.retentionHeldLakh, c.securityDepositLakh, c.milestoneStatus])
            );
            onRecordExport('Consolidated Commercial & Contract MIS', 'CSV', rollup.contracts.length);
            onNotify('Exported Consolidated Commercial MIS CSV.', 'ok');
          }}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
        >
          <Download className="w-3.5 h-3.5" /> Export Commercial CSV
        </button>
      </div>

      {/* Top Commercial KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Contract Value</div>
          <div className="text-xl font-bold font-mono text-white mt-1">₹{rollup.totalContractValueCr.toFixed(1)} Cr</div>
          <div className="text-[10px] text-slate-400">{rollup.contracts.length} active EPC packages</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Billed / Paid</div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-1">₹{rollup.totalBilledCr.toFixed(1)} Cr</div>
          <div className="text-[10px] text-slate-400">Paid: ₹{rollup.totalPaidCr.toFixed(1)} Cr</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Net Recorded Cash Flow</div>
          <div className={`text-xl font-bold font-mono mt-1 ${rollup.netCashFlowLakh >= 0 ? 'text-cyan-300' : 'text-amber-300'}`}>
            ₹{rollup.netCashFlowLakh.toFixed(1)} L
          </div>
          <div className="text-[10px] text-slate-400">From {rollup.txns.length} posted txns</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Outstanding Payables</div>
          <div className="text-xl font-bold font-mono text-rose-300 mt-1">₹{rollup.totalOutstandingLakh.toFixed(1)} L</div>
          <div className="text-[10px] text-slate-400">{INVOICE_SUMMARY.length} tracked invoices</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Retention Held</div>
          <div className="text-xl font-bold font-mono text-amber-300 mt-1">₹{(rollup.totalRetentionLakh / 100).toFixed(2)} Cr</div>
          <div className="text-[10px] text-slate-400">₹{rollup.totalRetentionLakh.toFixed(0)} L withheld</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Security Deposits</div>
          <div className="text-xl font-bold font-mono text-sky-300 mt-1">₹{(rollup.totalDepositLakh / 100).toFixed(2)} Cr</div>
          <div className="text-[10px] text-slate-400">BG / Escrow coverage</div>
        </div>
      </div>

      {/* Contract Value, Billing Milestones & Retention Summary */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Contract Value, Billing Milestones &amp; Retention Summary</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Contract / Contractor</th>
              <th className="p-3">Zone</th>
              <th className="p-3">Contract Value</th>
              <th className="p-3">Billed / Paid</th>
              <th className="p-3">Retention / Security Dep.</th>
              <th className="p-3">Billing Milestone Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rollup.contracts.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-semibold text-white">{c.contractor}<div className="text-[10px] font-mono text-cyan-300">{c.contractNo}</div></td>
                <td className="p-3 text-slate-300">{c.zoneName}</td>
                <td className="p-3 font-mono text-white">₹{c.contractValueCr.toFixed(1)} Cr</td>
                <td className="p-3 font-mono text-emerald-300">₹{c.billedToDateCr.toFixed(1)} / ₹{c.paidToDateCr.toFixed(1)} Cr</td>
                <td className="p-3 font-mono text-amber-300">₹{c.retentionHeldLakh.toFixed(0)} L / ₹{c.securityDepositLakh.toFixed(0)} L</td>
                <td className="p-3">
                  <div className="text-slate-200 font-medium">{c.currentMilestone}</div>
                  <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    c.milestoneStatus === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : c.milestoneStatus.includes('Verified') ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : c.milestoneStatus === 'On Hold' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>{c.milestoneStatus}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recorded Cash Flow Ledger & Budget vs Actual Consolidated MIS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Recorded Cash Flow Transactions (₹ Lakhs)</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Date / Ref</th><th className="p-3">Party</th><th className="p-3">Type</th><th className="p-3">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rollup.txns.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-mono text-slate-400 whitespace-nowrap">{t.date}<div className="text-[10px] text-cyan-300">{t.refNo}</div></td>
                  <td className="p-3 text-white font-medium">{t.party}</td>
                  <td className="p-3 text-slate-300">{t.txnType}</td>
                  <td className={`p-3 font-mono font-bold whitespace-nowrap ${t.amountLakh >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {t.amountLakh >= 0 ? `+₹${t.amountLakh.toFixed(1)} L` : `-₹${Math.abs(t.amountLakh).toFixed(1)} L`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Budget vs Actual Expenditure &amp; Invoice Status</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Cost Head</th><th className="p-3">Budget (L)</th><th className="p-3">Actual (L)</th><th className="p-3">Committed (L)</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {EXPENSE_BREAKDOWN.map((e) => (
                <tr key={e.category}>
                  <td className="p-3 font-semibold text-white">{e.category}</td>
                  <td className="p-3 font-mono text-slate-300">₹{e.budgetLakh.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-emerald-300">₹{e.actualLakh.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-amber-300">₹{e.committedLakh.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
