import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  UserPlus,
  Edit3,
  CheckCircle2,
  Ban,
  Power,
  Eye,
  X,
  Upload,
  FileSpreadsheet,
  ArrowUpDown,
  ShieldAlert,
  Camera,
  Paperclip,
  History,
  Clock,
} from 'lucide-react';
import {
  SAUser,
  SuperAdminSection,
  SuperAdminState,
  UserDocument,
  UserStatus,
} from '../types';
import { buildUsersCsv } from '../security';
import {
  BulkCsvRowPreview,
  sortAndFilterUamUsers,
  validateBulkUserCsv,
} from '../uamLogic';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onCreateUser: (user: SAUser) => void;
  onBulkCreateUsers: (users: SAUser[]) => void;
  onUpdateUser: (user: SAUser, actionDesc: string) => void;
  onChangeStatus: (userId: string, status: UserStatus, reason: string) => string | null;
  onSwitchSection: (s: SuperAdminSection) => void;
}

const SAMPLE_CSV = [
  'empId,name,email,phone,roleCode,deptCode,zoneCode,distCode,expiry,status',
  'ENIL-201,Lakshmi Priya,lakshmi.p@enilsolar.org,+91 98401 55101,SURVEY_ENG,DEP-ENG,ZN-01,DT-CHN,2027-12-31,pending',
  'ENIL-202,Sathish Kumar,sathish.k@enilsolar.org,+91 98401 55102,QUALITY_ENG,DEP-QA,ZN-02,DT-MDU,2027-12-31,active',
  'ENIL-203,Invalid Dup,karthik.s@enilsolar.org,+91 98401 55103,FIELD_TECH,DEP-OPS,ZN-01,DT-CHN,2027-12-31,pending',
].join('\n');

