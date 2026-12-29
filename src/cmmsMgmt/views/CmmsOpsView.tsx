import React from 'react';
import {
  Activity,
  BarChart3,
  Download,
  IndianRupee,
  Package,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { CmmsSectionView, CmmsState } from '../types';
import {
  canApproveCmmsAction,
  canCloseServiceWorkOrder,
  classifyWarrantyExpiry,
  computeMtbfHours,
  computeMttrHours,
  exportCmmsCsv,
} from '../logic';

interface Props {
  state: CmmsState;
  view: CmmsSectionView;
  actorName: string;
  onNavigate: (v: CmmsSectionView) => void;
  onApproveSpare: (id: string) => void;
  onCloseWo: (id: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const CmmsOpsView: React.FC<Props> = ({
  state,
  view,
  actorName,
  onNavigate,
  onApproveSpare,
  onCloseWo,
  onNotify,
}) => {
  if (view === 'dashboard') {
    const overduePm = state.pmSchedules.filter((p) => p.status === 'Overdue').length;
    const openWo = state.workOrders.filter((w) => w.status !== 'Closed').length;
    const pendingSp = state.spareParts.filter((s) => s.approvalStatus === 'Submitted').length;
    const kpis: { label: string; value: number; sub: string; color: string; to: CmmsSectionView }[] = [
      { label: 'Registered Assets', value: state.assets.length, sub: 'Single Asset Register source', color: 'text-white', to: 'assets-lifecycle' },
      { label: 'Overdue PM', value: overduePm, sub: `${state.pmSchedules.length} active schedules`, color: 'text-rose-300', to: 'pm-schedules' },
      { label: 'Open Work Orders', value: openWo, sub: `${state.workOrders.filter((w) => w.priority === 'Critical').length} critical breakdown`, color: 'text-amber-300', to: 'work-orders-complaints' },
      { label: 'Pending Spare Parts', value: pendingSp, sub: 'Warehouse stock linked', color: 'text-cyan-300', to: 'spare-parts' },
      { label: 'Expiring Warranties', value: state.warranties.filter((w) => w.daysToExpiry <= 90).length, sub: 'Separate from Paid AMC', color: 'text-amber-200', to: 'warranty-amc' },
      { label: 'Pending Closure Gate', value: state.workOrders.filter((w) => w.status === 'Pending Verification').length, sub: 'No self-approval enforced', color: 'text-emerald-300', to: 'closure-approval' },
    ];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {kpis.map((k) => (
            <button key={k.label} onClick={() => onNavigate(k.to)} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">{k.label}</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.value}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
          Preventive Maintenance, Breakdown Complaints, Spare Parts, Warranty, Paid AMC, RCA, MTTR/MTBF and Finance Costs stay linked to the existing Equipment Asset Register and Warehouse Inventory without duplicating records.
        </div>
      </div>
    );
  }

  if (view === 'assets-lifecycle') {
    return (
      <div className="space-y-3">
        {state.assets.map((a) => (
          <div key={a.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-white"><span className="font-mono text-emerald-300">{a.assetId}</span> — {a.name} ({a.oem} {a.model})</div>
                <div className="text-[11px] text-slate-400">{a.schoolName} ({a.schoolCode}) • Serial: {a.serialNo} • Coverage: <span className="text-cyan-300 font-semibold">{a.coverageType}</span></div>
              </div>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${a.status === 'Operational' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{a.status}</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
              {a.lifecycle.map((ev, i) => (
                <span key={i} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300">
                  <span className="font-mono text-emerald-300">{ev.date}</span>: {ev.event} ({ev.actor})
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (view === 'pm-schedules') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Wrench className="w-4 h-4 text-emerald-400" /> Preventive Maintenance Schedules & Checklists</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">PM Ref / Asset</th><th className="p-3">School / Category</th><th className="p-3">Frequency</th><th className="p-3">Next Due</th><th className="p-3">Checklist</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.pmSchedules.map((p) => (
              <tr key={p.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{p.refNo}</div><div className="font-mono text-[10px] text-slate-400">{p.assetId}</div></td>
                <td className="p-3 text-white">{p.schoolName}<div className="text-[10px] text-slate-400">{p.category}</div></td>
                <td className="p-3 text-cyan-300">{p.frequency}</td>
                <td className="p-3 font-mono text-slate-300">{p.nextDueDate}</td>
                <td className="p-3 font-mono">{p.checklistDonePct}% ({p.mandatoryIncomplete} pending)</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === 'Overdue' ? 'bg-rose-500/20 text-rose-300' : p.status === 'Due Today' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'work-orders-complaints' || view === 'visits-gps-diagnosis') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between gap-2">
          <span>{view === 'visits-gps-diagnosis' ? 'Simulated GPS Service Visits, Diagnosis & Checklist Completion' : 'Work Orders, Breakdown Complaints & IoT-Linked Tickets'}</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">GPS Simulated</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">WO / Type</th><th className="p-3">School / Description</th><th className="p-3">Engineer / GPS</th><th className="p-3">Checklist</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.workOrders.map((w) => (
              <tr key={w.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{w.woNumber}</div><div className="text-[10px] text-amber-300">{w.type} • {w.priority}</div></td>
                <td className="p-3"><div className="font-semibold text-white">{w.schoolName}</div><div className="text-[11px] text-slate-400">{w.title}{w.linkedIotAlert ? ` • Linked: ${w.linkedIotAlert}` : ''}</div></td>
                <td className="p-3 text-slate-300">{w.assignedEngineer}<div className="font-mono text-[10px] text-cyan-300">{w.gpsDistanceMeters ?? '—'}m from school (Sim)</div></td>
                <td className="p-3 font-mono">{w.checklistCompletePct}%</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300">{w.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'spare-parts') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Package className="w-4 h-4 text-emerald-400" /> Spare Parts Approval, Issue & Consumption (Linked to Warehouse Stock)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Ref / WO</th><th className="p-3">Part / Stock</th><th className="p-3">Req / Iss / Cons / Ret</th><th className="p-3">Approval</th><th className="p-3">Warehouse Stage</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.spareParts.map((s) => (
              <tr key={s.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{s.refNo}</div><div className="font-mono text-[10px] text-slate-400">{s.woNumber}</div></td>
                <td className="p-3"><div className="font-semibold text-white">{s.partName}</div><div className="text-[10px] text-slate-400">{s.partCode} • WH Stock: {s.warehouseStockQty}</div></td>
                <td className="p-3 font-mono">{s.requestedQty} / {s.issuedQty} / {s.consumedQty} / {s.returnedUnusedQty}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.approvalStatus === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{s.approvalStatus}</span></td>
                <td className="p-3 text-cyan-300">{s.warehouseStage}</td>
                <td className="p-3">
                  {s.approvalStatus === 'Submitted' && (
                    <button
                      onClick={() => {
                        const auth = canApproveCmmsAction(state.rolePerspective, actorName, s.requestedBy);
                        if (!auth.allowed) return onNotify(auth.reason, 'err');
                        onApproveSpare(s.id);
                        onNotify(`Approved spare part request ${s.refNo} (warehouse stage moved to Reserved).`);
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
    );
  }

  if (view === 'replacements-returns') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><RefreshCw className="w-4 h-4 text-emerald-400" /> Replacement Mapping (History Preserved)</div>
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Original → New Serial</th><th className="p-3">Reason</th><th className="p-3">Warranty</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.replacements.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono"><div className="text-slate-400">{r.originalSerial}</div><div className="text-emerald-300">→ {r.replacementSerial}</div></td>
                  <td className="p-3 text-slate-300">{r.reason}</td>
                  <td className="p-3 text-cyan-300 font-bold">{r.warrantyTransferStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Defective Equipment Returns (11-Stage Flow)</div>
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">RMA / Serial</th><th className="p-3">Warehouse / OEM</th><th className="p-3">Stage</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.defectiveReturns.map((d) => (
                <tr key={d.id}>
                  <td className="p-3 font-mono"><div className="text-white">{d.refNo}</div><div className="text-[10px] text-slate-400">{d.serialNo}</div></td>
                  <td className="p-3 text-slate-300">{d.warehouseCode} • {d.oemClaimRef || '—'}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">{d.stage}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'warranty-amc') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">OEM Warranty Coverage (Separate from Paid AMC)</div>
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Asset / Cert</th><th className="p-3">Expiry</th><th className="p-3">Alert Status</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.warranties.map((w) => {
                const st = classifyWarrantyExpiry(w.daysToExpiry, state.reminderDays);
                return (
                  <tr key={w.id}>
                    <td className="p-3"><div className="font-mono text-emerald-300">{w.assetId}</div><div className="text-[10px] text-slate-400">{w.oem} • {w.certNo}</div></td>
                    <td className="p-3 font-mono text-slate-300">{w.endDate} ({w.daysToExpiry}d)</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${st === 'Active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{st}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Paid AMC Contracts & Renewals</div>
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Contract / Provider</th><th className="p-3">Value</th><th className="p-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.amcContracts.map((a) => (
                <tr key={a.id}>
                  <td className="p-3"><div className="font-mono text-white">{a.contractId}</div><div className="text-[10px] text-slate-400">{a.provider} • {a.coveredAssetsCount} assets</div></td>
                  <td className="p-3 font-mono text-emerald-300">₹{a.valueInr.toLocaleString('en-IN')}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.status === 'Active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'reliability-mttr-mtbf') {
    return (
      <div className="space-y-4 text-xs">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-cyan-400" /> Reliability Analytics: MTBF (No Invented Estimates) & MTTR</div>
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Asset</th><th className="p-3">Operating Hrs</th><th className="p-3">Failures</th><th className="p-3">MTBF Result</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.assets.map((a) => {
                const mtbf = computeMtbfHours(a.operatingHours, a.failureCount);
                return (
                  <tr key={a.id}>
                    <td className="p-3 font-mono text-white">{a.assetId} — {a.name}</td>
                    <td className="p-3 font-mono">{a.operatingHours ?? 'Missing'} hrs</td>
                    <td className="p-3 font-mono">{a.failureCount}</td>
                    <td className="p-3">{mtbf.valid ? <span className="font-mono font-bold text-emerald-300">{mtbf.hours} hrs</span> : <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">{mtbf.status}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="font-bold text-white">MTTR Source-Timestamp Check</div>
          {state.workOrders.map((w) => {
            const mttr = computeMttrHours(w.failureDetectedAt, w.repairCompletedAt);
            return (
              <div key={w.id} className="flex justify-between p-2.5 rounded bg-slate-950 border border-slate-800">
                <span className="font-mono text-white">{w.woNumber} ({w.schoolName})</span>
                <span className={mttr.valid ? 'font-mono text-emerald-300 font-bold' : 'text-amber-300'}>{mttr.valid ? `${mttr.hours} hrs` : mttr.note}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === 'maintenance-costs') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><IndianRupee className="w-4 h-4 text-emerald-400" /> Maintenance Cost Tracking (Linked to Finance Module)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">WO</th><th className="p-3">School / Category</th><th className="p-3">Submitted</th><th className="p-3">Approved</th><th className="p-3">Finance Status</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.costs.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono text-emerald-300">{c.woNumber}</td>
                <td className="p-3 text-white">{c.schoolName} • <span className="text-slate-400">{c.category}</span></td>
                <td className="p-3 font-mono">₹{c.submittedInr.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-emerald-300">₹{c.approvedInr.toLocaleString('en-IN')}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300">{c.financeStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'closure-approval') {
    return (
      <div className="space-y-3">
        {state.workOrders.map((w) => {
          const check = canCloseServiceWorkOrder(w, state.rolePerspective, actorName);
          return (
            <div key={w.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="font-bold text-white flex flex-wrap items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{w.woNumber} — {w.schoolName}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-cyan-300">{w.status}</span>
                </div>
                {w.status === 'Closed' ? (
                  <div className="text-slate-400">Closed & archived.</div>
                ) : check.allowed ? (
                  <div className="text-emerald-300">Ready for authorised closure approval.</div>
                ) : (
                  <div className="text-rose-300">Blockers: {check.blockers.join(' • ')}</div>
                )}
              </div>
              {w.status !== 'Closed' && (
                <button
                  onClick={() => {
                    if (!check.allowed) return onNotify(check.blockers[0], 'err');
                    onCloseWo(w.id);
                    onNotify(`Service work order ${w.woNumber} closed cleanly.`);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold shrink-0"
                >
                  Approve Closure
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
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Consolidated Maintenance MIS</h3>
        <button
          onClick={() =>
            exportCmmsCsv(
              'enil-cmms-mis.csv',
              ['Asset ID', 'Category', 'School', 'Coverage', 'Status', 'Operating Hrs', 'Failures'],
              state.assets.map((a) => [a.assetId, a.category, a.schoolName, a.coverageType, a.status, a.operatingHours ?? 'Missing', a.failureCount])
            )
          }
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
    </div>
  );
};
