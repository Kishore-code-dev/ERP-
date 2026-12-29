import React, { useMemo, useState } from 'react';
import {
  Award,
  LayoutDashboard,
  List,
  Plus,
  GitBranch,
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
  ChevronLeft,
  ChevronRight,
  UserX,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { Designation, DesignationHistoryEntry, SuperAdminState } from '../types';
import {
  DESIGNATION_CATEGORIES,
  DESIGNATION_LEVELS,
  DesignationReportType,
  EMPLOYMENT_CATEGORIES,
  HierarchyNode,
  buildDesignationHierarchyTree,
  buildDesignationReportCsv,
  canDeleteDesignation,
  computeDesignationDashboard,
  filterSortPaginateDesignations,
  validateDesignationInput,
} from '../designationLogic';

type DesigTab =
  | 'dashboard'
  | 'directory'
  | 'register'
  | 'hierarchy'
  | 'employees'
  | 'roles'
  | 'reports'
  | 'audit';

interface Props {
  state: SuperAdminState;
  onAddDesignation: (d: Designation) => void;
  onUpdateDesignation: (d: Designation, note: string) => void;
  onToggleDesignationStatus: (desigId: string, nextEnabled: boolean, reason: string) => void;
  onDeleteDesignation: (desigId: string) => string | null;
  onAssignEmployeeDesignation: (
    userId: string,
    toDesignationId: string,
    changeType: DesignationHistoryEntry['changeType'],
    reason: string,
    departmentId?: string
  ) => string | null;
  onUpdateReportingLine: (desigId: string, nextParentId: string) => string | null;
  onSaveDesignationRoleMapping: (
    desigId: string,
    suggestedRoleIds: string[],
    roleResponsibilities: Record<string, string>,
    accessRecommendations: string
  ) => void;
}

export const DesignationMasterView: React.FC<Props> = ({
  state,
  onAddDesignation,
  onUpdateDesignation,
  onToggleDesignationStatus,
  onDeleteDesignation,
  onAssignEmployeeDesignation,
  onUpdateReportingLine,
  onSaveDesignationRoleMapping,
}) => {
  const [tab, setTab] = useState<DesigTab>('dashboard');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const flash = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  // Directory filters
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'level' | 'employeeCount' | 'createdAt' | 'updatedAt'>('level');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  // Modals
  const [detailDesig, setDetailDesig] = useState<Designation | null>(null);
  const [statusModal, setStatusModal] = useState<{ desig: Designation; nextEnabled: boolean } | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [deleteModal, setDeleteModal] = useState<Designation | null>(null);

  // Registration / Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState('');
  const [fCode, setFCode] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fDeptId, setFDeptId] = useState(state.departments[0]?.id || 'dep-it');
  const [fCat, setFCat] = useState<string>(DESIGNATION_CATEGORIES[3]);
  const [fLevel, setFLevel] = useState<string>(DESIGNATION_LEVELS[5]);
  const [fParentId, setFParentId] = useState('');
  const [fAuthority, setFAuthority] = useState('');
  const [fEmpCat, setFEmpCat] = useState<NonNullable<Designation['employmentCategory']>>('Full-Time');
  const [fResp, setFResp] = useState('');
  const [fEnabled, setFEnabled] = useState(true);

  // Employee mapping
  const [mapDesigId, setMapDesigId] = useState(state.designations[0]?.id || '');
  const [assignUserId, setAssignUserId] = useState(state.users[1]?.id || state.users[0]?.id || '');
  const [assignDesigId, setAssignDesigId] = useState(state.designations[0]?.id || '');
  const [assignDeptId, setAssignDeptId] = useState('');
  const [assignType, setAssignType] = useState<DesignationHistoryEntry['changeType']>('Promotion');
  const [assignReason, setAssignReason] = useState('');

  // Role mapping
  const [rmDesigId, setRmDesigId] = useState(state.designations[0]?.id || '');
  const rmDesig = state.designations.find((d) => d.id === rmDesigId) || state.designations[0];
  const [rmRolesDraft, setRmRolesDraft] = useState<string[]>(rmDesig?.suggestedRoleIds || []);
  const [rmRespDraft, setRmRespDraft] = useState<Record<string, string>>(rmDesig?.roleResponsibilities || {});
  const [rmRecDraft, setRmRecDraft] = useState(rmDesig?.accessRecommendations || '');

  // Hierarchy config selection
  const [hierEditId, setHierEditId] = useState('');
  const [hierParentId, setHierParentId] = useState('');

  // Reports
  const [activeReport, setActiveReport] = useState<DesignationReportType>('dept_distribution');

  const deptName = (id: string) => state.departments.find((d) => d.id === id)?.name || id;
  const desigName = (id?: string) => (id ? state.designations.find((d) => d.id === id)?.name || id : 'Top Level / None');
  const roleName = (id: string) => state.roles.find((r) => r.id === id)?.name || id;
  const zoneNames = (ids: string[]) =>
    ids.includes('ALL') ? 'All Zones' : ids.map((z) => state.zones.find((zz) => zz.id === z)?.name || z).join(', ');

  const dash = useMemo(
    () => computeDesignationDashboard(state.designations, state.users, state.departments),
    [state.designations, state.users, state.departments]
  );

  const paged = useMemo(
    () =>
      filterSortPaginateDesignations(state.designations, state.users, state.departments, {
        search,
        status: statusFilter,
        departmentId: deptFilter,
        category: catFilter,
        level: levelFilter,
        unassignedOnly,
        sortBy,
        sortDir,
        page,
        pageSize: 6,
      }),
    [state.designations, state.users, state.departments, search, statusFilter, deptFilter, catFilter, levelFilter, unassignedOnly, sortBy, sortDir, page]
  );

  const hierarchyTree = useMemo(
    () => buildDesignationHierarchyTree(state.designations, state.users),
    [state.designations, state.users]
  );

  const auditEntries = useMemo(
    () => state.auditLogs.filter((l) => l.module === 'Designation Master' || l.action.toLowerCase().includes('designation')),
    [state.auditLogs]
  );

  const reportCsv = useMemo(
    () =>
      buildDesignationReportCsv(
        activeReport,
        state.designations,
        state.users,
        state.departments,
        state.roles,
        state.designationHistory || []
      ),
    [activeReport, state.designations, state.users, state.departments, state.roles, state.designationHistory]
  );

  const openCreateForm = () => {
    setEditingId(null);
    setFName('');
    setFCode('');
    setFDesc('');
    setFDeptId(state.departments[0]?.id || 'dep-it');
    setFCat(DESIGNATION_CATEGORIES[3]);
    setFLevel(DESIGNATION_LEVELS[5]);
    setFParentId('');
    setFAuthority('');
    setFEmpCat('Full-Time');
    setFResp('');
    setFEnabled(true);
    setTab('register');
  };

  const openEditForm = (d: Designation) => {
    setEditingId(d.id);
    setFName(d.name);
    setFCode(d.code);
    setFDesc(d.description || '');
    setFDeptId(d.departmentId);
    setFCat(d.category || DESIGNATION_CATEGORIES[3]);
    setFLevel(d.level);
    setFParentId(d.reportingDesignationId || '');
    setFAuthority(d.reportingAuthority || '');
    setFEmpCat(d.employmentCategory || 'Full-Time');
    setFResp(d.responsibilityDescription || '');
    setFEnabled(d.enabled !== false);
    setTab('register');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDesignationInput(
      { name: fName, code: fCode, departmentId: fDeptId, reportingDesignationId: fParentId || undefined },
      state.designations,
      editingId || undefined
    );
    if (!check.valid) {
      flash('err', check.error || 'Invalid designation details.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const parentObj = state.designations.find((x) => x.id === fParentId);
    const payload: Designation = {
      id: editingId || `dg-${Date.now()}`,
      name: fName.trim(),
      code: fCode.trim().toUpperCase(),
      description: fDesc.trim(),
      departmentId: fDeptId,
      category: fCat,
      level: fLevel,
      reportingDesignationId: fParentId || undefined,
      reportingAuthority: fAuthority.trim() || parentObj?.name || '',
      employmentCategory: fEmpCat,
      responsibilityDescription: fResp.trim(),
      enabled: fEnabled,
      createdAt: editingId ? state.designations.find((x) => x.id === editingId)?.createdAt || today : today,
      updatedAt: today,
    };

    if (editingId) {
      onUpdateDesignation(payload, `Updated designation details for ${payload.name} (${payload.code})`);
      flash('ok', `Updated designation "${payload.name}".`);
    } else {
      onAddDesignation({
        ...payload,
        suggestedRoleIds: [],
        roleResponsibilities: {},
        accessRecommendations: 'Assign system roles separately in RBAC Role Assignments.',
        historicalRecordsCount: 0,
        activityLog: [],
      });
      flash('ok', `Registered designation "${payload.name}" (${payload.code}).`);
    }
    setEditingId(null);
    setTab('directory');
  };

  const handleSelectRoleMappingDesig = (id: string) => {
    setRmDesigId(id);
    const found = state.designations.find((d) => d.id === id);
    setRmRolesDraft(found?.suggestedRoleIds || []);
    setRmRespDraft(found?.roleResponsibilities || {});
    setRmRecDraft(found?.accessRecommendations || '');
  };

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const downloadCsv = (reportType: DesignationReportType) => {
    const csv = buildDesignationReportCsv(
      reportType,
      state.designations,
      state.users,
      state.departments,
      state.roles,
      state.designationHistory || []
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil-designation-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderHierarchyNode = (node: HierarchyNode, depth = 0): React.ReactNode => {
    const d = node.designation;
    return (
      <div key={d.id} className={depth > 0 ? 'ml-6 pl-4 border-l border-slate-700/80 relative mt-2.5' : 'mt-2.5'}>
        {depth > 0 && <span className="w-4 h-px bg-slate-700/80 absolute left-0 top-6" />}
        <div
          className={`p-3 rounded-xl border transition-colors ${
            hierEditId === d.id
              ? 'bg-blue-950/30 border-blue-500/60'
              : d.enabled === false
              ? 'bg-slate-900/50 border-slate-800 opacity-75'
              : 'bg-slate-900 border-slate-800 hover:border-slate-600'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{d.name}</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">{d.code}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{d.level}</span>
                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${d.enabled === false ? 'bg-slate-700 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                  {d.enabled === false ? 'Inactive' : 'Active'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {deptName(d.departmentId)} • Authority: {d.reportingAuthority || 'Top Level'} • {node.employeeCount} employee(s)
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setHierEditId(d.id);
                  setHierParentId(d.reportingDesignationId || '');
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold"
              >
                Configure Parent
              </button>
              <button
                onClick={() => setDetailDesig(d)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                title="View Details"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {hierEditId === d.id && (
            <div className="mt-3 pt-3 border-t border-slate-700/70 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Reports To:</span>
              <select
                value={hierParentId}
                onChange={(e) => setHierParentId(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
              >
                <option value="">Top Level (No Parent Designation)</option>
                {state.designations
                  .filter((x) => x.id !== d.id)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name} ({x.code})
                    </option>
                  ))}
              </select>
              <button
                onClick={() => {
                  const err = onUpdateReportingLine(d.id, hierParentId);
                  if (err) flash('err', err);
                  else {
                    flash('ok', `Updated reporting line for ${d.name}.`);
                    setHierEditId('');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
              >
                Save Line
              </button>
              <button
                onClick={() => setHierEditId('')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
        {node.children.length > 0 && (
          <div>{node.children.map((child) => renderHierarchyNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const tabs: { id: DesigTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'directory', label: 'Directory', icon: <List className="w-3.5 h-3.5" /> },
    { id: 'register', label: editingId ? 'Edit Desig' : 'Register', icon: <Plus className="w-3.5 h-3.5" /> },
    { id: 'hierarchy', label: 'Hierarchy', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'employees', label: 'Employees', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'roles', label: 'Role Mapping', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-3.5 h-3.5" /> },
    { id: 'audit', label: 'Audit', icon: <History className="w-3.5 h-3.5" /> },
  ];

  const reportCards: { id: DesignationReportType; label: string; desc: string }[] = [
    { id: 'dept_distribution', label: 'Department-wise Distribution', desc: 'Total, active & inactive designations per department' },
    { id: 'employee_count', label: 'Designation-wise Employee Count', desc: 'Headcount currently assigned to each designation' },
    { id: 'reporting_hierarchy', label: 'Reporting Hierarchy Report', desc: 'Parent designations and reporting authorities' },
    { id: 'status_report', label: 'Active / Inactive Report', desc: 'Status, employment type and lifecycle dates' },
    { id: 'employee_history', label: 'Employee Designation History', desc: 'Promotions, lateral moves and re-designations' },
    { id: 'role_mapping', label: 'Designation-Role Mapping', desc: 'Suggested roles, responsibilities & access guidance' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-400" />
            <span>Designation Master</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {dash.total} Grades
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Centralised management of ENIL designations, reporting structures, department links, promotions & suggested role mappings.
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Register Designation
        </button>
      </div>

      {/* Tab strip */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {toast && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Total Designations</div>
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
              onClick={() => {
                setUnassignedOnly(true);
                setTab('directory');
              }}
              className="text-left p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 hover:border-amber-400/60"
            >
              <div className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1">
                <UserX className="w-3.5 h-3.5" /> Unassigned Grades
              </div>
              <div className="text-2xl font-mono font-bold text-amber-300 mt-1">{dash.unassignedDesignations}</div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-white">Department-wise Distribution</h3>
              {dash.byDepartment.map((item) => (
                <div key={item.departmentId} className="space-y-1">
                  <div className="flex justify-between gap-2 text-[11px]">
                    <span className="text-slate-200 truncate">{item.departmentName}</span>
                    <span className="font-mono text-blue-300 shrink-0 whitespace-nowrap">{item.count} ({item.activeCount} active)</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.max(8, Math.round((item.count / Math.max(1, dash.total)) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-white">Recently Created</h3>
              {dash.recentlyCreated.map((d) => (
                <div key={d.id} className="p-2.5 rounded-lg bg-slate-800/50 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{d.name} <span className="font-mono text-[10px] text-blue-300">({d.code})</span></div>
                    <div className="text-[10px] text-slate-400 truncate">{deptName(d.departmentId)} • {d.level}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">{d.createdAt}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-white">Recently Modified</h3>
              {dash.recentlyModified.map((d) => (
                <div key={d.id} className="p-2.5 rounded-lg bg-slate-800/50 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">
                      {d.name}{' '}
                      <span className={`text-[9px] ml-1 px-1.5 py-0.5 rounded font-bold uppercase ${d.enabled === false ? 'bg-slate-700 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                        {d.enabled === false ? 'Inactive' : 'Active'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      Reports to: {desigName(d.reportingDesignationId)}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">{d.updatedAt}</span>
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
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name, code, level, department..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Departments</option>
              {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Categories</option>
              {DESIGNATION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | 'active' | 'inactive'); setPage(1); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer">
              <input type="checkbox" checked={unassignedOnly} onChange={(e) => { setUnassignedOnly(e.target.checked); setPage(1); }} />
              <span className="truncate">Unassigned Only</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span>Level Filter:</span>
            <select value={levelFilter} onChange={(e) => { setLevelFilter(e.target.value); setPage(1); }} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200">
              <option value="all">All Levels</option>
              {DESIGNATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            {(search || deptFilter !== 'all' || catFilter !== 'all' || statusFilter !== 'all' || levelFilter !== 'all' || unassignedOnly) && (
              <button
                onClick={() => { setSearch(''); setDeptFilter('all'); setCatFilter('all'); setStatusFilter('all'); setLevelFilter('all'); setUnassignedOnly(false); setPage(1); }}
                className="text-blue-400 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="text-left px-3.5 py-2.5 cursor-pointer" onClick={() => toggleSort('name')}>
                    <span className="inline-flex items-center gap-1">Code & Designation <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-3 py-2.5">Department</th>
                  <th className="text-left px-3 py-2.5 cursor-pointer" onClick={() => toggleSort('level')}>
                    <span className="inline-flex items-center gap-1">Level <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-3 py-2.5">Reports To</th>
                  <th className="text-center px-3 py-2.5 cursor-pointer" onClick={() => toggleSort('employeeCount')}>
                    <span className="inline-flex items-center gap-1">Staff <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-3 py-2.5 cursor-pointer" onClick={() => toggleSort('createdAt')}>
                    <span className="inline-flex items-center gap-1">Created / Updated <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-3 py-2.5">Status</th>
                  <th className="text-right px-3.5 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paged.rows.map((d) => {
                  const empCount = state.users.filter((u) => u.designationId === d.id).length;
                  return (
                    <tr key={d.id} className="hover:bg-slate-800/40">
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-white">{d.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{d.code} • {d.category}</div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-300">{deptName(d.departmentId)}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-cyan-300">{d.level}</td>
                      <td className="px-3 py-2.5 text-slate-300">{desigName(d.reportingDesignationId)}</td>
                      <td className="px-3 py-2.5 text-center font-mono font-bold text-white">
                        {empCount === 0 ? <span className="text-amber-300">0</span> : empCount}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-slate-400">
                        <div>{d.createdAt}</div>
                        <div className="text-slate-500">{d.updatedAt}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${d.enabled === false ? 'bg-slate-700 text-slate-300' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'}`}>
                          {d.enabled === false ? 'Inactive' : 'Active'}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setDetailDesig(d)} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300" title="View Details"><Eye className="w-3.5 h-3.5" /></button>
                          <button onClick={() => openEditForm(d)} className="p-1.5 rounded bg-slate-800 hover:bg-blue-600/30 text-blue-300" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button
                            onClick={() => { setStatusModal({ desig: d, nextEnabled: d.enabled === false }); setStatusReason(''); }}
                            className="p-1.5 rounded bg-slate-800 hover:bg-amber-600/30 text-amber-300"
                            title={d.enabled === false ? 'Activate' : 'Deactivate'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteModal(d)}
                            className="p-1.5 rounded bg-slate-800 hover:bg-rose-600/30 text-rose-300"
                            title="Delete (Protected)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {paged.rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">No designations match the current filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Showing {paged.rows.length} of {paged.totalFiltered} designation(s) • Page {paged.page} / {paged.totalPages}</span>
            <div className="flex items-center gap-1.5">
              <button disabled={paged.page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40"><ChevronLeft className="w-3.5 h-3.5" /> Prev</button>
              <button disabled={paged.page >= paged.totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40">Next <ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REGISTER / EDIT */}
      {tab === 'register' && (
        <form onSubmit={handleSaveForm} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">{editingId ? 'Edit Designation Details' : 'Register New Designation'}</h3>
            {editingId && (
              <button type="button" onClick={openCreateForm} className="text-blue-400 hover:underline">Switch to Create New</button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <label className="space-y-1">
              <span className="text-slate-400">Designation Name *</span>
              <input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="e.g., Senior Site Supervisor" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Unique Designation Code *</span>
              <input value={fCode} onChange={(e) => setFCode(e.target.value.toUpperCase())} placeholder="e.g., DES-11" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Associated Department *</span>
              <select value={fDeptId} onChange={(e) => setFDeptId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Designation Category</span>
              <select value={fCat} onChange={(e) => setFCat(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {DESIGNATION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Level / Grade</span>
              <select value={fLevel} onChange={(e) => setFLevel(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {DESIGNATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Employment Category</span>
              <select value={fEmpCat} onChange={(e) => setFEmpCat(e.target.value as NonNullable<Designation['employmentCategory']>)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {EMPLOYMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Reporting Designation</span>
              <select value={fParentId} onChange={(e) => setFParentId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="">Top Level (No Parent)</option>
                {state.designations.filter((d) => d.id !== editingId).map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Reporting Authority</span>
              <input value={fAuthority} onChange={(e) => setFAuthority(e.target.value)} placeholder="Auto-fills from reporting designation" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Status</span>
              <select value={fEnabled ? 'active' : 'inactive'} onChange={(e) => setFEnabled(e.target.value === 'active')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-slate-400">Designation Description</span>
            <textarea rows={2} value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="Purpose and scope of this designation across ENIL..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-400">Assigned Responsibility Description</span>
            <textarea rows={2} value={fResp} onChange={(e) => setFResp(e.target.value)} placeholder="Key duties, deliverables and oversight expectations..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </label>
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
              <Save className="w-3.5 h-3.5" /> {editingId ? 'Save Changes' : 'Create Designation'}
            </button>
          </div>
        </form>
      )}

      {/* 4. HIERARCHY */}
      {tab === 'hierarchy' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-300">
              <strong className="text-white">Interactive Reporting Hierarchy:</strong> Click <span className="text-blue-300">Configure Parent</span> on any node to adjust reporting relationships. Circular chains are automatically blocked.
            </div>
            <span className="font-mono text-[11px] text-slate-400">{hierarchyTree.length} root node(s) • {state.designations.length} total grades</span>
          </div>
          <div>{hierarchyTree.map((root) => renderHierarchyNode(root, 0))}</div>
        </div>
      )}

      {/* 5. EMPLOYEES & HISTORY */}
      {tab === 'employees' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Assign / Change designation */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="font-bold text-white text-sm">Assign / Promote Employee Designation</h3>
              <div className="p-2.5 rounded-lg bg-amber-950/25 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Changing an employee&apos;s designation records history cleanly and does <strong>not</strong> alter their RBAC role or system permissions.</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="text-slate-400">Employee</span>
                  <select value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                    {state.users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.empId})</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">Change Type</span>
                  <select value={assignType} onChange={(e) => setAssignType(e.target.value as DesignationHistoryEntry['changeType'])} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                    <option value="Promotion">Promotion</option>
                    <option value="Lateral Move">Lateral Move</option>
                    <option value="Re-designation">Re-designation</option>
                    <option value="Initial Assignment">Initial Assignment</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">New Designation</span>
                  <select value={assignDesigId} onChange={(e) => setAssignDesigId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                    {state.designations.filter((d) => d.enabled !== false).map((d) => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">Department (Optional)</span>
                  <select value={assignDeptId} onChange={(e) => setAssignDeptId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                    <option value="">Keep current department</option>
                    {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-slate-400">Mandatory Reason *</span>
                <input value={assignReason} onChange={(e) => setAssignReason(e.target.value)} placeholder="e.g., Annual review promotion to lead Vellore zone" className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </label>
              <button
                onClick={() => {
                  const err = onAssignEmployeeDesignation(assignUserId, assignDesigId, assignType, assignReason, assignDeptId || undefined);
                  if (err) flash('err', err);
                  else {
                    flash('ok', `Recorded ${assignType.toLowerCase()} and updated designation.`);
                    setAssignReason('');
                  }
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
              >
                Update Employee Designation
              </button>
            </div>

            {/* Designation-wise employee directory */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-white text-sm">Designation-wise Employee Directory</h3>
                <select value={mapDesigId} onChange={(e) => setMapDesigId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {state.designations.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                </select>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.users.filter((u) => u.designationId === mapDesigId).map((u) => {
                  const d = state.designations.find((x) => x.id === u.designationId);
                  return (
                    <div key={u.id} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-white">{u.name} <span className="font-mono text-[10px] text-slate-400">({u.empId})</span></div>
                        <div className="text-[10px] text-slate-400">{deptName(u.departmentId)} • {zoneNames(u.zoneIds)}</div>
                        <div className="text-[10px] text-cyan-300">Reports to: {desigName(d?.reportingDesignationId)}</div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300">{roleName(u.roleId)}</span>
                    </div>
                  );
                })}
                {state.users.filter((u) => u.designationId === mapDesigId).length === 0 && (
                  <div className="p-4 rounded-lg bg-slate-800/30 text-center text-slate-400">No employees currently assigned to this designation.</div>
                )}
              </div>
            </div>
          </div>

          {/* History table */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <h3 className="font-bold text-white text-sm">Designation Change & Promotion History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="text-left px-3 py-2">Time</th>
                    <th className="text-left px-3 py-2">Employee</th>
                    <th className="text-left px-3 py-2">Type</th>
                    <th className="text-left px-3 py-2">From → To</th>
                    <th className="text-left px-3 py-2">Reason</th>
                    <th className="text-left px-3 py-2">Updated By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {(state.designationHistory || []).map((h) => (
                    <tr key={h.id}>
                      <td className="px-3 py-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">{h.time}</td>
                      <td className="px-3 py-2 text-white font-semibold">{h.userName} <span className="font-mono text-[10px] text-slate-400">({h.empId})</span></td>
                      <td className="px-3 py-2"><span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 text-[10px] font-bold">{h.changeType}</span></td>
                      <td className="px-3 py-2 text-slate-300">{desigName(h.fromDesignationId)} → <span className="text-emerald-300">{desigName(h.toDesignationId)}</span></td>
                      <td className="px-3 py-2 text-slate-300">{h.reason}</td>
                      <td className="px-3 py-2 text-slate-400">{h.actor}</td>
                    </tr>
                  ))}
                  {(state.designationHistory || []).length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-6 text-center text-slate-400">No designation changes recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. ROLE MAPPING */}
      {tab === 'roles' && rmDesig && (
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/40 text-amber-200 flex items-start gap-2.5">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Security Boundary:</strong> Designation-to-role mappings provide <strong>default suggestions only</strong> and do <strong>not</strong> automatically grant system permissions. Actual access remains strictly enforced via Role-Based Access Control and Permission Management.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-slate-400">Select Designation</span>
                <select value={rmDesigId} onChange={(e) => handleSelectRoleMappingDesig(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {state.designations.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Access Recommendation Note</span>
                <input value={rmRecDraft} onChange={(e) => setRmRecDraft(e.target.value)} placeholder="Recommended data scope and separation-of-duties guidance..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {state.roles.map((r) => {
                const checked = rmRolesDraft.includes(r.id);
                const modules =
                  Object.keys(r.permissions || {})
                    .filter((m) => Object.values(r.permissions[m] || {}).some(Boolean))
                    .slice(0, 4)
                    .map((m) => m.replace(/_/g, ' '))
                    .join(', ') || 'None enabled';
                return (
                  <div key={r.id} className={`p-3 rounded-xl border space-y-2 ${checked ? 'bg-blue-950/20 border-blue-500/40' : 'bg-slate-800/30 border-slate-800'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setRmRolesDraft((prev) =>
                              e.target.checked ? [...prev, r.id] : prev.filter((id) => id !== r.id)
                            );
                          }}
                        />
                        <span className="font-semibold text-white">{r.name}</span>
                      </label>
                      <span className="font-mono text-[10px] text-slate-400">{r.code}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">Role modules: {modules}</div>
                    {checked && (
                      <input
                        value={rmRespDraft[r.id] || ''}
                        onChange={(e) => setRmRespDraft((prev) => ({ ...prev, [r.id]: e.target.value }))}
                        placeholder="Designation-specific responsibility for this role..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-[11px]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  onSaveDesignationRoleMapping(rmDesig.id, rmRolesDraft, rmRespDraft, rmRecDraft);
                  flash('ok', `Saved suggested role mapping for ${rmDesig.name}.`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save Role Mapping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reportCards.map((rc) => (
              <div
                key={rc.id}
                className={`p-4 rounded-xl border space-y-2.5 ${activeReport === rc.id ? 'bg-blue-950/25 border-blue-500/50' : 'bg-slate-900 border-slate-800'}`}
              >
                <button onClick={() => setActiveReport(rc.id)} className="text-left w-full">
                  <div className="font-bold text-white">{rc.label}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{rc.desc}</div>
                </button>
                <button
                  onClick={() => downloadCsv(rc.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white">Preview: {reportCards.find((r) => r.id === activeReport)?.label}</h3>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 overflow-x-auto font-mono max-h-64 whitespace-pre">
              {reportCsv}
            </pre>
          </div>
        </div>
      )}

      {/* 8. AUDIT & HISTORY */}
      {tab === 'audit' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white flex items-center gap-2"><Lock className="w-4 h-4 text-amber-400" /> Immutable Designation Audit Log</h3>
            <span className="text-[10px] font-mono text-slate-400">Read-Only • {auditEntries.length} record(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="text-left px-3 py-2">Timestamp</th>
                  <th className="text-left px-3 py-2">Actor</th>
                  <th className="text-left px-3 py-2">Action</th>
                  <th className="text-left px-3 py-2">Target</th>
                  <th className="text-left px-3 py-2">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {auditEntries.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">{l.timestamp}</td>
                    <td className="px-3 py-2 text-white font-semibold">{l.actor}</td>
                    <td className="px-3 py-2 text-slate-200">{l.action}</td>
                    <td className="px-3 py-2 font-mono text-[10px] text-blue-300">{l.target}</td>
                    <td className="px-3 py-2 text-slate-400">{l.reason || '—'}</td>
                  </tr>
                ))}
                {auditEntries.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-6 text-center text-slate-400">No Designation Master audit entries recorded yet. Perform any create, update, mapping, or status action to log immutable events.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {detailDesig && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">{detailDesig.name} <span className="font-mono text-xs text-blue-300">({detailDesig.code})</span></h3>
                <p className="text-slate-400 mt-0.5">{detailDesig.category} • {detailDesig.level} • {detailDesig.employmentCategory}</p>
              </div>
              <button onClick={() => setDetailDesig(null)} className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-800/40">
              <div><div className="text-slate-400 text-[10px] uppercase">Department</div><div className="text-white font-semibold">{deptName(detailDesig.departmentId)}</div></div>
              <div><div className="text-slate-400 text-[10px] uppercase">Reports To</div><div className="text-white font-semibold">{desigName(detailDesig.reportingDesignationId)}</div></div>
              <div><div className="text-slate-400 text-[10px] uppercase">Authority</div><div className="text-white font-semibold">{detailDesig.reportingAuthority || '—'}</div></div>
              <div><div className="text-slate-400 text-[10px] uppercase">Status</div><div className={detailDesig.enabled === false ? 'text-slate-300' : 'text-emerald-300 font-semibold'}>{detailDesig.enabled === false ? 'Inactive' : 'Active'}</div></div>
            </div>
            {detailDesig.description && <div><div className="text-[10px] uppercase text-slate-400 mb-1">Description</div><p className="text-slate-200">{detailDesig.description}</p></div>}
            {detailDesig.responsibilityDescription && <div><div className="text-[10px] uppercase text-slate-400 mb-1">Responsibilities</div><p className="text-slate-200">{detailDesig.responsibilityDescription}</p></div>}
            <div>
              <div className="text-[10px] uppercase text-slate-400 mb-1.5">Modification History</div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {(detailDesig.activityLog || []).map((a) => (
                  <div key={a.id} className="p-2 rounded-lg bg-slate-800/50 flex justify-between gap-2">
                    <span className="text-slate-200">{a.action}</span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">{a.time}</span>
                  </div>
                ))}
                {(detailDesig.activityLog || []).length === 0 && <div className="text-slate-400">No history entries.</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVATE / DEACTIVATE MODAL */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white">
              {statusModal.nextEnabled ? 'Activate' : 'Deactivate'} Designation
            </h3>
            <p className="text-slate-300">
              Confirm changing <strong>{statusModal.desig.name}</strong> ({statusModal.desig.code}) to{' '}
              <strong>{statusModal.nextEnabled ? 'Active' : 'Inactive'}</strong>. A reason is mandatory for the audit log.
            </p>
            <textarea
              rows={3}
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              placeholder="Enter reason (min 4 characters)..."
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setStatusModal(null)} className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
              <button
                disabled={statusReason.trim().length < 4}
                onClick={() => {
                  onToggleDesignationStatus(statusModal.desig.id, statusModal.nextEnabled, statusReason);
                  flash('ok', `${statusModal.nextEnabled ? 'Activated' : 'Deactivated'} ${statusModal.desig.name}.`);
                  setStatusModal(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROTECTED DELETE MODAL */}
      {deleteModal && (() => {
        const check = canDeleteDesignation(deleteModal, state.users, state.designations);
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className={`w-4 h-4 ${check.allowed ? 'text-rose-400' : 'text-amber-400'}`} />
                <span>{check.allowed ? 'Confirm Deletion' : 'Deletion Protected'}</span>
              </h3>
              {check.allowed ? (
                <p className="text-slate-300">
                  No employees, child designations, or historical records reference <strong>{deleteModal.name}</strong>. Delete permanently?
                </p>
              ) : (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-200">{check.reason}</div>
              )}
              <div className="flex justify-end gap-2">
                <button onClick={() => setDeleteModal(null)} className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-300">Close</button>
                {!check.allowed && deleteModal.enabled !== false && (
                  <button
                    onClick={() => {
                      const d = deleteModal;
                      setDeleteModal(null);
                      setStatusModal({ desig: d, nextEnabled: false });
                      setStatusReason('');
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                  >
                    Deactivate Instead
                  </button>
                )}
                {check.allowed && (
                  <button
                    onClick={() => {
                      const err = onDeleteDesignation(deleteModal.id);
                      if (err) flash('err', err);
                      else flash('ok', `Deleted designation ${deleteModal.name}.`);
                      setDeleteModal(null);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                  >
                    Delete Permanently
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