export const UserManagementView: React.FC<Props> = ({
  state,
  section,
  onCreateUser,
  onBulkCreateUsers,
  onUpdateUser,
  onChangeStatus,
  onSwitchSection,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [lifecycleTab, setLifecycleTab] = useState<'all' | UserStatus>('all');
  const [sortBy, setSortBy] = useState<'name' | 'empId' | 'status' | 'accessExpiry' | 'lastLogin'>('empId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [selectedUser, setSelectedUser] = useState<SAUser | null>(null);
  const [editingUser, setEditingUser] = useState<SAUser | null>(null);
  const [statusModal, setStatusModal] = useState<{ user: SAUser; nextStatus: UserStatus } | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  // Registration form state
  const [empId, setEmpId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState(state.roles[1]?.id || state.roles[0].id);
  const [departmentId, setDepartmentId] = useState(state.departments[0].id);
  const [designationId, setDesignationId] = useState(state.designations[0].id);
  const [zoneId, setZoneId] = useState(state.zones[0].id);
  const [districtId, setDistrictId] = useState(state.districts[0].id);
  const [schoolId, setSchoolId] = useState(state.schools[0].id);
  const [project, setProject] = useState('ENIL-TN-P1');
  const [regStatus, setRegStatus] = useState<UserStatus>('pending');
  const [validFrom, setValidFrom] = useState(new Date().toISOString().slice(0, 10));
  const [accessExpiry, setAccessExpiry] = useState('2027-12-31');
  const [regNote, setRegNote] = useState('');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined);
  const [docs, setDocs] = useState<UserDocument[]>([]);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  // Bulk CSV upload state
  const [csvText, setCsvText] = useState('');
  const [bulkPreview, setBulkPreview] = useState<BulkCsvRowPreview[]>([]);

  const statusFilter =
    section === 'users-active'
      ? 'active'
      : section === 'users-suspended'
      ? 'suspended'
      : section === 'users-pending'
      ? 'pending'
      : section === 'users-lifecycle'
      ? lifecycleTab
      : 'all';

  const roleMap = useMemo(() => Object.fromEntries(state.roles.map((r) => [r.id, r.name])), [state.roles]);
  const deptMap = useMemo(() => Object.fromEntries(state.departments.map((d) => [d.id, d.name])), [state.departments]);
  const desigMap = useMemo(() => Object.fromEntries(state.designations.map((d) => [d.id, d.name])), [state.designations]);

  const filtered = useMemo(
    () =>
      sortAndFilterUamUsers(state.users, {
        search,
        status: statusFilter,
        roleId: roleFilter,
        zoneId: zoneFilter,
        districtId: districtFilter,
        departmentId: deptFilter,
        sortBy,
        sortDir,
      }),
    [state.users, search, statusFilter, roleFilter, zoneFilter, districtFilter, deptFilter, sortBy, sortDir]
  );

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const handleExportCsv = () => {
    const csv = buildUsersCsv(filtered, roleMap, deptMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil-users-${statusFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setEmpId('');
    setName('');
    setEmail('');
    setPhone('');
    setRegStatus('pending');
    setRegNote('');
    setAvatarDataUrl(undefined);
    setDocs([]);
    setEditingUser(null);
  };

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarDataUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleDocUpload = (files: FileList | null) => {
    if (!files) return;
    const now = new Date().toISOString().slice(0, 10);
    const next: UserDocument[] = Array.from(files).map((f) => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      type: f.type || 'Document',
      uploadedAt: now,
      sizeLabel: `${Math.max(1, Math.round(f.size / 1024))} KB`,
    }));
    setDocs((prev) => [...prev, ...next]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

    if (editingUser) {
      onUpdateUser(
        {
          ...editingUser,
          empId: empId.trim() || editingUser.empId,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          roleId,
          departmentId,
          designationId,
          zoneIds: [zoneId],
          districtIds: [districtId],
          schoolIds: [schoolId],
          projects: project.split(',').map((p) => p.trim()).filter(Boolean),
          validFrom,
          validTo: accessExpiry,
          accessExpiry,
          avatarDataUrl: avatarDataUrl ?? editingUser.avatarDataUrl,
          documents: docs.length ? docs : editingUser.documents,
          registrationNote: regNote.trim() || editingUser.registrationNote,
        },
        `Updated user profile & organisational assignments for ${name.trim()}`
      );
      setFormMsg(`Updated ${name.trim()}.`);
      resetForm();
      onSwitchSection('users-all');
      return;
    }

    const newUser: SAUser = {
      id: `u-${Date.now()}`,
      empId: empId.trim() || `ENIL-${String(state.users.length + 101)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+91 90000 00000',
      roleId,
      departmentId,
      designationId,
      zoneIds: [zoneId],
      districtIds: [districtId],
      schoolIds: [schoolId],
      projects: project.split(',').map((p) => p.trim()).filter(Boolean),
      status: regStatus,
      validFrom,
      validTo: accessExpiry,
      accessExpiry,
      lastLogin: 'Never',
      avatarDataUrl,
      documents: docs,
      registrationNote: regNote.trim(),
      registeredAt: now,
      registeredBy: state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin',
      statusHistory: [
        {
          id: `sh-${Date.now()}`,
          fromStatus: 'pending',
          toStatus: regStatus,
          reason: regNote.trim() || 'Initial registration',
          changedBy: state.users.find((u) => u.isCurrentAdmin)?.name || 'Super Admin',
          changedAt: now,
        },
      ],
      activityLog: [{ id: `al-${Date.now()}`, time: now, action: `Registered as ${regStatus.toUpperCase()} by Super Admin` }],
    };
    onCreateUser(newUser);
    setFormMsg(`Registered user ${newUser.name} (${newUser.empId}).`);
    resetForm();
    onSwitchSection('users-all');
  };

  const startEdit = (u: SAUser) => {
    setEditingUser(u);
    setEmpId(u.empId);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone);
    setRoleId(u.roleId);
    setDepartmentId(u.departmentId);
    setDesignationId(u.designationId);
    setZoneId(u.zoneIds[0] === 'ALL' ? state.zones[0].id : u.zoneIds[0] || state.zones[0].id);
    setDistrictId(u.districtIds[0] === 'ALL' ? state.districts[0].id : u.districtIds[0] || state.districts[0].id);
    setSchoolId(u.schoolIds[0] === 'ALL' ? state.schools[0].id : u.schoolIds[0] || state.schools[0].id);
    setProject(u.projects.join(', '));
    setValidFrom(u.validFrom || new Date().toISOString().slice(0, 10));
    setAccessExpiry(u.accessExpiry);
    setRegStatus(u.status);
    setRegNote(u.registrationNote || '');
    setAvatarDataUrl(u.avatarDataUrl);
    setDocs(u.documents || []);
    onSwitchSection('users-create');
  };

  const confirmStatusChange = () => {
    if (!statusModal) return;
    const err = onChangeStatus(statusModal.user.id, statusModal.nextStatus, statusReason);
    if (err) {
      setStatusError(err);
      return;
    }
    setFormMsg(`Updated ${statusModal.user.name} status to ${statusModal.nextStatus.toUpperCase()}.`);
    setStatusModal(null);
    setStatusReason('');
    setStatusError(null);
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enil-bulk-user-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkFileUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setCsvText(content);
      setBulkPreview(validateBulkUserCsv(content, state.users, state));
    };
    reader.readAsText(file);
  };

  const handleImportValidRows = () => {
    const valid = bulkPreview.filter((r) => r.valid);
    if (valid.length === 0) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const created: SAUser[] = valid.map((r, idx) => ({
      id: `u-bulk-${Date.now()}-${idx}`,
      empId: r.empId,
      name: r.name,
      email: r.email,
      phone: r.phone,
      roleId: r.resolvedRoleId || state.roles[0].id,
      departmentId: r.resolvedDeptId || state.departments[0].id,
      designationId: state.designations[0].id,
      zoneIds: [r.resolvedZoneId || state.zones[0].id],
      districtIds: [r.resolvedDistrictId || state.districts[0].id],
      schoolIds: [state.schools[0].id],
      projects: ['ENIL-TN-P1'],
      status: r.status,
      accessExpiry: r.accessExpiry,
      validFrom: now.slice(0, 10),
      validTo: r.accessExpiry,
      lastLogin: 'Never',
      registeredAt: now,
      registeredBy: 'Bulk CSV Import',
      activityLog: [{ id: `al-b-${Date.now()}-${idx}`, time: now, action: 'Bulk imported via CSV validation pipeline' }],
    }));
    onBulkCreateUsers(created);
    setFormMsg(`Successfully imported ${created.length} validated user(s).`);
    setCsvText('');
    setBulkPreview([]);
    onSwitchSection('users-all');
  };

  // --- Bulk CSV / Excel Upload View ---
  if (section === 'users-bulk') {
    const validCount = bulkPreview.filter((r) => r.valid).length;
    const invalidCount = bulkPreview.length - validCount;
    return (
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Bulk User Registration (CSV / Excel TSV)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Upload a CSV file or paste Excel columns to preview validation errors before importing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleDownloadSampleCsv} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Sample Template
            </button>
            <button onClick={() => onSwitchSection('users-all')} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700">
              Back to Users
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          <label className="p-5 rounded-xl border border-dashed border-slate-700 bg-slate-800/40 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-500/60 transition-colors">
            <Upload className="w-6 h-6 text-blue-400" />
            <span className="font-semibold text-white">Upload .CSV or .TSV File</span>
            <span className="text-[10px] text-slate-400">Columns: empId, name, email, phone, roleCode, deptCode, zoneCode, distCode, expiry, status</span>
            <input type="file" accept=".csv,.tsv,.txt" className="hidden" onChange={(e) => handleBulkFileUpload(e.target.files?.[0])} />
          </label>
          <div className="lg:col-span-2 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-300">Or Paste CSV / Excel Rows</label>
              <button
                type="button"
                onClick={() => {
                  setCsvText(SAMPLE_CSV);
                  setBulkPreview(validateBulkUserCsv(SAMPLE_CSV, state.users, state));
                }}
                className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold"
              >
                Load Sample Rows
              </button>
            </div>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Paste CSV or tab-separated Excel rows here..."
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-[11px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBulkPreview(validateBulkUserCsv(csvText, state.users, state))}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold"
              >
                Validate & Preview
              </button>
            </div>
          </div>
        </div>

        {bulkPreview.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 font-bold">{validCount} Valid Ready</span>
                <span className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 font-bold">{invalidCount} Errors Blocked</span>
              </div>
              <button
                disabled={validCount === 0}
                onClick={handleImportValidRows}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold"
              >
                Import {validCount} Valid User(s)
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="py-2 px-3">Row</th>
                    <th className="py-2 px-3">Emp ID & Name</th>
                    <th className="py-2 px-3">Email</th>
                    <th className="py-2 px-3">Role</th>
                    <th className="py-2 px-3">Expiry</th>
                    <th className="py-2 px-3">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {bulkPreview.map((r) => (
                    <tr key={r.rowNum} className={r.valid ? 'bg-slate-900' : 'bg-rose-950/20'}>
                      <td className="py-2 px-3 font-mono text-[11px]">#{r.rowNum}</td>
                      <td className="py-2 px-3"><span className="text-white font-semibold">{r.name || '—'}</span> <span className="text-[10px] text-slate-400 font-mono">({r.empId})</span></td>
                      <td className="py-2 px-3 font-mono text-[11px]">{r.email || '—'}</td>
                      <td className="py-2 px-3 font-mono text-[11px]">{r.roleCode || '—'}</td>
                      <td className="py-2 px-3 font-mono text-[11px]">{r.accessExpiry}</td>
                      <td className="py-2 px-3">
                        {r.valid ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">Valid</span>
                        ) : (
                          <span className="text-[10px] text-rose-300 font-semibold">{r.errors.join(' • ')}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Create / Edit User Registration View ---
  if (section === 'users-create') {
    return (
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-400" />
              <span>{editingUser ? `Edit User: ${editingUser.name}` : 'User Registration'}</span>
            </h2>
            <p className="text-xs text-slate-400">
              Complete employee details, org hierarchy scope, profile photograph, supporting documents & validity window.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onSwitchSection('users-bulk')} className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-xs text-emerald-300 font-semibold hover:bg-emerald-600/30 flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Bulk CSV Upload
            </button>
            <button onClick={() => { resetForm(); onSwitchSection('users-all'); }} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700">
              Back to Users
            </button>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Profile photo & docs */}
          <div className="md:col-span-3 flex flex-wrap items-center gap-4 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              {avatarDataUrl ? (
                <img src={avatarDataUrl} alt="User avatar preview" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-5 h-5 text-slate-500" />
              )}
            </div>
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold cursor-pointer">
                <Camera className="w-3.5 h-3.5 text-blue-400" /> Upload Profile Photo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e.target.files?.[0])} />
              </label>
              <div className="text-[10px] text-slate-400">PNG/JPG preview saved to local profile record</div>
            </div>
            <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
              <label className="inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold cursor-pointer">
                <Paperclip className="w-3.5 h-3.5 text-cyan-400" /> Attach Supporting Docs
                <input type="file" multiple className="hidden" onChange={(e) => handleDocUpload(e.target.files)} />
              </label>
              {docs.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {docs.map((d) => (
                    <span key={d.id} className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono">
                      {d.name} ({d.sizeLabel})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Employee ID</label>
            <input value={empId} onChange={(e) => setEmpId(e.target.value)} placeholder="Auto e.g. ENIL-108" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vignesh R" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Email Address *</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@enilsolar.org" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Mobile Number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxx xxxxx" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">User Role</label>
            <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.roles.map((r) => (
                <option key={r.id} value={r.id} disabled={r.enabled === false}>
                  {r.name}{r.enabled === false ? ' (Disabled / Future)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Initial Account Status</label>
            <select value={regStatus} onChange={(e) => setRegStatus(e.target.value as UserStatus)} disabled={!!editingUser} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white disabled:opacity-60">
              <option value="pending">Pending Activation</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Department</label>
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Designation</label>
            <select value={designationId} onChange={(e) => setDesignationId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Project Access (comma-sep)</label>
            <input value={project} onChange={(e) => setProject(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Zone / Region</label>
            <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">District</label>
            <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">School Unit</label>
            <select value={schoolId} onChange={(e) => setSchoolId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Valid From</label>
            <input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Access Expiry Date</label>
            <input type="date" value={accessExpiry} onChange={(e) => setAccessExpiry(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Registration / Onboarding Note</label>
            <input value={regNote} onChange={(e) => setRegNote(e.target.value)} placeholder="HR clearance ref or remarks" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>

          <div className="md:col-span-3 flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" onClick={() => { resetForm(); onSwitchSection('users-all'); }} className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">
              {editingUser ? 'Save User Changes' : 'Register User Account'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white capitalize">
            {section === 'users-lifecycle'
              ? `Account Lifecycle Control (${filtered.length})`
              : statusFilter === 'all'
              ? `All Registered Users (${filtered.length})`
              : `${statusFilter} Users (${filtered.length})`}
          </h2>
          <p className="text-xs text-slate-400">
            Deactivated, suspended, pending & expired accounts are blocked from signing into the ERP until reactivated.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => onSwitchSection('users-bulk')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Bulk CSV
          </button>
          <button onClick={handleExportCsv} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button onClick={() => { resetForm(); onSwitchSection('users-create'); }} className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5" /> Register User
          </button>
        </div>
      </div>

      {section === 'users-lifecycle' && (
        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'inactive', 'pending', 'suspended'] as const).map((tab) => {
            const count = tab === 'all' ? state.users.length : state.users.filter((u) => u.status === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setLifecycleTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                  lifecycleTab === tab
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      )}

      {formMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex justify-between items-center">
          <span>{formMsg}</span>
          <button onClick={() => setFormMsg(null)} aria-label="Dismiss"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Advanced Search & Multi-Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, ID, email, phone..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
          <option value="all">All Roles ({state.roles.length})</option>
          {state.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
          <option value="all">All Departments</option>
          {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
          <option value="all">All Zones</option>
          {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
          <option value="all">All Districts</option>
          {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
            <tr>
              <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('name')}>
                <span className="inline-flex items-center gap-1">Emp ID & Name <ArrowUpDown className="w-3 h-3" /></span>
              </th>
              <th className="py-2.5 px-3">Role / Dept</th>
              <th className="py-2.5 px-3">Org Scope</th>
              <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('lastLogin')}>
                <span className="inline-flex items-center gap-1">Last Login <ArrowUpDown className="w-3 h-3" /></span>
              </th>
              <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('accessExpiry')}>
                <span className="inline-flex items-center gap-1">Validity <ArrowUpDown className="w-3 h-3" /></span>
              </th>
              <th className="py-2.5 px-3 cursor-pointer" onClick={() => toggleSort('status')}>
                <span className="inline-flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3" /></span>
              </th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/40">
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2.5">
                    {u.avatarDataUrl ? (
                      <img src={u.avatarDataUrl} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-slate-800 text-[10px] font-bold text-blue-300 flex items-center justify-center border border-slate-700">
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{u.empId} • {u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="text-slate-200">{roleMap[u.roleId] || u.roleId}</div>
                  <div className="text-[10px] text-slate-400">{deptMap[u.departmentId]}</div>
                </td>
                <td className="py-2.5 px-3 text-[11px] font-mono text-cyan-300">
                  {u.zoneIds.includes('ALL') ? 'ALL ZONES' : `${u.zoneIds.length}Z / ${u.districtIds.length}D / ${u.schoolIds.length}S`}
                </td>
                <td className="py-2.5 px-3 font-mono text-[10px] text-slate-400">{u.lastLogin}</td>
                <td className="py-2.5 px-3 font-mono text-[11px]">{u.accessExpiry}</td>
                <td className="py-2.5 px-3">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      u.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : u.status === 'suspended'
                        ? 'bg-rose-500/15 text-rose-300'
                        : u.status === 'pending'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button onClick={() => setSelectedUser(u)} title="Profile, registration & status history" aria-label={`View profile for ${u.name}`} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => startEdit(u)} title="Edit user" aria-label={`Edit ${u.name}`} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {u.status !== 'active' && (
                      <button
                        onClick={() => { setStatusModal({ user: u, nextStatus: 'active' }); setStatusReason(''); setStatusError(null); }}
                        title={u.status === 'suspended' ? 'Reactivate user' : 'Activate user'}
                        aria-label={`Activate ${u.name}`}
                        className="p-1.5 rounded bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {u.status === 'active' && !u.isCurrentAdmin && (
                      <>
                        <button
                          onClick={() => { setStatusModal({ user: u, nextStatus: 'inactive' }); setStatusReason(''); setStatusError(null); }}
                          title="Deactivate user"
                          aria-label={`Deactivate ${u.name}`}
                          className="p-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { setStatusModal({ user: u, nextStatus: 'suspended' }); setStatusReason(''); setStatusError(null); }}
                          title="Suspend user"
                          aria-label={`Suspend ${u.name}`}
                          className="p-1.5 rounded bg-rose-600/20 hover:bg-rose-600/40 text-rose-300"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-slate-500">No users match the current filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialog for Lifecycle Status Changes */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                Confirm Status Change
              </h3>
              <button onClick={() => setStatusModal(null)} aria-label="Cancel"><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <p className="text-xs text-slate-300">
              Change <strong className="text-white">{statusModal.user.name}</strong> ({statusModal.user.empId}) from{' '}
              <span className="uppercase font-mono text-amber-300">{statusModal.user.status}</span> to{' '}
              <span className="uppercase font-mono text-blue-300">{statusModal.nextStatus}</span>.
              {statusModal.nextStatus !== 'active' && ' This immediately blocks ERP login access until reactivated.'}
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Mandatory Reason *</label>
              <textarea
                rows={3}
                value={statusReason}
                onChange={(e) => { setStatusReason(e.target.value); setStatusError(null); }}
                placeholder="Provide reason recorded permanently in audit & status history..."
                className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs"
              />
              {statusError && <p className="text-[11px] text-rose-400 font-semibold">{statusError}</p>}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setStatusModal(null)} className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300">Cancel</button>
              <button onClick={confirmStatusChange} className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
                Confirm & Audit Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Profile, Registration, Status & Org History Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">{selectedUser.name}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedUser.empId} • {selectedUser.email} • {selectedUser.phone}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} aria-label="Close profile" className="p-1 text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Role</span><span className="text-white font-medium">{roleMap[selectedUser.roleId]}</span></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Designation</span><span className="text-white font-medium">{desigMap[selectedUser.designationId]}</span></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Department</span><span className="text-white font-medium">{deptMap[selectedUser.departmentId]}</span></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Projects</span><span className="text-cyan-300 font-mono">{selectedUser.projects.join(', ')}</span></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Validity</span><span className="text-white font-mono">{selectedUser.validFrom || 'Start'} → {selectedUser.accessExpiry}</span></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><span className="text-slate-400 block text-[10px]">Last Login</span><span className="text-white font-mono">{selectedUser.lastLogin}</span></div>
            </div>

            {selectedUser.documents && selectedUser.documents.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase mb-1.5 flex items-center gap-1.5"><Paperclip className="w-3.5 h-3.5" /> Supporting Documents</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.documents.map((d) => (
                    <span key={d.id} className="text-[11px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">{d.name} ({d.sizeLabel})</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-1.5 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-amber-400" /> Account Status History</h4>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {(selectedUser.statusHistory || []).length > 0 ? (selectedUser.statusHistory || []).map((sh) => (
                  <div key={sh.id} className="p-2 rounded bg-slate-800/50 text-xs flex justify-between gap-2">
                    <span className="text-slate-200"><strong className="uppercase">{sh.fromStatus}</strong> → <strong className="uppercase text-blue-300">{sh.toStatus}</strong> • {sh.reason}</span>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{sh.changedAt}</span>
                  </div>
                )) : <p className="text-xs text-slate-500">No status transitions logged yet.</p>}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase mb-1.5 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-blue-400" /> Activity & Registration Log</h4>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {selectedUser.activityLog.length > 0 ? selectedUser.activityLog.map((a) => (
                  <div key={a.id} className="p-2 rounded bg-slate-800/50 text-xs flex justify-between gap-2">
                    <span className="text-slate-200">{a.action}</span>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{a.time}</span>
                  </div>
                )) : <p className="text-xs text-slate-500">No activity recorded yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
