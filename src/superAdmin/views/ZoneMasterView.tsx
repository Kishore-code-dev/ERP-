import React, { useMemo, useState } from 'react';
import {
  Map as MapIcon,
  LayoutDashboard,
  Grid,
  List,
  Plus,
  GitBranch,
  Users,
  Briefcase,
  BarChart3,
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
  Building2,
  Sun,
  ArrowRight,
  X,
  Save,
  MapPin,
  Wrench,
  ShieldAlert,
} from 'lucide-react';
import {
  SuperAdminState,
  Zone,
  ZoneProjectRecord,
} from '../types';
import {
  ZoneMetrics,
  ZoneReportType,
  buildZoneReportCsv,
  canDeactivateZone,
  computeZoneDashboard,
  computeZoneMetrics,
  filterSortZones,
  validateZoneInput,
} from '../zoneLogic';

type ZoneTab =
  | 'dashboard'
  | 'directory'
  | 'register'
  | 'districts'
  | 'personnel'
  | 'projects'
  | 'performance'
  | 'reports'
  | 'audit';

interface Props {
  state: SuperAdminState;
  onAddZoneDetailed: (zone: Zone, assignedEmpIds: string[]) => void;
  onUpdateZoneDetailed: (zone: Zone, note: string) => void;
  onToggleZoneStatus: (zoneId: string, nextEnabled: boolean, reason: string) => string | null;
  onAssignRegionalManager: (zoneId: string, managerName: string, managerEmpId: string | undefined, reason: string) => string | null;
  onTransferDistrict: (districtId: string, toZoneId: string, reason: string) => string | null;
  onAssignDistrictManager: (districtId: string, managerName: string, reason: string) => string | null;
  onMapEmployeeToZone: (empId: string, toZoneId: string, mode: 'add' | 'transfer', fromZoneId: string, reason: string) => string | null;
  onReassignProjectZone: (projectId: string, toZoneId: string, reason: string) => string | null;
}

const REPORT_OPTIONS: { id: ZoneReportType; label: string; desc: string }[] = [
  { id: 'district_distribution', label: 'District Distribution', desc: 'Districts mapped per zone with managers and school counts' },
  { id: 'school_distribution', label: 'School Distribution', desc: 'Schools, buildings, solar plants and kW capacity by zone' },
  { id: 'employee_distribution', label: 'Employee Distribution', desc: 'Assigned employees with department and designation per zone' },
  { id: 'project_progress', label: 'Project Progress', desc: 'Project status, kW capacity, completion % and target dates' },
  { id: 'installation_commissioning', label: 'Install & Commissioning', desc: 'Survey, installation and commissioning milestones per project' },
  { id: 'maintenance_performance', label: 'Maintenance Performance', desc: 'Operational plants, open requests and pending inspections' },
  { id: 'contractor_performance', label: 'Contractor Performance', desc: 'Main contractor and subcontractor delivery metrics by zone' },
  { id: 'zone_comparison', label: 'Zone Comparison', desc: 'Executive side-by-side summary across all configured zones' },
];

type PerfMetricKey =
  | 'surveyCompletionPct'
  | 'installationProgressPct'
  | 'commissioningProgressPct'
  | 'completionPct'
  | 'operationalPlantCount'
  | 'maintenanceRequests';

const PERF_METRICS: { key: PerfMetricKey; label: string; suffix: string; color: string }[] = [
  { key: 'surveyCompletionPct', label: 'Survey Completion', suffix: '%', color: '#38bdf8' },
  { key: 'installationProgressPct', label: 'Installation Progress', suffix: '%', color: '#3b82f6' },
  { key: 'commissioningProgressPct', label: 'Commissioning Progress', suffix: '%', color: '#8b5cf6' },
  { key: 'completionPct', label: 'Overall Completion', suffix: '%', color: '#10b981' },
  { key: 'operationalPlantCount', label: 'Operational Plants', suffix: '', color: '#22c55e' },
  { key: 'maintenanceRequests', label: 'Maintenance Requests', suffix: '', color: '#f59e0b' },
];

const PROJECT_STATUS_STYLE: Record<ZoneProjectRecord['status'], string> = {
  Survey: 'bg-sky-500/15 text-sky-300 border border-sky-500/30',
  Installation: 'bg-blue-500/15 text-blue-300 border border-blue-500/30',
  Commissioning: 'bg-purple-500/15 text-purple-300 border border-purple-500/30',
  Operational: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  Maintenance: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
};

