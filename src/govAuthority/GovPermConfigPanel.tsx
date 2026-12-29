import React, { useState } from 'react';
import { Landmark, Lock, ShieldCheck } from 'lucide-react';
import { GovActionPerm, GovConfigurableFlags, GovPermissionConfig } from './types';
import { loadGovPermissions, saveGovPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: GovActionPerm[] = ['view', 'create', 'edit', 'delete', 'approve', 'reject', 'export'];

const EXTRA_FLAGS: { key: keyof GovConfigurableFlags; label: string }[] = [
  { key: 'viewInternalCosts', label: 'View internal company costs and financial information' },
  { key: 'viewSalaryConfidential', label: 'View salary and confidential financial records' },
  { key: 'modifyInstallationRecords', label: 'Modify installation records' },
  { key: 'modifyTechnicalReadings', label: 'Modify technical readings' },
  { key: 'modifyContractorProcurement', label: 'Modify contractor and procurement records' },
  { key: 'modifyProjectExecutionData', label: 'Modify project execution data' },
  { key: 'approveInternalPayments', label: 'Approve internal company payments' },
  { key: 'accessOutOfScopeProjects', label: 'Access projects outside the assigned authority scope' },
  { key: 'accessAdditionalAdminReporting', label: 'Access additional administrative and reporting information' },
];

export const GovPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<GovPermissionConfig>(() => loadGovPermissions());

  const commit = (next: GovPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: GovPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `GPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveGovPermissions(withHist);
    onAuditLog(detail, 'GOV_AUTHORITY');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Landmark className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Government Authority Role Permissions (Synced Live)</h3>
            <p className="text-[11px] text-slate-400">
              Controlled exclusively by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="Gov assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit({ ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' }, `Changed Gov Authority assignment to ${e.target.value}`)
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="Gov permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) => commit({ ...cfg, expiryDate: e.target.value }, `Updated Gov Authority permission expiry to ${e.target.value}`)}
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      {/* Action-level permissions */}
      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">Action-Level Permissions</div>
        <div className="flex flex-wrap gap-2">
          {ACTION_LIST.map((act) => {
            const on = cfg.actions[act];
            return (
              <button
                key={act}
                type="button"
                onClick={() =>
                  commit(
                    { ...cfg, actions: { ...cfg.actions, [act]: !on } },
                    `${!on ? 'Granted' : 'Revoked'} "${act}" action for Government Authority`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize transition-colors ${
                  on ? 'bg-emerald-600/25 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {on ? '✓ ' : ''}{act}
              </button>
            );
          })}
        </div>
      </div>

      {/* 9 Configurable Additional Permissions */}
      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">Configurable Additional Permissions (Restricted by Default)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {EXTRA_FLAGS.map(({ key, label }) => {
            const on = cfg.additional[key];
            return (
              <label key={key} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/70 cursor-pointer">
                <span className="text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    commit(
                      { ...cfg, additional: { ...cfg.additional, [key]: !on } },
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for Government Authority`
                    )
                  }
                  className="w-4 h-4 accent-emerald-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Scope: {cfg.assignedDistricts.join(', ')} ({cfg.assignedSchools.length} schools)</span>
        <span className="inline-flex items-center gap-1"><Lock className="w-3 h-3 text-amber-400" /> {cfg.changeHistory.length} recorded permission change(s)</span>
      </div>
    </div>
  );
};
