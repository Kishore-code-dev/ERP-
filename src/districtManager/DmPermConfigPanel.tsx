import React, { useState } from 'react';
import { MapPin, Lock, ShieldCheck } from 'lucide-react';
import { DmActionPerm, DmAdditionalFlags, DmPermissionConfig } from './types';
import { loadDmPermissions, saveDmPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: DmActionPerm[] = [
  'view',
  'create',
  'edit',
  'delete',
  'approve',
  'reject',
  'verify',
  'export',
];

const EXTRA_FLAGS: { key: keyof DmAdditionalFlags; label: string }[] = [
  { key: 'accessOutsideDistrict', label: 'Access projects outside the assigned district' },
  { key: 'viewConfidentialFinancials', label: 'View confidential financial information' },
  { key: 'modifyInstallationRecords', label: 'Modify installation and project records' },
  { key: 'manageContractorInfo', label: 'Manage contractor and subcontractor information' },
  { key: 'approveAdditionalMilestones', label: 'Approve additional project milestones' },
  { key: 'approveExpenseSubmissions', label: 'Approve expense submissions' },
  { key: 'approveBills', label: 'Approve contractor and subcontractor bills' },
  { key: 'accessProcurementSuppliers', label: 'Access procurement and supplier records' },
  { key: 'viewDetailedWorkforce', label: 'View detailed workforce information' },
  { key: 'accessAdditionalFinancialReports', label: 'Access additional financial reports' },
  { key: 'manageAdditionalSchools', label: 'Manage additional school assignments' },
];

export const DmPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<DmPermissionConfig>(() => loadDmPermissions());

  const commit = (next: DmPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: DmPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `DMPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveDmPermissions(withHist);
    onAuditLog(detail, 'DISTRICT_MANAGER');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-sky-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              District Manager Role Permissions (Synced Live)
            </h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="DM assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed District Manager assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="DM permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated District Manager expiry to ${e.target.value}`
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for District Manager`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-sky-600/25 border-sky-500 text-sky-200'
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
          Configurable Additional Permissions (11 Controls)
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
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for District Manager`
                    )
                  }
                  className="w-4 h-4 accent-sky-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> Assigned District:{' '}
          {cfg.assignedDistrict}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-sky-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
