import React from 'react';
import { BarChart3, Download, History, SlidersHorizontal } from 'lucide-react';
import { InstallationMgmtState } from '../types';
import {
  INSTALLATION_WORKFLOW,
  computeInstallationProgress,
  computeSiteReadinessStatus,
  exportInstallationCsv,
} from '../logic';

interface Props {
  state: InstallationMgmtState;
  onSetProgressMode: (mode: 'weighted' | 'quantity') => void;
  onUpdateWeight: (key: string, weight: number) => void;
}

export const InstallationReportsView: React.FC<Props> = ({
  state,
  onSetProgressMode,
  onUpdateWeight,
}) => {
  const zones = ['Chennai & North Zone', 'Madurai & South Zone', 'Coimbatore & West Zone', 'Coastal Andhra Zone'];

  const handleExport = () => {
    exportInstallationCsv(
      'enil-installation-mis.csv',
      ['Plan Code', 'School', 'Zone', 'District', 'Capacity kWp', 'Readiness', 'Progress %', 'Status'],
      state.schools.map((s) => [
        s.planCode,
        s.schoolName,
        s.zone,
        s.district,
        s.capacityKw,
        computeSiteReadinessStatus(s.readiness),
        computeInstallationProgress(s.activities, state.activityWeights, state.progressMode),
        s.status,
      ])
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          <span>Consolidated Installation MIS & Progress Rules</span>
        </h3>
        <button onClick={handleExport} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5" /> Export CSV / Excel
        </button>
      </div>

      {/* Configurable Rule Panel */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-cyan-400" /> Configurable Completion Formula (No hardcoded universal formula)</span>
          <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button onClick={() => onSetProgressMode('weighted')} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${state.progressMode === 'weighted' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>Weighted Activities</button>
            <button onClick={() => onSetProgressMode('quantity')} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${state.progressMode === 'quantity' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>Completed Quantity</button>
          </div>
        </div>
        {state.progressMode === 'weighted' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {INSTALLATION_WORKFLOW.slice(0, 6).map((d) => (
              <label key={d.key} className="text-[10px] text-slate-400 space-y-1">
                <span className="block truncate">{d.label}</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={state.activityWeights[d.key] ?? d.defaultWeight}
                  onChange={(e) => onUpdateWeight(d.key, Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Zone MIS Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Zone</th>
              <th className="p-3">Schools</th>
              <th className="p-3">Total kWp</th>
              <th className="p-3">Avg Progress</th>
              <th className="p-3">Delayed</th>
              <th className="p-3">Approved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {zones.map((z) => {
              const list = state.schools.filter((s) => s.zone === z);
              const avg = list.length
                ? Math.round(list.reduce((a, s) => a + computeInstallationProgress(s.activities, state.activityWeights, state.progressMode), 0) / list.length)
                : 0;
              return (
                <tr key={z}>
                  <td className="p-3 font-semibold text-white">{z}</td>
                  <td className="p-3 font-mono">{list.length}</td>
                  <td className="p-3 font-mono text-emerald-300">{list.reduce((a, s) => a + s.capacityKw, 0)} kWp</td>
                  <td className="p-3 font-mono font-bold text-white">{avg}%</td>
                  <td className="p-3 font-mono text-rose-300">{list.filter((s) => s.status === 'Delayed').length}</td>
                  <td className="p-3 font-mono text-emerald-300">{list.filter((s) => s.status === 'Approved').length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Immutable Audit Trail */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="text-xs font-bold text-white flex items-center gap-2"><History className="w-4 h-4 text-emerald-400" /> Immutable Installation Audit History</div>
        {state.auditTrail.map((a) => (
          <div key={a.id} className="flex flex-wrap justify-between gap-2 text-[11px] p-2 rounded bg-slate-950 border border-slate-800">
            <span className="text-slate-200"><strong>{a.action}:</strong> {a.details}</span>
            <span className="font-mono text-slate-400">{a.actor} ({a.role}) • {a.ts}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
