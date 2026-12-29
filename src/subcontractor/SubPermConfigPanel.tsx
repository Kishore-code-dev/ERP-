import React, { useState } from 'react';
import { Wrench, Lock, ShieldCheck } from 'lucide-react';
import { SubActionPerm, SubAdditionalFlags, SubPermissionConfig } from './types';
import { loadSubPermissions, saveSubPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: SubActionPerm[] = [
  'view',
  'create',
  'edit',
  'delete',
  'submit',
  'approve',
  'reject',
  'export',
];

const EXTRA_FLAGS: { key: keyof SubAdditionalFlags; label: string }[] = [
  { key: 'accessAdditionalProjects', label: 'Access additional projects and installation sites' },
  { key: 'manageWorkforceRecords', label: 'Create and manage workforce records' },
  { key: 'modifySubmittedRecords', label: 'Modify submitted work records' },
  { key: 'accessMaterialInventory', label: 'Access material allocation and inventory details' },
  { key: 'submitManageInvoices', label: 'Submit and manage invoices' },
  { key: 'viewContractFinancials', label: 'View authorised contract and financial information' },
  { key: 'approveAssignedWork', label: 'Approve assigned work activities' },
  { key: 'manageAdditionalInstallation', label: 'Manage additional installation activities' },
  { key: 'accessAdditionalDocsReports', label: 'Access additional project documents and reports' },
];

export const SubPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<SubPermissionConfig>(() => loadSubPermissions());

  const commit = (next: SubPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: SubPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `SPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveSubPermissions(withHist);
    onAuditLog(detail, 'SUBCONTRACTOR');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-cyan-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Wrench className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Subcontractor Role Permissions (Synced Live)</h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="Subcontractor assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed Subcontractor assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="Subcontractor permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated Subcontractor expiry to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">
          Action-Level Permissions (8 Controls)
        </div>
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for Subcontractor`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-cyan-600/25 border-cyan-500 text-cyan-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {on ? '✓ ' : ''}
                {act}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">
          Configurable Additional Permissions (9 Controls)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {EXTRA_FLAGS.map(({ key, label }) => {
            const on = cfg.additional[key];
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/70 cursor-pointer"
              >
                <span className="text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    commit(
                      { ...cfg, additional: { ...cfg.additional, [key]: !on } },
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for Subcontractor`
                    )
                  }
                  className="w-4 h-4 accent-cyan-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Assigned Projects:{' '}
          {cfg.assignedProjects.join(', ')}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-cyan-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
