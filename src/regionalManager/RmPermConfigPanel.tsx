import React, { useState } from 'react';
import { Map, Lock, ShieldCheck } from 'lucide-react';
import {
  RmActionPerm,
  RmAdditionalFlags,
  RmFinancialFlags,
  RmPermissionConfig,
} from './types';
import { loadRmPermissions, saveRmPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: RmActionPerm[] = ['view', 'create', 'edit', 'delete', 'approve', 'reject', 'export'];

const EXTRA_FLAGS: { key: keyof RmAdditionalFlags; label: string }[] = [
  { key: 'accessOutsideZones', label: 'Access projects outside assigned zones' },
  { key: 'viewInternalFinancials', label: 'View internal company financial information' },
  { key: 'accessContractDetails', label: 'Access contractor & subcontractor contract details' },
  { key: 'modifyExecutionRecords', label: 'Modify project execution records' },
  { key: 'approveAdditionalMilestones', label: 'Approve additional project milestones' },
  { key: 'accessProcurementSuppliers', label: 'Access procurement and supplier information' },
  { key: 'approveMaterialRequests', label: 'Approve material requests' },
  { key: 'viewConfidentialWorkforce', label: 'View confidential workforce information' },
  { key: 'accessAdditionalFinancialReports', label: 'Access additional financial reports' },
  { key: 'manageAdditionalDistricts', label: 'Manage additional district assignments' },
  { key: 'accessAdditionalAdminFunctions', label: 'Access additional administrative functions' },
];

const FINANCIAL_FLAGS: { key: keyof RmFinancialFlags; label: string }[] = [
  { key: 'viewFinancialRecords', label: 'View financial records' },
  { key: 'createExpenseSubmissions', label: 'Create expense submissions' },
  { key: 'editExpenseSubmissions', label: 'Edit expense submissions' },
  { key: 'verifyExpenses', label: 'Verify expenses' },
  { key: 'approveRegionalVerification', label: 'Approve regional verification' },
  { key: 'rejectSubmissions', label: 'Reject submissions' },
  { key: 'forwardToGovt', label: 'Forward expenses to Government Authority' },
  { key: 'viewInvoices', label: 'View contractor and subcontractor invoices' },
  { key: 'viewConfidentialFinancials', label: 'View confidential financial information' },
  { key: 'accessBudgetReports', label: 'Access budget and expenditure reports' },
  { key: 'exportFinancialReports', label: 'Export financial reports' },
];

export const RmPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<RmPermissionConfig>(() => loadRmPermissions());

  const commit = (next: RmPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: RmPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `RMPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveRmPermissions(withHist);
    onAuditLog(detail, 'REGIONAL_MANAGER');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-violet-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Map className="w-5 h-5 text-violet-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Regional Manager Operational & Financial Permissions (Synced Live)
            </h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="RM assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed Regional Manager assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="RM permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated Regional Manager expiry to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">
          Action-Level Permissions (7 Controls)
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for Regional Manager`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-violet-600/25 border-violet-500 text-violet-200'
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
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for Regional Manager`
                    )
                  }
                  className="w-4 h-4 accent-violet-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-violet-300 mb-2">
          Financial Permission Management (11 Controls)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {FINANCIAL_FLAGS.map(({ key, label }) => {
            const on = cfg.financial[key];
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-violet-950/25 border border-violet-500/20 cursor-pointer"
              >
                <span className="text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    commit(
                      { ...cfg, financial: { ...cfg.financial, [key]: !on } },
                      `${!on ? 'Granted' : 'Restricted'} financial "${label}" for Regional Manager`
                    )
                  }
                  className="w-4 h-4 accent-violet-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-violet-400" /> Zones:{' '}
          {cfg.assignedZones.join(', ')}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-violet-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
