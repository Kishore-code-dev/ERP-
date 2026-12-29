import React from 'react';
import { BarChart3, Download, IndianRupee, Receipt, ShieldCheck } from 'lucide-react';
import { WfcSectionView, WfcState } from '../types';
import {
  canApproveCommercialOrExpense,
  computeAdvanceSettlement,
  computeBudgetUtilisationPct,
  detectDuplicateReceiptHash,
  evaluateBillingEligibility,
  exportWfcCsv,
} from '../logic';

interface Props {
  state: WfcState;
  view: Extract<
    WfcSectionView,
    | 'expenses-claims'
    | 'advances-settlement'
    | 'budgets-cost-centres'
    | 'contracts-milestones'
    | 'billing-eligibility'
    | 'invoices-payments'
    | 'retention-deposits'
    | 'cashflow-finance-mis'
  >;
  actorName: string;
  onApproveExpense: (id: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const WfcExpensesCommercialView: React.FC<Props> = ({
  state,
  view,
  actorName,
  onApproveExpense,
  onNotify,
}) => {
  if (view === 'expenses-claims') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Receipt className="w-4 h-4 text-emerald-400" /> Employee Expense Claims, Receipt Deduplication & Approval</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Claim / Employee</th><th className="p-3">Category / Site</th><th className="p-3">Amount</th><th className="p-3">Receipt Guard</th><th className="p-3">Approval / Reimb.</th><th className="p-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.expenses.map((e) => {
              const dup = detectDuplicateReceiptHash(state.expenses, e.receiptHash, e.id);
              return (
                <tr key={e.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{e.claimId}</div><div className="text-[10px] text-slate-300">{e.empName} • {e.date}</div></td>
                  <td className="p-3 text-white">{e.category}<div className="text-[10px] text-slate-400">{e.schoolCode} • {e.district}</div></td>
                  <td className="p-3 font-mono text-white">₹{e.amountInr.toLocaleString('en-IN')}</td>
                  <td className="p-3">{dup ? <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">Dup Receipt {e.receiptHash}</span> : <span className="text-emerald-300 text-[10px]">Unique ({e.receiptHash})</span>}</td>
                  <td className="p-3"><div className="font-bold text-cyan-300">{e.approvalStatus}</div><div className="text-[10px] text-slate-400">{e.reimbursementStatus}</div></td>
                  <td className="p-3">
                    {e.approvalStatus === 'Submitted' && (
                      <button
                        onClick={() => {
                          const auth = canApproveCommercialOrExpense(state.rolePerspective, actorName, e.empName);
                          if (!auth.allowed) return onNotify(auth.reason, 'err');
                          onApproveExpense(e.id);
                          onNotify(`Approved expense ${e.claimId} (reimbursement remains a separate Finance stage).`);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'advances-settlement') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Advance Requests & Settlement Reconciliation</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Advance / Employee</th><th className="p-3">Approved Adv.</th><th className="p-3">Actual Verified</th><th className="p-3">Refund / Extra Due</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.advances.map((a) => {
              const s = computeAdvanceSettlement(a);
              return (
                <tr key={a.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{a.advanceId}</div><div className="text-[10px] text-slate-300">{a.empName} • {a.projectCode}</div></td>
                  <td className="p-3 font-mono text-white">₹{a.approvedAdvanceInr.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-cyan-300">₹{a.actualVerifiedInr.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono">{s.refundDueInr > 0 ? <span className="text-amber-300">Refund ₹{s.refundDueInr.toLocaleString('en-IN')}</span> : <span className="text-rose-300">Reimb ₹{s.extraReimbursementInr.toLocaleString('en-IN')}</span>}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-white">{a.settlementStatus}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'budgets-cost-centres') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><IndianRupee className="w-4 h-4 text-emerald-400" /> Project Budgets, Cost Centres & Budget vs Actual</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Project / Cost Centre</th><th className="p-3">Approved Budget</th><th className="p-3">Committed</th><th className="p-3">Actual Paid</th><th className="p-3">Pending Sub.</th><th className="p-3">Utilisation</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.budgets.map((b) => {
              const pct = computeBudgetUtilisationPct(b.approvedBudgetInr, b.committedInr, b.actualPaidInr);
              return (
                <tr key={b.id}>
                  <td className="p-3"><div className="font-mono text-white">{b.projectCode}</div><div className="text-[10px] text-slate-400">{b.costCentreId} • {b.zone}</div></td>
                  <td className="p-3 font-mono text-white">₹{(b.approvedBudgetInr / 100000).toFixed(1)} L</td>
                  <td className="p-3 font-mono text-amber-300">₹{(b.committedInr / 100000).toFixed(1)} L</td>
                  <td className="p-3 font-mono text-emerald-300">₹{(b.actualPaidInr / 100000).toFixed(1)} L</td>
                  <td className="p-3 font-mono text-slate-400">₹{(b.submittedPendingInr / 100000).toFixed(1)} L</td>
                  <td className="p-3 font-mono font-bold text-cyan-300">{pct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'contracts-milestones') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Contract Value Recording (Original & Revised Kept Separate)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Contract / Contractor</th><th className="p-3">Original Value</th><th className="p-3">Revised Value</th><th className="p-3">Retention / SD</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.contracts.map((c) => (
              <tr key={c.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{c.contractId}</div><div className="text-[10px] text-slate-300">{c.contractorName} • {c.projectCode}</div></td>
                <td className="p-3 font-mono text-slate-300">₹{(c.originalValueInr / 100000).toFixed(1)} L</td>
                <td className="p-3 font-mono font-bold text-white">₹{(c.revisedValueInr / 100000).toFixed(1)} L</td>
                <td className="p-3 font-mono text-amber-300">{c.retentionPct}% • ₹{(c.securityDepositInr / 100000).toFixed(2)} L</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300">{c.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'billing-eligibility') {
    return (
      <div className="space-y-3">
        {state.billingEligibility.map((be) => {
          const check = evaluateBillingEligibility(be);
          return (
            <div key={be.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-white flex flex-wrap items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{be.milestoneId} — {be.stage} Billing ({be.schoolCode})</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] ${check.eligible ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{check.eligible ? 'Eligible' : 'Blocked'}</span>
                </div>
                <div className="text-slate-400 mt-0.5">Contract: {be.contractId} • Progress: {be.workProgressPct}% • Govt Final Accepted: {be.govtFinalAccepted ? 'Yes' : 'No (separate stage)'}</div>
                {!check.eligible && <div className="text-rose-300 mt-1">{check.blockers.join(' • ')}</div>}
              </div>
              <div className="font-mono font-bold text-emerald-300 shrink-0">₹{be.eligibleAmountInr.toLocaleString('en-IN')}</div>
            </div>
          );
        })}
      </div>
    );
  }

  if (view === 'invoices-payments' || view === 'retention-deposits') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">
          {view === 'retention-deposits' ? 'Retention Deductions & Security Deposit Balances (Separate from Ordinary Payments)' : 'Invoices, Approvals & Payment Receipts (Approval ≠ Payment Completion)'}
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Invoice / Contractor</th><th className="p-3">Gross Amt</th><th className="p-3">Retention</th><th className="p-3">Paid</th><th className="p-3">Approval</th><th className="p-3">Payment Status</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.invoices.map((i) => (
              <tr key={i.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{i.invoiceNo}</div><div className="text-[10px] text-slate-400">{i.contractorName} • Due {i.dueDate}</div></td>
                <td className="p-3 font-mono text-white">₹{i.amountInr.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-amber-300">₹{i.retentionDeductedInr.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-emerald-300">₹{i.paidAmountInr.toLocaleString('en-IN')}</td>
                <td className="p-3 text-cyan-300 font-bold">{i.approvalStatus}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${i.paymentStatus === 'Paid' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{i.paymentStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // cashflow-finance-mis
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Project Cash Flow (Actual vs Forecast) & Commercial MIS</h3>
        <button
          onClick={() =>
            exportWfcCsv(
              'enil-commercial-expense-mis.csv',
              ['Month', 'Type', 'Inflow INR', 'Outflow INR', 'Net INR'],
              state.cashFlow.map((c) => [c.month, c.type, c.inflowInr, c.outflowInr, c.inflowInr - c.outflowInr])
            )
          }
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Month</th><th className="p-3">Basis</th><th className="p-3">Inflow</th><th className="p-3">Outflow</th><th className="p-3">Net Cash Flow</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.cashFlow.map((c) => (
              <tr key={c.month}>
                <td className="p-3 font-semibold text-white">{c.month}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.type === 'Actual' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{c.type}</span></td>
                <td className="p-3 font-mono text-emerald-300">₹{(c.inflowInr / 100000).toFixed(1)} L</td>
                <td className="p-3 font-mono text-rose-300">₹{(c.outflowInr / 100000).toFixed(1)} L</td>
                <td className="p-3 font-mono font-bold text-white">₹{((c.inflowInr - c.outflowInr) / 100000).toFixed(1)} L</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
