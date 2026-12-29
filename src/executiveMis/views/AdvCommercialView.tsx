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
      <div className="p-10 rounded-[26px] lg-glass border-[#e86a38]/40 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#e86a38]/20 border border-[#e86a38]/45 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#f6c4ae]" />
        </div>
        <h3 className="lg-display text-base font-medium text-white">Restricted Commercial &amp; Financial Analytics</h3>
        <p className="text-xs text-[#dfd7ce] max-w-lg mx-auto leading-relaxed">
          Your active role (<span className="text-[#f6d48f] font-semibold">{role}</span>) cannot access confidential contract values, recorded cash flows, retention pools, or invoice payables. Switch to CEO / Director, Finance Manager, or Government Authority.
        </p>
      </div>
    );
  }

  const rollup = computeCommercialRollup(zones.map((z) => z.id));

  return (
    <div className="space-y-4">
      <div className="px-4 py-2.5 rounded-2xl lg-glass text-xs text-[#dfd7ce] flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#8ec5e8] shrink-0" />
          <span><strong className="text-[#8ec5e8]">Consolidated Commercial MIS:</strong> Cash flow reflects recorded/posted ledger transactions only · Role: <span className="text-white font-medium">{role}</span></span>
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
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl lg-primary-btn font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" /> Export Commercial CSV
        </button>
      </div>

      {/* Top Commercial KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Contract Value</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">₹{rollup.totalContractValueCr.toFixed(1)} Cr</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">{rollup.contracts.length} active EPC packages</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Billed / Paid</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#8ec5e8] mt-1">₹{rollup.totalBilledCr.toFixed(1)} Cr</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Paid: ₹{rollup.totalPaidCr.toFixed(1)} Cr</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Net Recorded Cash Flow</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${rollup.netCashFlowLakh >= 0 ? 'text-[#d6e9f7]' : 'text-[#e86a38]'}`}>
            ₹{rollup.netCashFlowLakh.toFixed(1)} L
          </div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">From {rollup.txns.length} posted txns</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Outstanding Payables</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#f6d48f] mt-1">₹{rollup.totalOutstandingLakh.toFixed(1)} L</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">{INVOICE_SUMMARY.length} tracked invoices</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Retention Held</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#c97834] mt-1">₹{(rollup.totalRetentionLakh / 100).toFixed(2)} Cr</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">₹{rollup.totalRetentionLakh.toFixed(0)} L withheld</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Security Deposits</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white/90 mt-1">₹{(rollup.totalDepositLakh / 100).toFixed(2)} Cr</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">BG / Escrow coverage</div>
        </div>
      </div>

      {/* Contract Value, Billing Milestones & Retention Summary */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-[#f6d48f]" />
          <h3 className="text-sm font-bold text-white">Contract Value, Billing Milestones &amp; Retention Summary</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              <th className="p-3">Contract / Contractor</th>
              <th className="p-3">Zone</th>
              <th className="p-3">Contract Value</th>
              <th className="p-3">Billed / Paid</th>
              <th className="p-3">Retention / Security Dep.</th>
              <th className="p-3">Billing Milestone Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {rollup.contracts.map((c) => (
              <tr key={c.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{c.contractor}<div className="text-[11px] font-mono text-[#d6e9f7] font-normal">{c.contractNo}</div></td>
                <td className="p-3 text-[#dfd7ce]">{c.zoneName}</td>
                <td className="p-3 font-mono tabular-nums text-white whitespace-nowrap">₹{c.contractValueCr.toFixed(1)} Cr</td>
                <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">₹{c.billedToDateCr.toFixed(1)} / ₹{c.paidToDateCr.toFixed(1)} Cr</td>
                <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">₹{c.retentionHeldLakh.toFixed(0)} L / ₹{c.securityDepositLakh.toFixed(0)} L</td>
                <td className="p-3">
                  <div className="text-white/90 font-medium">{c.currentMilestone}</div>
                  <div className={`mt-0.5 text-[11px] font-semibold whitespace-nowrap ${
                    c.milestoneStatus === 'Completed' ? 'text-[#8ec5e8]'
                    : c.milestoneStatus.includes('Verified') ? 'text-[#d6e9f7]'
                    : c.milestoneStatus === 'On Hold' ? 'text-[#e86a38]'
                    : 'text-[#f6d48f]'
                  }`}>{c.milestoneStatus}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recorded Cash Flow Ledger & Budget vs Actual Consolidated MIS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#c97834]" />
            <h3 className="text-sm font-bold text-white">Recorded Cash Flow Transactions (₹ Lakhs)</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">Date / Ref</th><th className="p-3">Party</th><th className="p-3">Type</th><th className="p-3">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {rollup.txns.map((t) => (
                <tr key={t.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{t.date}<div className="text-[11px] text-[#d6e9f7]">{t.refNo}</div></td>
                  <td className="p-3 text-white font-medium">{t.party}</td>
                  <td className="p-3 text-[#dfd7ce]">{t.txnType}</td>
                  <td className={`p-3 font-mono tabular-nums font-bold whitespace-nowrap ${t.amountLakh >= 0 ? 'text-[#8ec5e8]' : 'text-[#e86a38]'}`}>
                    {t.amountLakh >= 0 ? `+₹${t.amountLakh.toFixed(1)} L` : `-₹${Math.abs(t.amountLakh).toFixed(1)} L`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#f6d48f]" />
            <h3 className="text-sm font-bold text-white">Budget vs Actual Expenditure &amp; Invoice Status</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">Cost Head</th><th className="p-3">Budget (L)</th><th className="p-3">Actual (L)</th><th className="p-3">Committed (L)</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {EXPENSE_BREAKDOWN.map((e) => (
                <tr key={e.category} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{e.category}</td>
                  <td className="p-3 font-mono tabular-nums text-[#dfd7ce] whitespace-nowrap">₹{e.budgetLakh.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">₹{e.actualLakh.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">₹{e.committedLakh.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
