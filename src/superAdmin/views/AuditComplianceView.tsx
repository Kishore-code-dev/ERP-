import React, { useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { SuperAdminSection, SuperAdminState } from '../types';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
}

export const AuditComplianceView: React.FC<Props> = ({ state, section }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const logs = state.auditLogs.filter((l) => {
    if (section === 'audit-permissions' && l.category !== 'permission_change') return false;
    if (section === 'audit-admin' && !['admin_activity', 'account_status', 'access_approval', 'reopen'].includes(l.category)) {
      return false;
    }
    const matchCat = categoryFilter === 'all' || l.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      l.action.toLowerCase().includes(q) ||
      l.actor.toLowerCase().includes(q) ||
      l.target.toLowerCase().includes(q) ||
      (l.reason || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const title =
    section === 'audit-permissions'
      ? 'Permission History'
      : section === 'audit-admin'
      ? 'Administrative Activities'
      : 'Audit Logs';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>{title} ({logs.length})</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              <Lock className="w-3 h-3" /> Strictly Read-Only
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Immutable compliance trail. Super Administrators cannot edit or delete any audit record.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit actor, action, target, or reopen reason..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
        >
          <option value="all">All Categories</option>
          <option value="user_registration">User Registration</option>
          <option value="login_logout">Login & Logout</option>
          <option value="user_activity">User Activity</option>
          <option value="role_assignment">Role Assignments</option>
          <option value="permission_change">Permission Changes</option>
          <option value="org_assignment">Org Unit Transfers</option>
          <option value="account_status">Account Status Changes</option>
          <option value="access_approval">Access Approvals</option>
          <option value="record_create">Record Creation</option>
          <option value="record_modify">Record Modification</option>
          <option value="admin_activity">Admin Activity</option>
          <option value="reopen">Record Reopening</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
            <tr>
              <th className="py-2.5 px-3">ID & Time</th>
              <th className="py-2.5 px-3">Actor</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Action & Target</th>
              <th className="py-2.5 px-3">Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-[10px] whitespace-nowrap">
                  <div className="text-blue-300">{l.id}</div>
                  <div className="text-slate-500">{l.timestamp}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-white">{l.actor}</div>
                  <div className="text-[10px] font-mono text-slate-400">{l.actorRole}</div>
                </td>
                <td className="py-2.5 px-3">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {l.category}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <div className="text-slate-200">{l.action}</div>
                  <div className="text-[10px] text-slate-400">
                    Target: {l.target} {l.reason && `• Reason: ${l.reason}`}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    l.severity === 'critical' ? 'bg-rose-500/20 text-rose-300' : l.severity === 'warning' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/15 text-blue-300'
                  }`}>
                    {l.severity}
                  </span>
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">No audit entries match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
