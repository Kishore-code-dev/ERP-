import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Plus,
  Lock,
  Copy,
  Edit3,
  Power,
  Users,
  History,
  X,
  Search,
  UserCog,
} from 'lucide-react';
import {
  PermissionAction,
  SARole,
  SAUser,
  SuperAdminSection,
  SuperAdminState,
  UserPermissionOverride,
} from '../types';
import {
  PERMISSION_MODULES,
  canTogglePermission,
  detectPermissionConflicts,
} from '../security';
import {
  ALL_12_PERMISSION_ACTIONS,
  UAM_MODULE_HIERARCHY,
  computeEffectivePermission,
} from '../uamLogic';
import { GovPermConfigPanel } from '../../govAuthority/GovPermConfigPanel';
import { McPermConfigPanel } from '../../mainContractor/McPermConfigPanel';
import { SubPermConfigPanel } from '../../subcontractor/SubPermConfigPanel';
import { RmPermConfigPanel } from '../../regionalManager/RmPermConfigPanel';
import { DmPermConfigPanel } from '../../districtManager/DmPermConfigPanel';
import { SmPermConfigPanel } from '../../schoolPortal/SmPermConfigPanel';
import { WmPermConfigPanel } from '../../warehousePortal/WmPermConfigPanel';
import { FePermConfigPanel } from '../../fieldEngineer/FePermConfigPanel';
import { MaintPermConfigPanel } from '../../maintenance/MaintPermConfigPanel';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onCreateRole: (name: string, code: string, description: string, responsibilities?: string) => void;
  onUpdateRole: (role: SARole, changeNote: string) => void;
  onDuplicateRole: (sourceRoleId: string, newName: string, newCode: string) => void;
  onToggleRoleEnabled: (roleId: string, enabled: boolean) => void;
  onTogglePermission: (roleId: string, module: string, action: PermissionAction) => void;
  onAssignRole: (userId: string, roleId: string) => void;
  onAddUserOverride: (userId: string, override: UserPermissionOverride) => string | null;
  onRemoveUserOverride: (userId: string, overrideId: string) => void;
  onGovPermAudit: (action: string, target: string) => void;
}

