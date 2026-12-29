import React, { useState } from 'react';
import { HardHat, Lock, ShieldCheck } from 'lucide-react';
import { McActionPerm, McAdditionalFlags, McPermissionConfig } from './types';
import { loadMcPermissions, saveMcPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: McActionPerm[] = ['view', 'create', 'edit', 'delete', 'approve', 'reject', 'export'];

const EXTRA_FLAGS: { key: keyof McAdditionalFlags; label: string }[] = [
  { key: 'viewInternalFinancials', label: 'View internal company financial information' },
  { key: 'manageContracts', label: 'View and manage contract details' },
  { key: 'accessProcurementSuppliers', label: 'Access procurement and supplier records' },
  { key: 'createModifyPurchaseRequests', label: 'Create or modify purchase requests' },
  { key: 'approveMaterialRequests', label: 'Approve material requests' },
  { key: 'modifyExecutionRecords', label: 'Modify project execution records' },
  { key: 'approveInstallationMilestones', label: 'Approve installation milestones' },
  { key: 'accessOutOfScopeAreas', label: 'Access additional projects or geographical areas' },
  { key: 'viewConfidentialDocs', label: 'View confidential documents' },
  { key: 'accessBillingPayments', label: 'Access billing and payment information' },
  { key: 'approveAdditionalSubcontractorWork', label: 'Approve additional subcontractor activities' },
];

export const McPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<McPermissionConfig>(() => loadMcPermissions());

  const commit = (next: McPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: McPermissionConfig = {
      ...next,
      changeHistory: [{ id: `MPH-${Date.now()}`, timestamp: now, changedBy, detail }, ...next.changeHistory],
    };
    setCfg(withHist);
    saveMcPermissions(withHist);
    onAuditLog(detail, 'MAIN_CONTRACTOR');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <HardHat className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Main Contractor Role Permissions (Synced Live)</h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="MC assignment type"
            value={cfg.assignmentType}
            onChange={(e) => commit({ ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' }, `Changed Main Contractor assignment to ${e.target.value}`)}
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="MC permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) => commit({ ...cfg, expiryDate: e.target.value }, `Updated Main Contractor expiry to ${e.target.value}`)}
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">Action-Level Permissions</div>
        <div className="flex flex-wrap gap-2">
          {ACTION_LIST.map((act) => {
            const on = cfg.actions[act];
            return (
              <button
                key={act}
                type="button"
                onClick={() => commit({ ...cfg, actions: { ...cfg.actions, [act]: !on } }, `${!on ? 'Granted' : 'Revoked'} "${act}" for Main Contractor`)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${on ? 'bg-amber-600/25 border-amber-500 text-amber-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              >
                {on ? '✓ ' : ''}{act}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">Configurable Additional Permissions (11 Controls)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {EXTRA_FLAGS.map(({ key, label }) => {
            const on = cfg.additional[key];
            return (
              <label key={key} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/70 cursor-pointer">
                <span className="text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => commit({ ...cfg, additional: { ...cfg.additional, [key]: !on } }, `${!on ? 'Granted' : 'Restricted'} "${label}" for Main Contractor`)}
                  className="w-4 h-4 accent-amber-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Assigned Projects: {cfg.assignedProjects.join(', ')}</span>
        <span className="inline-flex items-center gap-1"><Lock className="w-3 h-3 text-amber-400" /> {cfg.changeHistory.length} change(s) logged</span>
      </div>
    </div>
  );
};
