import React from 'react';
import { Activity, AlertCircle, Lock, Radio, ShieldAlert, Users, Wrench } from 'lucide-react';
import { ExecMisSectionView, MisRolePerspective, ZoneRollup } from '../types';
import { EXPENSE_BREAKDOWN, INVOICE_SUMMARY, canViewFinancials, computeStateTotals } from '../logic';

interface Props {
  role: MisRolePerspective;
  view: Extract<
    ExecMisSectionView,
    'solar-live' | 'solar-devices' | 'solar-tickets' | 'solar-maintenance' | 'fin-manpower' | 'fin-expenses' | 'fin-billing'
  >;
  zones: ZoneRollup[];
}

export const ExecSolarFinanceView: React.FC<Props> = ({ role, view, zones }) => {
  const totals = computeStateTotals(zones);
  const financialAllowed = canViewFinancials(role);

  if (view === 'solar-live' || view === 'solar-devices' || view === 'solar-tickets' || view === 'solar-maintenance') {
    return (
      <div className="space-y-4">
        <div className="px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-medium">
            <Radio className="w-3.5 h-3.5" /> Demonstration Data: Simulated telemetry consolidated from existing IoT Monitoring &amp; CMMS records.
          </span>
          <span className="font-semibold">Comm Failure ≠ Equipment Failure</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Online Devices</div>
            <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">{totals.online.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Active heartbeat &amp; fresh data</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Comm Failures</div>
            <div className="text-2xl font-bold font-mono text-amber-300 mt-1">{totals.commFailures}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Gateway / SIM / stale telemetry</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Equipment Faults</div>
            <div className="text-2xl font-bold font-mono text-rose-300 mt-1">{totals.equipFailures}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Confirmed inverter / hardware fault</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Monthly Gen (Demo)</div>
            <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{totals.energyMwhMonth.toLocaleString('en-IN')} MWh</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{totals.plants.toLocaleString('en-IN')} registered plants</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> Zone-Wise Device Communication vs Equipment Health</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                  <tr><th className="p-2.5">Zone</th><th className="p-2.5">Online</th><th className="p-2.5">Comm Loss</th><th className="p-2.5">Equip Fault</th><th className="p-2.5">Gen (Demo)</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {zones.map((z) => (
                    <tr key={z.id}>
                      <td className="p-2.5 font-semibold text-white">{z.name}</td>
                      <td className="p-2.5 font-mono text-emerald-300">{z.onlineDevices}</td>
                      <td className="p-2.5 font-mono text-amber-300">{z.commFailures}</td>
                      <td className="p-2.5 font-mono text-rose-300">{z.equipFailures}</td>
                      <td className="p-2.5 font-mono text-cyan-300">{z.energyMwhMonth} MWh</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Wrench className="w-4 h-4 text-cyan-400" /> Ticketing &amp; Maintenance Summary</h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Pending Tickets</div><div className="text-xl font-bold font-mono text-amber-300 mt-0.5">48</div></div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Assigned Tickets</div><div className="text-xl font-bold font-mono text-sky-300 mt-0.5">64</div></div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Escalated (SLA)</div><div className="text-xl font-bold font-mono text-rose-300 mt-0.5">11</div></div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Resolved (30d)</div><div className="text-xl font-bold font-mono text-emerald-300 mt-0.5">319</div></div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">PM / CM Open</div><div className="text-xl font-bold font-mono text-indigo-300 mt-0.5">29 / 17</div></div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Overdue Maintenance</div><div className="text-xl font-bold font-mono text-rose-300 mt-0.5">12</div></div>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-slate-500" /> Source: IoT Monitoring &amp; CMMS modules (no duplicate records).
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Manpower Summary (visible to operational roles)
  if (view === 'fin-manpower') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Total Employees</div><div className="text-2xl font-bold font-mono text-white mt-1">{totals.employees}</div><div className="text-[11px] text-slate-400 mt-0.5">Linked to Employee Master</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Engineers</div><div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{totals.engineers}</div><div className="text-[11px] text-slate-400 mt-0.5">Survey, install &amp; comm</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Field Technicians</div><div className="text-2xl font-bold font-mono text-emerald-300 mt-1">{totals.technicians}</div><div className="text-[11px] text-slate-400 mt-0.5">O&amp;M &amp; installation crews</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Deployed Teams</div><div className="text-2xl font-bold font-mono text-amber-300 mt-1">{totals.teams}</div><div className="text-[11px] text-slate-400 mt-0.5">Conflict-guarded allocation</div></div>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /><h3 className="text-sm font-bold text-white">Zone-Wise Workforce Distribution</h3></div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Zone</th><th className="p-3">Employees</th><th className="p-3">Engineers</th><th className="p-3">Technicians</th><th className="p-3">Deployed Teams</th><th className="p-3">Availability</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {zones.map((z) => (
                <tr key={z.id}>
                  <td className="p-3 font-semibold text-white">{z.name}</td>
                  <td className="p-3 font-mono text-slate-100">{z.employeesCount}</td>
                  <td className="p-3 font-mono text-cyan-300">{z.engineersCount}</td>
                  <td className="p-3 font-mono text-emerald-300">{z.techniciansCount}</td>
                  <td className="p-3 font-mono text-amber-300">{z.deployedTeams}</td>
                  <td className="p-3 text-slate-300">{Math.round((z.techniciansCount / z.employeesCount) * 100)}% field active</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Strictly permission-gated Financial Views (Expense & Billing)
  if (!financialAllowed) {
    return (
      <div className="p-10 rounded-xl bg-slate-900 border border-rose-500/30 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6 text-rose-300" />
        </div>
        <h3 className="text-base font-bold text-white">Restricted Financial Information</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Your active role perspective (<span className="text-amber-300 font-semibold">{role}</span>) does not have authorisation to view confidential project costs, budgets, contractor billing, or payment balances. Switch to CEO / Director, Finance Manager, or Government Authority to inspect financial summaries.
        </p>
      </div>
    );
  }

  if (view === 'fin-expenses') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Approved Budget</div><div className="text-2xl font-bold font-mono text-white mt-1">₹{totals.budgetCr.toFixed(1)} Cr</div><div className="text-[11px] text-slate-400 mt-0.5">Filtered zone scope</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Actual Expenditure</div><div className="text-2xl font-bold font-mono text-emerald-300 mt-1">₹{totals.actualCr.toFixed(1)} Cr</div><div className="text-[11px] text-slate-400 mt-0.5">{Math.round((totals.actualCr / (totals.budgetCr || 1)) * 100)}% utilised</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Remaining Headroom</div><div className="text-2xl font-bold font-mono text-cyan-300 mt-1">₹{(totals.budgetCr - totals.actualCr).toFixed(1)} Cr</div><div className="text-[11px] text-slate-400 mt-0.5">Before committed POs</div></div>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-emerald-400" /> Budget vs Actual Expense Breakdown (₹ Lakhs)</h3>
            <span className="text-[10px] text-emerald-300 font-semibold">Authorised Role: {role}</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Category</th><th className="p-3">Budget</th><th className="p-3">Actual</th><th className="p-3">Committed</th><th className="p-3">Utilisation</th><th className="p-3">Source Module</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {EXPENSE_BREAKDOWN.map((r) => {
                const pct = Math.round((r.actualLakh / r.budgetLakh) * 100);
                return (
                  <tr key={r.category}>
                    <td className="p-3 font-semibold text-white">{r.category}</td>
                    <td className="p-3 font-mono text-slate-300">₹{r.budgetLakh.toLocaleString('en-IN')} L</td>
                    <td className="p-3 font-mono text-emerald-300">₹{r.actualLakh.toLocaleString('en-IN')} L</td>
                    <td className="p-3 font-mono text-amber-300">₹{r.committedLakh.toLocaleString('en-IN')} L</td>
                    <td className="p-3 font-mono text-white w-36">
                      <div className="flex items-center gap-2"><div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} /></div><span>{pct}%</span></div>
                    </td>
                    <td className="p-3 text-slate-400">{r.sourceModule}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Billing & Payments
  const totalOut = INVOICE_SUMMARY.reduce((s, i) => s + i.outstandingLakh, 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Submitted / Verified</div><div className="text-2xl font-bold font-mono text-sky-300 mt-1">1 / 1</div><div className="text-[11px] text-slate-400 mt-0.5">₹131.0 L in review</div></div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Approved (Unpaid)</div><div className="text-2xl font-bold font-mono text-amber-300 mt-1">1</div><div className="text-[11px] text-slate-400 mt-0.5">Approval ≠ Payment complete</div></div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Rejected Invoices</div><div className="text-2xl font-bold font-mono text-rose-300 mt-1">1</div><div className="text-[11px] text-slate-400 mt-0.5">Returned for correction</div></div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Outstanding Payable</div><div className="text-2xl font-bold font-mono text-rose-300 mt-1">₹{totalOut.toFixed(1)} L</div><div className="text-[11px] text-slate-400 mt-0.5">Net after retention</div></div>
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Contractor, Subcontractor &amp; Vendor Billing Summary</h3>
          <span className="text-[10px] text-emerald-300 font-semibold">Confidential • Authorised View</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Party / Type</th><th className="p-3">Invoice No</th><th className="p-3">Zone</th><th className="p-3">Stage</th><th className="p-3">Amount</th><th className="p-3">Outstanding</th><th className="p-3">Due</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {INVOICE_SUMMARY.map((inv) => (
              <tr key={inv.id}>
                <td className="p-3 font-semibold text-white">{inv.party}<div className="text-[10px] text-slate-400 font-normal">{inv.partyType}</div></td>
                <td className="p-3 font-mono text-slate-300">{inv.invoiceNo}</td>
                <td className="p-3 text-slate-300">{inv.zoneName}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    inv.stage === 'Paid' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : inv.stage === 'Approved' ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                    : inv.stage === 'Rejected' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>{inv.stage}</span>
                </td>
                <td className="p-3 font-mono text-white">₹{inv.amountLakh.toFixed(1)} L</td>
                <td className="p-3 font-mono text-rose-300">₹{inv.outstandingLakh.toFixed(1)} L</td>
                <td className="p-3 font-mono text-slate-400">{inv.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
