import React, { useMemo, useState } from 'react';
import {
  Building2,
  LayoutDashboard,
  Grid,
  List,
  Plus,
  GitBranch,
  Users,
  Wrench,
  Briefcase,
  FileBarChart2,
  History,
  Search,
  Download,
  Edit3,
  Power,
  Eye,
  Lock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Save,
  MapPin,
  Mail,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { RegionalOffice, RegionalOfficeType, SuperAdminState } from '../types';
import {
  REGIONAL_OFFICE_TYPES,
  RegionalOfficeMetrics,
  RegionalOfficeReportType,
  buildRegionalOfficeReportCsv,
  canDeactivateRegionalOffice,
  computeRegionalOfficeDashboard,
  computeRegionalOfficeMetrics,
  filterSortPaginateOffices,
  validateRegionalOfficeInput,
} from '../regionalOfficeLogic';
import { RegionalOfficeMap } from './RegionalOfficeMap';
import {
  RegionalOfficeFacilitiesTab,
  RegionalOfficeOperationsTab,
} from './RegionalOfficeFacilitiesOps';

type RoTab =
  | 'dashboard'
  | 'directory'
  | 'register'
  | 'mapping'
  | 'personnel'
  | 'facilities'
  | 'operations'
  | 'reports'
  | 'audit';

interface Props {
  state: SuperAdminState;
  onAddOffice: (office: RegionalOffice) => string | null;
  onUpdateOffice: (office: RegionalOffice, note: string) => string | null;
  onToggleOfficeStatus: (officeId: string, nextEnabled: boolean, reason: string) => string | null;
  onChangeOfficeZone: (officeId: string, toZoneId: string, reason: string) => string | null;
  onTransferDistrictOffice: (districtId: string, toOfficeId: string, reason: string) => string | null;
  onAssignOfficeManager: (
    officeId: string,
    roleType: 'Regional Manager' | 'Assistant Regional Manager',
    empId: string | undefined,
    name: string,
    reason: string
  ) => string | null;
  onAssignEmployeeToOffice: (
    empId: string,
    toOfficeId: string,
    mode: 'add' | 'transfer',
    fromOfficeId: string,
    reason: string
  ) => string | null;
  onUpdateOfficeFacilities: (
    officeId: string,
    patch: Partial<RegionalOffice['facilities']>,
    auditNote: string
  ) => void;
}

const REPORT_OPTIONS: { id: RegionalOfficeReportType; label: string; desc: string }[] = [
  { id: 'office_directory', label: 'Regional Office Directory', desc: 'Complete office profile, zone, manager, staff, district counts & contacts' },
  { id: 'zone_distribution', label: 'Zone-wise Distribution', desc: 'Number of regional offices, active status and coverage per zone' },
  { id: 'employee_distribution', label: 'Office-wise Employees', desc: 'Assigned employees mapped with department, designation and status' },
  { id: 'district_coverage', label: 'District Coverage', desc: 'District responsibilities, district managers and school counts per office' },
  { id: 'project_performance', label: 'Regional Project Performance', desc: 'Solar capacity, install progress, completion % and contractors' },
  { id: 'office_infrastructure', label: 'Office Infrastructure', desc: 'Building ownership, sq ft area, capacity, workstations, assets & docs' },
  { id: 'operational_summary', label: 'Operational Summary', desc: 'Districts, schools, workforce, approvals, budget, invoiced & paid INR' },
];

export const RegionalOfficeMasterView: React.FC<Props> = ({
  state,
  onAddOffice,
  onUpdateOffice,
  onToggleOfficeStatus,
  onChangeOfficeZone,
  onTransferDistrictOffice,
  onAssignOfficeManager,
  onAssignEmployeeToOffice,
  onUpdateOfficeFacilities,
}) => {
  const offices = state.regionalOffices || [];
  const zones = state.zones;
  const districts = state.districts;
  const schools = state.schools;
  const employees = state.employees || [];
  const projects = state.zoneProjects || [];
  const departments = state.departments;
  const designations = state.designations;
  const mappingHistory = state.regionalOfficeMappingHistory || [];
  const personnelHistory = state.regionalPersonnelHistory || [];

  const [tab, setTab] = useState<RoTab>('dashboard');
  const [selectedOpsOfficeId, setSelectedOpsOfficeId] = useState(offices[0]?.id || '');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const flash = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  // Directory filters & pagination
  const [dirMode, setDirMode] = useState<'cards' | 'table'>('cards');
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [managerFilter, setManagerFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [sortBy, setSortBy] = useState<'code' | 'name' | 'employees' | 'districts' | 'projects' | 'zoneId'>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  // Modals
  const [viewOffice, setViewOffice] = useState<RegionalOffice | null>(null);
  const [statusModal, setStatusModal] = useState<RegionalOffice | null>(null);
  const [statusReason, setStatusReason] = useState('');

  // Form state (Register / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState('');
  const [fCode, setFCode] = useState('');
  const [fOfficeNo, setFOfficeNo] = useState('');
  const [fZoneId, setFZoneId] = useState(zones[0]?.id || '');
  const [fType, setFType] = useState<RegionalOfficeType>('Sub-Regional Office');
  const [fDesc, setFDesc] = useState('');
  const [fEstDate, setFEstDate] = useState('2026-12-29');
  const [fEnabled, setFEnabled] = useState(true);
  const [fAddress, setFAddress] = useState('');
  const [fState, setFState] = useState('Tamil Nadu');
  const [fDistName, setFDistName] = useState('');
  const [fCity, setFCity] = useState('');
  const [fPin, setFPin] = useState('');
  const [fLat, setFLat] = useState('11.6643');
  const [fLng, setFLng] = useState('78.1460');
  const [fEmail, setFEmail] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fAltPhone, setFAltPhone] = useState('');
  const [fLandline, setFLandline] = useState('');
  const [fEmgName, setFEmgName] = useState('');
  const [fEmgPhone, setFEmgPhone] = useState('');
  const [fRmId, setFRmId] = useState('');
  const [fRmName, setFRmName] = useState('');
  const [fArmId, setFArmId] = useState('');
  const [fArmName, setFArmName] = useState('');
  const [fDeptId, setFDeptId] = useState(departments[0]?.id || '');
  const [fDesigId, setFDesigId] = useState(designations[0]?.id || '');
  const [fReporting, setFReporting] = useState('Aishvarya S — Platform Governance');
  const [fEmpIds, setFEmpIds] = useState<string[]>([]);
  const [fEditNote, setFEditNote] = useState('');

  // Mapping tab controls
  const [mapFilterZone, setMapFilterZone] = useState('all');
  const [trDistId, setTrDistId] = useState(districts[0]?.id || '');
  const [trToOfficeId, setTrToOfficeId] = useState(offices[0]?.id || '');
  const [trReason, setTrReason] = useState('');
  const [czOfficeId, setCzOfficeId] = useState(offices[0]?.id || '');
  const [czToZoneId, setCzToZoneId] = useState(zones[0]?.id || '');
  const [czReason, setCzReason] = useState('');

  // Personnel tab controls
  const [pOfficeId, setPOfficeId] = useState(offices[0]?.id || '');
  const [pRoleType, setPRoleType] = useState<'Regional Manager' | 'Assistant Regional Manager'>('Regional Manager');
  const [pMgrEmpId, setPMgrEmpId] = useState('');
  const [pMgrName, setPMgrName] = useState('');
  const [pMgrReason, setPMgrReason] = useState('');
  const [pEmpId, setPEmpId] = useState(employees[0]?.id || '');
  const [pEmpMode, setPEmpMode] = useState<'add' | 'transfer'>('add');
  const [pEmpFromOffice, setPEmpFromOffice] = useState(offices[0]?.id || '');
  const [pEmpReason, setPEmpReason] = useState('');

  // Reports & Audit
  const [reportType, setReportType] = useState<RegionalOfficeReportType>('office_directory');
  const [reportZoneFilter, setReportZoneFilter] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');

  const metricsMap = useMemo(() => {
    const m = new Map<string, RegionalOfficeMetrics>();
    for (const o of offices) {
      m.set(o.id, computeRegionalOfficeMetrics(o, districts, schools, employees, projects));
    }
    return m;
  }, [offices, districts, schools, employees, projects]);

  const dashboard = useMemo(
    () => computeRegionalOfficeDashboard(offices, districts, employees),
    [offices, districts, employees]
  );

  const pagedDirectory = useMemo(
    () =>
      filterSortPaginateOffices(offices, metricsMap, {
        search,
        zoneId: zoneFilter,
        status: statusFilter,
        managerFilter,
        sortBy,
        sortDir,
        page,
        pageSize,
      }),
    [offices, metricsMap, search, zoneFilter, statusFilter, managerFilter, sortBy, sortDir, page, pageSize]
  );

  const zoneName = (id: string) => zones.find((z) => z.id === id)?.name || id;
  const zoneCode = (id: string) => zones.find((z) => z.id === id)?.code || id;
  const deptName = (id?: string) => departments.find((d) => d.id === id)?.name || '—';
  const desigName = (id?: string) => designations.find((d) => d.id === id)?.name || '—';

  const resetForm = () => {
    setEditingId(null);
    setFName('');
    setFCode(`RO-${String(offices.length + 1).padStart(2, '0')}`);
    setFOfficeNo(`ENIL-RO-2026-${String(offices.length + 1).padStart(3, '0')}`);
    setFZoneId(zones[0]?.id || '');
    setFType('Sub-Regional Office');
    setFDesc('');
    setFEstDate(new Date().toISOString().slice(0, 10));
    setFEnabled(true);
    setFAddress('');
    setFState('Tamil Nadu');
    setFDistName('');
    setFCity('');
    setFPin('');
    setFLat('11.6643');
    setFLng('78.1460');
    setFEmail('');
    setFPhone('');
    setFAltPhone('');
    setFLandline('');
    setFEmgName('');
    setFEmgPhone('');
    setFRmId('');
    setFRmName('');
    setFArmId('');
    setFArmName('');
    setFDeptId(departments[0]?.id || '');
    setFDesigId(designations[0]?.id || '');
    setFReporting('Aishvarya S — Platform Governance');
    setFEmpIds([]);
    setFEditNote('');
  };

  const openEditOffice = (o: RegionalOffice) => {
    setEditingId(o.id);
    setFName(o.name);
    setFCode(o.code);
    setFOfficeNo(o.officeNumber);
    setFZoneId(o.zoneId);
    setFType(o.officeType);
    setFDesc(o.description);
    setFEstDate(o.establishedDate);
    setFEnabled(o.enabled);
    setFAddress(o.address);
    setFState(o.state);
    setFDistName(o.districtName);
    setFCity(o.city);
    setFPin(o.pinCode);
    setFLat(typeof o.latitude === 'number' ? String(o.latitude) : '');
    setFLng(typeof o.longitude === 'number' ? String(o.longitude) : '');
    setFEmail(o.email);
    setFPhone(o.primaryPhone);
    setFAltPhone(o.altPhone || '');
    setFLandline(o.landline || '');
    setFEmgName(o.emergencyContactName || '');
    setFEmgPhone(o.emergencyContactPhone || '');
    setFRmId(o.regionalManagerId || '');
    setFRmName(o.regionalManagerName || '');
    setFArmId(o.assistantManagerId || '');
    setFArmName(o.assistantManagerName || '');
    setFDeptId(o.departmentId || '');
    setFDesigId(o.designationId || '');
    setFReporting(o.reportingAuthority);
    setFEmpIds(o.assignedEmployeeIds);
    setFEditNote('');
    setTab('register');
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateRegionalOfficeInput(
      {
        name: fName,
        code: fCode,
        officeNumber: fOfficeNo,
        zoneId: fZoneId,
        address: fAddress,
        state: fState,
        city: fCity,
        pinCode: fPin,
        email: fEmail,
        primaryPhone: fPhone,
        latitude: fLat,
        longitude: fLng,
      },
      offices,
      editingId || undefined
    );
    if (!res.valid) {
      flash('err', res.error || 'Please correct form errors.');
      return;
    }

    const nowDate = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const resolvedRm = employees.find((emp) => emp.id === fRmId)?.fullName || fRmName.trim();
    const resolvedArm = employees.find((emp) => emp.id === fArmId)?.fullName || fArmName.trim();

    if (editingId) {
      const existing = offices.find((o) => o.id === editingId)!;
      const updated: RegionalOffice = {
        ...existing,
        name: fName.trim(),
        code: fCode.trim().toUpperCase(),
        officeNumber: fOfficeNo.trim().toUpperCase(),
        zoneId: fZoneId,
        officeType: fType,
        description: fDesc.trim(),
        establishedDate: fEstDate,
        enabled: fEnabled,
        address: fAddress.trim(),
        state: fState.trim(),
        districtName: fDistName.trim(),
        city: fCity.trim(),
        pinCode: fPin.trim(),
        latitude: fLat.trim() ? Number(fLat) : undefined,
        longitude: fLng.trim() ? Number(fLng) : undefined,
        email: fEmail.trim(),
        primaryPhone: fPhone.trim(),
        altPhone: fAltPhone.trim() || undefined,
        landline: fLandline.trim() || undefined,
        emergencyContactName: fEmgName.trim() || undefined,
        emergencyContactPhone: fEmgPhone.trim() || undefined,
        regionalManagerId: fRmId || undefined,
        regionalManagerName: resolvedRm,
        assistantManagerId: fArmId || undefined,
        assistantManagerName: resolvedArm || undefined,
        departmentId: fDeptId || undefined,
        designationId: fDesigId || undefined,
        reportingAuthority: fReporting.trim(),
        assignedEmployeeIds: fEmpIds,
        updatedAt: nowDate,
        activityLog: [
          {
            id: `roa-${Date.now()}`,
            time: nowTime,
            actor: 'Aishvarya S',
            action: fEditNote.trim() || 'Updated regional office details',
          },
          ...existing.activityLog,
        ],
      };
      const err = onUpdateOffice(updated, fEditNote.trim() || 'Updated office profile');
      if (err) return flash('err', err);
      flash('ok', `Updated ${updated.name} (${updated.code}).`);
      resetForm();
      setTab('directory');
      return;
    }

    const newOffice: RegionalOffice = {
      id: `ro-${Date.now()}`,
      code: fCode.trim().toUpperCase(),
      officeNumber: fOfficeNo.trim().toUpperCase(),
      name: fName.trim(),
      zoneId: fZoneId,
      description: fDesc.trim(),
      officeType: fType,
      establishedDate: fEstDate,
      enabled: fEnabled,
      address: fAddress.trim(),
      state: fState.trim(),
      districtName: fDistName.trim(),
      city: fCity.trim(),
      pinCode: fPin.trim(),
      latitude: fLat.trim() ? Number(fLat) : undefined,
      longitude: fLng.trim() ? Number(fLng) : undefined,
      email: fEmail.trim(),
      primaryPhone: fPhone.trim(),
      altPhone: fAltPhone.trim() || undefined,
      landline: fLandline.trim() || undefined,
      emergencyContactName: fEmgName.trim() || undefined,
      emergencyContactPhone: fEmgPhone.trim() || undefined,
      regionalManagerId: fRmId || undefined,
      regionalManagerName: resolvedRm,
      assistantManagerId: fArmId || undefined,
      assistantManagerName: resolvedArm || undefined,
      departmentId: fDeptId || undefined,
      designationId: fDesigId || undefined,
      reportingAuthority: fReporting.trim(),
      assignedEmployeeIds: fEmpIds,
      districtIds: [],
      projectIds: [],
      facilities: {
        buildingName: `${fCity.trim()} Regional Premises`,
        ownershipStatus: 'Rented',
        areaSqFt: 1800,
        capacitySeats: 16,
        workstations: 12,
        meetingRooms: 1,
        utilities: ['High-Speed Fiber', 'CCTV & Biometric Access'],
        equipment: [],
        photos: [],
        documents: [],
        maintenanceRecords: [],
      },
      finance: {
        budgetInr: 1200000,
        invoicedInr: 0,
        pendingVerificationInr: 0,
        paidInr: 0,
        pendingApprovals: 0,
      },
      createdAt: nowDate,
      updatedAt: nowDate,
      activityLog: [
        {
          id: `roa-${Date.now()}`,
          time: nowTime,
          actor: 'Aishvarya S',
          action: 'Registered new regional office',
        },
      ],
    };

    const err = onAddOffice(newOffice);
    if (err) return flash('err', err);
    flash('ok', `Registered regional office ${newOffice.name} (${newOffice.code}).`);
    resetForm();
    setTab('directory');
  };

  const handleExportCsv = () => {
    const csv = buildRegionalOfficeReportCsv(
      reportType,
      offices,
      zones,
      districts,
      schools,
      employees,
      projects,
      departments,
      designations,
      reportZoneFilter
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil_regional_offices_${reportType}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash('ok', `Exported ${reportType.replace(/_/g, ' ')} CSV report.`);
  };

  const previewCsvLines = useMemo(
    () =>
      buildRegionalOfficeReportCsv(
        reportType,
        offices,
        zones,
        districts,
        schools,
        employees,
        projects,
        departments,
        designations,
        reportZoneFilter
      )
        .split('\n')
        .slice(0, 10),
    [reportType, offices, zones, districts, schools, employees, projects, departments, designations, reportZoneFilter]
  );

  const auditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return state.auditLogs.filter(
      (l) =>
        (l.module === 'Regional Office Master' || l.module.includes('Regional Office')) &&
        (!q || l.action.toLowerCase().includes(q) || l.target.toLowerCase().includes(q) || (l.reason || '').toLowerCase().includes(q))
    );
  }, [state.auditLogs, auditSearch]);

  const TABS: { id: RoTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'directory', label: 'Directory', icon: <Grid className="w-3.5 h-3.5" /> },
    { id: 'register', label: 'Register', icon: <Plus className="w-3.5 h-3.5" /> },
    { id: 'mapping', label: 'Mapping', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'personnel', label: 'Personnel', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'facilities', label: 'Facilities', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'operations', label: 'Operations', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-3.5 h-3.5" /> },
    { id: 'audit', label: 'Audit', icon: <History className="w-3.5 h-3.5" /> },
  ];

  const statusGuard = statusModal
    ? canDeactivateRegionalOffice(statusModal, districts, employees, projects)
    : null;

  const pickerLat = Number(fLat);
  const pickerLng = Number(fLng);
  const hasValidPicker =
    fLat.trim() !== '' && fLng.trim() !== '' && !Number.isNaN(pickerLat) && !Number.isNaN(pickerLng);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-blue-400" />
            <span>Regional Office Master</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {offices.length} Offices • {dashboard.zonesCovered} Zones
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Centralised governance for regional hubs, zone & district mapping, personnel, facilities, operations & immutable audit history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setTab('register');
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Register Regional Office
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border flex items-center justify-between gap-3 ${
            toast.type === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-200'
          }`}
        >
          <span>{toast.text}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Single-row tab bar */}
      <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-xl p-1.5 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
              tab === t.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Regional Offices', value: dashboard.totalOffices, tone: 'text-white' },
              { label: 'Active Offices', value: dashboard.activeOffices, tone: 'text-emerald-300' },
              { label: 'Inactive Offices', value: dashboard.inactiveOffices, tone: 'text-slate-300' },
              { label: 'Zones Covered', value: `${dashboard.zonesCovered} / ${zones.length}`, tone: 'text-blue-300' },
              { label: 'Total Employees Assigned', value: dashboard.totalEmployeesAssigned, tone: 'text-cyan-300' },
              { label: 'Regional Managers Assigned', value: dashboard.regionalManagersAssigned, tone: 'text-emerald-300' },
              {
                label: 'Without Assigned Manager',
                value: dashboard.officesWithoutManager,
                tone: dashboard.officesWithoutManager > 0 ? 'text-amber-300' : 'text-slate-300',
                clickable: true,
              },
              { label: 'Districts Managed', value: dashboard.districtsManaged, tone: 'text-purple-300' },
            ].map((k) =>
              k.clickable ? (
                <button
                  key={k.label}
                  type="button"
                  onClick={() => {
                    setManagerFilter('unassigned');
                    setPage(1);
                    setTab('directory');
                  }}
                  className="text-left bg-slate-900/90 border border-amber-500/30 hover:border-amber-400/60 rounded-xl p-3.5 transition-colors"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k.label}</div>
                  <div className={`text-2xl font-extrabold mt-1 ${k.tone}`}>{k.value}</div>
                </button>
              ) : (
                <div key={k.label} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k.label}</div>
                  <div className={`text-2xl font-extrabold mt-1 ${k.tone}`}>{k.value}</div>
                </div>
              )
            )}
          </div>

          {/* 7-Level Hierarchy Strip */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400 font-semibold mr-1">Hierarchy:</span>
              {['Organisation', 'Zone', 'Regional Office', 'District', 'School', 'Building', 'Solar Plant'].map(
                (step, idx, arr) => (
                  <React.Fragment key={step}>
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        step === 'Regional Office'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-slate-950 text-slate-200 border border-slate-800'
                      }`}
                    >
                      {step}
                    </span>
                    {idx < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-500" />}
                  </React.Fragment>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => setTab('mapping')}
              className="text-[11px] font-semibold text-blue-400 hover:text-blue-300"
            >
              Manage Mapping →
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-3">
              <RegionalOfficeMap
                offices={offices}
                zones={zones}
                onSelectOffice={(o) => setViewOffice(o)}
              />
            </div>

            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Zone-wise Office Coverage
              </h3>
              {zones.map((z) => {
                const zOffs = offices.filter((o) => o.zoneId === z.id);
                const distCount = zOffs.reduce((s, o) => s + o.districtIds.length, 0);
                return (
                  <div key={z.id} className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] text-blue-300 font-bold mr-1.5">{z.code}</span>
                        <span className="text-xs font-bold text-white">{z.name}</span>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 shrink-0">
                        {zOffs.length} office{zOffs.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {zOffs.map((o) => o.code).join(', ') || 'No office mapped'} • {distCount} district(s)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. DIRECTORY */}
      {tab === 'directory' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search regional offices"
                placeholder="Search name, code, city, manager..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <select
              aria-label="Filter by zone"
              value={zoneFilter}
              onChange={(e) => {
                setZoneFilter(e.target.value);
                setPage(1);
              }}
              className="shrink-0 max-w-[140px] truncate bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option value="all">All Zones</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
                setPage(1);
              }}
              className="shrink-0 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              aria-label="Filter by manager"
              value={managerFilter}
              onChange={(e) => {
                setManagerFilter(e.target.value as 'all' | 'assigned' | 'unassigned');
                setPage(1);
              }}
              className="shrink-0 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option value="all">All Managers</option>
              <option value="assigned">Assigned Mgr</option>
              <option value="unassigned">Unassigned Mgr</option>
            </select>
            <select
              aria-label="Sort offices"
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split(':');
                setSortBy(k as typeof sortBy);
                setSortDir(d as 'asc' | 'desc');
              }}
              className="shrink-0 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option value="code:asc">Sort: Code A–Z</option>
              <option value="name:asc">Sort: Name A–Z</option>
              <option value="employees:desc">Sort: Most Staff</option>
              <option value="districts:desc">Sort: Most Districts</option>
              <option value="projects:desc">Sort: Most Projects</option>
            </select>
            <div className="shrink-0 flex items-center border border-slate-700 rounded-lg overflow-hidden">
              <button
                type="button"
                aria-label="Card Layout"
                onClick={() => setDirMode('cards')}
                className={`p-1.5 ${dirMode === 'cards' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400'}`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Table Layout"
                onClick={() => setDirMode('table')}
                className={`p-1.5 ${dirMode === 'table' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {pagedDirectory.items.length === 0 ? (
            <div className="bg-slate-900/90 border border-dashed border-slate-700 rounded-xl p-10 text-center text-xs text-slate-400">
              No regional offices match your current filters.
            </div>
          ) : dirMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {pagedDirectory.items.map((o) => {
                const m = metricsMap.get(o.id);
                return (
                  <div key={o.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                              {o.code}
                            </span>
                            <span className="text-sm font-bold text-white">{o.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>{zoneCode(o.zoneId)} • {o.officeType}</span>
                            <span>• {o.city}, {o.state}</span>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                            o.enabled
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-slate-700/40 text-slate-400 border-slate-700'
                          }`}
                        >
                          {o.enabled ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 text-[11px] bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                        <div className="col-span-2">
                          <span className="text-slate-400">Regional Mgr: </span>
                          <span className={o.regionalManagerName ? 'text-slate-100 font-semibold' : 'text-amber-300 font-semibold'}>
                            {o.regionalManagerName || 'Unassigned'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">Employees: </span>
                          <span className="text-slate-100 font-semibold">{m?.employeeCount || 0}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Districts: </span>
                          <span className="text-slate-100 font-semibold">{m?.districtCount || 0}</span>
                        </div>
                        <div className="col-span-2 truncate text-slate-300 flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{o.email}</span>
                          <span className="text-slate-600">•</span>
                          <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                          <span>{o.primaryPhone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setViewOffice(o)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      >
                        <Eye className="w-3 h-3" /> Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditOffice(o)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusModal(o);
                          setStatusReason('');
                        }}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${
                          o.enabled
                            ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        <Power className="w-3 h-3" /> {o.enabled ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wide border-b border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">Office & Code</th>
                    <th className="px-3 py-2.5">Zone</th>
                    <th className="px-3 py-2.5">Location</th>
                    <th className="px-3 py-2.5">Regional Manager</th>
                    <th className="px-3 py-2.5 text-center">Staff</th>
                    <th className="px-3 py-2.5 text-center">Districts</th>
                    <th className="px-3 py-2.5">Contact</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {pagedDirectory.items.map((o) => {
                    const m = metricsMap.get(o.id);
                    return (
                      <tr key={o.id} className="hover:bg-slate-800/30">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-white">{o.name}</div>
                          <div className="font-mono text-[10px] text-blue-300">{o.code}</div>
                        </td>
                        <td className="px-3 py-2.5 text-slate-300">{zoneCode(o.zoneId)}</td>
                        <td className="px-3 py-2.5 text-slate-300">{o.city}, {o.state}</td>
                        <td className={`px-3 py-2.5 font-semibold ${o.regionalManagerName ? 'text-slate-100' : 'text-amber-300'}`}>
                          {o.regionalManagerName || 'Unassigned'}
                        </td>
                        <td className="px-3 py-2.5 text-center text-slate-200 font-semibold">{m?.employeeCount || 0}</td>
                        <td className="px-3 py-2.5 text-center text-slate-200 font-semibold">{m?.districtCount || 0}</td>
                        <td className="px-3 py-2.5 text-slate-300">
                          <div>{o.email}</div>
                          <div className="text-[10px] text-slate-400">{o.primaryPhone}</div>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${o.enabled ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-slate-700/40 text-slate-400 border-slate-700'}`}>
                            {o.enabled ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-1.5">
                          <button type="button" onClick={() => setViewOffice(o)} className="text-slate-300 hover:text-white underline">View</button>
                          <button type="button" onClick={() => openEditOffice(o)} className="text-blue-300 hover:text-blue-200 underline">Edit</button>
                          <button type="button" onClick={() => { setStatusModal(o); setStatusReason(''); }} className="text-amber-300 hover:text-amber-200 underline">
                            {o.enabled ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 text-[11px] text-slate-400">
            <div>
              Showing <span className="text-slate-100 font-semibold">{pagedDirectory.items.length}</span> of{' '}
              <span className="text-slate-100 font-semibold">{pagedDirectory.totalItems}</span> regional offices
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Items per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-[11px] text-slate-200"
              >
                <option value={2}>2 / page</option>
                <option value={4}>4 / page</option>
                <option value={10}>10 / page</option>
              </select>
              <button
                type="button"
                aria-label="Previous page"
                disabled={pagedDirectory.currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-md border border-slate-700 bg-slate-950 disabled:opacity-40 text-slate-200"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-slate-200 font-semibold">
                Page {pagedDirectory.currentPage} / {pagedDirectory.totalPages}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={pagedDirectory.currentPage >= pagedDirectory.totalPages}
                onClick={() => setPage((p) => Math.min(pagedDirectory.totalPages, p + 1))}
                className="p-1.5 rounded-md border border-slate-700 bg-slate-950 disabled:opacity-40 text-slate-200"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. REGISTER / EDIT FORM */}
      {tab === 'register' && (
        <form onSubmit={handleSubmitForm} className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                {editingId ? `Edit Regional Office — ${fCode}` : 'Register New Regional Office'}
              </h3>
              <p className="text-[11px] text-slate-400">Complete office profile, location coordinates, contacts, and management assignments.</p>
            </div>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white underline">
                Cancel Edit / New Form
              </button>
            )}
          </div>

          {/* Office Info */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-300">1. Office Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Regional Office Name *</span>
                <input required value={fName} onChange={(e) => setFName(e.target.value)} placeholder="e.g. Salem Regional Office" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Unique Office Code *</span>
                <input required value={fCode} onChange={(e) => setFCode(e.target.value)} placeholder="e.g. RO-SLM-01" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Office ID Number *</span>
                <input required value={fOfficeNo} onChange={(e) => setFOfficeNo(e.target.value)} placeholder="ENIL-RO-2026-006" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Associated Zone *</span>
                <select value={fZoneId} onChange={(e) => setFZoneId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Office Type *</span>
                <select value={fType} onChange={(e) => setFType(e.target.value as RegionalOfficeType)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                  {REGIONAL_OFFICE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>Established Date</span>
                  <input type="date" value={fEstDate} onChange={(e) => setFEstDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>Status</span>
                  <select value={fEnabled ? 'active' : 'inactive'} onChange={(e) => setFEnabled(e.target.value === 'active')} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
              </div>
              <label className="text-[11px] text-slate-300 space-y-1 md:col-span-3">
                <span>Office Description</span>
                <textarea rows={2} value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="Scope of operations, clusters served, and governance role..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
            </div>
          </div>

          {/* Location Info + Map Picker */}
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-300">2. Location Information & Map Pin</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[11px] text-slate-300 space-y-1 col-span-2">
                  <span>Address *</span>
                  <input required value={fAddress} onChange={(e) => setFAddress(e.target.value)} placeholder="Street, industrial estate, building..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>State *</span>
                  <input required value={fState} onChange={(e) => setFState(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>District</span>
                  <input value={fDistName} onChange={(e) => setFDistName(e.target.value)} placeholder="e.g. Salem" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>City / Town *</span>
                  <input required value={fCity} onChange={(e) => setFCity(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>PIN Code * (6 digits)</span>
                  <input required maxLength={6} value={fPin} onChange={(e) => setFPin(e.target.value)} placeholder="636004" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>Latitude (optional)</span>
                  <input value={fLat} onChange={(e) => setFLat(e.target.value)} placeholder="11.6643" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                </label>
                <label className="text-[11px] text-slate-300 space-y-1">
                  <span>Longitude (optional)</span>
                  <input value={fLng} onChange={(e) => setFLng(e.target.value)} placeholder="78.1460" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                </label>
              </div>
              <RegionalOfficeMap
                compact
                offices={offices}
                zones={zones}
                pickerCoord={hasValidPicker ? { lat: pickerLat, lng: pickerLng } : null}
                onPickCoord={(lat, lng) => {
                  setFLat(String(lat));
                  setFLng(String(lng));
                }}
              />
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-300">3. Contact Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Official Email *</span>
                <input required type="email" value={fEmail} onChange={(e) => setFEmail(e.target.value)} placeholder="ro.salem@enilsolar.org" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Primary Contact Number *</span>
                <input required value={fPhone} onChange={(e) => setFPhone(e.target.value)} placeholder="+91 427 244 1100" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Alternative Contact Number</span>
                <input value={fAltPhone} onChange={(e) => setFAltPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Office Landline</span>
                <input value={fLandline} onChange={(e) => setFLandline(e.target.value)} placeholder="0427-2441100" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Emergency Contact Name</span>
                <input value={fEmgName} onChange={(e) => setFEmgName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Emergency Contact Phone</span>
                <input value={fEmgPhone} onChange={(e) => setFEmgPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
            </div>
          </div>

          {/* Management Info */}
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-300">4. Management & Staffing</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Assigned Regional Manager (from Employee Master)</span>
                <select
                  value={fRmId}
                  onChange={(e) => {
                    setFRmId(e.target.value);
                    const emp = employees.find((x) => x.id === e.target.value);
                    if (emp) setFRmName(emp.fullName);
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">— Select / Leave Unassigned —</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.empId})</option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Or Enter Regional Manager Name</span>
                <input value={fRmName} onChange={(e) => setFRmName(e.target.value)} placeholder="External / pending record" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Assistant Regional Manager</span>
                <select
                  value={fArmId}
                  onChange={(e) => {
                    setFArmId(e.target.value);
                    const emp = employees.find((x) => x.id === e.target.value);
                    if (emp) setFArmName(emp.fullName);
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">— None —</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.empId})</option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Department</span>
                <select value={fDeptId} onChange={(e) => setFDeptId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Designation</span>
                <select value={fDesigId} onChange={(e) => setFDesigId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                  {designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </label>
              <label className="text-[11px] text-slate-300 space-y-1">
                <span>Reporting Authority</span>
                <input value={fReporting} onChange={(e) => setFReporting(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
            </div>

            <div>
              <div className="text-[11px] text-slate-300 mb-1.5">Assign Employees ({fEmpIds.length} selected)</div>
              <div className="flex flex-wrap gap-1.5">
                {employees.map((emp) => {
                  const picked = fEmpIds.includes(emp.id);
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() =>
                        setFEmpIds((prev) =>
                          picked ? prev.filter((x) => x !== emp.id) : [...prev, emp.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                        picked
                          ? 'bg-blue-500/20 text-blue-200 border-blue-500/40'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {picked ? '✓ ' : '+ '}
                      {emp.fullName}
                    </button>
                  );
                })}
              </div>
            </div>

            {editingId && (
              <label className="block text-[11px] text-slate-300 space-y-1">
                <span>Modification Audit Note</span>
                <input value={fEditNote} onChange={(e) => setFEditNote(e.target.value)} placeholder="Describe what changed for the immutable audit log..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200">
              Reset
            </button>
            <button type="submit" className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white">
              <Save className="w-3.5 h-3.5" />
              {editingId ? 'Save Office Changes' : 'Register Regional Office'}
            </button>
          </div>
        </form>
      )}

      {/* 4. ZONE & DISTRICT MAPPING */}
      {tab === 'mapping' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Transfer District Between Regional Offices
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="District to transfer" value={trDistId} onChange={(e) => setTrDistId(e.target.value)} className="w-full min-w-0 truncate bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100">
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({offices.find((o) => o.id === d.regionalOfficeId)?.code || 'Unassigned'})</option>
                  ))}
                </select>
                <select aria-label="Target regional office" value={trToOfficeId} onChange={(e) => setTrToOfficeId(e.target.value)} className="w-full min-w-0 truncate bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100">
                  {offices.map((o) => (
                    <option key={o.id} value={o.id}>→ {o.code}: {o.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Mandatory reason for district reassignment..."
                  value={trReason}
                  onChange={(e) => setTrReason(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const err = onTransferDistrictOffice(trDistId, trToOfficeId, trReason);
                    if (err) return flash('err', err);
                    setTrReason('');
                    flash('ok', 'District responsibility transferred & audited.');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Transfer
                </button>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Change Regional Office Zone Association
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Regional office to move" value={czOfficeId} onChange={(e) => setCzOfficeId(e.target.value)} className="w-full min-w-0 truncate bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100">
                  {offices.map((o) => (
                    <option key={o.id} value={o.id}>{o.code} ({zoneCode(o.zoneId)})</option>
                  ))}
                </select>
                <select aria-label="Target zone" value={czToZoneId} onChange={(e) => setCzToZoneId(e.target.value)} className="w-full min-w-0 truncate bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>→ {z.code}: {z.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Mandatory reason for zone remapping..."
                  value={czReason}
                  onChange={(e) => setCzReason(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const err = onChangeOfficeZone(czOfficeId, czToZoneId, czReason);
                    if (err) return flash('err', err);
                    setCzReason('');
                    flash('ok', 'Regional office zone association updated.');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Reassign
                </button>
              </div>
            </div>
          </div>

          {/* 7-level hierarchy tree */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-bold text-white min-w-0 truncate">
                Hierarchy: {state.org.name} → Zone → Regional Office → District → School → Building → Solar Plant
              </h3>
              <select
                aria-label="Filter hierarchy by zone"
                value={mapFilterZone}
                onChange={(e) => setMapFilterZone(e.target.value)}
                className="shrink-0 w-auto bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="all">All Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {zones
                .filter((z) => mapFilterZone === 'all' || z.id === mapFilterZone)
                .map((z) => {
                  const zOffices = offices.filter((o) => o.zoneId === z.id);
                  return (
                    <div key={z.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">{z.code}</span>
                          <span className="text-xs font-bold text-white">{z.name}</span>
                          <span className="text-[10px] text-slate-400">({zOffices.length} regional office{zOffices.length === 1 ? '' : 's'})</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Zone RM: {z.regionalManager || 'Unassigned'}</span>
                      </div>

                      {zOffices.length === 0 ? (
                        <div className="text-[11px] text-slate-500 pl-3">No regional offices mapped to this zone.</div>
                      ) : (
                        zOffices.map((ro) => {
                          const roDists = districts.filter(
                            (d) => ro.districtIds.includes(d.id) || d.regionalOfficeId === ro.id
                          );
                          return (
                            <div key={ro.id} className="ml-3 pl-3 border-l-2 border-blue-500/40 space-y-1.5 py-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">{ro.code}</span>
                                  <span className="font-semibold text-slate-100">{ro.name}</span>
                                  <span className="text-[10px] text-slate-400">• {ro.officeType}</span>
                                </div>
                                <span className="text-[10px] text-slate-400">{roDists.length} district(s)</span>
                              </div>
                              {roDists.length === 0 ? (
                                <div className="text-[10px] text-slate-500 pl-3">No districts assigned yet.</div>
                              ) : (
                                roDists.map((d) => {
                                  const dSchools = schools.filter((s) => s.districtId === d.id);
                                  return (
                                    <div key={d.id} className="ml-3 pl-3 border-l border-slate-700 space-y-1">
                                      <div className="flex items-center justify-between text-[11px]">
                                        <span>
                                          <span className="font-mono text-[10px] text-cyan-300 mr-1.5">{d.code}</span>
                                          <span className="font-medium text-slate-200">{d.name}</span>
                                          <span className="text-[10px] text-slate-400 ml-1.5">• DM: {d.districtManager || 'Unassigned'}</span>
                                        </span>
                                        <span className="text-[10px] text-slate-400">{dSchools.length} school(s)</span>
                                      </div>
                                      {dSchools.map((s) => (
                                        <div key={s.id} className="text-[10px] text-slate-400 pl-3">
                                          ↳ <span className="text-slate-200">{s.name}</span> → {s.buildings.length} bldg(s) →{' '}
                                          <span className="text-amber-300">
                                            {s.buildings.reduce((sum, b) => sum + b.solarPlants.length, 0)} plant(s) ({s.totalCapacityKw} kW)
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Geographical Assignment History</h3>
            {mappingHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-[11px]">
                <div>
                  <span className="font-semibold text-white">{h.entityName}</span>
                  <span className="text-blue-300 mx-1.5">• {h.action}:</span>
                  <span className="text-slate-300">{h.fromValue} → {h.toValue}</span>
                  <div className="text-[10px] text-slate-400">Reason: {h.reason} • By {h.actor}</div>
                </div>
                <span className="font-mono text-[10px] text-slate-500">{h.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. PERSONNEL */}
      {tab === 'personnel' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Assign Regional / Assistant Manager</h3>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Select office" value={pOfficeId} onChange={(e) => setPOfficeId(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white">
                  {offices.map((o) => <option key={o.id} value={o.id}>{o.code} — {o.name}</option>)}
                </select>
                <select aria-label="Manager role type" value={pRoleType} onChange={(e) => setPRoleType(e.target.value as typeof pRoleType)} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white">
                  <option>Regional Manager</option>
                  <option>Assistant Regional Manager</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Select employee"
                  value={pMgrEmpId}
                  onChange={(e) => {
                    setPMgrEmpId(e.target.value);
                    const emp = employees.find((x) => x.id === e.target.value);
                    if (emp) setPMgrName(emp.fullName);
                  }}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="">Select Employee (optional)</option>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({desigName(e.designationId)})</option>)}
                </select>
                <input
                  type="text"
                  placeholder="Manager full name *"
                  value={pMgrName}
                  onChange={(e) => setPMgrName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Appointment / reassignment reason *"
                  value={pMgrReason}
                  onChange={(e) => setPMgrReason(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const err = onAssignOfficeManager(pOfficeId, pRoleType, pMgrEmpId || undefined, pMgrName, pMgrReason);
                    if (err) return flash('err', err);
                    setPMgrReason('');
                    flash('ok', `${pRoleType} updated & logged.`);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Assign
                </button>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Assign / Transfer Employee</h3>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Employee to map" value={pEmpId} onChange={(e) => setPEmpId(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white">
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({deptName(e.departmentId)})</option>)}
                </select>
                <select aria-label="Assignment mode" value={pEmpMode} onChange={(e) => setPEmpMode(e.target.value as 'add' | 'transfer')} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white">
                  <option value="add">Assign to Office</option>
                  <option value="transfer">Transfer Between Offices</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {pEmpMode === 'transfer' && (
                  <select aria-label="Source office" value={pEmpFromOffice} onChange={(e) => setPEmpFromOffice(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white">
                    {offices.map((o) => <option key={o.id} value={o.id}>From: {o.code}</option>)}
                  </select>
                )}
                <select aria-label="Destination office" value={pOfficeId} onChange={(e) => setPOfficeId(e.target.value)} className={`bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white ${pEmpMode === 'add' ? 'col-span-2' : ''}`}>
                  {offices.map((o) => <option key={o.id} value={o.id}>To: {o.code} — {o.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Mandatory reason for mapping / transfer..."
                  value={pEmpReason}
                  onChange={(e) => setPEmpReason(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const err = onAssignEmployeeToOffice(pEmpId, pOfficeId, pEmpMode, pEmpFromOffice, pEmpReason);
                    if (err) return flash('err', err);
                    setPEmpReason('');
                    flash('ok', `Employee ${pEmpMode === 'transfer' ? 'transferred' : 'assigned'} cleanly.`);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Office-wise Directory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {offices.map((o) => {
              const staff = employees.filter((e) => o.assignedEmployeeIds.includes(e.id));
              return (
                <div key={o.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] text-blue-300 font-bold mr-1.5">{o.code}</span>
                      <span className="text-xs font-bold text-white">{o.name}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-300">{staff.length} staff</span>
                  </div>
                  <div className="text-[11px] bg-slate-950/60 border border-slate-800 rounded-lg p-2.5 space-y-1">
                    <div><span className="text-slate-400">Regional Mgr: </span><span className={o.regionalManagerName ? 'text-emerald-300 font-semibold' : 'text-amber-300 font-semibold'}>{o.regionalManagerName || 'Unassigned'}</span></div>
                    <div><span className="text-slate-400">Assistant RM: </span><span className="text-slate-200">{o.assistantManagerName || '—'}</span></div>
                    <div><span className="text-slate-400">Reports To: </span><span className="text-slate-300">{o.reportingAuthority}</span></div>
                  </div>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {staff.length === 0 ? (
                      <div className="text-[10px] text-slate-500">No employees mapped yet.</div>
                    ) : (
                      staff.map((emp) => (
                        <div key={emp.id} className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded bg-slate-950/50 border border-slate-800/80">
                          <div>
                            <span className="font-semibold text-slate-100">{emp.fullName}</span>
                            <span className="text-[10px] text-slate-400 ml-1.5">{deptName(emp.departmentId)} • {desigName(emp.designationId)}</span>
                          </div>
                          <span className="text-[9px] text-emerald-300">{emp.status}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Personnel Assignment History</h3>
            {personnelHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-[11px]">
                <div>
                  <span className="font-semibold text-white">{h.personName}</span>
                  <span className="text-emerald-300 mx-1.5">• {h.roleType}</span>
                  <span className="text-slate-300">— {h.summary}</span>
                  <div className="text-[10px] text-slate-400">{h.officeName} • Reason: {h.reason} • By {h.actor}</div>
                </div>
                <span className="font-mono text-[10px] text-slate-500">{h.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. FACILITIES */}
      {tab === 'facilities' && (
        <RegionalOfficeFacilitiesTab
          offices={offices}
          selectedOfficeId={selectedOpsOfficeId}
          onSelectOfficeId={setSelectedOpsOfficeId}
          onUpdateFacilities={onUpdateOfficeFacilities}
          flash={flash}
        />
      )}

      {/* 7. OPERATIONS */}
      {tab === 'operations' && (
        <RegionalOfficeOperationsTab
          state={state}
          offices={offices}
          metricsMap={metricsMap}
          selectedOfficeId={selectedOpsOfficeId}
          onSelectOfficeId={setSelectedOpsOfficeId}
        />
      )}

      {/* 9. REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {REPORT_OPTIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReportType(r.id)}
                className={`text-left p-3 rounded-xl border transition-colors ${
                  reportType === r.id
                    ? 'bg-blue-600/15 border-blue-500/40 text-white'
                    : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold">{r.label}</div>
                <div className="text-[10px] text-slate-400 mt-1">{r.desc}</div>
              </button>
            ))}
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select aria-label="Filter report by zone" value={reportZoneFilter} onChange={(e) => setReportZoneFilter(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100">
                  <option value="all">All Zones</option>
                  {zones.map((z) => <option key={z.id} value={z.id}>{z.code} — {z.name}</option>)}
                </select>
                <span className="text-[11px] text-slate-400">Previewing first 10 CSV rows</span>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] text-slate-300 overflow-x-auto font-mono leading-relaxed">
              {previewCsvLines.join('\n')}
            </pre>
          </div>
        </div>
      )}

      {/* 10. AUDIT */}
      {tab === 'audit' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Immutable Regional Office Audit Log ({auditLogs.length})
              </h3>
            </div>
            <input
              type="text"
              placeholder="Search audit events..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white w-64"
            />
          </div>
          {auditLogs.length === 0 ? (
            <div className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-800 rounded-lg">
              No Regional Office Master audit entries recorded in this session yet. Perform any creation, edit, mapping, transfer, or facility update to generate an immutable record.
            </div>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((l) => (
                <div key={l.id} className="bg-slate-950/60 border border-slate-800 rounded-lg px-3.5 py-2.5 flex flex-wrap items-start justify-between gap-2 text-[11px]">
                  <div>
                    <div className="font-semibold text-slate-100">{l.action}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Target: {l.target} • Actor: {l.actor}{l.reason ? ` • Reason: ${l.reason}` : ''}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">{l.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW OFFICE MODAL */}
      {viewOffice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">{viewOffice.code}</span>
                  <h3 className="text-base font-extrabold text-white">{viewOffice.name}</h3>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {viewOffice.officeNumber} • {zoneName(viewOffice.zoneId)} • {viewOffice.officeType}
                </p>
              </div>
              <button type="button" aria-label="Close details modal" onClick={() => setViewOffice(null)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">{viewOffice.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</div>
                <div className="text-slate-100">{viewOffice.address}</div>
                <div className="text-slate-300">{viewOffice.city}, {viewOffice.state} — {viewOffice.pinCode}</div>
                {typeof viewOffice.latitude === 'number' && (
                  <div className="font-mono text-[10px] text-blue-300">Lat {viewOffice.latitude}, Lng {viewOffice.longitude}</div>
                )}
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Contacts</div>
                <div className="text-slate-100">{viewOffice.email}</div>
                <div className="text-slate-300">Primary: {viewOffice.primaryPhone}</div>
                {viewOffice.landline && <div className="text-slate-400">Landline: {viewOffice.landline}</div>}
                {viewOffice.emergencyContactPhone && (
                  <div className="text-amber-300 text-[10px]">Emergency: {viewOffice.emergencyContactName} ({viewOffice.emergencyContactPhone})</div>
                )}
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-[11px] grid grid-cols-2 gap-2">
              <div><span className="text-slate-400">Regional Manager: </span><span className="text-white font-semibold">{viewOffice.regionalManagerName || 'Unassigned'}</span></div>
              <div><span className="text-slate-400">Assistant RM: </span><span className="text-slate-200">{viewOffice.assistantManagerName || '—'}</span></div>
              <div><span className="text-slate-400">Department: </span><span className="text-slate-200">{deptName(viewOffice.departmentId)}</span></div>
              <div><span className="text-slate-400">Established: </span><span className="text-slate-200">{viewOffice.establishedDate}</span></div>
            </div>
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Recent Office Activity</div>
              {viewOffice.activityLog.map((a) => (
                <div key={a.id} className="flex justify-between text-[11px] bg-slate-950/50 border border-slate-800 rounded px-3 py-1.5">
                  <span className="text-slate-200">{a.action} <span className="text-slate-500">• {a.actor}</span></span>
                  <span className="font-mono text-[10px] text-slate-500">{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STATUS & DEPENDENCY GUARD MODAL */}
      {statusModal && statusGuard && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {statusModal.enabled ? <ShieldAlert className="w-4 h-4 text-rose-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                {statusModal.enabled ? `Deactivate Office — ${statusModal.code}` : `Activate Office — ${statusModal.code}`}
              </h3>
              <button type="button" aria-label="Close status modal" onClick={() => setStatusModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusModal.enabled && !statusGuard.allowed ? (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 space-y-2.5 text-xs">
                <div className="font-bold text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Deactivation Blocked — Unresolved Dependencies
                </div>
                <ul className="list-disc pl-5 text-rose-100 space-y-0.5 text-[11px]">
                  {statusGuard.dependencies.map((d) => <li key={d}>{d}</li>)}
                </ul>
                <p className="text-[11px] text-slate-300">
                  Reassign dependent districts, employees, and ongoing projects before deactivating this regional office.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => { setStatusModal(null); setTab('mapping'); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold">Open Mapping</button>
                  <button type="button" onClick={() => { setStatusModal(null); setTab('personnel'); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold">Open Personnel</button>
                  <button type="button" onClick={() => { setStatusModal(null); setSelectedOpsOfficeId(statusModal.id); setTab('operations'); }} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold">Open Operations</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-[11px] text-slate-300 space-y-1">
                  <span>Mandatory reason to {statusModal.enabled ? 'deactivate' : 'reactivate'} {statusModal.name} *</span>
                  <textarea
                    rows={3}
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Provide governance justification..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </label>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setStatusModal(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold">Cancel</button>
                  <button
                    type="button"
                    onClick={() => {
                      const err = onToggleOfficeStatus(statusModal.id, !statusModal.enabled, statusReason);
                      if (err) return flash('err', err);
                      flash('ok', `${statusModal.code} ${statusModal.enabled ? 'deactivated' : 'activated'}.`);
                      setStatusModal(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold ${statusModal.enabled ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'}`}
                  >
                    Confirm {statusModal.enabled ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
