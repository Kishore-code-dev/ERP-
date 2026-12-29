import React, { useState } from 'react';
import { School, Lock, ShieldCheck } from 'lucide-react';
import { SmActionPerm, SmAdditionalFlags, SmPermissionConfig } from './types';
import { loadSmPermissions, saveSmPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: SmActionPerm[] = [
  'view',
  'create',
  'edit',
  'submit',
  'acknowledge',
  'approve',
  'reject',
  'export',
];

const EXTRA_FLAGS: { key: keyof SmAdditionalFlags; label: string }[] = [
  { key: 'manageMultipleBuildings', label: 'Manage multiple school buildings' },
  { key: 'accessAdditionalPlants', label: 'Access additional solar plants assigned to the school' },
  { key: 'modifySchoolInfo', label: 'Modify school information' },
  { key: 'manageAdditionalAdmins', label: 'Manage additional school administrators' },
  { key: 'accessDetailedConsumption', label: 'Access detailed energy consumption information' },
  { key: 'viewAdditionalTechMonitoring', label: 'View additional technical monitoring information' },
  { key: 'approveDeliveryRecords', label: 'Approve material delivery records' },
  { key: 'approveServiceCompletion', label: 'Approve service completion' },
  { key: 'accessAdditionalDocs', label: 'Access additional project documents' },
  { key: 'exportAdditionalReports', label: 'Export additional reports' },
  { key: 'accessAdditionalFinancialInfo', label: 'Access additional financial or project information' },
];

export const SmPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<SmPermissionConfig>(() => loadSmPermissions());

  const commit = (next: SmPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: SmPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `SMPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveSmPermissions(withHist);
    onAuditLog(detail, 'SCHOOL_ADMIN');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-teal-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <School className="w-5 h-5 text-teal-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              School Management Role Permissions (Synced Live)
            </h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            aria-label="Assigned school name"
            value={cfg.assignedSchool}
            onChange={(e) =>
              commit({ ...cfg, assignedSchool: e.target.value }, `Set assigned school to "${e.target.value || 'Unassigned'}"`)
            }
            placeholder="Assigned school..."
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          />
          <select
            aria-label="SM assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed School Admin assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="SM permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated School Admin expiry to ${e.target.value || 'None'}`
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for School Admin`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-teal-600/25 border-teal-500 text-teal-200'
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
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for School Admin`
                    )
                  }
                  className="w-4 h-4 accent-teal-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Assigned School:{' '}
          {cfg.assignedSchool || 'Not assigned yet'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-teal-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
