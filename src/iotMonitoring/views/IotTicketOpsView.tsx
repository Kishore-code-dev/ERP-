import React, { useState } from 'react';
import {
  BarChart3,
  Clock,
  Download,
  RefreshCw,
  ShieldAlert,
  Ticket,
  Users,
} from 'lucide-react';
import { FaultCategory, IotMonitoringState, IotSectionView, IotTicketRecord } from '../types';
import {
  bucketPendingAgingHours,
  canAutoCloseTicket,
  checkDuplicateTicket,
  evaluateSlaStatus,
  exportIotCsv,
  suggestBestTechnician,
} from '../logic';

interface Props {
  state: IotMonitoringState;
  view: Extract<IotSectionView, 'tickets' | 'assignment' | 'acknowledgment' | 'escalation' | 'sla-aging' | 'recovery-closure' | 'recurring-faults' | 'reports-mis' | 'settings'>;
  selectedTicket: IotTicketRecord | null;
  onSelectTicket: (id: string | null) => void;
  onAckTicket: (id: string, status: 'Acknowledged' | 'Rejected' | 'Reassignment Requested') => void;
  onToggleSlaPause: (id: string) => void;
  onReopenTicket: (id: string) => void;
  onAutoCloseAttempt: (id: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const IotTicketOpsView: React.FC<Props> = ({
  state,
  view,
  selectedTicket,
  onSelectTicket,
  onAckTicket,
  onToggleSlaPause,
  onReopenTicket,
  onAutoCloseAttempt,
  onNotify,
}) => {
  const [detailTab, setDetailTab] = useState<'Overview' | 'Assignment' | 'SLA' | 'Activity' | 'Evidence' | 'Recovery' | 'Escalation'>('Overview');
  const [dupDevice, setDupDevice] = useState('GW-ENIL-MDU-012');
  const [dupCat, setDupCat] = useState<FaultCategory>('Gateway Fault');

  if (selectedTicket) {
    const sla = evaluateSlaStatus(selectedTicket.createdAt, selectedTicket.actualResponseHrs, selectedTicket.responseSlaHrs, selectedTicket.slaPaused);
    return (
      <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <button onClick={() => onSelectTicket(null)} className="text-[11px] text-emerald-400 hover:underline mb-1">← Back to Ticket Register</button>
            <h3 className="text-base font-extrabold text-white font-mono">{selectedTicket.ticketRef} — {selectedTicket.category}</h3>
            <div className="text-slate-400">{selectedTicket.schoolName} ({selectedTicket.schoolCode}) • Device: {selectedTicket.deviceId}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 font-bold">{selectedTicket.priority}</span>
            <span className="px-2.5 py-1 rounded bg-cyan-500/15 text-cyan-300 font-bold">{selectedTicket.status}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Overview', 'Assignment', 'SLA', 'Activity', 'Evidence', 'Recovery', 'Escalation'] as const).map((tab) => (
            <button key={tab} onClick={() => setDetailTab(tab)} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${detailTab === tab ? 'bg-emerald-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400'}`}>
              {tab}
            </button>
          ))}
        </div>
        {detailTab === 'Overview' && <div className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-200">{selectedTicket.summary} • Source: {selectedTicket.source} • Reopened: {selectedTicket.reopenCount}x</div>}
        {detailTab === 'Assignment' && <div className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-200">Zone: {selectedTicket.zone} • District: {selectedTicket.district} • Team: {selectedTicket.assignedTeam} • Tech: {selectedTicket.assignedTechName || 'Unassigned'}</div>}
        {detailTab === 'SLA' && (
          <div className="p-3 rounded bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>Response SLA: {selectedTicket.responseSlaHrs}h • Elapsed: {sla.elapsedHrs}h • Status: <span className="font-bold text-amber-300">{sla.status}</span></div>
            <button onClick={() => onToggleSlaPause(selectedTicket.id)} className="px-2.5 py-1 rounded bg-slate-800 text-white font-semibold">{selectedTicket.slaPaused ? 'Resume SLA' : 'Pause SLA (Reason)'}</button>
          </div>
        )}
        {detailTab === 'Activity' && (
          <div className="space-y-2">
            {selectedTicket.activity.map((ev) => (
              <div key={ev.id} className="p-2.5 rounded bg-slate-950 border border-slate-800 flex justify-between gap-3">
                <div><span className="font-bold text-emerald-300">[{ev.type}]</span> {ev.remarks} — <span className="text-slate-400">{ev.actor} ({ev.role})</span></div>
                <span className="font-mono text-[10px] text-slate-400 shrink-0">{ev.time}</span>
              </div>
            ))}
          </div>
        )}
        {detailTab === 'Evidence' && <div className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300">Evidence Submitted: {selectedTicket.evidenceSubmitted ? 'Yes' : 'No'} • Verified: {selectedTicket.evidenceVerified ? 'Yes' : 'Pending'} • Requires Physical Repair: {selectedTicket.requiresPhysicalRepair ? 'Yes (manual verification enforced)' : 'No'}</div>}
        {detailTab === 'Recovery' && <div className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300">Device Recovery State: <span className="font-bold text-cyan-300">{selectedTicket.deviceRecoveryStatus}</span> (Communication restoration ≠ complete physical fault resolution.)</div>}
        {detailTab === 'Escalation' && <div className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300">Level {selectedTicket.escalationLevel} — {selectedTicket.escalationAuthority} {selectedTicket.escalationReason ? `• ${selectedTicket.escalationReason}` : ''}</div>}
      </div>
    );
  }

  if (view === 'tickets' || view === 'acknowledgment') {
    const rows = view === 'acknowledgment' ? state.tickets : state.tickets;
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <Ticket className="w-4 h-4 text-emerald-400" /> {view === 'acknowledgment' ? 'Ticket Acknowledgment Queue' : 'Automated Ticket Register (Click Ticket ID for 7-Tab Detail)'}
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Ticket / Device</th><th className="p-3">School / Zone</th><th className="p-3">Category / Priority</th><th className="p-3">Assignee</th><th className="p-3">Ack Status</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((t) => (
              <tr key={t.id}>
                <td className="p-3"><button onClick={() => onSelectTicket(t.id)} className="font-mono font-bold text-emerald-300 hover:underline">{t.ticketRef}</button><div className="font-mono text-[10px] text-slate-400">{t.deviceId}</div></td>
                <td className="p-3"><div className="text-white">{t.schoolName}</div><div className="text-[10px] text-slate-400">{t.zone} • {t.district}</div></td>
                <td className="p-3"><div className="text-slate-200">{t.category}</div><span className="text-[10px] font-bold text-rose-300">{t.priority}</span></td>
                <td className="p-3 text-slate-300">{t.assignedTechName || 'Unassigned'}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.ackStatus === 'Acknowledged' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{t.ackStatus}</span></td>
                <td className="p-3">
                  <div className="flex gap-1.5">
                    {t.ackStatus !== 'Acknowledged' && <button onClick={() => { onAckTicket(t.id, 'Acknowledged'); onNotify(`Acknowledged ${t.ticketRef}.`); }} className="px-2 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white">Ack</button>}
                    <button onClick={() => { onReopenTicket(t.id); onNotify(`Reopened ${t.ticketRef} with audit trail.`); }} className="px-2 py-1 rounded bg-slate-800 text-[10px] text-slate-200">Reopen</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'assignment') {
    const rec = suggestBestTechnician(state.technicians, 'Chennai & North Zone', 'Chennai', 'Data Failure');
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <div className="font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /> Auto Zone / District / Skill Routing Suggestion</div>
            <div className="text-slate-400 mt-0.5">Recommended for Chennai Data Failure: <span className="text-emerald-300 font-bold">{rec?.name || 'None available'}</span> (lowest workload + skill match)</div>
          </div>
          <div className="flex gap-2">
            <select value={dupDevice} onChange={(e) => setDupDevice(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white">
              {state.devices.map((d) => <option key={d.id} value={d.deviceId}>{d.deviceId}</option>)}
            </select>
            <select value={dupCat} onChange={(e) => setDupCat(e.target.value as FaultCategory)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white">
              {(['Gateway Fault', 'Data Failure', 'Communication Failure', 'Inverter Fault', 'Meter Fault', 'Power Failure'] as FaultCategory[]).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => {
              const dev = state.devices.find((d) => d.deviceId === dupDevice) || state.devices[0];
              const res = checkDuplicateTicket(state.tickets, dupDevice, dev.schoolCode, dupCat);
              onNotify(res.reason, res.isDuplicate ? 'err' : 'ok');
            }} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold">Check Duplicate</button>
          </div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Technician / Team</th><th className="p-3">Zone / District</th><th className="p-3">Skills</th><th className="p-3">Workload</th><th className="p-3">Avg Ack / Res</th><th className="p-3">SLA %</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.technicians.map((tc) => (
                <tr key={tc.id}>
                  <td className="p-3"><div className="font-semibold text-white">{tc.name} ({tc.empId})</div><div className="text-[10px] text-slate-400">{tc.designation} • {tc.team}</div></td>
                  <td className="p-3 text-slate-300">{tc.zone}<div className="text-[10px] text-slate-400">{tc.district}</div></td>
                  <td className="p-3 text-[10px] text-cyan-300">{tc.skills.join(', ')}</td>
                  <td className="p-3 font-mono"><span className={tc.activeTickets >= 4 ? 'text-rose-300 font-bold' : 'text-white'}>{tc.activeTickets} active{tc.activeTickets >= 4 ? ' (High)' : ''}</span></td>
                  <td className="p-3 font-mono text-slate-300">{tc.avgAckHrs}h / {tc.avgResolutionHrs}h</td>
                  <td className="p-3 font-mono font-bold text-emerald-300">{tc.slaCompliancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'escalation') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" /> Configurable 5-Level Escalation Matrix
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Level</th><th className="p-3">Responsible Authority</th><th className="p-3">Responsibility</th><th className="p-3">Ack / Res Threshold</th><th className="p-3">Channels (Sim)</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.escalationMatrix.map((m) => (
              <tr key={m.level}>
                <td className="p-3 font-mono font-bold text-emerald-300">Level {m.level}</td>
                <td className="p-3 font-semibold text-white">{m.role}</td>
                <td className="p-3 text-slate-300">{m.responsibility}</td>
                <td className="p-3 font-mono">{m.ackThresholdHrs}h / {m.resolutionThresholdHrs}h</td>
                <td className="p-3 text-cyan-300">{m.notifyChannels.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'sla-aging') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> SLA Response / Resolution & Pending Ticket Aging
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Ticket</th><th className="p-3">Aging Bucket</th><th className="p-3">Elapsed / Target</th><th className="p-3">SLA Status</th><th className="p-3">Escalation</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.tickets.map((t) => {
              const s = evaluateSlaStatus(t.createdAt, t.actualResponseHrs, t.responseSlaHrs, t.slaPaused);
              return (
                <tr key={t.id}>
                  <td className="p-3 font-mono text-emerald-300">{t.ticketRef}</td>
                  <td className="p-3 text-slate-300">{bucketPendingAgingHours(s.elapsedHrs)}</td>
                  <td className="p-3 font-mono">{s.elapsedHrs}h / {t.responseSlaHrs}h</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.status === 'Breached' ? 'bg-rose-500/20 text-rose-300' : s.status === 'Met' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{s.status}</span></td>
                  <td className="p-3 text-slate-300">Level {t.escalationLevel}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'recovery-closure') {
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          Auto-Closure Guard: A single heartbeat NEVER closes a ticket. Requires {state.autoClosure.minStableMinutes}m stable communication, telemetry recovery, eligible category, and no physical repair flag.
        </div>
        {state.tickets.map((t) => {
          const dev = state.devices.find((d) => d.deviceId === t.deviceId);
          const check = canAutoCloseTicket(t, dev?.stableCommMinutes ?? 0, dev?.freshnessState === 'Fresh', state.autoClosure);
          return (
            <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="font-bold text-white">{t.ticketRef} — {t.category} ({t.deviceRecoveryStatus})</div>
                {check.allowed ? (
                  <div className="text-emerald-300">Eligible for automated closure.</div>
                ) : (
                  <div className="text-rose-300">{check.blockers.join(' • ')}</div>
                )}
              </div>
              <button onClick={() => onAutoCloseAttempt(t.id)} className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold shrink-0">Test Auto-Close</button>
            </div>
          );
        })}
      </div>
    );
  }

  if (view === 'recurring-faults') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-amber-400" /> Recurring Fault & Repeat Outage Analysis
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Device / School</th><th className="p-3">Suspected Category</th><th className="p-3">Interruptions</th><th className="p-3">Offline Total</th><th className="p-3">Review Flag</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.devices.filter((d) => d.interruptionCount > 0).map((d) => (
              <tr key={d.id}>
                <td className="p-3"><div className="font-mono text-white">{d.deviceId}</div><div className="text-[10px] text-slate-400">{d.schoolName}</div></td>
                <td className="p-3 text-slate-300">{d.suspectedFailureType || 'Connectivity'}</td>
                <td className="p-3 font-mono font-bold text-amber-300">{d.interruptionCount}</td>
                <td className="p-3 font-mono">{d.offlineDurationMins} min</td>
                <td className="p-3">{d.interruptionCount >= 4 ? <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">Technical Review</span> : <span className="text-slate-400">Monitor</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'settings') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <h3 className="text-sm font-bold text-white">Ticket Numbering & Offline Detection</h3>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono text-emerald-300">Pattern: {state.ticketNumberPattern}</div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">Global Offline Detection Interval: <span className="font-mono text-white">{state.globalOfflineIntervalMins} mins</span></div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">Aging Buckets: {state.agingBuckets.join(' | ')}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <h3 className="text-sm font-bold text-white">Auto-Closure Eligibility Rules</h3>
          <div className="text-slate-300">Status: <span className="text-emerald-300 font-bold">{state.autoClosure.enabled ? 'Enabled' : 'Disabled'}</span></div>
          <div className="text-slate-300">Eligible Categories: {state.autoClosure.eligibleCategories.join(', ')}</div>
          <div className="text-slate-300">Min Stable Comm Duration: <span className="font-mono text-white">{state.autoClosure.minStableMinutes} mins</span></div>
          <div className="text-slate-300">Closure Delay: <span className="font-mono text-white">{state.autoClosure.delayMinutes} mins</span></div>
        </div>
      </div>
    );
  }

  // reports-mis
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Consolidated Offline & Ticketing MIS</h3>
        <button
          onClick={() =>
            exportIotCsv(
              'enil-iot-ticketing-mis.csv',
              ['Ticket Ref', 'Device', 'School', 'Zone', 'Category', 'Priority', 'Ack Status', 'Escalation', 'Recovery'],
              state.tickets.map((t) => [t.ticketRef, t.deviceId, t.schoolName, t.zone, t.category, t.priority, t.ackStatus, `L${t.escalationLevel}`, t.deviceRecoveryStatus])
            )
          }
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
        Technician evaluations include priority, workload, reopened count and SLA compliance context — not closure count alone.
      </div>
    </div>
  );
};
