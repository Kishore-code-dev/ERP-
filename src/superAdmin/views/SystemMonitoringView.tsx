import React from 'react';
import { Activity, HardDrive, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SuperAdminSection, SuperAdminState } from '../types';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
}

const MODULE_USAGE = [
  { module: 'User Management', hits: 1240, pct: 86 },
  { module: 'Organisation Hierarchy', hits: 980, pct: 68 },
  { module: 'Master Data', hits: 740, pct: 52 },
  { module: 'Access Requests', hits: 510, pct: 38 },
  { module: 'Audit & Compliance', hits: 460, pct: 33 },
];

export const SystemMonitoringView: React.FC<Props> = ({ state, section }) => {
  if (section === 'monitor-login') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Login Activity, Failed Attempts & Active Sessions</h2>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">User</th><th className="py-2.5 px-3">IP / Device</th><th className="py-2.5 px-3">Time</th><th className="py-2.5 px-3">Status</th><th className="py-2.5 px-3">Notes</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.loginLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 px-3"><div className="font-semibold text-white">{l.user}</div><div className="text-[10px] font-mono text-slate-400">{l.role}</div></td>
                  <td className="py-2.5 px-3 text-[11px]">{l.ip} • {l.device}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{l.time}</td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      l.status === 'active_session' ? 'bg-blue-500/20 text-blue-300' : l.status === 'success' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                    }`}>{l.status.replace('_', ' ')}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{l.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'monitor-integrations') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Integration Status & Application Health</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.integrations.map((int) => (
            <div key={int.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white text-sm">{int.name}</div>
                <div className="text-[11px] font-mono text-slate-400">{int.endpoint}</div>
                <div className="text-[10px] text-slate-500 mt-1">Last sync: {int.lastSync} • Latency: {int.latencyMs}ms</div>
              </div>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded ${
                int.status === 'healthy' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
              }`}>
                {int.status === 'healthy' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                {int.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'monitor-usage') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Module Usage & Storage Usage</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-blue-400" /> Module Usage (30d)</h3>
            {MODULE_USAGE.map((m) => (
              <div key={m.module} className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-slate-200">{m.module}</span><span className="font-mono text-slate-400">{m.hits} actions</span></div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${m.pct}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><HardDrive className="w-4 h-4 text-cyan-400" /> Storage & Health Indicators</h3>
            <div className="p-3.5 rounded-lg bg-slate-800/60 text-xs space-y-1.5">
              <div className="flex justify-between"><span>Document Vault</span><span className="font-mono text-white">41.2 GB / 100 GB</span></div>
              <div className="h-2 rounded-full bg-slate-900 overflow-hidden"><div className="h-full bg-cyan-500 w-[41%]" /></div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-800/60 text-xs space-y-1.5">
              <div className="flex justify-between"><span>Audit Log Archive (Immutable)</span><span className="font-mono text-white">8.6 GB / 50 GB</span></div>
              <div className="h-2 rounded-full bg-slate-900 overflow-hidden"><div className="h-full bg-emerald-500 w-[17%]" /></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User Activity
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-white">User Activity & System Notifications</h2>
      <div className="space-y-2">
        {state.auditLogs.slice(0, 12).map((log) => (
          <div key={log.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-semibold text-white">{log.action}</div>
              <div className="text-[11px] text-slate-400">{log.actor} ({log.actorRole}) • {log.module}</div>
            </div>
            <span className="font-mono text-[10px] text-slate-500 shrink-0">{log.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
