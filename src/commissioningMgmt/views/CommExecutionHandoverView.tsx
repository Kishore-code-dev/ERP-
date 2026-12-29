import React from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  FileCheck2,
  FolderArchive,
  GraduationCap,
  Layers,
  Printer,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { CommissioningState, CommSectionView } from '../types';
import {
  canClosePunchListItem,
  canGenerateCommissioningCertificate,
  canIssueCompletionCertificate,
  computeDossierCompleteness,
  computeMaterialReconciliation,
  exportCommCsv,
} from '../logic';

interface Props {
  state: CommissioningState;
  view: Extract<
    CommSectionView,
    | 'recovery-alarms'
    | 'trial-runs'
    | 'punch-list'
    | 'joint-inspection'
    | 'reports-certs'
    | 'as-built-assets'
    | 'warranty-recon'
    | 'training'
    | 'handover-dossier'
    | 'final-acceptance'
    | 'mis'
  >;
  actorName: string;
  onClosePunch: (id: string) => void;
  onToggleTrainingAck: (id: string) => void;
  onApproveGovt: (id: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const CommExecutionHandoverView: React.FC<Props> = ({
  state,
  view,
  actorName,
  onClosePunch,
  onToggleTrainingAck,
  onApproveGovt,
  onNotify,
}) => {
  if (view === 'recovery-alarms') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between">
            <span>Alarm Functionality & Automated Ticket Verification (Simulated)</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">Simulated Integration</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">School / Alarm</th><th className="p-3">Threshold</th><th className="p-3">Expected vs Actual</th><th className="p-3">Sim Ticket</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.alarmVerifications.map((a) => (
                <tr key={a.id}>
                  <td className="p-3"><div className="font-semibold text-white">{a.alarmType}</div><div className="text-[10px] text-slate-400">{a.schoolCode}</div></td>
                  <td className="p-3 text-slate-300">{a.thresholdConfigured}</td>
                  <td className="p-3 text-[11px]"><div className="text-slate-300">{a.expectedBehaviour}</div><div className="text-emerald-300 mt-0.5">{a.actualBehaviour}</div></td>
                  <td className="p-3 font-mono text-[11px] text-cyan-300">{a.simulatedTicketRef || '—'}{a.duplicateDetected ? ' (Deduped)' : ''}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'trial-runs') {
    const tr = state.trialRuns[0];
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <div className="text-sm font-bold text-white">{tr.schoolName} ({tr.schoolCode}) — {tr.capacityKw} kW Trial Run</div>
            <div className="text-slate-400 mt-0.5">{tr.startDate} to {tr.endDate} ({tr.durationDays} days) • Engineer: {tr.engineerName}</div>
          </div>
          <span className="px-2.5 py-1 rounded bg-cyan-500/15 text-cyan-300 font-bold">{tr.status}</span>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Timestamp</th><th className="p-3">Gen (kWh)</th><th className="p-3">DC / AC V</th><th className="p-3">Grid / IoT</th><th className="p-3">Alarms</th><th className="p-3">Engineer Observation</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tr.observations.map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-mono text-slate-300">{o.at}</td>
                  <td className="p-3 font-mono text-emerald-300">{o.generationKwh}</td>
                  <td className="p-3 font-mono text-white">{o.dcV} / {o.acV} V</td>
                  <td className="p-3">{o.gridAvailable ? 'Grid OK' : 'Outage'} • {o.iotCommOk ? 'IoT OK' : 'Drop'}</td>
                  <td className="p-3 font-mono">{o.alarmsCount}</td>
                  <td className="p-3 text-slate-300">{o.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'punch-list') {
    return (
      <div className="space-y-3">
        {state.punchList.map((p) => {
          const gate = canClosePunchListItem(p, state.rolePerspective, actorName);
          return (
            <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="font-bold text-white flex flex-wrap items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{p.refNo} — {p.schoolName}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-cyan-300">{p.category}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === 'Closed' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{p.status}</span>
                </div>
                <div className="text-slate-300">{p.description}</div>
                <div className="text-[11px] text-slate-400">Assigned: {p.assignedTo} • Due: {p.dueDate} • Evidence: {p.evidenceSubmitted ? 'Submitted' : 'Missing'} • Reported by: {p.reportedBy}</div>
              </div>
              {p.status !== 'Closed' && (
                <button
                  onClick={() => {
                    if (!gate.allowed) return onNotify(gate.reason, 'err');
                    onClosePunch(p.id);
                    onNotify(`Punch list item ${p.refNo} verified and closed.`);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shrink-0"
                >
                  Verify & Close
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (view === 'joint-inspection') {
    const ji = state.jointInspections[0];
    return (
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-white">{ji.refNo} — {ji.schoolName}</div>
            <span className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 font-bold">{ji.outcome}</span>
          </div>
          <div className="text-slate-400 mt-1">{ji.inspectionDate} • {ji.location} • Note: Participation acknowledgment is distinct from formal govt acceptance.</div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Participant</th><th className="p-3">Role / Org</th><th className="p-3">Acknowledgment</th><th className="p-3">Remarks</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {ji.participants.map((pt) => (
                <tr key={pt.id}>
                  <td className="p-3 font-semibold text-white">{pt.name}</td>
                  <td className="p-3 text-slate-300">{pt.role} • {pt.organisation}</td>
                  <td className="p-3">{pt.acknowledged ? <span className="text-emerald-300 font-bold">Signed ({pt.ackAt})</span> : <span className="text-amber-300">Pending Signature</span>}</td>
                  <td className="p-3 text-slate-400">{pt.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'reports-certs') {
    const fa = state.finalAcceptances[1];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-6 rounded-xl bg-white text-slate-900 shadow-lg space-y-4">
          <div className="flex items-start justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-emerald-700">ENIL Solar Infrastructure Pvt. Ltd.</div>
              <h3 className="text-lg font-extrabold mt-0.5">Commissioning Certificate</h3>
              <div className="text-xs text-slate-500 font-mono">{fa.certNumber}</div>
            </div>
            <Award className="w-8 h-8 text-emerald-600" />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div><span className="text-slate-500">School:</span><div className="font-bold">{fa.schoolName} ({fa.schoolCode})</div></div>
            <div><span className="text-slate-500">Capacity:</span><div className="font-bold">{fa.capacityKw} kWp Rooftop Solar</div></div>
            <div><span className="text-slate-500">Commissioned By:</span><div className="font-bold">{fa.commissioningApprovedBy}</div></div>
            <div><span className="text-slate-500">Govt Acceptance:</span><div className="font-bold text-emerald-700">{fa.govtApprovedBy}</div></div>
          </div>
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Completion Ref: {fa.completionCertNumber}</span>
            <button onClick={() => window.print()} className="px-3 py-1.5 rounded bg-emerald-700 text-white font-bold flex items-center gap-1.5 print:hidden">
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><FileCheck2 className="w-4 h-4 text-emerald-400" /> Certificate Issuance Gate Check</h3>
          {state.finalAcceptances.map((item) => {
            const openMandatory = state.punchList.filter((p) => p.schoolCode === item.schoolCode && p.mandatory && p.status !== 'Closed').length;
            const cGate = canGenerateCommissioningCertificate(item, openMandatory);
            const fGate = canIssueCompletionCertificate(item, openMandatory);
            return (
              <div key={item.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-white">{item.schoolName} ({item.schoolCode})</div>
                <div className={cGate.allowed ? 'text-emerald-300' : 'text-rose-300'}>Commissioning Cert: {cGate.allowed ? 'Eligible' : cGate.blockers.join(' • ')}</div>
                <div className={fGate.allowed ? 'text-emerald-300' : 'text-amber-300'}>Completion Cert: {fGate.allowed ? 'Eligible' : fGate.blockers.join(' • ')}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === 'as-built-assets') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Layers className="w-4 h-4 text-cyan-400" /> As-Built Drawings vs Approved Design</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Drawing / Type</th><th className="p-3">Rev</th><th className="p-3">Stage</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.asBuiltDrawings.map((d) => (
                <tr key={d.id}>
                  <td className="p-3"><div className="font-mono text-white">{d.drawingNo}</div><div className="text-[10px] text-slate-400">{d.type} • Ref {d.designRef}</div></td>
                  <td className="p-3 font-mono text-cyan-300">{d.revision}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-emerald-300">{d.stage}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Commissioned Asset Register</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Asset / Serial</th><th className="p-3">OEM / Model</th><th className="p-3">Warranty</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.assets.map((a) => (
                <tr key={a.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{a.assetId}</div><div className="text-[10px] text-slate-400">{a.serialNo}</div></td>
                  <td className="p-3 text-white">{a.oem} {a.model}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.warrantyStatus === 'Active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{a.warrantyStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'warranty-recon') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Final Material Reconciliation (Unaccounted/Damaged Excluded from Stock)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Item</th><th className="p-3">BOM</th><th className="p-3">Issued</th><th className="p-3">Consumed</th><th className="p-3">Returned / Dmg</th><th className="p-3">Unaccounted</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.materialRecon.map((r) => {
              const calc = computeMaterialReconciliation(r);
              return (
                <tr key={r.id}>
                  <td className="p-3"><div className="font-semibold text-white">{r.itemName}</div><div className="font-mono text-[10px] text-slate-400">{r.itemCode}</div></td>
                  <td className="p-3 font-mono">{r.approvedBom} {r.uom}</td>
                  <td className="p-3 font-mono text-white">{calc.totalIssued}</td>
                  <td className="p-3 font-mono text-emerald-300">{r.consumed}</td>
                  <td className="p-3 font-mono">{r.returnedGood} good / {r.damaged} dmg</td>
                  <td className="p-3 font-mono font-bold text-rose-300">{calc.unaccountedQty}</td>
                  <td className="p-3">{r.verified ? <span className="text-emerald-300 font-bold">Verified</span> : <span className="text-amber-300">Pending</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'training') {
    return (
      <div className="space-y-3">
        {state.trainings.map((t) => (
          <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-white flex items-center gap-2"><GraduationCap className="w-4 h-4 text-emerald-400" /> {t.schoolName} — Customer Training</div>
              <div className="text-slate-400">{t.date} • {t.durationHrs} hrs • Trainer: {t.trainer} • {t.attendeesCount} attendees</div>
              <div className="flex flex-wrap gap-1.5">{t.topics.map((tp) => <span key={tp} className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300">{tp}</span>)}</div>
            </div>
            <button
              onClick={() => {
                onToggleTrainingAck(t.id);
                onNotify(`Customer training acknowledgment updated for ${t.schoolName}.`);
              }}
              className={`px-3.5 py-1.5 rounded-lg font-bold shrink-0 ${t.acknowledged ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-emerald-600 text-white'}`}
            >
              {t.acknowledged ? 'Acknowledged ✓' : 'Record School Ack'}
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (view === 'handover-dossier') {
    const comp = computeDossierCompleteness(state.dossierItems);
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2"><FolderArchive className="w-4 h-4 text-emerald-400" /> School-wise Digital Handover Dossier (Sections A–H)</div>
            <div className="text-xs text-slate-400 mt-0.5">{comp.completedMandatory}/{comp.totalMandatory} mandatory sections uploaded/verified</div>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-300">{comp.completenessPct}%</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {state.dossierItems.map((d) => (
            <div key={d.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white">Section {d.sectionCode}: {d.sectionTitle}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{d.docTitle} • {d.version}</div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${d.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-300' : d.status === 'Uploaded' ? 'bg-cyan-500/15 text-cyan-300' : 'bg-rose-500/15 text-rose-300'}`}>
                {d.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'final-acceptance') {
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          Governance Rule: School acknowledgment ≠ Government final acceptance. Commissioning approval ≠ Final project acceptance. Mandatory punch list items must close before approval.
        </div>
        {state.finalAcceptances.map((fa) => (
          <div key={fa.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-white flex flex-wrap items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{fa.schoolName} ({fa.schoolCode})</span>
                <span className={`px-2 py-0.5 rounded text-[10px] ${fa.govtAcceptanceApproved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{fa.stage}</span>
              </div>
              <div className="text-slate-400">{fa.remarks}</div>
            </div>
            {!fa.govtAcceptanceApproved && (
              <button
                onClick={() => {
                  if (state.rolePerspective !== 'Government Authority') {
                    return onNotify('Only Government Authority role can grant Final Acceptance approval.', 'err');
                  }
                  if (!fa.punchListClosed || !fa.schoolAcknowledged) {
                    return onNotify('Blocked: close mandatory punch list items and obtain school acknowledgment first.', 'err');
                  }
                  onApproveGovt(fa.id);
                  onNotify(`Government final acceptance granted for ${fa.schoolName}.`);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shrink-0"
              >
                Grant Govt Acceptance
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  // mis
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Consolidated Commissioning & Handover MIS</h3>
        <button
          onClick={() =>
            exportCommCsv(
              'enil-commissioning-mis.csv',
              ['School Code', 'School', 'Zone', 'Capacity kW', 'Comm Approved', 'Dossier %', 'Govt Accepted', 'Stage'],
              state.finalAcceptances.map((f) => [f.schoolCode, f.schoolName, f.zone, f.capacityKw, f.commissioningApproved ? 'Yes' : 'No', f.dossierCompletePct, f.govtAcceptanceApproved ? 'Yes' : 'No', f.stage])
            )
          }
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
        <div className="text-slate-400 font-bold uppercase text-[10px]">Immutable Commissioning Audit Trail</div>
        {state.auditLog.map((l) => (
          <div key={l.id} className="p-2.5 rounded bg-slate-950 border border-slate-800 flex justify-between gap-3">
            <div><span className="font-semibold text-white">{l.actor}</span> <span className="text-slate-400">({l.role})</span> — {l.action}</div>
            <div className="font-mono text-[10px] text-slate-400 shrink-0">{l.timestamp}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
