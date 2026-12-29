import React, { useMemo, useState } from 'react';
import {
  Users,
  LayoutDashboard,
  List,
  Plus,
  Upload,
  GitBranch,
  FileBarChart2,
  History,
  Search,
  ArrowUpDown,
  Eye,
  Edit3,
  Download,
  Lock,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  UserX,
  ArrowLeft,
  FileText,
  Link2,
  Unlink,
  MapPin,
  Shield,
  Save,
  Power,
} from 'lucide-react';
import {
  EmployeeDocument,
  EmployeeRecord,
  EmploymentStatus,
  SuperAdminState,
} from '../types';
import {
  BLOOD_GROUPS,
  EMPLOYEE_DOC_CATEGORIES,
  EMPLOYEE_TYPES,
  EMPLOYMENT_STATUSES,
  EmpHierarchyNode,
  EmployeeReportType,
  buildEmployeeHierarchyTree,
  buildEmployeeReportCsv,
  computeEmployeeDashboard,
  filterSortPaginateEmployees,
  generateNextEmployeeId,
  validateBulkEmployeeCsv,
  validateEmployeeInput,
} from '../employeeLogic';
import { EMPLOYMENT_CATEGORIES } from '../designationLogic';

type EmpTab = 'dashboard' | 'directory' | 'register' | 'bulk' | 'hierarchy' | 'reports' | 'audit';
type ProfileTab = 'overview' | 'history' | 'documents' | 'assignments' | 'account';

interface Props {
  state: SuperAdminState;
  onAddEmployee: (emp: EmployeeRecord) => void;
  onBulkAddEmployees: (emps: EmployeeRecord[]) => void;
  onUpdateEmployee: (emp: EmployeeRecord, note: string) => void;
  onChangeEmployeeStatus: (empId: string, status: EmploymentStatus, reason: string, effectiveDate: string) => string | null;
  onReassignEmployee: (
    empId: string,
    patch: Partial<Pick<EmployeeRecord, 'departmentId' | 'designationId' | 'reportingManagerId' | 'workLocation' | 'zoneIds' | 'districtIds' | 'projectIds' | 'schoolIds' | 'teamName' | 'responsibilities'>>,
    category: 'Department Transfer' | 'Designation Change' | 'Promotion' | 'Manager Change' | 'Assignment Change',
    reason: string
  ) => string | null;
  onLinkAccount: (empId: string, userId: string | null) => void;
  onAddDocument: (empId: string, doc: EmployeeDocument) => void;
}

const STATUS_STYLE: Record<EmploymentStatus, string> = {
  Active: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  Inactive: 'bg-slate-700/70 text-slate-300 border border-slate-600/40',
  'On Leave': 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  Suspended: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
  Resigned: 'bg-[#a39589]/15 text-[#b5a89c] border border-[#a39589]/30',
  Terminated: 'bg-[#e86a38]/20 text-[#f09067] border border-[#e86a38]/40',
};

const SAMPLE_BULK_CSV = `FullName,Email,Phone,DeptCode,DesigCode,Location,JoiningDate,Status
Divya Ramachandran,divya.r@enilsolar.org,+91 90001 44551,DEP-OPS,DES-06,Madurai Field Office,2026-12-29,Active
Arjun Balaji,arjun.b@enilsolar.org,+91 90001 44552,DEP-ENG,DES-08,Chennai Technical Center,2026-12-29,Active`;

