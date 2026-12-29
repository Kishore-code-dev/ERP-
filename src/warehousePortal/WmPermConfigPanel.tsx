import React, { useState } from 'react';
import { Warehouse, Lock, ShieldCheck } from 'lucide-react';
import { WmActionPerm, WmAdditionalFlags, WmPermissionConfig } from './types';
import { loadWmPermissions, saveWmPermissions } from './logic';

interface Props {
  changedBy: string;
  onAuditLog: (action: string, target: string) => void;
}

const ACTION_LIST: WmActionPerm[] = [
  'view',
  'create',
  'edit',
  'delete',
  'receive',
  'issue',
  'transfer',
  'approve',
  'reject',
  'export',
];

const EXTRA_FLAGS: { key: keyof WmAdditionalFlags; label: string }[] = [
  { key: 'manageMultipleWarehouses', label: 'Manage multiple warehouses' },
  { key: 'approveMaterialIssues', label: 'Approve material issues' },
  { key: 'approveStockAdjustments', label: 'Approve stock adjustments' },
  { key: 'modifyInventoryRecords', label: 'Modify inventory records' },
  { key: 'manageCategoriesAndSpecs', label: 'Manage material categories and specifications' },
  { key: 'accessInventoryValuation', label: 'Access inventory valuation' },
  { key: 'accessSupplierProcurement', label: 'Access supplier and procurement information' },
  { key: 'manageDamagedRejected', label: 'Manage damaged and rejected inventory' },
  { key: 'approveMaterialReturns', label: 'Approve material returns' },
  { key: 'accessAdditionalFinancials', label: 'Access additional financial information' },
  { key: 'exportConfidentialReports', label: 'Export confidential inventory reports' },
];

export const WmPermConfigPanel: React.FC<Props> = ({ changedBy, onAuditLog }) => {
  const [cfg, setCfg] = useState<WmPermissionConfig>(() => loadWmPermissions());

  const commit = (next: WmPermissionConfig, detail: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const withHist: WmPermissionConfig = {
      ...next,
      changeHistory: [
        { id: `WMPH-${Date.now()}`, timestamp: now, changedBy, detail },
        ...next.changeHistory,
      ],
    };
    setCfg(withHist);
    saveWmPermissions(withHist);
    onAuditLog(detail, 'WAREHOUSE_MANAGER');
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900 border border-orange-500/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Warehouse className="w-5 h-5 text-orange-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Warehouse Management Role Permissions (Synced Live)
            </h3>
            <p className="text-[11px] text-slate-400">
              Controlled by ENIL Super Admin. Every change logs permanently to immutable Audit Trail.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            aria-label="Assigned warehouse codes"
            value={cfg.assignedWarehouses.join(', ')}
            onChange={(e) => {
              const list = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              commit(
                { ...cfg, assignedWarehouses: list },
                `Set assigned warehouses to "${list.join(', ') || 'Unassigned'}"`
              );
            }}
            placeholder="Warehouses (e.g. WH-MDU)"
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          />
          <select
            aria-label="WM assignment type"
            value={cfg.assignmentType}
            onChange={(e) =>
              commit(
                { ...cfg, assignmentType: e.target.value as 'permanent' | 'temporary' },
                `Changed Warehouse Manager assignment to ${e.target.value}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
          >
            <option value="permanent">Permanent</option>
            <option value="temporary">Temporary</option>
          </select>
          <input
            aria-label="WM permission expiry date"
            type="date"
            value={cfg.expiryDate}
            onChange={(e) =>
              commit(
                { ...cfg, expiryDate: e.target.value },
                `Updated Warehouse Manager expiry to ${e.target.value || 'None'}`
              )
            }
            className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
        <input
          aria-label="Allowed inventory categories"
          value={cfg.allowedCategories.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit(
              { ...cfg, allowedCategories: list },
              `Updated allowed categories to "${list.join(', ') || 'All'}"`
            );
          }}
          placeholder="Allowed categories (blank = all)"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
        <input
          aria-label="Allowed warehouse projects"
          value={cfg.allowedProjects.join(', ')}
          onChange={(e) => {
            const list = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            commit(
              { ...cfg, allowedProjects: list },
              `Updated allowed projects to "${list.join(', ') || 'All'}"`
            );
          }}
          placeholder="Allowed project codes (blank = all)"
          className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
        />
      </div>

      <div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">
          Action-Level Permissions (10 Controls)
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
                    `${!on ? 'Granted' : 'Revoked'} "${act}" for Warehouse Manager`
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold border capitalize ${
                  on
                    ? 'bg-orange-600/25 border-orange-500 text-orange-200'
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
                      `${!on ? 'Granted' : 'Restricted'} "${label}" for Warehouse Manager`
                    )
                  }
                  className="w-4 h-4 accent-orange-500 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-orange-400" /> Assigned Warehouses:{' '}
          {cfg.assignedWarehouses.length > 0 ? cfg.assignedWarehouses.join(', ') : 'Not assigned yet'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3 text-orange-400" /> {cfg.changeHistory.length} change(s) logged
        </span>
      </div>
    </div>
  );
};
