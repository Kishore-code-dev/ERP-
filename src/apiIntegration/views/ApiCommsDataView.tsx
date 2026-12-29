import React from 'react';
import { ArrowRightLeft, Download, Lock, MessageSquare, Upload } from 'lucide-react';
import { ApiIntegrationState, ApiSectionView } from '../types';
import { canExportData, exportApiCsv } from '../logic';

interface Props {
  state: ApiIntegrationState;
  view: Extract<
    ApiSectionView,
    | 'comm-sms'
    | 'comm-otp'
    | 'comm-email'
    | 'comm-whatsapp'
    | 'comm-push'
    | 'dx-export'
    | 'dx-import'
    | 'dx-mapping'
    | 'dx-sync-history'
  >;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const ApiCommsDataView: React.FC<Props> = ({ state, view, onNotify }) => {
  // Communication Services (SMS, OTP, Email, WhatsApp, Push)
  if (view.startsWith('comm-')) {
    const channelMap: Record<string, string> = {
      'comm-sms': 'SMS',
      'comm-otp': 'OTP',
      'comm-email': 'Email',
      'comm-whatsapp': 'WhatsApp',
      'comm-push': 'Push',
    };
    const ch = channelMap[view];
    const p = state.commProviders.find((x) => x.channel === ch) || state.commProviders[0];
    return (
      <div className="space-y-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2"><MessageSquare className="w-4 h-4 text-emerald-400" /> {p.channel} Service Integration</h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${p.status === 'Healthy' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-200 border-amber-500/40'}`}>{p.status}</span>
          </div>
          <p className="text-slate-300">{p.note}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Provider</div><div className="text-white font-semibold mt-1">{p.provider}</div></div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Sender / Config</div><div className="font-mono text-cyan-300 mt-1">{p.endpointOrSender}</div></div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Masked Auth Ref</div><div className="font-mono text-amber-300 mt-1">{p.authRef}</div></div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Sent / Failed (Sim)</div><div className="font-mono text-emerald-300 mt-1">{p.sentCount} / <span className="text-rose-300">{p.failedCount}</span></div></div>
          </div>
          <div className="text-[11px] text-slate-400">Templates Mapped: <span className="font-mono text-white">{p.templatesCount}</span> • Actual credentials, OTP values, and tokens are masked in all logs.</div>
        </div>
      </div>
    );
  }

  // External Data Export (RBAC restricted)
  if (view === 'dx-export') {
    const allowed = canExportData(state.role);
    if (!allowed) {
      return (
        <div className="p-10 rounded-xl bg-slate-900 border border-rose-500/30 text-center space-y-2">
          <Lock className="w-8 h-8 text-rose-300 mx-auto" />
          <h3 className="text-sm font-bold text-white">External Export Restricted</h3>
          <p className="text-xs text-slate-400">Your active role ({state.role}) does not have RBAC permission to run external data exports.</p>
        </div>
      );
    }
    const exportsList = [
      { id: 'EXP-SCH', name: 'School Information Export', format: 'CSV', dest: 'Approved Gov System', last: '2026-12-29 06:15', status: 'Completed (Sim)' },
      { id: 'EXP-INS', name: 'Installation & Asset Export', format: 'JSON', dest: 'Executive Archive', last: '2026-12-28 20:00', status: 'Completed (Sim)' },
      { id: 'EXP-FIN', name: 'Approved Financial Reports', format: 'CSV', dest: 'Approved ERP Bridge', last: '2026-12-28 22:05', status: 'Queued (Demo)' },
    ];
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between"><h3 className="text-sm font-bold text-white">External Data Export APIs</h3><span className="text-[10px] text-emerald-300 font-semibold">RBAC Authorised: {state.role}</span></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Export ID</th><th className="p-3">Category</th><th className="p-3">Destination</th><th className="p-3">Format</th><th className="p-3">Status</th><th className="p-3 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-800/70">
            {exportsList.map((e) => (
              <tr key={e.id}>
                <td className="p-3 font-mono text-cyan-300">{e.id}</td>
                <td className="p-3 font-semibold text-white">{e.name}</td>
                <td className="p-3 text-slate-300">{e.dest}</td>
                <td className="p-3 font-mono text-slate-300">{e.format}</td>
                <td className="p-3 text-emerald-300">{e.status}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => {
                      exportApiCsv(`${e.id}.csv`, ['ExportID', 'Category', 'Destination', 'LastRun'], [[e.id, e.name, e.dest, e.last]]);
                      onNotify(`Downloaded mock export ${e.id}.csv`, 'ok');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold"
                  >
                    <Download className="w-3 h-3" /> Export CSV
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Bulk Data Import
  if (view === 'dx-import') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2"><Upload className="w-4 h-4 text-emerald-400" /><h3 className="text-sm font-bold text-white">Bulk Data Import Jobs &amp; Validation</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Job ID</th><th className="p-3">Category / File</th><th className="p-3">Total</th><th className="p-3">Success</th><th className="p-3">Failed</th><th className="p-3">Duplicates</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.importJobs.map((j) => (
              <tr key={j.id}>
                <td className="p-3 font-mono text-cyan-300">{j.jobId}</td>
                <td className="p-3 font-semibold text-white">{j.category}<div className="text-[10px] font-mono text-slate-400 font-normal">{j.fileRef}</div></td>
                <td className="p-3 font-mono text-white">{j.total}</td>
                <td className="p-3 font-mono text-emerald-300">{j.success}</td>
                <td className="p-3 font-mono text-rose-300">{j.failed}</td>
                <td className="p-3 font-mono text-amber-300">{j.duplicates}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${j.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>{j.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Field Mapping & Sync History
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2"><ArrowRightLeft className="w-4 h-4 text-cyan-400" /><h3 className="text-sm font-bold text-white">{view === 'dx-mapping' ? 'Source-to-Destination Field Mapping Preview' : 'Data Synchronisation History'}</h3></div>
      <table className="w-full text-xs text-left">
        <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">ENIL Internal Field</th><th className="p-3">External Field</th><th className="p-3">Transform / Rule</th><th className="p-3">Status</th></tr></thead>
        <tbody className="divide-y divide-slate-800/70">
          {[
            ['school.schoolCode', 'EXT_SCH_REF', 'Controlled internal ENIL reference', 'Validated'],
            ['school.udiseCode', 'UDISE_11_NUM', 'Strict 11-digit uniqueness check', 'Validated'],
            ['invoice.costCenter', 'ERP_CC_CODE', 'Mapped to Chart of Accounts', 'Validated'],
            ['plant.heartbeatAt', 'GW_HB_TS_UTC', 'ISO-8601 UTC → IST display', 'Active (Sim)'],
          ].map(([a, b, c, d]) => (
            <tr key={a}>
              <td className="p-3 font-mono text-emerald-300">{a}</td>
              <td className="p-3 font-mono text-cyan-300">{b}</td>
              <td className="p-3 text-slate-300">{c}</td>
              <td className="p-3 text-emerald-300 font-semibold">{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
