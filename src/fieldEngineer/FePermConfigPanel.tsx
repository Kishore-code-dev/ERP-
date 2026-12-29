import React, { useState } from 'react';
import { HardHat, Lock, ShieldCheck } from 'lucide-react';
import { FeActionPerm, FeAdditionalFlags, FePermissionConfig } from './types';
import { loadFePermissions, saveFePermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: FeActionPerm[] = [
  'view',
  'create',
  'edit',
  'submit',
  'verify',
  'approve',
  'reject',
  'export',
];

const EXTRA_FLAGS: { key: keyof FeAdditionalFlags; label: string }[] = [
  { key: 'accessAdditionalProjects', label: 'Access additional projects and districts' },
  { key: 'modifySubmittedSurveys', label: 'Modify submitted survey records' },
  { key: 'approveSurveySubmissions', label: 'Approve technical survey submissions' },
  { key: 'approveInstallationInspections', label: 'Approve installation inspections' },
  { key: 'approveCommissioningReports', label: 'Approve testing and commissioning reports' },
  { key: 'modifyEquipmentAssets', label: 'Modify equipment asset information' },
  { key: 'manageFaultCodes', label: 'Manage technical fault codes' },
  { key: 'approveSpareRequests', label: 'Approve spare-parts requests' },
  { key: 'accessAdditionalIot', label: 'Access additional IoT monitoring information' },
  { key: 'accessConfidentialDocs', label: 'Access confidential technical documents' },
  { key: 'generateAdditionalReports', label: 'Generate additional technical reports' },
];

export const FePermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<FePermissionConfig>(() => loadFePermissions());

  const commit = (next: FePermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: FePermissionConfig = {
      ...next,
      changeHistory: [
        { id: `FEPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveFePermissions(withHist);
    onAuditLog(detail, 'FIELD_ENGINEER');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <HardHat className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Field Engineer Role Permissions (Synced Live)
            </h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="FE assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed Field Engineer assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="FE permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated Field Engineer expiry to ${e.target.value || 'None'}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
        <input
          aria-label="Assigned projects for FE"
          value={cfg.assignedProjects.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit({ ...cfg, assignedProjects: list }, `Set FE projects to "${list.join(', ') || 'Unassigned'}"`);
          }}
          placeholder="Projects (e.g. PRJ-01)"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
        <input
          aria-label="Assigned districts for FE"
          value={cfg.assignedDistricts.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit({ ...cfg, assignedDistricts: list }, `Set FE districts to "${list.join(', ') || 'Unassigned'}"`);
          }}
          placeholder="Districts"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
        <input
          aria-label="Assigned schools for FE"
          value={cfg.assignedSchools.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit({ ...cfg, assignedSchools: list }, `Set FE schools to "${list.join(', ') || 'Unassigned'}"`);
          }}
          placeholder="Schools"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
        <input
          aria-label="Assigned solar plants for FE"
          value={cfg.assignedPlants.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit({ ...cfg, assignedPlants: list }, `Set FE solar plants to "${list.join(', ') || 'Unassigned'}"`);
          }}
          placeholder="Solar plants"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for Field Engineer`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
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
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for Field Engineer`
                    )
                  }
                  className="w-4 h-4 accent-indigo-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Assigned Projects:{' '}
          {cfg.assignedProjects.length > 0 ? cfg.assignedProjects.join(', ') : 'Not assigned yet'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-indigo-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
