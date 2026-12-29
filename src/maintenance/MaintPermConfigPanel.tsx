import React, { useState } from 'react';
import { Wrench, Plus, Lock } from 'lucide-react';
import { MaintAction, MaintPermissionConfig, MaintRoleId } from './types';
import { loadMaintPerms, saveMaintPerms } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ROLE_LABELS: { id: MaintRoleId; label: string }[] = [
  { id: 'gov-authority', label: 'Government Authority' },
  { id: 'regional-manager', label: 'Regional Management' },
  { id: 'district-manager', label: 'District Management' },
  { id: 'school-portal', label: 'School Management' },
  { id: 'field-engineer', label: 'Field Engineer' },
  { id: 'warehouse-portal', label: 'Warehouse Management' },
  { id: 'main-contractor', label: 'Main Contractor' },
  { id: 'subcontractor', label: 'Subcontractor' },
  { id: 'super-admin', label: 'Super Admin' },
];

const ACTIONS: MaintAction[] = ['view', 'create', 'edit', 'assign', 'verify', 'approve', 'close', 'viewFinancials'];

export const MaintPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<MaintPermissionConfig>(() => loadMaintPerms());
  const [newCat, setNewCat] = useState('');

  const commit = (next: MaintPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const updated: MaintPermissionConfig = {
      ...next,
      changeHistory: [{ id: `MPH-${Date.now()}`, timestamp: now, changedBy, detail }, ...next.changeHistory],
    };
    setCfg(updated);
    saveMaintPerms(updated);
    onAuditLog(detail, 'MAINTENANCE_MODULE');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Wrench className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Shared Maintenance Module Permissions (9 Existing Roles)
            </h3>
            <p className="text-[11px] text-slate-400">
              No dedicated Maintenance Manager role. Configure role access & categories live; synced across all portals.
            </p>
          </div>
        </div>
        <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-emerald-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-800/80 text-[10px] uppercase text-slate-400 border-b border-slate-700">
            <tr>
              <th className="py-2 px-3">Existing Role</th>
              {ACTIONS.map((a) => (
                <th key={a} className="py-2 px-2 text-center">{a === 'viewFinancials' ? 'finance' : a}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {ROLE_LABELS.map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/40">
                <td className="py-2 px-3 font-semibold text-white whitespace-nowrap">{r.label}</td>
                {ACTIONS.map((act) => {
                  const on = !!cfg.roles[r.id]?.[act];
                  return (
                    <td key={act} className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          commit(
                            { ...cfg, roles: { ...cfg.roles, [r.id]: { ...cfg.roles[r.id], [act]: !on } } },
                            `${!on ? 'Granted' : 'Revoked'} maintenance "${act}" for ${r.label}`
                          )
                        }
                        className={`w-6 h-6 rounded border text-[10px] font-bold ${
                          on ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}
                      >
                        {on ? '✓' : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2">
        <div className="text-[10px] uppercase font-bold text-slate-400">Configurable Fault Categories</div>
        <div className="flex flex-wrap gap-1.5">
          {cfg.categories.map((c) => (
            <span key={c} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200">{c}</span>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = newCat.trim();
            if (!val || cfg.categories.includes(val)) return;
            commit({ ...cfg, categories: [...cfg.categories, val] }, `Added maintenance fault category "${val}"`);
            setNewCat('');
          }}
          className="flex gap-2 max-w-md"
        >
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Add fault category..." className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs" />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
      </div>
    </div>
  );
};