export const ZoneMasterView: React.FC<Props> = ({
  state,
  onAddZoneDetailed,
  onUpdateZoneDetailed,
  onToggleZoneStatus,
  onAssignRegionalManager,
  onTransferDistrict,
  onAssignDistrictManager,
  onMapEmployeeToZone,
  onReassignProjectZone,
}) => {
  const zones = state.zones;
  const districts = state.districts;
  const schools = state.schools;
  const employees = state.employees || [];
  const projects = state.zoneProjects || [];
  const districtHistory = state.districtMappingHistory || [];
  const personnelHistory = state.zonePersonnelHistory || [];

  const [tab, setTab] = useState<ZoneTab>('dashboard');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const flash = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  // Directory filters
  const [dirMode, setDirMode] = useState<'cards' | 'table'>('cards');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [managerFilter, setManagerFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [sortBy, setSortBy] = useState<'code' | 'name' | 'districts' | 'schools' | 'plants' | 'employees' | 'projects' | 'completionPct'>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Inspect modal
  const [viewZone, setViewZone] = useState<Zone | null>(null);

  // Status modal
  const [statusModal, setStatusModal] = useState<Zone | null>(null);
  const [statusReason, setStatusReason] = useState('');

  // Form state (Register / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState('');
  const [fCode, setFCode] = useState('');
  const [fZoneNumber, setFZoneNumber] = useState('');
  const [fState, setFState] = useState('Tamil Nadu');
  const [fDesc, setFDesc] = useState('');
  const [fCoverage, setFCoverage] = useState('');
  const [fHq, setFHq] = useState('');
  const [fAddress, setFAddress] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fRmId, setFRmId] = useState('');
  const [fRmName, setFRmName] = useState('');
  const [fCreatedAt, setFCreatedAt] = useState(new Date().toISOString().slice(0, 10));
  const [fEnabled, setFEnabled] = useState(true);
  const [fEmpIds, setFEmpIds] = useState<string[]>([]);
  const [confirmExtraZone, setConfirmExtraZone] = useState(false);

  // District Mapping state
  const [dmFilterZone, setDmFilterZone] = useState('all');
  const [trDistId, setTrDistId] = useState(districts[0]?.id || '');
  const [trToZone, setTrToZone] = useState(zones[0]?.id || '');
  const [trReason, setTrReason] = useState('');
  const [dmDistId, setDmDistId] = useState(districts[0]?.id || '');
  const [dmName, setDmName] = useState('');
  const [dmReason, setDmReason] = useState('');

  // Personnel state
  const [perZoneFilter, setPerZoneFilter] = useState('all');
  const [rmZoneId, setRmZoneId] = useState(zones.find((z) => !z.regionalManager)?.id || zones[0]?.id || '');
  const [rmEmpId, setRmEmpId] = useState('');
  const [rmReason, setRmReason] = useState('');
  const [empMapId, setEmpMapId] = useState(employees[0]?.id || '');
  const [empToZoneId, setEmpToZoneId] = useState(zones[0]?.id || '');
  const [empFromZoneId, setEmpFromZoneId] = useState('');
  const [empMapMode, setEmpMapMode] = useState<'add' | 'transfer'>('add');
  const [empMapReason, setEmpMapReason] = useState('');

  // Project state
  const [projZoneFilter, setProjZoneFilter] = useState('all');
  const [activeProject, setActiveProject] = useState<ZoneProjectRecord | null>(null);
  const [projMoveZone, setProjMoveZone] = useState('');
  const [projMoveReason, setProjMoveReason] = useState('');

  // Performance chart metric
  const [perfMetric, setPerfMetric] = useState<PerfMetricKey>('completionPct');

  // Reports
  const [reportType, setReportType] = useState<ZoneReportType>('zone_comparison');
  const [reportZoneFilter, setReportZoneFilter] = useState('all');

  // Computed metrics
  const kpi = useMemo(
    () => computeZoneDashboard(zones, districts, schools, employees, projects),
    [zones, districts, schools, employees, projects]
  );

  const metricsMap = useMemo(() => {
    const m = new Map<string, ZoneMetrics>();
    for (const z of zones) {
      m.set(z.id, computeZoneMetrics(z, districts, schools, employees, projects));
    }
    return m;
  }, [zones, districts, schools, employees, projects]);

  const filteredZones = useMemo(
    () =>
      filterSortZones(zones, metricsMap, {
        search,
        status: statusFilter,
        managerFilter,
        sortBy,
        sortDir,
      }),
    [zones, metricsMap, search, statusFilter, managerFilter, sortBy, sortDir]
  );

  const deptName = (id: string) => state.departments.find((d) => d.id === id)?.name || id;
  const desigName = (id: string) => state.designations.find((d) => d.id === id)?.name || id;
  const zoneName = (id: string) => zones.find((z) => z.id === id)?.name || id;
  const empName = (id?: string) => (id ? employees.find((e) => e.id === id)?.fullName || id : 'Top Level');

  const resetForm = () => {
    setEditingId(null);
    setFName('');
    setFCode(`ZN-0${zones.length + 1}`);
    setFZoneNumber(`ENIL-ZID-0${zones.length + 1}`);
    setFState('Tamil Nadu');
    setFDesc('');
    setFCoverage('');
    setFHq('');
    setFAddress('');
    setFEmail('');
    setFPhone('');
    setFRmId('');
    setFRmName('');
    setFCreatedAt(new Date().toISOString().slice(0, 10));
    setFEnabled(true);
    setFEmpIds([]);
    setConfirmExtraZone(false);
  };

  const openEditZone = (z: Zone) => {
    setEditingId(z.id);
    setFName(z.name);
    setFCode(z.code);
    setFZoneNumber(z.zoneNumber || '');
    setFState(z.state);
    setFDesc(z.description || '');
    setFCoverage(z.coverage || '');
    setFHq(z.headquarters || '');
    setFAddress(z.address || '');
    setFEmail(z.contactEmail || '');
    setFPhone(z.contactPhone || '');
    setFRmId(z.regionalManagerId || '');
    setFRmName(z.regionalManager || '');
    setFCreatedAt(z.createdAt || new Date().toISOString().slice(0, 10));
    setFEnabled(z.enabled !== false);
    setFEmpIds([]);
    setConfirmExtraZone(false);
    setTab('register');
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateZoneInput(
      { name: fName, code: fCode, zoneNumber: fZoneNumber, state: fState, contactEmail: fEmail },
      zones,
      editingId || undefined
    );
    if (!check.valid) return flash('err', check.error || 'Validation failed.');
    if (check.extraZoneWarning && !confirmExtraZone) {
      return flash('err', 'ENIL operates on a 4-zone structure. Confirm the override checkbox to create an additional zone.');
    }
    const rmEmp = fRmId ? employees.find((x) => x.id === fRmId) : undefined;
    const managerLabel = rmEmp ? rmEmp.fullName : fRmName.trim();
    if (editingId) {
      const existing = zones.find((z) => z.id === editingId)!;
      onUpdateZoneDetailed(
        {
          ...existing,
          name: fName.trim(),
          code: fCode.trim().toUpperCase(),
          zoneNumber: fZoneNumber.trim().toUpperCase(),
          state: fState.trim(),
          description: fDesc.trim(),
          coverage: fCoverage.trim(),
          headquarters: fHq.trim(),
          address: fAddress.trim(),
          contactEmail: fEmail.trim(),
          contactPhone: fPhone.trim(),
          regionalManager: managerLabel,
          regionalManagerId: rmEmp?.id,
          createdAt: fCreatedAt,
          enabled: fEnabled,
        },
        `Updated configuration for zone ${fName.trim()} (${fCode.trim().toUpperCase()})`
      );
      flash('ok', `Updated zone ${fName.trim()} (${fCode.trim().toUpperCase()}).`);
      resetForm();
      setTab('directory');
      return;
    }

    const newZone: Zone = {
      id: `z-${Date.now()}`,
      code: fCode.trim().toUpperCase(),
      zoneNumber: fZoneNumber.trim().toUpperCase() || `ENIL-ZID-0${zones.length + 1}`,
      name: fName.trim(),
      state: fState.trim(),
      description: fDesc.trim(),
      coverage: fCoverage.trim(),
      headquarters: fHq.trim(),
      address: fAddress.trim(),
      contactEmail: fEmail.trim(),
      contactPhone: fPhone.trim(),
      regionalManager: managerLabel,
      regionalManagerId: rmEmp?.id,
      createdAt: fCreatedAt,
      updatedAt: new Date().toISOString().slice(0, 10),
      enabled: fEnabled,
    };
    onAddZoneDetailed(newZone, fEmpIds);
    flash('ok', `Registered zone ${newZone.name} (${newZone.code}).`);
    resetForm();
    setTab('directory');
  };

  const handleConfirmStatus = () => {
    if (!statusModal) return;
    const nextEnabled = statusModal.enabled === false;
    const err = onToggleZoneStatus(statusModal.id, nextEnabled, statusReason);
    if (err) return flash('err', err);
    flash('ok', `${nextEnabled ? 'Activated' : 'Deactivated'} zone ${statusModal.name} (${statusModal.code}).`);
    setStatusModal(null);
    setStatusReason('');
  };

  const reportCsv = useMemo(
    () =>
      buildZoneReportCsv(
        reportType,
        zones,
        districts,
        schools,
        employees,
        projects,
        state.departments,
        state.designations,
        reportZoneFilter
      ),
    [reportType, zones, districts, schools, employees, projects, state.departments, state.designations, reportZoneFilter]
  );

  const reportRows = useMemo(
    () =>
      reportCsv
        .split('\n')
        .map((line) =>
          line
            .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
            .map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"'))
        ),
    [reportCsv]
  );

  const downloadCsv = () => {
    const blob = new Blob([reportCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enil-zone-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const zoneAuditLogs = useMemo(
    () =>
      state.auditLogs.filter(
        (l) =>
          l.module === 'Zone Master' ||
          l.action.toLowerCase().includes('zone') ||
          l.module === 'Organisation Hierarchy'
      ),
    [state.auditLogs]
  );

  const TABS: { id: ZoneTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'directory', label: 'Directory', icon: <Grid className="w-3.5 h-3.5" /> },
    { id: 'register', label: editingId ? 'Edit Zone' : 'Register', icon: <Plus className="w-3.5 h-3.5" /> },
    { id: 'districts', label: 'Districts', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'personnel', label: 'Personnel', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'projects', label: 'Projects', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'performance', label: 'Performance', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-3.5 h-3.5" /> },
    { id: 'audit', label: 'Audit', icon: <History className="w-3.5 h-3.5" /> },
  ];

  const activeMetricDef = PERF_METRICS.find((m) => m.key === perfMetric) || PERF_METRICS[0];
  const chartMax = activeMetricDef.suffix === '%'
    ? 100
    : Math.max(1, ...zones.map((z) => metricsMap.get(z.id)?.[perfMetric] || 0));

  const statusDepCheck = statusModal
    ? canDeactivateZone(statusModal, districts, schools, employees, projects)
    : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <MapIcon className="w-5 h-5 text-blue-400" />
            <span>Zone Master</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {zones.length} Zones Configured
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Four-zone governance, district & personnel mapping, project oversight, performance analytics & immutable history.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setTab('register');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Manage / Register Zone
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
            toast.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Single-row navigation tabs */}
      <div className="flex flex-wrap gap-1.5 bg-slate-900/60 border border-slate-800 rounded-xl p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
              tab === t.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {[
              { label: 'Total Zones', val: kpi.totalZones, color: 'text-white' },
              { label: 'Active Zones', val: kpi.activeZones, color: 'text-emerald-400' },
              { label: 'Inactive Zones', val: kpi.inactiveZones, color: 'text-slate-400' },
              { label: 'Total Districts', val: kpi.totalDistricts, color: 'text-sky-400' },
              { label: 'Total Schools', val: kpi.totalSchools, color: 'text-blue-400' },
              { label: 'Solar Plants', val: kpi.totalSolarPlants, color: 'text-amber-400' },
              { label: 'Assigned Employees', val: kpi.totalEmployeesAssigned, color: 'text-indigo-300' },
              { label: 'Ongoing Projects', val: kpi.totalOngoingProjects, color: 'text-purple-400' },
            ].map((card) => (
              <div key={card.label} className="bg-slate-900/75 border border-slate-800 rounded-xl p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{card.label}</div>
                <div className={`text-xl font-bold mt-1 ${card.color}`}>{card.val}</div>
              </div>
            ))}
            <button
              onClick={() => {
                setManagerFilter('unassigned');
                setTab('directory');
              }}
              className={`text-left rounded-xl p-3 border transition-colors ${
                kpi.zonesWithoutRegionalManager > 0
                  ? 'bg-amber-500/10 border-amber-500/40 hover:bg-amber-500/15'
                  : 'bg-slate-900/75 border-slate-800'
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-amber-300">Without Reg. Manager</div>
              <div className="text-xl font-bold mt-1 text-amber-400">{kpi.zonesWithoutRegionalManager}</div>
            </button>
          </div>

          {/* Enforced Hierarchy Strip */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="text-slate-400 mr-1">Hierarchy:</span>
              {['Organisation', 'Zone', 'District', 'School', 'Building', 'Solar Plant'].map((step, i, arr) => (
                <React.Fragment key={step}>
                  <span className={`px-2 py-0.5 rounded border ${step === 'Zone' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' : 'bg-slate-800 text-slate-200 border-slate-700'}`}>
                    {step}
                  </span>
                  {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-500" />}
                </React.Fragment>
              ))}
            </div>
            <button onClick={() => setTab('districts')} className="text-[11px] font-semibold text-blue-400 hover:text-blue-300">
              Manage District Mapping →
            </button>
          </div>

          {/* Four-Zone Overview Cards */}
          <div className="grid md:grid-cols-2 gap-3.5">
            {zones.map((z) => {
              const m = metricsMap.get(z.id)!;
              return (
                <div key={z.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                          {z.code}
                        </span>
                        <h3 className="text-sm font-bold text-white truncate">{z.name}</h3>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${z.enabled !== false ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'}`}>
                          {z.enabled !== false ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{z.headquarters || z.state} • {z.zoneNumber}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setViewZone(z)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Inspect Zone"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-2 text-center">
                    {[
                      { k: 'Districts', v: m.districtCount },
                      { k: 'Schools', v: m.schoolCount },
                      { k: 'Plants', v: m.solarPlantCount },
                      { k: 'Staff', v: m.employeeCount },
                      { k: 'Active Proj.', v: m.activeProjectCount },
                    ].map((it) => (
                      <div key={it.k} className="bg-slate-950/60 border border-slate-800/80 rounded-lg py-1.5 px-1">
                        <div className="text-sm font-bold text-white">{it.v}</div>
                        <div className="text-[9px] text-slate-400 truncate">{it.k}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">
                        Regional Mgr:{' '}
                        <span className={z.regionalManager ? 'text-slate-200 font-medium' : 'text-amber-300 font-semibold'}>
                          {z.regionalManager || 'Unassigned'}
                        </span>
                      </span>
                      <span className="text-emerald-300 font-semibold">{m.completionPct}% avg</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full" style={{ width: `${m.completionPct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. DIRECTORY */}
      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search zone name, code, manager, HQ..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={managerFilter}
              onChange={(e) => setManagerFilter(e.target.value as 'all' | 'assigned' | 'unassigned')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
            >
              <option value="all">All Managers</option>
              <option value="assigned">Assigned RM</option>
              <option value="unassigned">Unassigned RM</option>
            </select>
            <select
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split(':') as [typeof sortBy, 'asc' | 'desc'];
                setSortBy(k);
                setSortDir(d);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
            >
              <option value="code:asc">Sort: Code A–Z</option>
              <option value="name:asc">Sort: Name A–Z</option>
              <option value="districts:desc">Sort: Most Districts</option>
              <option value="schools:desc">Sort: Most Schools</option>
              <option value="plants:desc">Sort: Most Plants</option>
              <option value="employees:desc">Sort: Most Staff</option>
              <option value="completionPct:desc">Sort: Completion %</option>
            </select>
            <div className="flex items-center justify-end gap-1">
              <button
                onClick={() => setDirMode('cards')}
                className={`p-1.5 rounded-lg border text-xs ${dirMode === 'cards' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'}`}
                title="Card Layout"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDirMode('table')}
                className={`p-1.5 rounded-lg border text-xs ${dirMode === 'table' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-400'}`}
                title="Table Layout"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {dirMode === 'cards' ? (
            <div className="grid md:grid-cols-2 gap-3.5">
              {filteredZones.map((z) => {
                const m = metricsMap.get(z.id)!;
                return (
                  <div key={z.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">{z.code}</span>
                          <span className="font-bold text-sm text-white">{z.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{z.coverage || z.state}</div>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${z.enabled !== false ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'}`}>
                        {z.enabled !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 grid grid-cols-2 gap-y-1 gap-x-3 bg-slate-950/50 border border-slate-800/80 rounded-lg p-2.5">
                      <div className="col-span-2 truncate"><span className="text-slate-500">Regional Mgr:</span> <span className={z.regionalManager ? 'text-white font-medium' : 'text-amber-300 font-semibold'}>{z.regionalManager || 'Unassigned'}</span></div>
                      <div><span className="text-slate-500">Districts:</span> {m.districtCount}</div>
                      <div><span className="text-slate-500">Schools:</span> {m.schoolCount}</div>
                      <div><span className="text-slate-500">Solar Plants:</span> {m.solarPlantCount}</div>
                      <div><span className="text-slate-500">Employees:</span> {m.employeeCount}</div>
                      <div className="col-span-2"><span className="text-slate-500">Active Projects:</span> {m.activeProjectCount}</div>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setViewZone(z)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200">
                        <Eye className="w-3 h-3" /> Details
                      </button>
                      <button onClick={() => openEditZone(z)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200">
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          setStatusModal(z);
                          setStatusReason('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-[11px] text-amber-300"
                      >
                        <Power className="w-3 h-3" /> {z.enabled !== false ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/70 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">Zone</th>
                    <th className="px-3 py-2.5">Regional Manager</th>
                    <th className="px-3 py-2.5 text-center">Districts</th>
                    <th className="px-3 py-2.5 text-center">Schools</th>
                    <th className="px-3 py-2.5 text-center">Plants</th>
                    <th className="px-3 py-2.5 text-center">Employees</th>
                    <th className="px-3 py-2.5 text-center">Active Proj.</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredZones.map((z) => {
                    const m = metricsMap.get(z.id)!;
                    return (
                      <tr key={z.id} className="hover:bg-slate-800/30">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-white">{z.name}</div>
                          <div className="text-[10px] font-mono text-blue-300">{z.code} • {z.zoneNumber}</div>
                        </td>
                        <td className={`px-3 py-2.5 ${z.regionalManager ? 'text-slate-200' : 'text-amber-300 font-semibold'}`}>
                          {z.regionalManager || 'Unassigned'}
                        </td>
                        <td className="px-3 py-2.5 text-center text-white">{m.districtCount}</td>
                        <td className="px-3 py-2.5 text-center text-white">{m.schoolCount}</td>
                        <td className="px-3 py-2.5 text-center text-amber-300">{m.solarPlantCount}</td>
                        <td className="px-3 py-2.5 text-center text-white">{m.employeeCount}</td>
                        <td className="px-3 py-2.5 text-center text-purple-300">{m.activeProjectCount}</td>
                        <td className="px-3 py-2.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${z.enabled !== false ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'}`}>
                            {z.enabled !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => setViewZone(z)} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300" title="Details"><Eye className="w-3.5 h-3.5" /></button>
                            <button onClick={() => openEditZone(z)} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                            <button
                              onClick={() => {
                                setStatusModal(z);
                                setStatusReason('');
                              }}
                              className="p-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300"
                              title={z.enabled !== false ? 'Deactivate' : 'Activate'}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. FOUR-ZONE REGISTRATION / EDIT */}
      {tab === 'register' && (
        <form onSubmit={handleSaveZone} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">{editingId ? 'Edit Zone Configuration' : 'Four-Zone Registration & Configuration'}</h3>
              <p className="text-[11px] text-slate-400">
                ENIL is configured with four core operational zones. Edit existing zones here before creating any extra zone.
              </p>
            </div>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Cancel Edit
              </button>
            )}
          </div>

          {!editingId && zones.length >= 4 && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 space-y-2">
              <div className="flex items-start gap-2 text-xs text-amber-200">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>Four-Zone Policy:</strong> All {zones.length} standard ENIL zones are already configured. Prefer editing an existing zone in Directory to avoid unnecessary fragmentation.
                </span>
              </div>
              <label className="flex items-center gap-2 text-[11px] text-amber-300 cursor-pointer pl-6">
                <input type="checkbox" checked={confirmExtraZone} onChange={(e) => setConfirmExtraZone(e.target.checked)} />
                <span>I confirm an additional zone beyond the standard four-zone structure is operationally required.</span>
              </label>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400">Zone Name *</span>
              <input value={fName} onChange={(e) => setFName(e.target.value)} required placeholder="e.g., Coimbatore & West Zone" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Unique Zone Code *</span>
              <input value={fCode} onChange={(e) => setFCode(e.target.value)} required placeholder="ZN-05" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Zone Identification Number</span>
              <input value={fZoneNumber} onChange={(e) => setFZoneNumber(e.target.value)} placeholder="ENIL-ZID-05" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Primary State / Region *</span>
              <input value={fState} onChange={(e) => setFState(e.target.value)} required className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Zone Headquarters</span>
              <input value={fHq} onChange={(e) => setFHq(e.target.value)} placeholder="Regional Hub Office" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Zone Creation Date</span>
              <input type="date" value={fCreatedAt} onChange={(e) => setFCreatedAt(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-slate-400">Geographical Coverage</span>
              <input value={fCoverage} onChange={(e) => setFCoverage(e.target.value)} placeholder="Districts / clusters covered" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Zone Status</span>
              <select value={fEnabled ? 'active' : 'inactive'} onChange={(e) => setFEnabled(e.target.value === 'active')} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-slate-400">Zone Address</span>
              <input value={fAddress} onChange={(e) => setFAddress(e.target.value)} placeholder="Full regional office address" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Contact Email</span>
              <input type="email" value={fEmail} onChange={(e) => setFEmail(e.target.value)} placeholder="zone@enilsolar.org" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Contact Phone</span>
              <input value={fPhone} onChange={(e) => setFPhone(e.target.value)} placeholder="+91 44 2815 4400" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Assigned Regional Manager (from Employee Master)</span>
              <select
                value={fRmId}
                onChange={(e) => {
                  const id = e.target.value;
                  setFRmId(id);
                  const found = employees.find((x) => x.id === id);
                  if (found) setFRmName(found.fullName);
                }}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              >
                <option value="">— Select / Keep Manual —</option>
                {employees.filter((e) => e.status === 'Active').map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.empId})</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Regional Manager Name (Display)</span>
              <input value={fRmName} onChange={(e) => setFRmName(e.target.value)} placeholder="Leave blank if unassigned" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1 md:col-span-3">
              <span className="text-slate-400">Zone Description</span>
              <textarea value={fDesc} onChange={(e) => setFDesc(e.target.value)} rows={2} placeholder="Operational scope and mandate..." className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
          </div>

          {!editingId && (
            <div className="space-y-1.5">
              <div className="text-xs text-slate-400">Assign Employees (optional, updates Employee Master zone mapping)</div>
              <div className="flex flex-wrap gap-2">
                {employees.filter((e) => e.status === 'Active').map((emp) => {
                  const checked = fEmpIds.includes(emp.id);
                  return (
                    <label
                      key={emp.id}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                        checked ? 'bg-blue-600/20 border-blue-500/40 text-blue-200' : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setFEmpIds((prev) =>
                            checked ? prev.filter((x) => x !== emp.id) : [...prev, emp.id]
                          )
                        }
                      />
                      <span>{emp.fullName}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">
              <Save className="w-3.5 h-3.5" /> {editingId ? 'Save Zone Changes' : 'Register Zone'}
            </button>
          </div>
        </form>
      )}

      {/* 4. DISTRICT MAPPING */}
      {tab === 'districts' && (
        <div className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-3.5">
            {/* Transfer District */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Transfer District Between Zones</h3>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                <select value={trDistId} onChange={(e) => setTrDistId(e.target.value)} className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white truncate">
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({zones.find((z) => z.id === d.zoneId)?.code || d.zoneId})</option>
                  ))}
                </select>
                <select value={trToZone} onChange={(e) => setTrToZone(e.target.value)} className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white truncate">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>→ {z.code}: {z.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  value={trReason}
                  onChange={(e) => setTrReason(e.target.value)}
                  placeholder="Mandatory reason for district transfer..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <button
                  onClick={() => {
                    const err = onTransferDistrict(trDistId, trToZone, trReason);
                    if (err) return flash('err', err);
                    setTrReason('');
                    flash('ok', 'District transferred and mapping history updated.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0"
                >
                  Transfer
                </button>
              </div>
            </div>

            {/* Assign District Manager */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Assign District Manager</h3>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                <select value={dmDistId} onChange={(e) => setDmDistId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} (Curr: {d.districtManager || 'Vacant'})</option>
                  ))}
                </select>
                <input
                  value={dmName}
                  onChange={(e) => setDmName(e.target.value)}
                  placeholder="New District Manager Name"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div className="flex gap-2">
                <input
                  value={dmReason}
                  onChange={(e) => setDmReason(e.target.value)}
                  placeholder="Reason / appointment note..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <button
                  onClick={() => {
                    const err = onAssignDistrictManager(dmDistId, dmName, dmReason);
                    if (err) return flash('err', err);
                    setDmName('');
                    setDmReason('');
                    flash('ok', 'District Manager updated.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0"
                >
                  Assign
                </button>
              </div>
            </div>
          </div>

          {/* Visual Hierarchy Tree */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-white min-w-0">
                Hierarchy: {state.org.name} → Zone → District → School → Building → Solar Plant
              </h3>
              <select
                value={dmFilterZone}
                onChange={(e) => setDmFilterZone(e.target.value)}
                className="shrink-0 w-auto px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              >
                <option value="all">All Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {zones
                .filter((z) => dmFilterZone === 'all' || z.id === dmFilterZone)
                .map((z) => {
                  const zDistricts = districts.filter((d) => d.zoneId === z.id);
                  return (
                    <div key={z.id} className="border border-slate-800 rounded-xl bg-slate-950/50 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">{z.code}</span>
                          <span className="font-bold text-white">{z.name}</span>
                          <span className="text-slate-400">({zDistricts.length} district(s))</span>
                        </div>
                        <span className="text-[11px] text-slate-400">RM: {z.regionalManager || 'Unassigned'}</span>
                      </div>

                      {zDistricts.length === 0 ? (
                        <div className="text-[11px] text-slate-500 italic pl-4">No districts mapped yet.</div>
                      ) : (
                        <div className="space-y-2 pl-4 border-l border-slate-800">
                          {zDistricts.map((d) => {
                            const dSchools = schools.filter((s) => s.districtId === d.id);
                            return (
                              <div key={d.id} className="bg-slate-900/70 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] text-sky-300">{d.code}</span>
                                    <span className="font-semibold text-white">{d.name}</span>
                                    <span className="text-[10px] text-slate-400">• DM: {d.districtManager || 'Vacant'}</span>
                                  </div>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{dSchools.length} school(s)</span>
                                </div>
                                {dSchools.map((s) => (
                                  <div key={s.id} className="pl-3 border-l border-slate-700/80 text-[11px] text-slate-300 flex flex-wrap items-center gap-2">
                                    <Building2 className="w-3 h-3 text-blue-400 shrink-0" />
                                    <span className="font-medium text-slate-200">{s.name}</span>
                                    <span className="text-slate-500">→</span>
                                    <span>{s.buildings.length} bldg(s)</span>
                                    <span className="text-slate-500">→</span>
                                    <span className="inline-flex items-center gap-1 text-amber-300">
                                      <Sun className="w-3 h-3" />
                                      {s.buildings.reduce((sum, b) => sum + b.solarPlants.length, 0)} plant(s) ({s.totalCapacityKw} kW)
                                    </span>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* District Mapping History */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">District Mapping History</h3>
            <div className="space-y-1.5">
              {districtHistory.map((h) => (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2">
                  <div>
                    <span className="font-semibold text-white">{h.districtName}</span>
                    <span className="text-slate-500"> • {h.action}: </span>
                    <span className="text-slate-400">{h.fromValue}</span>
                    <span className="text-blue-400"> → </span>
                    <span className="text-emerald-300">{h.toValue}</span>
                    <div className="text-[10px] text-slate-500">Reason: {h.reason} • By {h.actor}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. PERSONNEL */}
      {tab === 'personnel' && (
        <div className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-3.5">
            {/* Assign Regional Manager */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Assign / Change Regional Manager</h3>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                <select value={rmZoneId} onChange={(e) => setRmZoneId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.code}: {z.name} ({z.regionalManager || 'Unassigned'})</option>
                  ))}
                </select>
                <select value={rmEmpId} onChange={(e) => setRmEmpId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  <option value="">— Select Employee —</option>
                  {employees.filter((e) => e.status === 'Active').map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName} ({desigName(e.designationId)})</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input value={rmReason} onChange={(e) => setRmReason(e.target.value)} placeholder="Assignment justification..." className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
                <button
                  onClick={() => {
                    const emp = employees.find((e) => e.id === rmEmpId);
                    if (!emp) return flash('err', 'Select an active employee.');
                    const err = onAssignRegionalManager(rmZoneId, emp.fullName, emp.id, rmReason);
                    if (err) return flash('err', err);
                    setRmReason('');
                    flash('ok', `Assigned ${emp.fullName} as Regional Manager.`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0"
                >
                  Assign RM
                </button>
              </div>
            </div>

            {/* Map / Transfer Employee */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Map / Transfer Employee Between Zones</h3>
              <div className="grid sm:grid-cols-3 gap-2 text-xs">
                <select value={empMapId} onChange={(e) => setEmpMapId(e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  {employees.filter((e) => e.status !== 'Resigned' && e.status !== 'Terminated').map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
                <select value={empMapMode} onChange={(e) => setEmpMapMode(e.target.value as 'add' | 'transfer')} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  <option value="add">Map to Zone</option>
                  <option value="transfer">Transfer Zone</option>
                </select>
                <select value={empToZoneId} onChange={(e) => setEmpToZoneId(e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.code}: {z.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                {empMapMode === 'transfer' && (
                  <select value={empFromZoneId} onChange={(e) => setEmpFromZoneId(e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                    <option value="">From Zone</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>{z.code}</option>
                    ))}
                  </select>
                )}
                <input value={empMapReason} onChange={(e) => setEmpMapReason(e.target.value)} placeholder="Transfer / mapping reason..." className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
                <button
                  onClick={() => {
                    const err = onMapEmployeeToZone(empMapId, empToZoneId, empMapMode, empFromZoneId, empMapReason);
                    if (err) return flash('err', err);
                    setEmpMapReason('');
                    flash('ok', `Employee zone ${empMapMode === 'transfer' ? 'transfer' : 'mapping'} completed.`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Zone-wise Employee Directory */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">Zone-wise Employee Directory (Linked with Employee, Dept & Designation Master)</h3>
              <select value={perZoneFilter} onChange={(e) => setPerZoneFilter(e.target.value)} className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                <option value="all">All Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/70 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-3 py-2">Employee</th>
                    <th className="px-3 py-2">Department / Designation</th>
                    <th className="px-3 py-2">Reports To</th>
                    <th className="px-3 py-2">Mapped Zones</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {employees
                    .filter((e) => perZoneFilter === 'all' || e.zoneIds.includes('ALL') || e.zoneIds.includes(perZoneFilter))
                    .map((e) => (
                      <tr key={e.id} className="hover:bg-slate-800/30">
                        <td className="px-3 py-2">
                          <div className="font-semibold text-white">{e.fullName}</div>
                          <div className="text-[10px] font-mono text-slate-400">{e.empId}</div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="text-slate-200">{desigName(e.designationId)}</div>
                          <div className="text-[10px] text-slate-400">{deptName(e.departmentId)}</div>
                        </td>
                        <td className="px-3 py-2 text-slate-300">{empName(e.reportingManagerId)}</td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            {e.zoneIds.map((zid) => (
                              <span key={zid} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                                {zid === 'ALL' ? 'ALL ZONES' : zones.find((z) => z.id === zid)?.code || zid}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-slate-300">{e.status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Personnel Assignment History */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Personnel Assignment History</h3>
            <div className="space-y-1.5">
              {personnelHistory.map((h) => (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2">
                  <div>
                    <span className="font-semibold text-white">{h.personName}</span>
                    <span className="text-blue-300"> [{h.roleType}]</span>
                    <span className="text-slate-400"> • {h.summary}</span>
                    <div className="text-[10px] text-slate-500">Zone: {h.zoneName} • Reason: {h.reason} • By {h.actor}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. PROJECT MAPPING */}
      {tab === 'projects' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-300">
              Showing <strong className="text-white">{projects.filter((p) => projZoneFilter === 'all' || p.zoneId === projZoneFilter).length}</strong> project(s) mapped across zones.
            </div>
            <select value={projZoneFilter} onChange={(e) => setProjZoneFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
              <option value="all">All Zones</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-3.5">
            {projects
              .filter((p) => projZoneFilter === 'all' || p.zoneId === projZoneFilter)
              .map((p) => (
                <div key={p.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">{p.code}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${PROJECT_STATUS_STYLE[p.status]}`}>{p.status}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white mt-1">{p.name}</h3>
                      <div className="text-[11px] text-slate-400">Zone: {zoneName(p.zoneId)} • {p.capacityKw} kW • {p.schoolIds.length} school(s)</div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveProject(p);
                        setProjMoveZone(p.zoneId);
                        setProjMoveReason('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 shrink-0"
                    >
                      Details
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    {[
                      { l: 'Survey', v: p.surveyCompletionPct, c: 'bg-sky-500' },
                      { l: 'Install', v: p.installationProgressPct, c: 'bg-blue-500' },
                      { l: 'Commission', v: p.commissioningProgressPct, c: 'bg-emerald-500' },
                    ].map((b) => (
                      <div key={b.l} className="space-y-1">
                        <div className="flex justify-between text-slate-400"><span>{b.l}</span><span className="text-white">{b.v}%</span></div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full ${b.c} rounded-full`} style={{ width: `${b.v}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
                    <span>EPC: <strong className="text-slate-200">{p.contractor}</strong></span>
                    <span className="inline-flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-amber-400" /> {p.maintenanceRequests} maint. • {p.pendingInspections} insp.
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 7. PERFORMANCE OVERVIEW */}
      {tab === 'performance' && (
        <div className="space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Interactive Zone Comparison Chart</h3>
                <p className="text-[11px] text-slate-400">Select a KPI to compare performance across all four configured zones.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PERF_METRICS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setPerfMetric(m.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      perfMetric === m.key
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-slate-950 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
              <svg viewBox="0 0 640 210" className="w-full h-52">
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = 170 - t * 140;
                  return (
                    <g key={t}>
                      <line x1={48} x2={620} y1={y} y2={y} stroke="#1e293b" strokeWidth="1" />
                      <text x={40} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                        {Math.round(chartMax * t)}{activeMetricDef.suffix}
                      </text>
                    </g>
                  );
                })}
                {zones.map((z, idx) => {
                  const val = metricsMap.get(z.id)?.[perfMetric] || 0;
                  const slot = 560 / Math.max(1, zones.length);
                  const barW = Math.min(72, slot * 0.55);
                  const x = 60 + idx * slot + (slot - barW) / 2;
                  const h = (val / chartMax) * 140;
                  const y = 170 - h;
                  return (
                    <g key={z.id}>
                      <rect x={x} y={y} width={barW} height={Math.max(4, h)} rx="6" fill={activeMetricDef.color} opacity="0.9" />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                        {val}{activeMetricDef.suffix}
                      </text>
                      <text x={x + barW / 2} y={188} textAnchor="middle" fontSize="10" fontWeight="600" fill="#94a3b8">
                        {z.code}
                      </text>
                      <text x={x + barW / 2} y={202} textAnchor="middle" fontSize="9" fill="#64748b">
                        {z.name.split('&')[0].trim()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {zones.map((z) => {
              const m = metricsMap.get(z.id)!;
              return (
                <div key={z.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-blue-300">{z.code}</span>
                    <span className="text-xs font-bold text-emerald-400">{m.completionPct}%</span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">{z.name}</div>
                  <div className="space-y-1 text-[11px] text-slate-300">
                    <div className="flex justify-between"><span className="text-slate-400">Assigned Schools</span><span>{m.schoolCount}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Survey Done</span><span>{m.surveyCompletionPct}%</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Installation</span><span>{m.installationProgressPct}%</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Commissioning</span><span>{m.commissioningProgressPct}%</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Operational Plants</span><span className="text-emerald-300">{m.operationalPlantCount}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Maint. Requests</span><span className="text-amber-300">{m.maintenanceRequests}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Pending Insp.</span><span className="text-purple-300">{m.pendingInspections}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. REPORTS & ANALYTICS */}
      {tab === 'reports' && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {REPORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setReportType(opt.id)}
                className={`text-left p-2.5 rounded-xl border transition-colors ${
                  reportType === opt.id
                    ? 'bg-blue-600/20 border-blue-500/50 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold">{opt.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{opt.desc}</div>
              </button>
            ))}
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select value={reportZoneFilter} onChange={(e) => setReportZoneFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                  <option value="all">All Zones</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.code} — {z.name}</option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-400">{Math.max(0, reportRows.length - 1)} row(s)</span>
              </div>
              <button onClick={downloadCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-lg">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    {(reportRows[0] || []).map((col, idx) => (
                      <th key={idx} className="px-3 py-2 font-semibold whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {reportRows.slice(1).map((r, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-800/30">
                      {r.map((c, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 text-slate-200 whitespace-nowrap">{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 9. AUDIT & HISTORY */}
      {tab === 'audit' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-200">
            <Lock className="w-4 h-4 shrink-0 text-amber-400" />
            <span><strong>Immutable Audit Trail:</strong> All zone creations, modifications, district mappings, Regional Manager changes, transfers and status transitions are permanently locked.</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5">Time</th>
                  <th className="px-3 py-2.5">Actor</th>
                  <th className="px-3 py-2.5">Module / Action</th>
                  <th className="px-3 py-2.5">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {zoneAuditLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-800/30">
                    <td className="px-3 py-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">{l.timestamp}</td>
                    <td className="px-3 py-2 text-slate-200 whitespace-nowrap">{l.actor}</td>
                    <td className="px-3 py-2">
                      <div className="text-slate-100">{l.action}</div>
                      {l.reason && <div className="text-[10px] text-slate-400">Reason: {l.reason}</div>}
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] text-blue-300 whitespace-nowrap">{l.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW ZONE DETAIL MODAL */}
      {viewZone && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">{viewZone.code}</span>
                  <h3 className="text-base font-bold text-white">{viewZone.name}</h3>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{viewZone.zoneNumber} • Created {viewZone.createdAt}</div>
              </div>
              <button onClick={() => setViewZone(null)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><div className="text-slate-500">State / Region</div><div className="text-white">{viewZone.state}</div></div>
              <div><div className="text-slate-500">Regional Manager</div><div className={viewZone.regionalManager ? 'text-white' : 'text-amber-300'}>{viewZone.regionalManager || 'Unassigned'}</div></div>
              <div className="col-span-2"><div className="text-slate-500">Coverage</div><div className="text-slate-200">{viewZone.coverage || '—'}</div></div>
              <div className="col-span-2"><div className="text-slate-500">Headquarters & Address</div><div className="text-slate-200">{viewZone.headquarters || '—'} — {viewZone.address || '—'}</div></div>
              <div><div className="text-slate-500">Contact Email</div><div className="text-slate-200">{viewZone.contactEmail || '—'}</div></div>
              <div><div className="text-slate-500">Contact Phone</div><div className="text-slate-200">{viewZone.contactPhone || '—'}</div></div>
              <div className="col-span-2"><div className="text-slate-500">Description</div><div className="text-slate-300">{viewZone.description || '—'}</div></div>
            </div>
            <div className="space-y-1.5 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Zone Activity History</div>
              {(viewZone.activityLog || []).map((al) => (
                <div key={al.id} className="text-[11px] bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 flex justify-between gap-2">
                  <span className="text-slate-300">{al.action}</span>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">{al.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STATUS & DEPENDENCY GUARD MODAL */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {statusModal.enabled !== false ? 'Deactivate Zone' : 'Activate Zone'} — {statusModal.code}
              </h3>
              <button onClick={() => setStatusModal(null)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            {statusModal.enabled !== false && statusDepCheck && !statusDepCheck.allowed ? (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 space-y-2 text-xs text-rose-200">
                <div className="flex items-center gap-1.5 font-semibold text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" /> Deactivation Blocked — Unresolved Dependencies
                </div>
                <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                  {statusDepCheck.dependencies.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-rose-200/80">
                  Reassign districts, employees, and ongoing projects before deactivating this zone.
                </p>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => { setStatusModal(null); setTab('districts'); }} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px]">Open Districts</button>
                  <button onClick={() => { setStatusModal(null); setTab('personnel'); }} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px]">Open Personnel</button>
                  <button onClick={() => { setStatusModal(null); setTab('projects'); }} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px]">Open Projects</button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-400">Provide a clear justification (min 4 characters). This action is permanently recorded in the audit log.</p>
                <textarea
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  rows={2}
                  placeholder="Enter reason..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setStatusModal(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300">Cancel</button>
                  <button onClick={handleConfirmStatus} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white">
                    Confirm {statusModal.enabled !== false ? 'Deactivation' : 'Activation'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PROJECT DETAIL & REASSIGN MODAL */}
      {activeProject && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono text-[10px] text-blue-300">{activeProject.code}</span>
                <h3 className="text-base font-bold text-white">{activeProject.name}</h3>
              </div>
              <button onClick={() => setActiveProject(null)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div><span className="text-slate-500">Current Zone:</span> <span className="text-white">{zoneName(activeProject.zoneId)}</span></div>
              <div><span className="text-slate-500">Capacity:</span> <span className="text-amber-300">{activeProject.capacityKw} kW</span></div>
              <div><span className="text-slate-500">Main Contractor:</span> <span className="text-white">{activeProject.contractor}</span></div>
              <div><span className="text-slate-500">Subcontractor:</span> <span className="text-white">{activeProject.subcontractor}</span></div>
              <div><span className="text-slate-500">Operational Plants:</span> <span className="text-emerald-300">{activeProject.operationalPlants}</span></div>
              <div><span className="text-slate-500">Pending Installations:</span> <span className="text-amber-300">{activeProject.pendingInstallations}</span></div>
              <div><span className="text-slate-500">Maintenance Req.:</span> <span className="text-white">{activeProject.maintenanceRequests}</span></div>
              <div><span className="text-slate-500">Pending Inspections:</span> <span className="text-purple-300">{activeProject.pendingInspections}</span></div>
            </div>
            <div className="border-t border-slate-800 pt-3 space-y-2">
              <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Reassign Project to Another Zone</div>
              <div className="flex gap-2">
                <select value={projMoveZone} onChange={(e) => setProjMoveZone(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.code}: {z.name}</option>
                  ))}
                </select>
                <input value={projMoveReason} onChange={(e) => setProjMoveReason(e.target.value)} placeholder="Mandatory reason..." className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
                <button
                  onClick={() => {
                    const err = onReassignProjectZone(activeProject.id, projMoveZone, projMoveReason);
                    if (err) return flash('err', err);
                    flash('ok', `Reassigned ${activeProject.code} to ${zoneName(projMoveZone)}.`);
                    setActiveProject(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Move
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
