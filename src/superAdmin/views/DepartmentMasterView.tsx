import React, { useMemo, useState } from 'react';
import {
  Building2,
  LayoutDashboard,
  List,
  Plus,
  Users,
  ShieldCheck,
  FileBarChart2,
  History,
  Search,
  ArrowUpDown,
  Eye,
  Edit3,
  Power,
  Trash2,
  Download,
  X,
  Lock,
  AlertTriangle,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  UserX,
} from 'lucide-react';
import { Department, SuperAdminState } from '../types';
import {
  DEPARTMENT_CATEGORIES,
  DeptReportType,
  buildDepartmentReportCsv,
  canDeleteDepartment,
  computeDepartmentDashboard,
  filterSortPaginateDepartments,
  validateDepartmentInput,
} from '../departmentLogic';

type DeptTab = 'dashboard' | 'directory' | 'register' | 'employees' | 'roles' | 'reports' | 'audit';

interface Props {
  state: SuperAdminState;
  onAddDepartment: (d: Department) => void;
  onUpdateDepartment: (d: Department, note: string) => void;
  onToggleDepartmentStatus: (deptId: string, nextEnabled: boolean, reason: string) => void;
  onDeleteDepartment: (deptId: string) => string | null;
  onTransferEmployee: (userId: string, toDeptId: string, reason: string) => string | null;
  onAssignDeptHead: (deptId: string, userId: string) => void;
  onSaveDeptRoleMapping: (deptId: string, roleIds: string[], responsibilities: Record<string, string>, accessScope: string) => void;
}

