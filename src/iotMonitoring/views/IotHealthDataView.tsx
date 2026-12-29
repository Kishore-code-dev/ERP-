import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, Radio, WifiOff } from 'lucide-react';
import { IotMonitoringState, IotSectionView } from '../types';
import { computeAvailabilityBreakdown } from '../logic';

interface Props {
  state: IotMonitoringState;
  view: Extract<IotSectionView, 'dashboard' | 'offline-dashboard' | 'ticket-dashboard' | 'devices' | 'connectivity' | 'data-monitoring' | 'alerts'>;
  onNavigate: (v: IotSectionView) => void;
  onSelectTicket: (ticketId: string) => void;
}

const hbBadge = (s: string) => {
  if (s === 'Healthy') return 'bg-emerald-500/15 text-emerald-300';
  if (s === 'Offline') return 'bg-rose-500/15 text-rose-300';
  if (s === 'Unknown') return 'bg-slate-700 text-slate-300';
  return 'bg-amber-500/15 text-amber-300';
};

export const IotHealthDataView: React.FC<Props> = ({ state, view, onNavigate, onSelectTicket }) => {
  const avail = computeAvailabilityBreakdown(state.devices);

  if (view === 'dashboard' || view === 'offline-dashboard') {
    const kpis: { label: string; value: string | number; sub: string; color: string; to: IotSectionView }[] = [
      { label: 'Registered Devices', value: avail.total, sub: `${avail.unknownPct}% unknown status`, color: 'text-white', to: 'devices' },
      { label: 'Online Availability', value: `${avail.onlinePct}%`, sub: `${state.devices.filter((d) => d.heartbeatState === 'Healthy').length} healthy heartbeat`, color: 'text-emerald-300', to: 'connectivity' },
      { label: 'Offline Devices', value: state.devices.filter((d) => d.heartbeatState === 'Offline').length, sub: `${avail.offlinePct}% of registered fleet`, color: 'text-rose-300', to: 'offline-dashboard' },
      { label: 'Intermittent / Stale', value: state.devices.filter((d) => d.heartbeatState === 'Intermittent' || d.freshnessState === 'Stale' || d.freshnessState === 'Critical Stale').length, sub: 'Tracked separate from offline', color: 'text-amber-300', to: 'data-monitoring' },
      { label: 'Active Auto Tickets', value: state.tickets.filter((t) => t.status !== 'Closed').length, sub: `${state.tickets.filter((t) => t.priority === 'Critical').length} critical priority`, color: 'text-cyan-300', to: 'tickets' },
      { label: 'Active Alerts', value: state.alerts.filter((a) => a.status === 'Active').length, sub: `${state.duplicateChecks.length} duplicate(s) prevented`, color: 'text-rose-200', to: 'alerts' },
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
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              {view === 'offline-dashboard' ? <WifiOff className="w-4 h-4 text-rose-400" /> : <Radio className="w-4 h-4 text-emerald-400" />}
              {view === 'offline-dashboard' ? 'Offline & Prolonged Outage Register (Simulated)' : 'Heartbeat vs Telemetry Freshness Separation Matrix'}
            </h3>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">Simulated IoT Telemetry</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-2.5">Device / School</th><th className="p-2.5">Heartbeat</th><th className="p-2.5">Comm Channel</th><th className="p-2.5">Telemetry Freshness</th><th className="p-2.5">Offline Dur.</th><th className="p-2.5">Recovery</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.devices.filter((d) => view !== 'offline-dashboard' || d.heartbeatState === 'Offline' || d.heartbeatState === 'Intermittent').map((d) => (
                <tr key={d.id}>
                  <td className="p-2.5"><div className="font-mono font-bold text-emerald-300">{d.deviceId}</div><div className="text-[10px] text-slate-400">{d.schoolName} • {d.zone}</div></td>
                  <td className="p-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${hbBadge(d.heartbeatState)}`}>{d.heartbeatState}</span></td>
                  <td className="p-2.5">{d.commChannelUp ? <span className="text-emerald-300">Available</span> : <span className="text-rose-300">Down</span>}</td>
                  <td className="p-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.freshnessState === 'Fresh' ? 'bg-emerald-500/15 text-emerald-300' : d.freshnessState === 'Unknown' ? 'bg-slate-700 text-slate-300' : 'bg-amber-500/15 text-amber-300'}`}>{d.freshnessState}</span></td>
                  <td className="p-2.5 font-mono">{d.offlineDurationMins} min</td>
                  <td className="p-2.5 text-[11px] text-slate-300">{d.recoveryStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'ticket-dashboard') {
    const cards: { label: string; val: number; color: string }[] = [
      { label: 'Total Tickets', val: state.tickets.length, color: 'text-white' },
      { label: 'Awaiting Ack', val: state.tickets.filter((t) => t.ackStatus === 'Awaiting Acknowledgment').length, color: 'text-amber-300' },
      { label: 'Escalated', val: state.tickets.filter((t) => t.status === 'Escalated').length, color: 'text-rose-300' },
      { label: 'Pending Verification', val: state.tickets.filter((t) => t.status === 'Pending Verification').length, color: 'text-cyan-300' },
    ];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cards.map((c) => (
            <button key={c.label} onClick={() => onNavigate('tickets')} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
              <div className="text-[10px] uppercase font-bold text-slate-400">{c.label}</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${c.color}`}>{c.val}</div>
            </button>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
          <div className="font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> Recent Tickets (Click Ref to Open Tabbed Detail)</div>
          {state.tickets.map((t) => (
            <div key={t.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <button onClick={() => onSelectTicket(t.id)} className="font-mono font-bold text-emerald-300 hover:underline">{t.ticketRef}</button>
              <span className="text-slate-200">{t.schoolName} — {t.category}</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-bold">{t.priority}</span>
              <span className="text-slate-400">{t.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'devices' || view === 'connectivity' || view === 'data-monitoring') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between gap-2">
          <span>{view === 'devices' ? 'All Registered Devices' : view === 'connectivity' ? 'Heartbeat, Comm & Intermittent Connectivity' : 'Stale & Missing Telemetry Monitor (Distinct from Zero Generation)'}</span>
          <span className="text-[10px] text-amber-300 font-normal">Simulated mock pings</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Device / Category</th><th className="p-3">Last Heartbeat</th><th className="p-3">Last Data Receipt</th><th className="p-3">Completeness</th><th className="p-3">Missing Params</th><th className="p-3">Interruptions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.devices.map((d) => (
              <tr key={d.id}>
                <td className="p-3"><div className="font-mono font-bold text-white">{d.deviceId}</div><div className="text-[10px] text-slate-400">{d.category} • {d.oem} {d.model}</div></td>
                <td className="p-3 font-mono text-[11px] text-slate-300">{d.lastHeartbeatAt}</td>
                <td className="p-3 font-mono text-[11px] text-cyan-300">{d.lastDataReceiptAt}</td>
                <td className="p-3 font-mono text-white">{d.completenessPct}%</td>
                <td className="p-3 text-[11px] text-amber-300">{d.missingParams.length ? d.missingParams.join(', ') : 'None'}</td>
                <td className="p-3 font-mono">{d.interruptionCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // alerts
  return (
    <div className="space-y-3">
      {state.alerts.map((a) => (
        <div key={a.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-white flex flex-wrap items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span className="font-mono text-emerald-300">{a.alertRef}</span>
              <span>{a.category}</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px]">{a.priority}</span>
            </div>
            <div className="text-slate-300">{a.message}</div>
            <div className="text-[10px] text-slate-400">Device: {a.deviceId} • School: {a.schoolCode} • Detected: {a.detectedAt}</div>
          </div>
          {a.linkedTicketRef && (
            <span className="px-2.5 py-1 rounded bg-slate-950 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] shrink-0 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {a.linkedTicketRef}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};