export const RolePermissionView: React.FC<Props> = ({
  state,
  section,
  onCreateRole,
  onUpdateRole,
  onDuplicateRole,
  onToggleRoleEnabled,
  onTogglePermission,
  onAssignRole,
  onAddUserOverride,
  onRemoveUserOverride,
  onGovPermAudit,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState(state.roles[0].id);
  const [matrixMode, setMatrixMode] = useState<'role' | 'user-override' | 'preview'>('role');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('all');
  const [selectedSubModule, setSelectedSubModule] = useState<string>('');
  const [selectedUserId, setSelectedUserId] = useState(state.users[1]?.id || state.users[0].id);

  // Override form state
  const [ovModule, setOvModule] = useState<string>('installation_records');
  const [ovAction, setOvAction] = useState<PermissionAction>('export');
  const [ovType, setOvType] = useState<'additional' | 'restricted' | 'temporary'>('additional');
  const [ovRecordScope, setOvRecordScope] = useState<'ALL' | 'OWN' | 'TEAM' | 'UNIT'>('UNIT');
  const [ovGeoScope, setOvGeoScope] = useState('Assigned Zone');
  const [ovProjectScope, setOvProjectScope] = useState('ENIL-TN-P1');
  const [ovExpiry, setOvExpiry] = useState('2027-03-31');
  const [ovReason, setOvReason] = useState('');
  const [ovMsg, setOvMsg] = useState<string | null>(null);

  // Role management state
  const [roleSearch, setRoleSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'system' | 'custom' | 'future'>('all');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRoleResp, setNewRoleResp] = useState('');
  const [editingRole, setEditingRole] = useState<SARole | null>(null);
  const [dupRole, setDupRole] = useState<SARole | null>(null);
  const [dupName, setDupName] = useState('');
  const [dupCode, setDupCode] = useState('');
  const [inspectRole, setInspectRole] = useState<SARole | null>(null);
  const [guardMsg, setGuardMsg] = useState<string | null>(null);

  const selectedRole: SARole = state.roles.find((r) => r.id === selectedRoleId) || state.roles[0];
  const selectedUser: SAUser = state.users.find((u) => u.id === selectedUserId) || state.users[0];
  const selectedUserRole: SARole = state.roles.find((r) => r.id === selectedUser.roleId) || state.roles[0];
  const conflicts = detectPermissionConflicts(selectedRole);

  const visibleModules = useMemo(() => {
    if (selectedModuleFilter === 'all') return PERMISSION_MODULES;
    return PERMISSION_MODULES.filter((m) => m === selectedModuleFilter);
  }, [selectedModuleFilter]);

  const currentHierarchy = UAM_MODULE_HIERARCHY.find((h) => h.id === selectedModuleFilter);

  const handleToggle = (mod: string, action: PermissionAction) => {
    const check = canTogglePermission(selectedRole.code, mod, action);
    if (!check.allowed) {
      setGuardMsg(check.reason || 'Action blocked by security policy.');
      return;
    }
    setGuardMsg(null);
    onTogglePermission(selectedRole.id, mod, action);
  };

  // --- Role Assignments Section ---
  if (section === 'roles-assignments') {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white">Role Assignments</h2>
          <p className="text-xs text-slate-400">Reassign any of the {state.roles.length} ENIL roles across users; changes are permanently logged.</p>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
              <tr>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Assigned Role</th>
                <th className="py-2.5 px-3">Business Approver?</th>
                <th className="py-2.5 px-3">Overrides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.users.map((u) => {
                const role = state.roles.find((r) => r.id === u.roleId);
                return (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{u.empId}</div>
                    </td>
                    <td className="py-2.5 px-3 uppercase text-[10px] font-bold">{u.status}</td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Assign role for ${u.name}`}
                        value={u.roleId}
                        onChange={(e) => onAssignRole(u.id, e.target.value)}
                        className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs"
                      >
                        {state.roles.map((r) => (
                          <option key={r.id} value={r.id} disabled={r.enabled === false}>
                            {r.name}{r.enabled === false ? ' (Disabled)' : ''}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${role?.isBusinessApprover ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                        {role?.isBusinessApprover ? 'Yes (Authorised)' : 'No'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-cyan-300">
                      {u.permissionOverrides?.length || 0} active
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // --- Role Management Section (All 22+ Roles) ---
  if (section === 'roles-manage') {
    const filteredRoles = state.roles.filter((r) => {
      const q = roleSearch.trim().toLowerCase();
      const matchQ = !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      const matchType =
        roleFilter === 'all' ||
        (roleFilter === 'system' && r.isSystem) ||
        (roleFilter === 'custom' && r.isCustom && !r.isFutureRole) ||
        (roleFilter === 'future' && r.isFutureRole);
      return matchQ && matchType;
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">Role Management ({state.roles.length} Roles)</h2>
            <p className="text-xs text-slate-400">
              All 22 ENIL enterprise roles plus custom roles. Duplicate, edit, enable/disable custom roles & review history.
            </p>
          </div>
          <div className="flex gap-1.5 text-[11px]">
            {(['all', 'system', 'custom', 'future'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setRoleFilter(t)}
                className={`px-2.5 py-1 rounded-lg capitalize font-semibold border ${roleFilter === t ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-900 text-slate-300 border-slate-800'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Create Custom Role Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newRoleName.trim() || !newRoleCode.trim()) return;
            onCreateRole(newRoleName.trim(), newRoleCode.trim().toUpperCase(), newRoleDesc.trim(), newRoleResp.trim());
            setNewRoleName(''); setNewRoleCode(''); setNewRoleDesc(''); setNewRoleResp('');
          }}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs"
        >
          <input required value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="New Custom Role Name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input required value={newRoleCode} onChange={(e) => setNewRoleCode(e.target.value.toUpperCase())} placeholder="Code (e.g. ZONAL_QA)" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <input value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} placeholder="Description" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input value={newRoleResp} onChange={(e) => setNewRoleResp(e.target.value)} placeholder="Key Responsibilities" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Create Role
          </button>
        </form>

        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={roleSearch} onChange={(e) => setRoleSearch(e.target.value)} placeholder="Search roles by name or code..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredRoles.map((r) => {
            const c = detectPermissionConflicts(r);
            const assignedCount = state.users.filter((u) => u.roleId === r.id).length;
            const disabled = r.enabled === false;
            return (
              <div key={r.id} className={`p-4 rounded-xl bg-slate-900 border ${disabled ? 'border-slate-800/60 opacity-80' : 'border-slate-800'} flex flex-col justify-between gap-3`}>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white text-sm leading-snug">{r.name}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono text-blue-300">{r.code}</span>
                        {r.isFutureRole && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">FUTURE ROLE</span>}
                        {r.isCustom && !r.isFutureRole && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">CUSTOM</span>}
                        {disabled && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">DISABLED</span>}
                      </div>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${c.length === 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {c.length === 0 ? 'Clean' : `${c.length} Warn`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{r.description}</p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Users className="w-3 h-3 text-blue-400" />
                    <span>{assignedCount} assigned user(s)</span>
                    <span>•</span>
                    <span>{r.isBusinessApprover ? 'Approver' : 'Standard'}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-800">
                  <button onClick={() => setInspectRole(r)} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200 flex items-center gap-1">
                    <History className="w-3 h-3" /> Details
                  </button>
                  <button onClick={() => setEditingRole({ ...r })} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-blue-300 flex items-center gap-1">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => { setDupRole(r); setDupName(`${r.name} Copy`); setDupCode(`${r.code}_COPY`); }} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-cyan-300 flex items-center gap-1">
                    <Copy className="w-3 h-3" /> Duplicate
                  </button>
                  {(r.isCustom || r.isFutureRole) && (
                    <button
                      onClick={() => onToggleRoleEnabled(r.id, disabled)}
                      className={`px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 ${disabled ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30' : 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30'}`}
                    >
                      <Power className="w-3 h-3" /> {disabled ? 'Enable' : 'Disable'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Edit Role Modal */}
        {editingRole && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Edit Role: {editingRole.code}</h3>
                <button onClick={() => setEditingRole(null)}><X className="w-4 h-4 text-slate-400" /></button>
              </div>
              <input value={editingRole.name} onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <textarea rows={3} value={editingRole.description} onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })} placeholder="Role description" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <textarea rows={2} value={editingRole.responsibilities || ''} onChange={(e) => setEditingRole({ ...editingRole, responsibilities: e.target.value })} placeholder="Key responsibilities" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingRole(null)} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">Cancel</button>
                <button onClick={() => { onUpdateRole(editingRole, `Updated description/responsibilities for ${editingRole.name}`); setEditingRole(null); }} className="px-4 py-1.5 rounded-lg bg-blue-600 text-white font-bold">Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Duplicate Role Modal */}
        {dupRole && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Duplicate Role: {dupRole.name}</h3>
                <button onClick={() => setDupRole(null)}><X className="w-4 h-4 text-slate-400" /></button>
              </div>
              <input value={dupName} onChange={(e) => setDupName(e.target.value)} placeholder="New Role Name" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <input value={dupCode} onChange={(e) => setDupCode(e.target.value.toUpperCase())} placeholder="NEW_CODE" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setDupRole(null)} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">Cancel</button>
                <button onClick={() => { onDuplicateRole(dupRole.id, dupName, dupCode); setDupRole(null); }} className="px-4 py-1.5 rounded-lg bg-cyan-600 text-white font-bold">Duplicate Role</button>
              </div>
            </div>
          </div>
        )}

        {/* Role Details, Assigned Users & History Modal */}
        {inspectRole && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-sm font-bold text-white">{inspectRole.name}</h3>
                  <span className="text-[10px] font-mono text-blue-300">{inspectRole.code}</span>
                </div>
                <button onClick={() => setInspectRole(null)}><X className="w-4 h-4 text-slate-400" /></button>
              </div>
              {inspectRole.responsibilities && (
                <div className="p-2.5 rounded-lg bg-slate-800/50 text-slate-300"><strong className="text-white block mb-0.5">Responsibilities:</strong>{inspectRole.responsibilities}</div>
              )}
              <div>
                <h4 className="font-bold text-slate-300 uppercase text-[10px] mb-1.5">Assigned Users</h4>
                <div className="flex flex-wrap gap-1.5">
                  {state.users.filter((u) => u.roleId === inspectRole.id).map((u) => (
                    <span key={u.id} className="px-2 py-0.5 rounded bg-slate-800 text-white">{u.name} ({u.empId})</span>
                  ))}
                  {state.users.filter((u) => u.roleId === inspectRole.id).length === 0 && <span className="text-slate-500">No users currently assigned.</span>}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-slate-300 uppercase text-[10px] mb-1.5">Role Modification History</h4>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {(inspectRole.modificationHistory || []).map((mh) => (
                    <div key={mh.id} className="p-2 rounded bg-slate-800/60 flex justify-between gap-2">
                      <span className="text-slate-200">{mh.change} <span className="text-slate-400">({mh.actor})</span></span>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">{mh.time}</span>
                    </div>
                  ))}
                  {(inspectRole.modificationHistory || []).length === 0 && <span className="text-slate-500">Base system role — no modifications recorded.</span>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Interactive 12-Action Permission Matrix + Individual User Overrides + Effective Preview ---
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <span>12-Action Permission Matrix & Effective Access</span>
          </h2>
          <p className="text-xs text-slate-400">
            Module → Submodule → Page → Action → Record / Geo / Project scope. Audit log edits & Super Admin business approvals strictly blocked.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {([
            ['role', 'Role Matrix (12 Actions)'],
            ['user-override', 'Individual Overrides'],
            ['preview', 'Effective Preview'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMatrixMode(id)}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors ${matrixMode === id ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Role Matrix Mode */}
      {matrixMode === 'role' && (
        <>
          <div className="flex flex-wrap items-center gap-2.5 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
            <select aria-label="Select role for permission matrix" value={selectedRole.id} onChange={(e) => { setSelectedRoleId(e.target.value); setGuardMsg(null); }} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold">
              {state.roles.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
            </select>
            <select aria-label="Filter module" value={selectedModuleFilter} onChange={(e) => { setSelectedModuleFilter(e.target.value); setSelectedSubModule(''); }} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Modules ({PERMISSION_MODULES.length})</option>
              {UAM_MODULE_HIERARCHY.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            {currentHierarchy && (
              <select aria-label="Filter submodule" value={selectedSubModule} onChange={(e) => setSelectedSubModule(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300">
                <option value="">All Submodules</option>
                {currentHierarchy.subModules.map((sm) => <option key={sm.id} value={sm.id}>{sm.label} ({sm.pages.join(', ')})</option>)}
              </select>
            )}
          </div>

          {guardMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-400 shrink-0" /><span>{guardMsg}</span>
            </div>
          )}
          {conflicts.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-amber-400" /> Conflicting Permissions Detected</div>
              {conflicts.map((msg, i) => <div key={i}>• {msg}</div>)}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-800/80 text-[9px] uppercase font-bold text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-2.5 px-3 sticky left-0 bg-slate-800">Module</th>
                  {ALL_12_PERMISSION_ACTIONS.map((a) => (
                    <th key={a} className="py-2.5 px-2 text-center whitespace-nowrap">{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleModules.map((mod) => (
                  <tr key={mod} className="hover:bg-slate-800/30">
                    <td className="py-2 px-3 font-medium text-slate-200 capitalize whitespace-nowrap sticky left-0 bg-slate-900">{mod.replace(/_/g, ' ')}</td>
                    {ALL_12_PERMISSION_ACTIONS.map((act) => {
                      const checked = !!selectedRole.permissions[mod]?.[act];
                      const rule = canTogglePermission(selectedRole.code, mod, act);
                      return (
                        <td key={act} className="py-2 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggle(mod, act)}
                            title={rule.allowed ? `Toggle ${act} on ${mod}` : rule.reason}
                            aria-label={`${mod} ${act} ${checked ? 'enabled' : 'disabled'}`}
                            className={`w-6 h-6 rounded border text-[10px] font-bold transition-colors ${
                              !rule.allowed
                                ? 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                                : checked
                                ? 'bg-blue-600 border-blue-500 text-white'
                                : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'
                            }`}
                          >
                            {!rule.allowed ? '—' : checked ? '✓' : ''}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Individual User Overrides Mode */}
      {matrixMode === 'user-override' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white flex items-center gap-2"><UserCog className="w-4 h-4 text-cyan-400" /> Grant Individual / Temporary / Restricted Permission</div>
              <select value={selectedUser.id} onChange={(e) => setSelectedUserId(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold">
                {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.empId})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <select value={ovModule} onChange={(e) => setOvModule(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {PERMISSION_MODULES.map((m) => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
              </select>
              <select value={ovAction} onChange={(e) => setOvAction(e.target.value as PermissionAction)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {ALL_12_PERMISSION_ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              <select value={ovType} onChange={(e) => setOvType(e.target.value as any)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="additional">Additional Grant</option>
                <option value="temporary">Temporary Grant (Expiring)</option>
                <option value="restricted">Explicit Restriction (Deny)</option>
              </select>
              <select value={ovRecordScope} onChange={(e) => setOvRecordScope(e.target.value as any)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="UNIT">Record Scope: Unit</option>
                <option value="OWN">Record Scope: Own</option>
                <option value="TEAM">Record Scope: Team</option>
                <option value="ALL">Record Scope: All</option>
              </select>
              <input value={ovGeoScope} onChange={(e) => setOvGeoScope(e.target.value)} placeholder="Geo Scope (e.g. Madurai)" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <input value={ovProjectScope} onChange={(e) => setOvProjectScope(e.target.value)} placeholder="Project Scope" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              {ovType === 'temporary' && (
                <input type="date" value={ovExpiry} onChange={(e) => setOvExpiry(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              )}
              <input value={ovReason} onChange={(e) => setOvReason(e.target.value)} placeholder="Mandatory justification *" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white md:col-span-2" />
            </div>
            {ovMsg && <div className="text-[11px] font-semibold text-amber-300">{ovMsg}</div>}
            <div className="flex justify-end">
              <button
                onClick={() => {
                  const err = onAddUserOverride(selectedUser.id, {
                    id: `ov-${Date.now()}`,
                    module: ovModule,
                    action: ovAction,
                    grantType: ovType,
                    recordScope: ovRecordScope,
                    geoScope: ovGeoScope,
                    projectScope: ovProjectScope,
                    expiresAt: ovType === 'temporary' ? ovExpiry : undefined,
                    reason: ovReason.trim(),
                    grantedBy: state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin',
                    grantedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  });
                  setOvMsg(err || `Saved ${ovType} override on ${ovModule}.${ovAction} for ${selectedUser.name}.`);
                  if (!err) setOvReason('');
                }}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
              >
                Apply Override & Log
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <h4 className="font-bold text-white">Active Overrides for {selectedUser.name} ({selectedUser.permissionOverrides?.length || 0})</h4>
            {(selectedUser.permissionOverrides || []).map((ov) => (
              <div key={ov.id} className="p-2.5 rounded-lg bg-slate-800/60 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded mr-2 ${ov.grantType === 'restricted' ? 'bg-rose-500/20 text-rose-300' : ov.grantType === 'temporary' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{ov.grantType}</span>
                  <strong className="text-white font-mono">{ov.module}.{ov.action}</strong>
                  <span className="text-slate-400 ml-2">[{ov.recordScope} • {ov.geoScope} • {ov.projectScope}]{ov.expiresAt ? ` • exp ${ov.expiresAt}` : ''} — {ov.reason}</span>
                </div>
                <button onClick={() => onRemoveUserOverride(selectedUser.id, ov.id)} className="text-[10px] text-rose-300 hover:text-rose-200 font-semibold">Revoke</button>
              </div>
            ))}
            {(selectedUser.permissionOverrides || []).length === 0 && <p className="text-slate-500">No individual overrides configured. User inherits default role permissions.</p>}
          </div>
        </div>
      )}

      {/* Effective Permission Preview Mode */}
      {matrixMode === 'preview' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
            <div>
              <strong className="text-white">Effective Access Preview:</strong>{' '}
              <span className="text-slate-300">{selectedUser.name} • Base Role: <strong className="text-blue-300">{selectedUserRole.name}</strong></span>
            </div>
            <select value={selectedUser.id} onChange={(e) => setSelectedUserId(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-800/80 text-[9px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-2 px-3">Module</th>
                  {ALL_12_PERMISSION_ACTIONS.map((a) => <th key={a} className="py-2 px-1.5 text-center">{a}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {PERMISSION_MODULES.map((mod) => (
                  <tr key={mod}>
                    <td className="py-2 px-3 font-medium text-slate-200 capitalize">{mod.replace(/_/g, ' ')}</td>
                    {ALL_12_PERMISSION_ACTIONS.map((act) => {
                      const eff = computeEffectivePermission(selectedUserRole, selectedUser.permissionOverrides, mod, act);
                      const cls =
                        eff.source === 'policy-blocked' ? 'bg-slate-950 text-slate-600' :
                        eff.source === 'restricted' ? 'bg-rose-500/20 text-rose-300' :
                        eff.source === 'temporary' ? 'bg-amber-500/20 text-amber-300' :
                        eff.source === 'additional' ? 'bg-emerald-500/20 text-emerald-300' :
                        eff.allowed ? 'bg-blue-600/30 text-blue-200' : 'text-slate-600';
                      return (
                        <td key={act} className="py-1.5 px-1 text-center">
                          <span title={eff.source} className={`inline-block w-6 py-0.5 rounded font-bold ${cls}`}>
                            {eff.source === 'policy-blocked' ? '🔒' : eff.allowed ? '✓' : '·'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 text-[10px] text-slate-400">
            <span><strong className="text-blue-300">Blue:</strong> Role Default</span>
            <span><strong className="text-emerald-300">Green:</strong> Additional Override</span>
            <span><strong className="text-amber-300">Amber:</strong> Temporary Override</span>
            <span><strong className="text-rose-300">Red:</strong> Restricted Override</span>
            <span>🔒 Policy Blocked</span>
          </div>
        </div>
      )}

      {/* Existing Live Portal Permission Config Panels */}
      <GovPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <McPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <SubPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <RmPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <DmPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <SmPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <WmPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <FePermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
      <MaintPermConfigPanel changedBy={`${state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin'} (SUPER_ADMIN)`} onAuditLog={onGovPermAudit} />
    </div>
  );
};