export const EmployeeMasterView: React.FC<Props> = ({
  state,
  onAddEmployee,
  onBulkAddEmployees,
  onUpdateEmployee,
  onChangeEmployeeStatus,
  onReassignEmployee,
  onLinkAccount,
  onAddDocument,
}) => {
  const employees = state.employees || [];
  const [tab, setTab] = useState<EmpTab>('dashboard');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const flash = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  // Profile view state
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileTab>('overview');
  const selectedEmp = employees.find((e) => e.id === selectedEmpId) || null;

  // Status modal
  const [statusModal, setStatusModal] = useState<EmployeeRecord | null>(null);
  const [stNext, setStNext] = useState<EmploymentStatus>('On Leave');
  const [stDate, setStDate] = useState(new Date().toISOString().slice(0, 10));
  const [stReason, setStReason] = useState('');

  // Profile quick reassignment state
  const [reDept, setReDept] = useState('');
  const [reDesig, setReDesig] = useState('');
  const [reMgr, setReMgr] = useState('');
  const [reType, setReType] = useState<'Department Transfer' | 'Designation Change' | 'Promotion' | 'Manager Change' | 'Assignment Change'>('Department Transfer');
  const [reReason, setReReason] = useState('');
  const [docName, setDocName] = useState('');
  const [docCat, setDocCat] = useState<EmployeeDocument['category']>('Identity Document');
  const [linkUserDraft, setLinkUserDraft] = useState('');

  // Directory filters
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [desigFilter, setDesigFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [distFilter, setDistFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [noMgrOnly, setNoMgrOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'fullName' | 'empId' | 'joiningDate' | 'status' | 'updatedAt'>('fullName');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  // Registration / Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fEmpId, setFEmpId] = useState('');
  const [fName, setFName] = useState('');
  const [fAvatar, setFAvatar] = useState('');
  const [fDob, setFDob] = useState('');
  const [fGender, setFGender] = useState<NonNullable<EmployeeRecord['gender']>>('Prefer not to say');
  const [fBlood, setFBlood] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fAltPhone, setFAltPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fAddress, setFAddress] = useState('');
  const [fEmgName, setFEmgName] = useState('');
  const [fEmgPhone, setFEmgPhone] = useState('');
  const [fEmgRel, setFEmgRel] = useState('');
  const [fType, setFType] = useState<EmployeeRecord['employeeType']>('Permanent');
  const [fCat, setFCat] = useState<EmployeeRecord['employmentCategory']>('Full-Time');
  const [fJoin, setFJoin] = useState(new Date().toISOString().slice(0, 10));
  const [fStatus, setFStatus] = useState<EmploymentStatus>('Active');
  const [fDept, setFDept] = useState(state.departments[0]?.id || 'dep-it');
  const [fDesig, setFDesig] = useState(state.designations[0]?.id || 'dg-se');
  const [fMgr, setFMgr] = useState('');
  const [fLoc, setFLoc] = useState('Chennai HQ');
  const [fZones, setFZones] = useState<string[]>(['z-north']);
  const [fDists, setFDists] = useState<string[]>(['dt-chn']);
  const [fProjs, setFProjs] = useState('ENIL-TN-P1');
  const [fSchools, setFSchools] = useState<string[]>([]);
  const [fTeam, setFTeam] = useState('');
  const [fResp, setFResp] = useState('');
  const [fLinkedUser, setFLinkedUser] = useState('');

  // Bulk CSV
  const [bulkText, setBulkText] = useState(SAMPLE_BULK_CSV);

  // Hierarchy edit
  const [hierEditId, setHierEditId] = useState('');
  const [hierMgrId, setHierMgrId] = useState('');

  // Reports
  const [activeReport, setActiveReport] = useState<EmployeeReportType>('directory');

  const deptName = (id: string) => state.departments.find((d) => d.id === id)?.name || id;
  const desigName = (id: string) => state.designations.find((d) => d.id === id)?.name || id;
  const mgrName = (id?: string) => (id ? employees.find((e) => e.id === id)?.fullName || id : 'Top Level / None');
  const roleName = (id: string) => state.roles.find((r) => r.id === id)?.name || id;
  const zoneLabel = (ids: string[]) => (ids.includes('ALL') ? 'All Zones' : ids.map((z) => state.zones.find((zz) => zz.id === z)?.name || z).join(', ') || 'None');
  const distLabel = (ids: string[]) => (ids.includes('ALL') ? 'All Districts' : ids.map((d) => state.districts.find((dd) => dd.id === d)?.name || d).join(', ') || 'None');

  const dash = useMemo(
    () => computeEmployeeDashboard(employees, state.departments, state.designations, state.zones, state.districts),
    [employees, state.departments, state.designations, state.zones, state.districts]
  );

  const paged = useMemo(
    () =>
      filterSortPaginateEmployees(employees, {
        search,
        departmentId: deptFilter,
        designationId: desigFilter,
        zoneId: zoneFilter,
        districtId: distFilter,
        status: statusFilter,
        withoutManagerOnly: noMgrOnly,
        sortBy,
        sortDir,
        page,
        pageSize: 6,
      }),
    [employees, search, deptFilter, desigFilter, zoneFilter, distFilter, statusFilter, noMgrOnly, sortBy, sortDir, page]
  );

  const bulkPreview = useMemo(
    () => validateBulkEmployeeCsv(bulkText, employees, state.departments, state.designations),
    [bulkText, employees, state.departments, state.designations]
  );

  const hierarchyTree = useMemo(() => buildEmployeeHierarchyTree(employees), [employees]);

  const auditEntries = useMemo(
    () => state.auditLogs.filter((l) => l.module === 'Employee Master' || l.action.toLowerCase().includes('employee')),
    [state.auditLogs]
  );

  const reportCsv = useMemo(
    () =>
      buildEmployeeReportCsv(
        activeReport,
        employees,
        state.users,
        state.departments,
        state.designations,
        state.zones,
        state.districts
      ),
    [activeReport, employees, state.users, state.departments, state.designations, state.zones, state.districts]
  );

  const openProfile = (emp: EmployeeRecord) => {
    setSelectedEmpId(emp.id);
    setProfileTab('overview');
    setReDept(emp.departmentId);
    setReDesig(emp.designationId);
    setReMgr(emp.reportingManagerId || '');
    setReReason('');
    setLinkUserDraft(emp.linkedUserId || '');
  };

  const openCreateForm = () => {
    setSelectedEmpId(null);
    setEditingId(null);
    setFEmpId(generateNextEmployeeId(employees));
    setFName('');
    setFAvatar('');
    setFDob('');
    setFGender('Prefer not to say');
    setFBlood('');
    setFPhone('');
    setFAltPhone('');
    setFEmail('');
    setFAddress('');
    setFEmgName('');
    setFEmgPhone('');
    setFEmgRel('');
    setFType('Permanent');
    setFCat('Full-Time');
    setFJoin(new Date().toISOString().slice(0, 10));
    setFStatus('Active');
    setFDept(state.departments[0]?.id || 'dep-it');
    setFDesig(state.designations[0]?.id || 'dg-se');
    setFMgr('');
    setFLoc('Chennai HQ');
    setFZones(['z-north']);
    setFDists(['dt-chn']);
    setFProjs('ENIL-TN-P1');
    setFSchools([]);
    setFTeam('');
    setFResp('');
    setFLinkedUser('');
    setTab('register');
  };

  const openEditForm = (emp: EmployeeRecord) => {
    setSelectedEmpId(null);
    setEditingId(emp.id);
    setFEmpId(emp.empId);
    setFName(emp.fullName);
    setFAvatar(emp.avatarDataUrl || '');
    setFDob(emp.dob || '');
    setFGender(emp.gender || 'Prefer not to say');
    setFBlood(emp.bloodGroup || '');
    setFPhone(emp.phone);
    setFAltPhone(emp.altPhone || '');
    setFEmail(emp.email);
    setFAddress(emp.address || '');
    setFEmgName(emp.emergencyContactName || '');
    setFEmgPhone(emp.emergencyContactPhone || '');
    setFEmgRel(emp.emergencyContactRelation || '');
    setFType(emp.employeeType);
    setFCat(emp.employmentCategory);
    setFJoin(emp.joiningDate);
    setFStatus(emp.status);
    setFDept(emp.departmentId);
    setFDesig(emp.designationId);
    setFMgr(emp.reportingManagerId || '');
    setFLoc(emp.workLocation);
    setFZones(emp.zoneIds);
    setFDists(emp.districtIds);
    setFProjs(emp.projectIds.join(', '));
    setFSchools(emp.schoolIds);
    setFTeam(emp.teamName || '');
    setFResp(emp.responsibilities || '');
    setFLinkedUser(emp.linkedUserId || '');
    setTab('register');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateEmployeeInput(
      { empId: fEmpId, fullName: fName, email: fEmail, phone: fPhone, departmentId: fDept, designationId: fDesig, reportingManagerId: fMgr || undefined },
      employees,
      editingId || undefined
    );
    if (!check.valid) {
      flash('err', check.error || 'Please check required employee fields.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const existing = editingId ? employees.find((x) => x.id === editingId) : undefined;
    const record: EmployeeRecord = {
      id: editingId || `emp-${Date.now()}`,
      empId: fEmpId.trim().toUpperCase(),
      fullName: fName.trim(),
      avatarDataUrl: fAvatar || undefined,
      dob: fDob || undefined,
      gender: fGender,
      bloodGroup: fBlood || undefined,
      phone: fPhone.trim(),
      altPhone: fAltPhone.trim() || undefined,
      email: fEmail.trim(),
      address: fAddress.trim() || undefined,
      emergencyContactName: fEmgName.trim() || undefined,
      emergencyContactPhone: fEmgPhone.trim() || undefined,
      emergencyContactRelation: fEmgRel.trim() || undefined,
      employeeType: fType,
      employmentCategory: fCat,
      joiningDate: fJoin,
      status: fStatus,
      departmentId: fDept,
      designationId: fDesig,
      reportingManagerId: fMgr || undefined,
      workLocation: fLoc.trim() || 'Chennai HQ',
      zoneIds: fZones,
      districtIds: fDists,
      projectIds: fProjs.split(',').map((s) => s.trim()).filter(Boolean),
      schoolIds: fSchools,
      teamName: fTeam.trim() || undefined,
      responsibilities: fResp.trim() || undefined,
      documents: existing?.documents || [],
      linkedUserId: fLinkedUser || undefined,
      accountAssociationHistory: existing?.accountAssociationHistory || [],
      historicalRecordsCount: existing?.historicalRecordsCount || 0,
      createdAt: existing?.createdAt || today,
      updatedAt: today,
      history: existing?.history || [],
    };
    if (editingId) {
      onUpdateEmployee(record, `Updated profile details for ${record.fullName} (${record.empId})`);
      flash('ok', `Updated employee ${record.fullName}.`);
    } else {
      onAddEmployee(record);
      flash('ok', `Registered employee ${record.fullName} (${record.empId}).`);
    }
    setEditingId(null);
    setTab('directory');
  };

  const handleAvatarUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFAvatar(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleImportBulk = () => {
    const validRows = bulkPreview.filter((r) => r.valid);
    if (validRows.length === 0) {
      flash('err', 'No valid rows available to import.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    let seq = parseInt(generateNextEmployeeId(employees).replace(/\D/g, ''), 10) || 90;
    const created: EmployeeRecord[] = validRows.map((r, i) => {
      const dept = state.departments.find((d) => d.code.toUpperCase() === r.departmentCode)!;
      const desig = state.designations.find((d) => d.code.toUpperCase() === r.designationCode)!;
      return {
        id: `emp-bulk-${Date.now()}-${i}`,
        empId: `ENIL-${String(seq++).padStart(3, '0')}`,
        fullName: r.fullName,
        phone: r.phone,
        email: r.email,
        employeeType: 'Permanent',
        employmentCategory: 'Full-Time',
        joiningDate: r.joiningDate || today,
        status: r.status,
        departmentId: dept.id,
        designationId: desig.id,
        workLocation: r.workLocation,
        zoneIds: ['z-north'],
        districtIds: ['dt-chn'],
        projectIds: ['ENIL-TN-P1'],
        schoolIds: [],
        documents: [],
        accountAssociationHistory: [],
        historicalRecordsCount: 0,
        createdAt: today,
        updatedAt: today,
        history: [],
      };
    });
    onBulkAddEmployees(created);
    flash('ok', `Imported ${created.length} employee record(s).`);
    setTab('directory');
  };

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const downloadCsv = (type: EmployeeReportType) => {
    const csv = buildEmployeeReportCsv(type, employees, state.users, state.departments, state.designations, state.zones, state.districts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil-employee-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const initials = (name: string) =>
    name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  const renderHierarchyNode = (node: EmpHierarchyNode, depth = 0): React.ReactNode => {
    const e = node.employee;
    return (
      <div key={e.id} className={depth > 0 ? 'ml-6 pl-4 border-l border-slate-700/80 relative mt-2.5' : 'mt-2.5'}>
        {depth > 0 && <span className="w-4 h-px bg-slate-700/80 absolute left-0 top-6" />}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                {e.avatarDataUrl ? <img src={e.avatarDataUrl} alt={e.fullName} className="w-8 h-8 rounded-full object-cover" /> : initials(e.fullName)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-white">{e.fullName}</span>
                  <span className="font-mono text-[10px] text-blue-300">{e.empId}</span>
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${STATUS_STYLE[e.status]}`}>{e.status}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {desigName(e.designationId)} • {deptName(e.departmentId)} • Direct: <strong className="text-slate-200">{node.directCount}</strong> | Indirect: <strong className="text-slate-200">{node.indirectCount}</strong>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => { setHierEditId(e.id); setHierMgrId(e.reportingManagerId || ''); }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold"
              >
                Change Manager
              </button>
              <button onClick={() => openProfile(e)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300" title="View Profile">
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {hierEditId === e.id && (
            <div className="mt-3 pt-3 border-t border-slate-700/70 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Reporting Manager:</span>
              <select value={hierMgrId} onChange={(ev) => setHierMgrId(ev.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="">None (Top Level)</option>
                {employees.filter((x) => x.id !== e.id).map((x) => <option key={x.id} value={x.id}>{x.fullName} ({x.empId})</option>)}
              </select>
              <button
                onClick={() => {
                  const err = onReassignEmployee(e.id, { reportingManagerId: hierMgrId || undefined }, 'Manager Change', 'Updated reporting line via hierarchy view');
                  if (err) flash('err', err);
                  else { flash('ok', `Updated reporting manager for ${e.fullName}.`); setHierEditId(''); }
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
              >
                Save
              </button>
              <button onClick={() => setHierEditId('')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
            </div>
          )}
        </div>
        {node.children.length > 0 && <div>{node.children.map((c) => renderHierarchyNode(c, depth + 1))}</div>}
      </div>
    );
  };

  // ==================== DETAILED EMPLOYEE PROFILE ====================
  if (selectedEmp) {
    const linkedUser = selectedEmp.linkedUserId ? state.users.find((u) => u.id === selectedEmp.linkedUserId) : undefined;
    const linkedRole = linkedUser ? state.roles.find((r) => r.id === linkedUser.roleId) : undefined;
    const enabledModules = linkedRole
      ? Object.keys(linkedRole.permissions || {}).filter((m) => Object.values(linkedRole.permissions[m] || {}).some(Boolean))
      : [];
    const directReports = employees.filter((e) => e.reportingManagerId === selectedEmp.id);

    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedEmpId(null)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <div className="w-11 h-11 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300 font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden">
              {selectedEmp.avatarDataUrl ? <img src={selectedEmp.avatarDataUrl} alt={selectedEmp.fullName} className="w-11 h-11 object-cover" /> : initials(selectedEmp.fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white">{selectedEmp.fullName}</h2>
                <span className="font-mono text-[11px] text-blue-300">{selectedEmp.empId}</span>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${STATUS_STYLE[selectedEmp.status]}`}>{selectedEmp.status}</span>
              </div>
              <div className="text-slate-400">{desigName(selectedEmp.designationId)} • {deptName(selectedEmp.departmentId)} • {selectedEmp.workLocation}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setStatusModal(selectedEmp); setStNext(selectedEmp.status === 'Active' ? 'On Leave' : 'Active'); setStReason(''); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/40 text-amber-300 font-semibold"
            >
              <Power className="w-3.5 h-3.5" /> Update Status
            </button>
            <button onClick={() => openEditForm(selectedEmp)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2">
          {([
            ['overview', 'Overview'],
            ['history', 'Employment History'],
            ['documents', 'Documents'],
            ['assignments', 'Assignments'],
            ['account', 'Account & Access'],
          ] as [ProfileTab, string][]).map(([id, label]) => (
            <button key={id} onClick={() => setProfileTab(id)} className={`px-3 py-1.5 rounded-lg font-semibold ${profileTab === id ? 'bg-blue-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
              {label}
            </button>
          ))}
        </div>

        {toast && (
          <div className={`px-3.5 py-2 rounded-lg border ${toast.type === 'ok' ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/40 border-rose-500/40 text-rose-200'}`}>
            {toast.text}
          </div>
        )}

        {profileTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white text-sm">Personal Information</h3>
              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div><span className="text-slate-400">Email:</span> <div className="text-white">{selectedEmp.email}</div></div>
                <div><span className="text-slate-400">Phone:</span> <div className="text-white">{selectedEmp.phone}</div></div>
                <div><span className="text-slate-400">DOB / Gender:</span> <div className="text-white">{selectedEmp.dob || '—'} / {selectedEmp.gender || '—'}</div></div>
                <div><span className="text-slate-400">Blood Group:</span> <div className="text-white">{selectedEmp.bloodGroup || '—'}</div></div>
                <div className="col-span-2"><span className="text-slate-400">Address:</span> <div className="text-white">{selectedEmp.address || '—'}</div></div>
                <div className="col-span-2"><span className="text-slate-400">Emergency Contact:</span> <div className="text-white">{selectedEmp.emergencyContactName ? `${selectedEmp.emergencyContactName} (${selectedEmp.emergencyContactRelation || 'Contact'}) — ${selectedEmp.emergencyContactPhone}` : '—'}</div></div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white text-sm">Employment & Reporting</h3>
              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div><span className="text-slate-400">Type / Category:</span> <div className="text-white">{selectedEmp.employeeType} • {selectedEmp.employmentCategory}</div></div>
                <div><span className="text-slate-400">Joining Date:</span> <div className="text-white font-mono">{selectedEmp.joiningDate}</div></div>
                <div><span className="text-slate-400">Reporting Manager:</span> <div className="text-cyan-300">{mgrName(selectedEmp.reportingManagerId)}</div></div>
                <div><span className="text-slate-400">Direct Reports:</span> <div className="text-white">{directReports.length} employee(s)</div></div>
                <div><span className="text-slate-400">Team:</span> <div className="text-white">{selectedEmp.teamName || '—'}</div></div>
                <div><span className="text-slate-400">Preserved Records:</span> <div className="text-emerald-300 font-mono">{selectedEmp.historicalRecordsCount || 0} linked</div></div>
              </div>
              {selectedEmp.statusReason && (
                <div className="p-2.5 rounded-lg bg-amber-950/25 border border-amber-500/30 text-amber-200 mt-2">
                  Status Note ({selectedEmp.statusEffectiveDate || '—'}): {selectedEmp.statusReason}
                </div>
              )}
            </div>
          </div>
        )}

        {profileTab === 'history' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="font-bold text-white text-sm">Transfer / Promote / Change Manager</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                <select value={reType} onChange={(e) => setReType(e.target.value as any)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  <option value="Department Transfer">Department Transfer</option>
                  <option value="Designation Change">Designation Change</option>
                  <option value="Promotion">Promotion</option>
                  <option value="Manager Change">Manager Change</option>
                </select>
                <select value={reDept} onChange={(e) => setReDept(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value={reDesig} onChange={(e) => setReDesig(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {state.designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value={reMgr} onChange={(e) => setReMgr(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  <option value="">No Manager</option>
                  {employees.filter((x) => x.id !== selectedEmp.id).map((x) => <option key={x.id} value={x.id}>{x.fullName}</option>)}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <input value={reReason} onChange={(e) => setReReason(e.target.value)} placeholder="Mandatory reason (min 4 chars)..." className="flex-1 min-w-[220px] px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
                <button
                  onClick={() => {
                    const err = onReassignEmployee(selectedEmp.id, { departmentId: reDept, designationId: reDesig, reportingManagerId: reMgr || undefined }, reType, reReason);
                    if (err) flash('err', err);
                    else { flash('ok', `Recorded ${reType}.`); setReReason(''); }
                  }}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Apply Change
                </button>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white text-sm">Complete Employment & Status Timeline</h3>
              {selectedEmp.history.map((h) => (
                <div key={h.id} className="p-2.5 rounded-lg bg-slate-800/50 flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 text-[10px] font-bold mr-2">{h.category}</span>
                    <span className="text-white font-medium">{h.summary}</span>
                    {h.reason && <div className="text-[11px] text-slate-400 mt-0.5">Reason: {h.reason} • By {h.actor}</div>}
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {profileTab === 'documents' && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex flex-wrap gap-2">
              <select value={docCat} onChange={(e) => setDocCat(e.target.value as EmployeeDocument['category'])} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {EMPLOYEE_DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document filename (e.g., Degree_Cert.pdf)" className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <button
                onClick={() => {
                  if (!docName.trim()) return flash('err', 'Enter a document filename.');
                  onAddDocument(selectedEmp.id, { id: `ed-${Date.now()}`, category: docCat, name: docName.trim(), uploadedAt: new Date().toISOString().slice(0, 10), sizeLabel: '240 KB' });
                  setDocName('');
                  flash('ok', 'Added document metadata.');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
              >
                Add Document
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {selectedEmp.documents.map((doc) => (
                <div key={doc.id} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/60 flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">{doc.name}</div>
                    <div className="text-[10px] text-slate-400">{doc.category} • {doc.uploadedAt} • {doc.sizeLabel}</div>
                  </div>
                </div>
              ))}
              {selectedEmp.documents.length === 0 && <div className="text-slate-400 p-4">No documents uploaded yet.</div>}
            </div>
          </div>
        )}

        {profileTab === 'assignments' && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-3 rounded-lg bg-slate-800/40"><div className="text-[10px] uppercase text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> Regions & Districts</div><div className="text-white mt-1 font-semibold">{zoneLabel(selectedEmp.zoneIds)}</div><div className="text-slate-300 mt-0.5">{distLabel(selectedEmp.districtIds)}</div></div>
            <div className="p-3 rounded-lg bg-slate-800/40"><div className="text-[10px] uppercase text-slate-400">Projects & Schools</div><div className="text-white mt-1 font-mono">{selectedEmp.projectIds.join(', ') || 'None'}</div><div className="text-slate-300 mt-0.5">{selectedEmp.schoolIds.includes('ALL') ? 'All Schools' : selectedEmp.schoolIds.map((s) => state.schools.find((sc) => sc.id === s)?.name || s).join(', ') || 'None assigned'}</div></div>
            <div className="p-3 rounded-lg bg-slate-800/40 md:col-span-2"><div className="text-[10px] uppercase text-slate-400">Operational Responsibilities</div><div className="text-slate-200 mt-1">{selectedEmp.responsibilities || 'No operational responsibilities documented.'}</div></div>
          </div>
        )}

        {profileTab === 'account' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/35 text-amber-200 flex items-start gap-2">
              <Shield className="w-4 h-4 shrink-0 mt-0.5" />
              <span><strong>Separation Principle:</strong> Employee Master stores HR & organisational records. Login accounts and permissions remain independently managed in User Management & RBAC.</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select value={linkUserDraft} onChange={(e) => setLinkUserDraft(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  <option value="">— No Linked Login Account —</option>
                  {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email}) [{u.status}]</option>)}
                </select>
                <button
                  onClick={() => { onLinkAccount(selectedEmp.id, linkUserDraft || null); flash('ok', linkUserDraft ? 'Linked ENIL login account.' : 'Unlinked login account.'); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  {linkUserDraft ? <Link2 className="w-3.5 h-3.5" /> : <Unlink className="w-3.5 h-3.5" />} Save Link
                </button>
              </div>
              {linkedUser ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 rounded-lg bg-slate-800/50">
                  <div><div className="text-[10px] uppercase text-slate-400">Account Email</div><div className="text-white">{linkedUser.email}</div></div>
                  <div><div className="text-[10px] uppercase text-slate-400">Assigned Role</div><div className="text-blue-300 font-semibold">{linkedRole ? roleName(linkedRole.id) : '—'}</div></div>
                  <div><div className="text-[10px] uppercase text-slate-400">Account Status</div><div className="uppercase font-bold text-emerald-300">{linkedUser.status}</div></div>
                  <div><div className="text-[10px] uppercase text-slate-400">Last Login</div><div className="font-mono text-slate-200">{linkedUser.lastLogin}</div></div>
                  <div className="col-span-2 md:col-span-4"><div className="text-[10px] uppercase text-slate-400">Effective Role Modules</div><div className="text-slate-200">{enabledModules.map((m) => m.replace(/_/g, ' ')).join(', ') || 'None enabled'}</div></div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-slate-800/40 text-slate-400">This employee record has no linked ENIL login account.</div>
              )}
              <div>
                <div className="text-[10px] uppercase text-slate-400 mb-1">Account Association History</div>
                {selectedEmp.accountAssociationHistory.map((a) => (
                  <div key={a.id} className="p-2 rounded bg-slate-800/40 flex justify-between gap-2 mb-1">
                    <span className="text-slate-200">{a.action}</span>
                    <span className="font-mono text-[10px] text-slate-400">{a.time}</span>
                  </div>
                ))}
                {selectedEmp.accountAssociationHistory.length === 0 && <div className="text-slate-500">No account association events yet.</div>}
              </div>
            </div>
          </div>
        )}

        {statusModal && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-white">Update Employment Status</h3>
              <p className="text-slate-400">Historical project, financial, and operational records are preserved permanently upon deactivation.</p>
              <select value={stNext} onChange={(e) => setStNext(e.target.value as EmploymentStatus)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                {EMPLOYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="date" value={stDate} onChange={(e) => setStDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <textarea rows={3} value={stReason} onChange={(e) => setStReason(e.target.value)} placeholder="Mandatory reason (min 4 characters)..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setStatusModal(null)} className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
                <button
                  onClick={() => {
                    const err = onChangeEmployeeStatus(statusModal.id, stNext, stReason, stDate);
                    if (err) flash('err', err);
                    else { flash('ok', `Status updated to ${stNext}.`); setStatusModal(null); }
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                >
                  Confirm Status
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const tabs: { id: EmpTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'directory', label: 'Directory', icon: <List className="w-3.5 h-3.5" /> },
    { id: 'register', label: editingId ? 'Edit' : 'Register', icon: <Plus className="w-3.5 h-3.5" /> },
    { id: 'bulk', label: 'Bulk CSV', icon: <Upload className="w-3.5 h-3.5" /> },
    { id: 'hierarchy', label: 'Hierarchy', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-3.5 h-3.5" /> },
    { id: 'audit', label: 'Audit', icon: <History className="w-3.5 h-3.5" /> },
  ];

  const reportCards: { id: EmployeeReportType; label: string }[] = [
    { id: 'directory', label: 'Employee Directory Report' },
    { id: 'by_department', label: 'Department-wise Employee Report' },
    { id: 'by_designation', label: 'Designation-wise Employee Report' },
    { id: 'by_region_district', label: 'Region & District Distribution' },
    { id: 'active_inactive', label: 'Active / Non-Active Report' },
    { id: 'new_employees', label: 'New Employee Report' },
    { id: 'transfer_history', label: 'Employee Transfer History' },
    { id: 'employment_status', label: 'Employment Status Summary' },
    { id: 'reporting_hierarchy', label: 'Reporting Hierarchy Report' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            <span>Employee Master</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {dash.total} Records
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Centralised employee records, HR status, reporting hierarchy & separate account linking across ENIL.
          </p>
        </div>
        <button onClick={openCreateForm} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> Register Employee
        </button>
      </div>

      {/* Single-row Tab Bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {toast && (
        <div className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${toast.type === 'ok' ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/40 border-rose-500/40 text-rose-200'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Total</div><div className="text-2xl font-mono font-bold text-white mt-0.5">{dash.total}</div></div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Active</div><div className="text-2xl font-mono font-bold text-emerald-400 mt-0.5">{dash.active}</div></div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Inactive</div><div className="text-2xl font-mono font-bold text-slate-300 mt-0.5">{dash.inactive}</div></div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">On Leave</div><div className="text-2xl font-mono font-bold text-amber-300 mt-0.5">{dash.onLeave}</div></div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Suspended</div><div className="text-2xl font-mono font-bold text-rose-400 mt-0.5">{dash.suspended}</div></div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Newly Added</div><div className="text-2xl font-mono font-bold text-cyan-400 mt-0.5">{dash.newlyRegistered}</div></div>
            <button onClick={() => { setNoMgrOnly(true); setTab('directory'); }} className="text-left p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 hover:border-amber-400/60">
              <div className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1"><UserX className="w-3 h-3" /> No Manager</div>
              <div className="text-2xl font-mono font-bold text-amber-300 mt-0.5">{dash.withoutManager}</div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white">Employees by Department</h3>
              {dash.byDepartment.map((d) => (
                <div key={d.id} className="flex justify-between gap-2 text-[11px] p-1.5 rounded bg-slate-800/40">
                  <span className="text-slate-200 truncate">{d.name}</span>
                  <span className="font-mono text-blue-300 shrink-0">{d.count}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white">Employees by Designation</h3>
              {dash.byDesignation.map((d) => (
                <div key={d.id} className="flex justify-between gap-2 text-[11px] p-1.5 rounded bg-slate-800/40">
                  <span className="text-slate-200 truncate">{d.name}</span>
                  <span className="font-mono text-cyan-300 shrink-0">{d.count}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="font-bold text-white">By Region & District</h3>
              <div className="text-[10px] uppercase text-slate-400">Zones</div>
              {dash.byRegion.map((z) => (
                <div key={z.id} className="flex justify-between text-[11px]"><span className="text-slate-300">{z.name}</span><span className="font-mono text-white">{z.count}</span></div>
              ))}
              <div className="text-[10px] uppercase text-slate-400 pt-2">Districts</div>
              {dash.byDistrict.map((d) => (
                <div key={d.id} className="flex justify-between text-[11px]"><span className="text-slate-300">{d.name}</span><span className="font-mono text-white">{d.count}</span></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. DIRECTORY */}
      {tab === 'directory' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 bg-slate-900 p-3 rounded-xl border border-slate-800">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, ID, email, phone..." className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Departments</option>
              {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={desigFilter} onChange={(e) => { setDesigFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Designations</option>
              {state.designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="all">All Status</option>
              {EMPLOYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer">
              <input type="checkbox" checked={noMgrOnly} onChange={(e) => { setNoMgrOnly(e.target.checked); setPage(1); }} />
              <span className="truncate">No Manager</span>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <select value={zoneFilter} onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200">
              <option value="all">All Regions</option>
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
            <select value={distFilter} onChange={(e) => { setDistFilter(e.target.value); setPage(1); }} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200">
              <option value="all">All Districts</option>
              {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="text-left px-3.5 py-2.5 cursor-pointer" onClick={() => toggleSort('fullName')}><span className="inline-flex items-center gap-1">Employee <ArrowUpDown className="w-3 h-3" /></span></th>
                  <th className="text-left px-3 py-2.5">Dept / Designation</th>
                  <th className="text-left px-3 py-2.5">Contact</th>
                  <th className="text-left px-3 py-2.5">Manager / Location</th>
                  <th className="text-left px-3 py-2.5 cursor-pointer" onClick={() => toggleSort('joiningDate')}><span className="inline-flex items-center gap-1">Joined <ArrowUpDown className="w-3 h-3" /></span></th>
                  <th className="text-left px-3 py-2.5">Status</th>
                  <th className="text-left px-3 py-2.5">Account</th>
                  <th className="text-right px-3.5 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paged.rows.map((e) => {
                  const u = e.linkedUserId ? state.users.find((x) => x.id === e.linkedUserId) : undefined;
                  return (
                    <tr key={e.id} className="hover:bg-slate-800/40">
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-blue-600/20 text-blue-300 font-bold text-[10px] flex items-center justify-center shrink-0 overflow-hidden">
                            {e.avatarDataUrl ? <img src={e.avatarDataUrl} alt={e.fullName} className="w-7 h-7 object-cover" /> : initials(e.fullName)}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{e.fullName}</div>
                            <div className="font-mono text-[10px] text-slate-400">{e.empId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5"><div className="text-slate-200">{desigName(e.designationId)}</div><div className="text-[10px] text-slate-400">{deptName(e.departmentId)}</div></td>
                      <td className="px-3 py-2.5"><div className="text-slate-300">{e.phone}</div><div className="text-[10px] text-slate-400">{e.email}</div></td>
                      <td className="px-3 py-2.5"><div className="text-slate-200">{e.reportingManagerId ? mgrName(e.reportingManagerId) : <span className="text-amber-300">Unassigned</span>}</div><div className="text-[10px] text-slate-400">{e.workLocation}</div></td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-slate-400 whitespace-nowrap">{e.joiningDate}</td>
                      <td className="px-3 py-2.5"><span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded whitespace-nowrap ${STATUS_STYLE[e.status]}`}>{e.status}</span></td>
                      <td className="px-3 py-2.5">
                        {u ? <span className="text-[10px] font-semibold text-emerald-300 uppercase">{u.status}</span> : <span className="text-[10px] text-slate-500">Unlinked</span>}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        <button onClick={() => openProfile(e)} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 mr-1" title="Open Profile"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => openEditForm(e)} className="p-1.5 rounded bg-slate-800 hover:bg-blue-600/30 text-blue-300" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Showing {paged.rows.length} of {paged.totalFiltered} employee(s) • Page {paged.page} / {paged.totalPages}</span>
            <div className="flex gap-1.5">
              <button disabled={paged.page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40"><ChevronLeft className="w-3.5 h-3.5" /> Prev</button>
              <button disabled={paged.page >= paged.totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 disabled:opacity-40">Next <ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REGISTER / EDIT */}
      {tab === 'register' && (
        <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1"><span className="text-slate-400">Employee ID (Auto)</span><input value={fEmpId} onChange={(e) => setFEmpId(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-blue-300 font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Full Name *</span><input value={fName} onChange={(e) => setFName(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Profile Photo</span><input type="file" accept="image/*" onChange={(e) => handleAvatarUpload(e.target.files?.[0])} className="w-full px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300" /></label>
              <label className="space-y-1"><span className="text-slate-400">Date of Birth</span><input type="date" value={fDob} onChange={(e) => setFDob(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Gender</span><select value={fGender} onChange={(e) => setFGender(e.target.value as any)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"><option>Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></label>
              <label className="space-y-1"><span className="text-slate-400">Blood Group</span><select value={fBlood} onChange={(e) => setFBlood(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"><option value="">Optional</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Contact Number *</span><input value={fPhone} onChange={(e) => setFPhone(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Alt Contact</span><input value={fAltPhone} onChange={(e) => setFAltPhone(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Email Address *</span><input type="email" value={fEmail} onChange={(e) => setFEmail(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1 md:col-span-3"><span className="text-slate-400">Residential Address</span><input value={fAddress} onChange={(e) => setFAddress(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Emergency Contact Name</span><input value={fEmgName} onChange={(e) => setFEmgName(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Emergency Phone</span><input value={fEmgPhone} onChange={(e) => setFEmgPhone(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Relation</span><input value={fEmgRel} onChange={(e) => setFEmgRel(e.target.value)} placeholder="Parent / Spouse" className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Employment & Organisational Mapping</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1"><span className="text-slate-400">Employee Type</span><select value={fType} onChange={(e) => setFType(e.target.value as any)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">{EMPLOYEE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Employment Category</span><select value={fCat} onChange={(e) => setFCat(e.target.value as any)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">{EMPLOYMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Joining Date</span><input type="date" value={fJoin} onChange={(e) => setFJoin(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Department *</span><select value={fDept} onChange={(e) => setFDept(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">{state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Designation *</span><select value={fDesig} onChange={(e) => setFDesig(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">{state.designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Reporting Manager</span><select value={fMgr} onChange={(e) => setFMgr(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"><option value="">None (Top Level)</option>{employees.filter((x) => x.id !== editingId).map((x) => <option key={x.id} value={x.id}>{x.fullName} ({x.empId})</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Work Location</span><input value={fLoc} onChange={(e) => setFLoc(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Status</span><select value={fStatus} onChange={(e) => setFStatus(e.target.value as EmploymentStatus)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">{EMPLOYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Projects (comma-sep)</span><input value={fProjs} onChange={(e) => setFProjs(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Region</span><select value={fZones[0] || ''} onChange={(e) => setFZones(e.target.value ? [e.target.value] : [])} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"><option value="ALL">All Zones</option>{state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">District</span><select value={fDists[0] || ''} onChange={(e) => setFDists(e.target.value ? [e.target.value] : [])} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"><option value="ALL">All Districts</option>{state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Team Name</span><input value={fTeam} onChange={(e) => setFTeam(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
            </div>
            <label className="block space-y-1"><span className="text-slate-400">Operational Responsibilities</span><textarea rows={2} value={fResp} onChange={(e) => setFResp(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" /></label>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Link2 className="w-4 h-4 text-blue-400" /> Account Association (Optional & Independent)</h3>
            <p className="text-[11px] text-amber-200 bg-amber-950/25 border border-amber-500/30 rounded-lg p-2.5">
              Linking associates this employee record with an existing ENIL login account. Roles and permissions are strictly controlled inside User Management &amp; RBAC.
            </p>
            <select value={fLinkedUser} onChange={(e) => setFLinkedUser(e.target.value)} className="w-full md:w-1/2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="">Leave Unlinked (No Login Account)</option>
              {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.email} [{u.status}]</option>)}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"><Save className="w-3.5 h-3.5" /> {editingId ? 'Save Employee' : 'Register Employee'}</button>
          </div>
        </form>
      )}

      {/* 4. BULK CSV */}
      {tab === 'bulk' && (
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <h3 className="text-sm font-bold text-white">Bulk Employee Import (CSV)</h3>
            <p className="text-slate-400">Columns: <code>FullName, Email, Phone, DeptCode, DesigCode, Location, JoiningDate, Status</code></p>
            <textarea rows={5} value={bulkText} onChange={(e) => setBulkText(e.target.value)} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 font-mono" />
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Valid: <strong className="text-emerald-300">{bulkPreview.filter((r) => r.valid).length}</strong> • Errors: <strong className="text-rose-300">{bulkPreview.filter((r) => !r.valid).length}</strong></span>
              <button onClick={handleImportBulk} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">Import Valid Rows</button>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                <tr><th className="text-left px-3 py-2">#</th><th className="text-left px-3 py-2">Name</th><th className="text-left px-3 py-2">Email</th><th className="text-left px-3 py-2">Dept / Desig</th><th className="text-left px-3 py-2">Validation</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bulkPreview.map((r) => (
                  <tr key={r.rowNum}>
                    <td className="px-3 py-2 font-mono">{r.rowNum}</td>
                    <td className="px-3 py-2 text-white">{r.fullName}</td>
                    <td className="px-3 py-2 text-slate-300">{r.email}</td>
                    <td className="px-3 py-2 font-mono text-slate-300">{r.departmentCode} / {r.designationCode}</td>
                    <td className="px-3 py-2">{r.valid ? <span className="text-emerald-300 font-semibold">Ready</span> : <span className="text-rose-300">{r.errors.join('; ')}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. HIERARCHY */}
      {tab === 'hierarchy' && (
        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
            <strong className="text-white">Visual Reporting Hierarchy:</strong> Shows direct &amp; indirect report counts. Click <strong>Change Manager</strong> to update reporting lines (circular loops blocked).
          </div>
          {hierarchyTree.map((root) => renderHierarchyNode(root, 0))}
        </div>
      )}

      {/* 6. REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reportCards.map((rc) => (
              <div key={rc.id} className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 ${activeReport === rc.id ? 'bg-blue-950/25 border-blue-500/50' : 'bg-slate-900 border-slate-800'}`}>
                <button onClick={() => setActiveReport(rc.id)} className="text-left font-semibold text-white">{rc.label}</button>
                <button onClick={() => downloadCsv(rc.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-semibold shrink-0"><Download className="w-3.5 h-3.5" /> CSV</button>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h3 className="font-bold text-white mb-2">Preview: {reportCards.find((r) => r.id === activeReport)?.label}</h3>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 overflow-x-auto font-mono max-h-64 whitespace-pre">{reportCsv}</pre>
          </div>
        </div>
      )}

      {/* 7. AUDIT */}
      {tab === 'audit' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white flex items-center gap-2"><Lock className="w-4 h-4 text-amber-400" /> Immutable Employee Audit Log</h3>
            <span className="text-[10px] font-mono text-slate-400">Read-Only • {auditEntries.length} record(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-800/70 text-[10px] uppercase text-slate-400">
                <tr><th className="text-left px-3 py-2">Timestamp</th><th className="text-left px-3 py-2">Actor</th><th className="text-left px-3 py-2">Action</th><th className="text-left px-3 py-2">Target</th><th className="text-left px-3 py-2">Reason</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {auditEntries.map((l) => (
                  <tr key={l.id}><td className="px-3 py-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">{l.timestamp}</td><td className="px-3 py-2 text-white font-semibold">{l.actor}</td><td className="px-3 py-2 text-slate-200">{l.action}</td><td className="px-3 py-2 font-mono text-[10px] text-blue-300">{l.target}</td><td className="px-3 py-2 text-slate-400">{l.reason || '—'}</td></tr>
                ))}
                {auditEntries.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-slate-400">No Employee Master audit entries recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