export const DepartmentMasterView: React.FC<Props> = ({
  state,
  onAddDepartment,
  onUpdateDepartment,
  onToggleDepartmentStatus,
  onDeleteDepartment,
  onTransferEmployee,
  onAssignDeptHead,
  onSaveDeptRoleMapping,
}) => {
  const [tab, setTab] = useState<DeptTab>('dashboard');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Directory filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [missingHeadOnly, setMissingHeadOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'employeeCount' | 'createdAt' | 'updatedAt'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  // Modals
  const [detailDept, setDetailDept] = useState<Department | null>(null);
  const [statusModal, setStatusModal] = useState<{ dept: Department; nextEnabled: boolean } | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [deleteModal, setDeleteModal] = useState<Department | null>(null);

  // Registration / Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState('');
  const [fCode, setFCode] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fCat, setFCat] = useState<string>(DEPARTMENT_CATEGORIES[0]);
  const [fParent, setFParent] = useState('');
  const [fHeadUserId, setFHeadUserId] = useState('');
  const [fRespMgr, setFRespMgr] = useState('');
  const [fZoneIds, setFZoneIds] = useState<string[]>(['z-north']);
  const [fDistrictIds, setFDistrictIds] = useState<string[]>([]);
  const [fEmail, setFEmail] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fLocation, setFLocation] = useState('');
  const [fCreatedAt, setFCreatedAt] = useState(new Date().toISOString().slice(0, 10));
  const [fEnabled, setFEnabled] = useState(true);

  // Employee mapping state
  const [mapDeptId, setMapDeptId] = useState(state.departments[0]?.id || '');
  const [trUserId, setTrUserId] = useState(state.users[1]?.id || state.users[0]?.id || '');
  const [trTargetDeptId, setTrTargetDeptId] = useState(state.departments[1]?.id || state.departments[0]?.id || '');
  const [trReason, setTrReason] = useState('');

  // Role mapping state
  const [rmDeptId, setRmDeptId] = useState(state.departments[0]?.id || '');
  const rmDept = state.departments.find((d) => d.id === rmDeptId) || state.departments[0];
  const [rmScopeDraft, setRmScopeDraft] = useState(rmDept?.accessScope || '');
  const [rmRespDraft, setRmRespDraft] = useState<Record<string, string>>(rmDept?.roleResponsibilities || {});

  const [activeReport, setActiveReport] = useState<DeptReportType>('employee_count');

  const dash = useMemo(
    () => computeDepartmentDashboard(state.departments, state.users),
    [state.departments, state.users]
  );

  const paged = useMemo(
    () =>
      filterSortPaginateDepartments(state.departments, state.users, {
        search,
        status: statusFilter,
        category: categoryFilter,
        zoneId: zoneFilter,
        missingHeadOnly,
        sortBy,
        sortDir,
        page,
        pageSize: 5,
      }),
    [state.departments, state.users, search, statusFilter, categoryFilter, zoneFilter, missingHeadOnly, sortBy, sortDir, page]
  );

  const transfers = state.departmentTransfers || [];
  const deptName = (id?: string) => (id ? state.departments.find((d) => d.id === id)?.name || id : '— (Top Level)');

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast((cur) => (cur?.text === text ? null : cur)), 4500);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFName('');
    setFCode('');
    setFDesc('');
    setFCat(DEPARTMENT_CATEGORIES[0]);
    setFParent('');
    setFHeadUserId('');
    setFRespMgr('');
    setFZoneIds([state.zones[0]?.id || 'ALL']);
    setFDistrictIds([]);
    setFEmail('');
    setFPhone('');
    setFLocation('');
    setFCreatedAt(new Date().toISOString().slice(0, 10));
    setFEnabled(true);
    setTab('register');
  };

  const openEditForm = (d: Department) => {
    setEditingId(d.id);
    setFName(d.name);
    setFCode(d.code);
    setFDesc(d.description || '');
    setFCat(d.category || DEPARTMENT_CATEGORIES[0]);
    setFParent(d.parentDepartmentId || '');
    setFHeadUserId(d.headUserId || '');
    setFRespMgr(d.responsibleManager || '');
    setFZoneIds(d.zoneIds?.length ? d.zoneIds : ['ALL']);
    setFDistrictIds(d.districtIds || []);
    setFEmail(d.contactEmail || '');
    setFPhone(d.contactPhone || '');
    setFLocation(d.location || '');
    setFCreatedAt(d.createdAt || new Date().toISOString().slice(0, 10));
    setFEnabled(d.enabled !== false);
    setTab('register');
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDepartmentInput(
      { name: fName, code: fCode, parentDepartmentId: fParent || undefined },
      state.departments,
      editingId || undefined
    );
    if (!check.valid) {
      notify('err', check.error || 'Invalid department details.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const headUser = state.users.find((u) => u.id === fHeadUserId);
    const existing = editingId ? state.departments.find((d) => d.id === editingId) : undefined;

    const payload: Department = {
      ...(existing || {}),
      id: editingId || `dep-${Date.now()}`,
      code: fCode.trim().toUpperCase(),
      name: fName.trim(),
      description: fDesc.trim(),
      category: fCat,
      parentDepartmentId: fParent || undefined,
      head: headUser ? headUser.name : existing?.head || '',
      headUserId: fHeadUserId || undefined,
      responsibleManager: fRespMgr.trim() || headUser?.name || 'Unassigned',
      zoneIds: fZoneIds,
      districtIds: fDistrictIds,
      contactEmail: fEmail.trim(),
      contactPhone: fPhone.trim(),
      location: fLocation.trim(),
      createdAt: fCreatedAt || today,
      updatedAt: today,
      enabled: fEnabled,
      roleIds: existing?.roleIds || [],
      roleResponsibilities: existing?.roleResponsibilities || {},
      accessScope: existing?.accessScope || 'Assigned Zone & District Only',
      operationalRecordsCount: existing?.operationalRecordsCount || 0,
      activityLog: [
        {
          id: `da-${Date.now()}`,
          time: nowTime,
          actor: state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin',
          action: editingId ? 'Updated department profile & hierarchy details' : 'Registered new department',
        },
        ...(existing?.activityLog || []),
      ],
    };

    if (editingId) {
      onUpdateDepartment(payload, `Updated department ${payload.name} (${payload.code})`);
      notify('ok', `Updated department "${payload.name}".`);
    } else {
      onAddDepartment(payload);
      notify('ok', `Registered department "${payload.name}" (${payload.code}).`);
    }
    setTab('directory');
  };

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const downloadReport = (type: DeptReportType) => {
    const csv = buildDepartmentReportCsv(type, state.departments, state.users, state.roles, state.designations, transfers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil-dept-${type}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deptAuditLogs = state.auditLogs.filter(
    (l) =>
      l.module.toLowerCase().includes('department') ||
      l.action.toLowerCase().includes('department') ||
      l.module === 'Organisation Hierarchy'
  );

  const tabs: { id: DeptTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'directory', label: 'Directory', icon: <List className="w-3.5 h-3.5" /> },
    { id: 'register', label: editingId ? 'Edit Dept' : 'Register Dept', icon: <Plus className="w-3.5 h-3.5" /> },
    { id: 'employees', label: 'Employees & Transfers', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'roles', label: 'Role Mapping', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-3.5 h-3.5" /> },
    { id: 'audit', label: 'Audit & History', icon: <History className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-400" />
            <span>Department Master</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {state.departments.length} Units
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Centralised department governance across ENIL regions, districts, employees, designations & role mappings.
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Register Department
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              tab === t.id
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {toast && (
        <div className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${toast.type === 'ok' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/15 border-rose-500/30 text-rose-300'}`}>
          <span>{toast.text}</span>
          <button onClick={() => setToast(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Total Departments</div>
              <div className="text-2xl font-mono font-bold text-white mt-1">{dash.total}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Active</div>
              <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{dash.active}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Inactive</div>
              <div className="text-2xl font-mono font-bold text-slate-300 mt-1">{dash.inactive}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Employees Assigned</div>
              <div className="text-2xl font-mono font-bold text-cyan-400 mt-1">{dash.totalEmployees}</div>
            </div>
            <button
              onClick={() => { setMissingHeadOnly(true); setTab('directory'); }}
              className="text-left p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 hover:border-amber-400/60"
            >
              <div className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1"><UserX className="w-3.5 h-3.5" /> Without Head</div>
              <div className="text-2xl font-mono font-bold text-amber-300 mt-1">{dash.withoutHead}</div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-white">Recently Created Departments</h3>
              {dash.recentlyCreated.map((d) => (
                <div key={d.id} className="p-2.5 rounded-lg bg-slate-800/50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">{d.name} <span className="font-mono text-[10px] text-blue-300">({d.code})</span></div>
                    <div className="text-[10px] text-slate-400">{d.category} • {d.location || 'HQ'}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{d.createdAt}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-white">Recently Modified Departments</h3>
              {dash.recentlyModified.map((d) => (
                <div key={d.id} className="p-2.5 rounded-lg bg-slate-800/50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">{d.name} <span className={`text-[9px] ml-1 px-1.5 py-0.5 rounded font-bold uppercase ${d.enabled === false ? 'bg-slate-700 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{d.enabled === false ? 'Inactive' : 'Active'}</span></div>
                    <div className="text-[10px] text-slate-400">Head: {d.head || 'Unassigned'} • {state.users.filter((u) => u.departmentId === d.id).length} staff</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{d.updatedAt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. DIRECTORY */}
      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, code, head..." className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
            <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Categories</option>
              {DEPARTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as any); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select value={zoneFilter} onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Regions / Zones</option>
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
            <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer">
              <input type="checkbox" checked={missingHeadOnly} onChange={(e) => { setMissingHeadOnly(e.target.checked); setPage(1); }} />
              <span>Missing Head Only</span>
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('code')}><span className="inline-flex items-center gap-1">Code & Department <ArrowUpDown className="w-3 h-3" /></span></th>
                  <th className="py-2.5 px-3">Department Head</th>
                  <th className="py-2.5 px-3">Location / Scope</th>
                  <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('employeeCount')}><span className="inline-flex items-center gap-1">Staff <ArrowUpDown className="w-3 h-3" /></span></th>
                  <th className="py-2.5 px-3">Desig.</th>
                  <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('updatedAt')}><span className="inline-flex items-center gap-1">Updated <ArrowUpDown className="w-3 h-3" /></span></th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {paged.rows.map((d) => {
                  const empCount = state.users.filter((u) => u.departmentId === d.id).length;
                  const desigCount = state.designations.filter((dg) => dg.departmentId === d.id).length;
                  const active = d.enabled !== false;
                  return (
                    <tr key={d.id} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-white">{d.name}</div>
                        <div className="text-[10px] font-mono text-blue-300">{d.code} • <span className="text-slate-400 font-sans">{d.category}</span></div>
                      </td>
                      <td className="py-2.5 px-3">
                        {d.head && d.head !== 'Unassigned' ? d.head : <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">Unassigned</span>}
                      </td>
                      <td className="py-2.5 px-3 text-[11px]">
                        <div className="text-slate-200">{d.location || 'Chennai HQ'}</div>
                        <div className="text-[10px] text-cyan-300 font-mono">{(d.zoneIds || []).includes('ALL') ? 'ALL ZONES' : `${(d.zoneIds || []).length} Zone(s)`}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-white">{empCount}</td>
                      <td className="py-2.5 px-3 font-mono">{desigCount}</td>
                      <td className="py-2.5 px-3 font-mono text-[10px] text-slate-400">{d.updatedAt || '—'}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>
                          {active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setDetailDept(d)} title="View details" className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"><Eye className="w-3.5 h-3.5" /></button>
                          <button onClick={() => openEditForm(d)} title="Edit department" className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => { setStatusModal({ dept: d, nextEnabled: !active }); setStatusReason(''); }} title={active ? 'Deactivate' : 'Activate'} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300"><Power className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setDeleteModal(d)} title="Delete (protected)" className="p-1.5 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-300"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {paged.rows.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-slate-500">No departments match the current filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Showing {paged.rows.length} of {paged.totalFiltered} department(s) • Page {paged.page} / {paged.totalPages}</span>
            <div className="flex items-center gap-1.5">
              <button disabled={paged.page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 flex items-center gap-1"><ChevronLeft className="w-3.5 h-3.5" /> Prev</button>
              <button disabled={paged.page >= paged.totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 flex items-center gap-1">Next <ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REGISTRATION / EDIT FORM */}
      {tab === 'register' && (
        <form onSubmit={handleSubmitForm} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="md:col-span-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-bold text-white">{editingId ? `Edit Department: ${fName}` : 'Department Registration'}</h3>
            <button type="button" onClick={() => setTab('directory')} className="text-slate-400 hover:text-white">Cancel</button>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Department Name *</label>
            <input required value={fName} onChange={(e) => setFName(e.target.value)} placeholder="e.g. Procurement & Contracts" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Unique Department Code *</label>
            <input required value={fCode} onChange={(e) => setFCode(e.target.value.toUpperCase())} placeholder="e.g. DEP-PRC" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Department Category</label>
            <select value={fCat} onChange={(e) => setFCat(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {DEPARTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-slate-300 font-semibold mb-1">Description</label>
            <input value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="Department mandate & operational scope" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Parent Department (Hierarchy)</label>
            <select value={fParent} onChange={(e) => setFParent(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="">None (Top-Level Department)</option>
              {state.departments.filter((d) => d.id !== editingId).map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Department Head</label>
            <select value={fHeadUserId} onChange={(e) => setFHeadUserId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="">Unassigned</option>
              {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.empId})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Responsible Manager</label>
            <input value={fRespMgr} onChange={(e) => setFRespMgr(e.target.value)} placeholder="Manager name" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Status</label>
            <select value={fEnabled ? 'active' : 'inactive'} onChange={(e) => setFEnabled(e.target.value === 'active')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Contact Email</label>
            <input type="email" value={fEmail} onChange={(e) => setFEmail(e.target.value)} placeholder="dept@enilsolar.org" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Contact Number</label>
            <input value={fPhone} onChange={(e) => setFPhone(e.target.value)} placeholder="+91 44 xxxx xxxx" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Department Location</label>
            <input value={fLocation} onChange={(e) => setFLocation(e.target.value)} placeholder="e.g. Chennai HQ — Floor 3" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Creation Date</label>
            <input type="date" value={fCreatedAt} onChange={(e) => setFCreatedAt(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-slate-300 font-semibold mb-1">Region / Zone Association</label>
            <div className="flex flex-wrap gap-2">
              {[{ id: 'ALL', name: 'All Zones' }, ...state.zones].map((z) => {
                const checked = fZoneIds.includes(z.id);
                return (
                  <button
                    type="button"
                    key={z.id}
                    onClick={() => {
                      if (z.id === 'ALL') setFZoneIds(['ALL']);
                      else setFZoneIds((prev) => {
                        const clean = prev.filter((x) => x !== 'ALL');
                        return clean.includes(z.id) ? clean.filter((x) => x !== z.id) : [...clean, z.id];
                      });
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${checked ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-300 border-slate-700'}`}
                  >
                    {z.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-3 flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">
              {editingId ? 'Save Department Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      )}

      {/* 4. EMPLOYEE MAPPING & TRANSFERS */}
      {tab === 'employees' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="font-bold text-white flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
              <span>Transfer Employee Between Departments</span>
              <span className="text-[10px] font-normal text-amber-300">(Never alters assigned role or approved permissions)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <select value={trUserId} onChange={(e) => setTrUserId(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} — {deptName(u.departmentId)}</option>)}
              </select>
              <select value={trTargetDeptId} onChange={(e) => setTrTargetDeptId(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
              </select>
              <input value={trReason} onChange={(e) => setTrReason(e.target.value)} placeholder="Mandatory transfer reason *" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <button
                onClick={() => {
                  const err = onTransferEmployee(trUserId, trTargetDeptId, trReason);
                  notify(err ? 'err' : 'ok', err || 'Employee transferred and logged to immutable audit trail.');
                  if (!err) setTrReason('');
                }}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
              >
                Transfer & Audit Log
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-white">Department-wise Employee Directory</h3>
              <div className="flex items-center gap-2">
                <select value={mapDeptId} onChange={(e) => setMapDeptId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name} ({state.users.filter((u) => u.departmentId === d.id).length})</option>)}
                </select>
                <select
                  aria-label="Assign department head"
                  value={state.departments.find((d) => d.id === mapDeptId)?.headUserId || ''}
                  onChange={(e) => { if (e.target.value) { onAssignDeptHead(mapDeptId, e.target.value); notify('ok', 'Department head updated & audited.'); } }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-amber-500/40 text-amber-200"
                >
                  <option value="">Assign Dept Head...</option>
                  {state.users.map((u) => <option key={u.id} value={u.id}>Head: {u.name}</option>)}
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                  <tr><th className="py-2 px-3">Employee</th><th className="py-2 px-3">Designation</th><th className="py-2 px-3">Assigned Role</th><th className="py-2 px-3">Locations</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {state.users.filter((u) => u.departmentId === mapDeptId).map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 px-3 font-semibold text-white">{u.name} <span className="font-mono text-[10px] text-slate-400">({u.empId})</span></td>
                      <td className="py-2 px-3">{state.designations.find((dg) => dg.id === u.designationId)?.name || '—'}</td>
                      <td className="py-2 px-3 text-blue-300">{state.roles.find((r) => r.id === u.roleId)?.name || '—'}</td>
                      <td className="py-2 px-3 font-mono text-[10px] text-cyan-300">{u.zoneIds.includes('ALL') ? 'Multi-Region (ALL)' : `${u.zoneIds.length}Z / ${u.districtIds.length}D`}</td>
                    </tr>
                  ))}
                  {state.users.filter((u) => u.departmentId === mapDeptId).length === 0 && (
                    <tr><td colSpan={4} className="py-5 text-center text-slate-500">No employees currently assigned to this department.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <h3 className="font-bold text-white">Employee Transfer History ({transfers.length})</h3>
            {transfers.length === 0 ? (
              <p className="text-slate-500">No department transfers logged yet.</p>
            ) : transfers.map((tr) => (
              <div key={tr.id} className="p-2.5 rounded-lg bg-slate-800/50 flex flex-wrap items-center justify-between gap-2">
                <span><strong className="text-white">{tr.userName}</strong> ({tr.empId}): <span className="text-slate-400">{deptName(tr.fromDepartmentId)}</span> → <strong className="text-cyan-300">{deptName(tr.toDepartmentId)}</strong> • {tr.reason}</span>
                <span className="font-mono text-[10px] text-slate-500">{tr.time} by {tr.actor}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. ROLE MAPPING */}
      {tab === 'roles' && rmDept && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span><strong>Security Boundary:</strong> Assigning a user or role to a department does <strong>not</strong> automatically grant permissions beyond the user's assigned role and approved access scope.</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={rmDept.id}
                onChange={(e) => {
                  const next = state.departments.find((d) => d.id === e.target.value);
                  setRmDeptId(e.target.value);
                  setRmScopeDraft(next?.accessScope || '');
                  setRmRespDraft(next?.roleResponsibilities || {});
                }}
                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold"
              >
                {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
              </select>
              <input value={rmScopeDraft} onChange={(e) => setRmScopeDraft(e.target.value)} placeholder="Department-level access scope" className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {state.roles.map((r) => {
                const mapped = (rmDept.roleIds || []).includes(r.id);
                const permSummary = Object.entries(r.permissions)
                  .filter(([, acts]) => Object.values(acts || {}).some(Boolean))
                  .slice(0, 3)
                  .map(([mod]) => mod.replace(/_/g, ' '))
                  .join(', ');
                return (
                  <div key={r.id} className={`p-3 rounded-xl border space-y-2 ${mapped ? 'bg-blue-950/25 border-blue-500/40' : 'bg-slate-800/40 border-slate-800'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-white">
                        <input
                          type="checkbox"
                          checked={mapped}
                          onChange={() => {
                            const nextIds = mapped ? (rmDept.roleIds || []).filter((id) => id !== r.id) : [...(rmDept.roleIds || []), r.id];
                            onSaveDeptRoleMapping(rmDept.id, nextIds, rmRespDraft, rmScopeDraft);
                          }}
                        />
                        <span>{r.name}</span>
                      </label>
                      <span className="text-[10px] font-mono text-slate-400">{r.code}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">Default Role Modules: {permSummary || 'None configured'}</div>
                    {mapped && (
                      <input
                        value={rmRespDraft[r.id] || ''}
                        onChange={(e) => setRmRespDraft((prev) => ({ ...prev, [r.id]: e.target.value }))}
                        onBlur={() => onSaveDeptRoleMapping(rmDept.id, rmDept.roleIds || [], rmRespDraft, rmScopeDraft)}
                        placeholder="Department-specific responsibility..."
                        className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {([
              ['employee_count', 'Department-wise Employee Count'],
              ['status_report', 'Active / Inactive Status Report'],
              ['head_report', 'Department Head Report'],
              ['role_distribution', 'Department-wise Role Distribution'],
              ['transfer_history', 'Employee Transfer History'],
              ['activity_report', 'Department Activity Report'],
            ] as [DeptReportType, string][]).map(([key, label]) => (
              <div key={key} className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${activeReport === key ? 'bg-blue-950/30 border-blue-500/50' : 'bg-slate-900 border-slate-800'}`}>
                <button onClick={() => setActiveReport(key)} className="text-left font-bold text-white hover:text-blue-300">{label}</button>
                <button onClick={() => downloadReport(key)} className="w-fit px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 font-semibold flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white capitalize">Preview: {activeReport.replace(/_/g, ' ')}</h3>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64">
              {buildDepartmentReportCsv(activeReport, state.departments, state.users, state.roles, state.designations, transfers)}
            </pre>
          </div>
        </div>
      )}

      {/* 7. AUDIT & HISTORY */}
      {tab === 'audit' && (
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-200 flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Strictly read-only immutable department audit trail. Records cannot be edited or deleted.</span>
          </div>
          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                <tr><th className="py-2.5 px-3">Time</th><th className="py-2.5 px-3">Actor</th><th className="py-2.5 px-3">Action</th><th className="py-2.5 px-3">Target</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {deptAuditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 px-3 font-mono text-[10px] text-slate-400 whitespace-nowrap">{l.timestamp}</td>
                    <td className="py-2 px-3 text-white font-semibold">{l.actor}</td>
                    <td className="py-2 px-3">{l.action}{l.reason ? ` • Reason: ${l.reason}` : ''}</td>
                    <td className="py-2 px-3 font-mono text-blue-300">{l.target}</td>
                  </tr>
                ))}
                {deptAuditLogs.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-slate-500">No department audit events recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailDept && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
            <div className="flex items-start justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h3 className="text-base font-bold text-white">{detailDept.name}</h3>
                <span className="font-mono text-[11px] text-blue-300">{detailDept.code} • {detailDept.category}</span>
              </div>
              <button onClick={() => setDetailDept(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <p className="text-slate-300">{detailDept.description}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded bg-slate-800/60"><span className="text-[10px] text-slate-400 block">Parent Department</span><span className="text-white">{deptName(detailDept.parentDepartmentId)}</span></div>
              <div className="p-2.5 rounded bg-slate-800/60"><span className="text-[10px] text-slate-400 block">Department Head</span><span className="text-white">{detailDept.head || 'Unassigned'}</span></div>
              <div className="p-2.5 rounded bg-slate-800/60"><span className="text-[10px] text-slate-400 block">Location</span><span className="text-white">{detailDept.location || 'HQ'}</span></div>
              <div className="p-2.5 rounded bg-slate-800/60"><span className="text-[10px] text-slate-400 block">Contact</span><span className="text-white">{detailDept.contactEmail || '—'}</span></div>
            </div>
            <div>
              <h4 className="font-bold text-slate-300 uppercase text-[10px] mb-1">Department Activity History</h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {(detailDept.activityLog || []).map((a) => (
                  <div key={a.id} className="p-2 rounded bg-slate-800/50 flex justify-between gap-2">
                    <span className="text-slate-200">{a.action} ({a.actor})</span>
                    <span className="font-mono text-[10px] text-slate-500 shrink-0">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activate / Deactivate Confirmation Dialog */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" /> Confirm Department {statusModal.nextEnabled ? 'Activation' : 'Deactivation'}</h3>
            <p className="text-slate-300">Change <strong className="text-white">{statusModal.dept.name}</strong> ({statusModal.dept.code}) to <strong>{statusModal.nextEnabled ? 'Active' : 'Inactive'}</strong>.</p>
            <textarea rows={2} value={statusReason} onChange={(e) => setStatusReason(e.target.value)} placeholder="Reason recorded in immutable audit trail *" className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setStatusModal(null)} className="px-3 py-1.5 rounded border border-slate-700 text-slate-300">Cancel</button>
              <button
                onClick={() => {
                  if (statusReason.trim().length < 4) { notify('err', 'Please provide a reason (min 4 characters).'); return; }
                  onToggleDepartmentStatus(statusModal.dept.id, statusModal.nextEnabled, statusReason.trim());
                  notify('ok', `Department ${statusModal.nextEnabled ? 'activated' : 'deactivated'}.`);
                  setStatusModal(null);
                }}
                className="px-4 py-1.5 rounded bg-blue-600 text-white font-bold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Protected Delete Modal */}
      {deleteModal && (() => {
        const check = canDeleteDepartment(deleteModal, state.users, state.designations, state.departments);
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-2"><Trash2 className="w-4 h-4 text-rose-400" /> Delete Protection Check</h3>
              {check.allowed ? (
                <p className="text-slate-300">No employees, designations, child units, or operational records reference <strong className="text-white">{deleteModal.name}</strong>. Proceed with permanent removal?</p>
              ) : (
                <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-200">{check.reason}</div>
              )}
              <div className="flex justify-end gap-2">
                <button onClick={() => setDeleteModal(null)} className="px-3 py-1.5 rounded border border-slate-700 text-slate-300">Close</button>
                {!check.allowed ? (
                  <button onClick={() => { setStatusModal({ dept: deleteModal, nextEnabled: false }); setDeleteModal(null); setStatusReason(''); }} className="px-4 py-1.5 rounded bg-amber-600 text-white font-bold">
                    Deactivate Instead
                  </button>
                ) : (
                  <button onClick={() => { const err = onDeleteDepartment(deleteModal.id); notify(err ? 'err' : 'ok', err || `Deleted ${deleteModal.name}.`); setDeleteModal(null); }} className="px-4 py-1.5 rounded bg-rose-600 text-white font-bold">
                    Confirm Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
