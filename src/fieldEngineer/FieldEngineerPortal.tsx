import React, { useMemo, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import { MediaProofUploader } from '../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../proof/ProofGalleryPanel';
import {
  LayoutDashboard,
  FolderKanban,
  MapPin,
  Gauge,
  Sun,
  ClipboardCheck,
  Zap,
  Cpu,
  Activity,
  Wrench,
  Package,
  CalendarClock,
  FileText,
  BarChart3,
  Bell,
  UserCog,
  ArrowLeft,
  LogOut,
  Lock,
  Plus,
  Printer,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  WifiOff,
} from 'lucide-react';
import {
  FeAuditEntry,
  FeDocument,
  FeEquipment,
  FeInstallationLog,
  FeReportType,
  FeSection,
  FeState,
} from './types';
import {
  buildFeReportCsv,
  canApproveFeSubmission,
  canEditSubmittedSurvey,
  canModifyIotReading,
  computeFeAlerts,
  computeFeDashboardMetrics,
  filterVisibleAssignments,
  isProjectAllowed,
  loadFePermissions,
  loadFeState,
  saveFeState,
} from './logic';
import {
  EmptyCard,
  KpiCard,
  PermNotice,
  StatusPill,
  btnGhostCls,
  triggerCsvDownload,
} from '../warehousePortal/uiHelpers';

interface Props {
  onBackToHub: () => void;
  onSignOut: () => void;
}

const inputCls =
  'w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500';
const btnPrimaryCls =
  'px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors';

const NAV_ITEMS: { id: FeSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
  { id: 'assignments', label: '2. Project & Site Assign', icon: FolderKanban },
  { id: 'surveys', label: '3. Site Surveys', icon: MapPin },
  { id: 'feasibility', label: '4. Tech Feasibility', icon: Gauge },
  { id: 'installation', label: '5. Install Monitoring', icon: Sun },
  { id: 'inspections', label: '6. Inspection & Quality', icon: ClipboardCheck },
  { id: 'commissioning', label: '7. Test & Commissioning', icon: Zap },
  { id: 'equipment', label: '8. Equipment & Assets', icon: Cpu },
  { id: 'iot', label: '9. IoT Monitoring', icon: Activity },
  { id: 'maintenance', label: '10. Maintenance & Repair', icon: Wrench },
  { id: 'materials', label: '11. Materials & Spares', icon: Package },
  { id: 'visits', label: '12. Visits & Workforce', icon: CalendarClock },
  { id: 'documents', label: '13. Tech Documents', icon: FileText },
  { id: 'reports', label: '14. Reports & Analytics', icon: BarChart3 },
  { id: 'notifications', label: '15. Notifications', icon: Bell },
  { id: 'profile', label: '16. User Profile', icon: UserCog },
];

const REPORT_OPTIONS: { id: FeReportType; label: string }[] = [
  { id: 'daily-activity', label: 'Daily Field Activity Report' },
  { id: 'site-surveys', label: 'Site Survey Report' },
  { id: 'feasibility', label: 'Technical Feasibility Report' },
  { id: 'inspections', label: 'Installation Inspection Report' },
  { id: 'equipment', label: 'Equipment Verification Report' },
  { id: 'commissioning', label: 'Testing & Commissioning Report' },
  { id: 'maintenance', label: 'Maintenance Report' },
  { id: 'technical-issues', label: 'Technical Issue Report' },
  { id: 'corrective-actions', label: 'Corrective Action Report' },
  { id: 'site-progress', label: 'Site-wise Project Progress Report' },
];

const DOC_CATEGORIES: FeDocument['category'][] = [
  'Site Survey',
  'Feasibility',
  'Engineering Drawing',
  'Equipment Spec',
  'Installation Guideline',
  'Inspection Checklist',
  'Testing Report',
  'Commissioning Report',
  'Maintenance Report',
  'Warranty Document',
  'Technical Photo',
];

const nowStamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
const uid = (p: string) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const FieldEngineerPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [section, setSection] = useState<FeSection>('dashboard');
  const [state, setState] = useState<FeState>(() => loadFeState());
  const [perms] = useState(() => loadFePermissions());
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [reviewActor, setReviewActor] = useState('');
  const [selectedReport, setSelectedReport] = useState<FeReportType>('daily-activity');
  const [printDoc, setPrintDoc] = useState<{ title: string; ref: string; lines: [string, string][] } | null>(null);

  const actor = state.profile.fullName.trim() || 'Field Engineer';
  const reviewer = reviewActor.trim() || actor;

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const commit = (
    updater: (prev: FeState) => FeState,
    audit?: Omit<FeAuditEntry, 'id' | 'timestamp' | 'actor'>
  ) => {
    setState((prev) => {
      const next = updater(prev);
      const updated: FeState = {
        ...next,
        auditTrail: audit
          ? [{ id: uid('FEA'), timestamp: nowStamp(), actor, ...audit }, ...next.auditTrail]
          : next.auditTrail,
      };
      saveFeState(updated);
      return updated;
    });
  };

  const handlePrint = (title: string, ref: string, lines: [string, string][]) => {
    setPrintDoc({ title, ref, lines });
    setTimeout(() => window.print(), 120);
  };

  const visibleAssignments = useMemo(() => filterVisibleAssignments(state.assignments, perms), [state.assignments, perms]);
  const metrics = useMemo(() => computeFeDashboardMetrics(state, perms), [state, perms]);
  const alerts = useMemo(() => computeFeAlerts(state), [state]);

  // Forms
  const [asForm, setAsForm] = useState({ projectCode: '', projectName: '', schoolName: '', district: '', location: '', siteContact: '', contractor: '', subcontractor: '', schedule: '', specs: '', priority: 'Medium' as 'Low' | 'Medium' | 'High' | 'Critical', deadline: '' });
  const [svForm, setSvForm] = useState({ projectCode: '', schoolName: '', gpsCoords: '', rooftopDims: '', roofCondition: '', shadingNotes: '', availableSpaceSqm: '', electricalInfra: '', gridDetails: '', accessibility: '', photoRef: '', observations: '' });
  const [fsForm, setFsForm] = useState({ surveyRef: '', projectCode: '', proposedCapacityKw: '', suitability: 'Suitable' as 'Suitable' | 'Conditional' | 'Not Suitable', orientationTilt: '', shadingAssessment: '', limitations: '', requirements: '', observations: '' });
  const [inForm, setInForm] = useState({ projectCode: '', stage: 'Structure' as FeInstallationLog['stage'], progressPct: '0', photoRef: '', defects: '', observations: '' });
  const [ispForm, setIspForm] = useState({ projectCode: '', checklistSummary: '', specVerified: true, workmanshipRating: 'Pass' as 'Pass' | 'Minor Issues' | 'Non-Compliant', measurements: '', defects: '', nonComplianceNotes: '', correctiveAction: '', photoRef: '' });
  const [cmForm, setCmForm] = useState({ projectCode: '', inverterInfo: '', stringInfo: '', safetyChecklistOk: false, voltageCurrent: '', insulationResistance: '', earthingOhm: '', inverterParams: '', gridSyncOk: false, generationTest: '', evidenceRef: '' });
  const [eqForm, setEqForm] = useState({ projectCode: '', equipmentType: 'Solar Panel' as FeEquipment['equipmentType'], serialNumber: '', manufacturer: '', specs: '', qty: '1', installDate: '', warrantyInfo: '', photoRef: '', condition: 'Verified' as FeEquipment['condition'], remarks: '' });
  const [mtForm, setMtForm] = useState({ projectCode: '', affectedComponent: '', faultDescription: '', diagnosis: '', replacedSpares: '', repairPhotoRef: '', recommendedAction: '' });
  const [mrForm, setMrForm] = useState({ projectCode: '', itemType: 'Material' as 'Material' | 'Spare Part' | 'Damaged Replacement', itemName: '', qty: '1', justification: '', photoRef: '' });
  const [vsForm, setVsForm] = useState({ visitDate: new Date().toISOString().slice(0, 10), projectCode: '', schoolName: '', arrivalTime: '', departureTime: '', teamDetails: '', workforceNotes: '', photoRef: '', dailyReport: '' });
  const [dcForm, setDcForm] = useState({ title: '', category: 'Site Survey' as FeDocument['category'], projectCode: '', refOrLink: '', confidential: false });

  const scopeBadge =
    perms.additional.accessAdditionalProjects
      ? 'Extended project & district access'
      : perms.assignedProjects.length > 0
      ? `Scoped: ${perms.assignedProjects.join(', ')}`
      : 'Unassigned • No default data';

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[24px] px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e7e0d6] hover:text-white px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/14 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>
          <span className="text-white/20 hidden sm:inline">|</span>
          <div className="w-8 h-8 rounded-xl bg-[#f3cd82]/14 border border-[#f3cd82]/32 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm font-bold text-white truncate">Field Engineer Portal</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                FE-01
              </span>
            </div>
            <div className="text-[10px] text-[#cdc3b6] truncate">{scopeBadge}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> Live RBAC • Read-Only IoT
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white border border-white/18 inline-flex items-center gap-1.5 font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[22px] lg:rounded-[26px] p-3 lg:p-3.5 h-fit lg:sticky lg:top-24">
          <div className="px-2.5 lg:px-3 py-1.5 lg:py-2 mb-2 border-b border-white/14 flex items-center justify-between lg:block">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#f6d48f]">Field Engineer</div>
            <div className="text-[10px] text-[#cdc3b6]">16 Modules · Live RBAC</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Field Engineer Portal Sidebar"
            navClassName="flex lg:flex-col gap-1.5 lg:gap-0 lg:space-y-0.5 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = section === id;
              const badge = id === 'notifications' ? alerts.length : 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11px] whitespace-nowrap transition-all ${
                    active
                      ? 'lg-primary-btn font-semibold'
                      : 'text-[#dfd7ce] font-medium bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {badge > 0 && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${active ? 'bg-black/15 text-[#1b1409]' : 'bg-[#ff9b82]/20 text-[#ffc1b0]'}`}>{badge}</span>
                  )}
                </button>
              );
            })}
          </ModuleScrollStrip>
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
                <KpiCard label="Assigned Projects" value={metrics.totalProjects} sub={metrics.totalProjects ? 'Scoped' : 'None added'} />
                <KpiCard label="Assigned Schools" value={metrics.assignedSchools} sub="Installation sites" />
                <KpiCard label="Today's Visits" value={metrics.todayVisits} sub="Scheduled" />
                <KpiCard label="Pending Surveys" value={metrics.pendingSurveys} sub={`${metrics.completedSurveys} completed`} />
                <KpiCard label="Pending Inspections" value={metrics.pendingInspections} sub="QC review" />
                <KpiCard label="Install in Progress" value={metrics.installInProgress} sub="Active stages" />
                <KpiCard label="Pending Comm." value={metrics.pendingCommissioning} sub="Test & sync" />
                <KpiCard label="Open Tech Issues" value={metrics.openIssues} accent={metrics.openIssues > 0 ? 'warning' : 'default'} />
                <KpiCard label="Pending Reports" value={metrics.pendingReports} sub="Draft / Review" />
                <KpiCard label="IoT Telemetry" value="—" sub="No sensor connected" />
              </div>

              {state.assignments.length === 0 && state.surveys.length === 0 && state.auditTrail.length === 0 ? (
                <EmptyCard
                  title="No field engineering records yet"
                  message="Add assigned sites in module 2, conduct site surveys in module 3, or log inspections, commissioning readings, and maintenance tickets. No default or simulated data is loaded."
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold uppercase text-slate-300">Recent Field Activities</h3>
                    {state.auditTrail.length === 0 ? (
                      <p className="text-xs text-slate-500">No field activities logged yet.</p>
                    ) : (
                      state.auditTrail.slice(0, 6).map((a) => (
                        <div key={a.id} className="p-2 rounded bg-slate-800/60 text-xs flex justify-between gap-2">
                          <span className="text-slate-200 truncate"><strong className="text-indigo-300">{a.module}:</strong> {a.action}</span>
                          <span className="font-mono text-[10px] text-slate-400 shrink-0">{a.timestamp}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold uppercase text-slate-300">Upcoming Schedules & Notifications</h3>
                    {alerts.length === 0 ? (
                      <p className="text-xs text-slate-500">No active alerts or schedules.</p>
                    ) : (
                      alerts.slice(0, 6).map((a) => (
                        <div key={a.id} className="p-2 rounded bg-slate-800/60 text-xs flex items-center gap-2">
                          <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${a.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'}`} />
                          <span className="text-slate-300 truncate"><strong className="text-white">{a.category}:</strong> {a.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. PROJECT & SITE ASSIGNMENTS */}
          {section === 'assignments' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Project & Site Assignments</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isProjectAllowed(asForm.projectCode, perms)) return notify(`Project ${asForm.projectCode} is outside your assigned scope.`, 'err');
                  commit(
                    (prev) => ({
                      ...prev,
                      assignments: [{ id: uid('ASG'), ...asForm, projectCode: asForm.projectCode.trim().toUpperCase(), status: 'Survey Pending' }, ...prev.assignments],
                    }),
                    { action: `Added assignment ${asForm.projectCode.toUpperCase()}`, target: asForm.schoolName, module: 'Assignments' }
                  );
                  setAsForm({ projectCode: '', projectName: '', schoolName: '', district: '', location: '', siteContact: '', contractor: '', subcontractor: '', schedule: '', specs: '', priority: 'Medium', deadline: '' });
                  notify('Site assignment recorded.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="Project Code *" value={asForm.projectCode} onChange={(e) => setAsForm({ ...asForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="Project Name *" value={asForm.projectName} onChange={(e) => setAsForm({ ...asForm, projectName: e.target.value })} className={inputCls} />
                <input required placeholder="School / Site Name *" value={asForm.schoolName} onChange={(e) => setAsForm({ ...asForm, schoolName: e.target.value })} className={inputCls} />
                <input placeholder="District" value={asForm.district} onChange={(e) => setAsForm({ ...asForm, district: e.target.value })} className={inputCls} />
                <input placeholder="Location" value={asForm.location} onChange={(e) => setAsForm({ ...asForm, location: e.target.value })} className={inputCls} />
                <input placeholder="Site Contact" value={asForm.siteContact} onChange={(e) => setAsForm({ ...asForm, siteContact: e.target.value })} className={inputCls} />
                <input placeholder="Main Contractor" value={asForm.contractor} onChange={(e) => setAsForm({ ...asForm, contractor: e.target.value })} className={inputCls} />
                <input placeholder="Subcontractor" value={asForm.subcontractor} onChange={(e) => setAsForm({ ...asForm, subcontractor: e.target.value })} className={inputCls} />
                <input placeholder="Schedule" value={asForm.schedule} onChange={(e) => setAsForm({ ...asForm, schedule: e.target.value })} className={inputCls} />
                <input placeholder="Technical Specs" value={asForm.specs} onChange={(e) => setAsForm({ ...asForm, specs: e.target.value })} className={inputCls} />
                <select value={asForm.priority} onChange={(e) => setAsForm({ ...asForm, priority: e.target.value as 'Low' | 'Medium' | 'High' | 'Critical' })} className={inputCls}>
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Critical">Critical Priority</option>
                </select>
                <input type="date" value={asForm.deadline} onChange={(e) => setAsForm({ ...asForm, deadline: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}><Plus className="w-3.5 h-3.5" /> Add Project Assignment</button>
              </form>
              {visibleAssignments.length === 0 ? (
                <EmptyCard title="No site assignments" message="Add assigned school solar projects above to track specs, contractors, schedules, and deadlines." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {visibleAssignments.map((a) => (
                    <div key={a.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <div>
                          <div className="font-bold text-white">{a.projectName}</div>
                          <span className="font-mono text-[10px] text-indigo-300">{a.projectCode}</span> • {a.schoolName} ({a.district || '—'})
                        </div>
                        <StatusPill status={a.priority} />
                      </div>
                      <div className="text-[11px] text-slate-400">Contractor: {a.contractor || '—'} • Sub: {a.subcontractor || '—'} • Contact: {a.siteContact || '—'}</div>
                      <div className="text-[11px] text-slate-400">Deadline: {a.deadline || '—'} • Specs: {a.specs || '—'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. SITE SURVEYS */}
          {section === 'surveys' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Site Survey Management</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const svNo = `SRV-${String(state.surveys.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({
                      ...prev,
                      surveys: [
                        { id: uid('SRV'), surveyNo: svNo, ...svForm, projectCode: svForm.projectCode.trim().toUpperCase(), status: 'Submitted', createdBy: actor, reviewedBy: '', editHistory: [], createdAt: nowStamp() },
                        ...prev.surveys,
                      ],
                    }),
                    { action: `Submitted site survey ${svNo}`, target: svForm.projectCode, module: 'Site Surveys' }
                  );
                  setSvForm({ projectCode: '', schoolName: '', gpsCoords: '', rooftopDims: '', roofCondition: '', shadingNotes: '', availableSpaceSqm: '', electricalInfra: '', gridDetails: '', accessibility: '', photoRef: '', observations: '' });
                  notify(`${svNo} submitted.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Project Code *" value={svForm.projectCode} onChange={(e) => setSvForm({ ...svForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="School / Site Name *" value={svForm.schoolName} onChange={(e) => setSvForm({ ...svForm, schoolName: e.target.value })} className={inputCls} />
                <input placeholder="GPS Coordinates" value={svForm.gpsCoords} onChange={(e) => setSvForm({ ...svForm, gpsCoords: e.target.value })} className={inputCls} />
                <input placeholder="Rooftop Dimensions (L×W)" value={svForm.rooftopDims} onChange={(e) => setSvForm({ ...svForm, rooftopDims: e.target.value })} className={inputCls} />
                <input placeholder="Roof Condition" value={svForm.roofCondition} onChange={(e) => setSvForm({ ...svForm, roofCondition: e.target.value })} className={inputCls} />
                <input placeholder="Shading Conditions" value={svForm.shadingNotes} onChange={(e) => setSvForm({ ...svForm, shadingNotes: e.target.value })} className={inputCls} />
                <input placeholder="Available Space (sq.m)" value={svForm.availableSpaceSqm} onChange={(e) => setSvForm({ ...svForm, availableSpaceSqm: e.target.value })} className={inputCls} />
                <input placeholder="Electrical Infrastructure" value={svForm.electricalInfra} onChange={(e) => setSvForm({ ...svForm, electricalInfra: e.target.value })} className={inputCls} />
                <input placeholder="Grid Connection Details" value={svForm.gridDetails} onChange={(e) => setSvForm({ ...svForm, gridDetails: e.target.value })} className={inputCls} />
                <input placeholder="Site Accessibility" value={svForm.accessibility} onChange={(e) => setSvForm({ ...svForm, accessibility: e.target.value })} className={inputCls} />
                <input placeholder="Site Photo Ref" value={svForm.photoRef} onChange={(e) => setSvForm({ ...svForm, photoRef: e.target.value })} className={inputCls} />
                <input placeholder="Technical Observations" value={svForm.observations} onChange={(e) => setSvForm({ ...svForm, observations: e.target.value })} className={inputCls} />
                <button type="submit" disabled={!perms.actions.submit} className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Submit Site Survey Report</button>
              </form>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                <MediaProofUploader
                  uploaderBadge="FE-01"
                  uploaderName={actor}
                  defaultCategory="site-survey"
                  allowedCategories={['site-survey']}
                  schoolCode={svForm.projectCode || 'SRV-SITE'}
                  schoolName={svForm.schoolName || 'Assigned Government School'}
                  projectCode={svForm.projectCode || undefined}
                  includeSignature
                  defaultSignerRole="School Representative / Headmaster"
                  compact
                  onUploaded={(item) => {
                    setSvForm((prev) => ({
                      ...prev,
                      photoRef: item.checksum,
                      gpsCoords: prev.gpsCoords || item.gpsCoords,
                    }));
                    notify(`Geo-tagged survey photo & acknowledgment (${item.checksum}) attached.`);
                  }}
                />
                <ProofGalleryPanel
                  roleBadge="FE-01"
                  categoryFilter="site-survey"
                  title="Site Survey Geo-Tagged Photos & Signatures (C.30 / C.32)"
                  emptyMessage="No site survey proof photos uploaded yet. Capture a rooftop photo and school representative acknowledgment on the left."
                  allowDelete
                  columns={1}
                  onSyncComplete={(n) => notify(`Synced ${n} offline site survey proof(s).`)}
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Reviewer Identity (anti-self-approval check):</span>
                <input placeholder={`Default: ${actor}`} value={reviewActor} onChange={(e) => setReviewActor(e.target.value)} className={`${inputCls} w-60`} />
              </div>
              {state.surveys.length === 0 ? (
                <EmptyCard title="No site surveys recorded" message="Conduct and submit rooftop site surveys above. Submitted surveys lock against unauthorized edits." />
              ) : (
                <div className="space-y-2">
                  {state.surveys.map((s) => (
                    <div key={s.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-indigo-300">{s.surveyNo}</span> {s.schoolName} <StatusPill status={s.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">GPS: {s.gpsCoords || '—'} • Roof: {s.rooftopDims || '—'} • By: {s.createdBy}</div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const ec = canEditSubmittedSurvey(s.status, perms);
                            if (!ec.allowed) return notify(ec.reason || 'Edit blocked.', 'err');
                            notify('Edit unlocked by Super Admin flag.');
                          }}
                          className={btnGhostCls}
                        >
                          Edit Check
                        </button>
                        {s.status === 'Submitted' && (
                          <button
                            type="button"
                            onClick={() => {
                              const chk = canApproveFeSubmission(s, reviewer, 'approveSurveySubmissions', perms);
                              if (!chk.allowed) return notify(chk.reason || 'Approval blocked.', 'err');
                              commit(
                                (prev) => ({ ...prev, surveys: prev.surveys.map((x) => (x.id === s.id ? { ...x, status: 'Approved', reviewedBy: reviewer } : x)) }),
                                { action: `Approved survey ${s.surveyNo}`, target: s.projectCode, module: 'Site Surveys' }
                              );
                            }}
                            className={btnGhostCls}
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. FEASIBILITY */}
          {section === 'feasibility' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Technical Feasibility Assessment</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({ ...prev, feasibilities: [{ id: uid('FSB'), ...fsForm, projectCode: fsForm.projectCode.trim().toUpperCase(), status: 'Submitted', createdBy: actor, reviewedBy: '', createdAt: nowStamp() }, ...prev.feasibilities] }),
                    { action: `Submitted feasibility (${fsForm.proposedCapacityKw} kW)`, target: fsForm.projectCode, module: 'Feasibility' }
                  );
                  setFsForm({ surveyRef: '', projectCode: '', proposedCapacityKw: '', suitability: 'Suitable', orientationTilt: '', shadingAssessment: '', limitations: '', requirements: '', observations: '' });
                  notify('Feasibility submitted.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input placeholder="Survey Ref (e.g. SRV-0001)" value={fsForm.surveyRef} onChange={(e) => setFsForm({ ...fsForm, surveyRef: e.target.value })} className={inputCls} />
                <input required placeholder="Project Code *" value={fsForm.projectCode} onChange={(e) => setFsForm({ ...fsForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="Proposed Capacity (kW) *" value={fsForm.proposedCapacityKw} onChange={(e) => setFsForm({ ...fsForm, proposedCapacityKw: e.target.value })} className={inputCls} />
                <select value={fsForm.suitability} onChange={(e) => setFsForm({ ...fsForm, suitability: e.target.value as 'Suitable' | 'Conditional' | 'Not Suitable' })} className={inputCls}>
                  <option value="Suitable">Suitable</option>
                  <option value="Conditional">Conditional</option>
                  <option value="Not Suitable">Not Suitable</option>
                </select>
                <input placeholder="Roof Orientation / Tilt" value={fsForm.orientationTilt} onChange={(e) => setFsForm({ ...fsForm, orientationTilt: e.target.value })} className={inputCls} />
                <input placeholder="Shading Assessment" value={fsForm.shadingAssessment} onChange={(e) => setFsForm({ ...fsForm, shadingAssessment: e.target.value })} className={inputCls} />
                <input placeholder="Technical Limitations" value={fsForm.limitations} onChange={(e) => setFsForm({ ...fsForm, limitations: e.target.value })} className={inputCls} />
                <input placeholder="Installation Requirements" value={fsForm.requirements} onChange={(e) => setFsForm({ ...fsForm, requirements: e.target.value })} className={inputCls} />
                <input placeholder="Observations" value={fsForm.observations} onChange={(e) => setFsForm({ ...fsForm, observations: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Submit Feasibility Assessment</button>
              </form>
              {state.feasibilities.length === 0 ? (
                <EmptyCard title="No feasibility assessments" message="Record proposed solar capacity, roof inclination, shading, and technical limitations above." />
              ) : (
                state.feasibilities.map((f) => (
                  <div key={f.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-white">{f.projectCode} • {f.proposedCapacityKw} kW</strong> ({f.suitability})
                      <div className="text-[11px] text-slate-400">Tilt: {f.orientationTilt || '—'} • Survey: {f.surveyRef || '—'}</div>
                    </div>
                    <StatusPill status={f.status} />
                  </div>
                ))
              )}
            </div>
          )}

          {/* 5. INSTALLATION MONITORING */}
          {section === 'installation' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Solar Installation Monitoring</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const pct = Math.min(100, Math.max(0, Number(inForm.progressPct) || 0));
                  const status = inForm.defects.trim() ? 'Defect Logged' : pct >= 100 ? 'Completed' : 'In Progress';
                  commit(
                    (prev) => ({ ...prev, installations: [{ id: uid('INS'), projectCode: inForm.projectCode.trim().toUpperCase(), stage: inForm.stage, progressPct: pct, photoRef: inForm.photoRef, defects: inForm.defects, observations: inForm.observations, status, createdAt: nowStamp() }, ...prev.installations] }),
                    { action: `Logged ${inForm.stage} (${pct}%)`, target: inForm.projectCode, module: 'Installation' }
                  );
                  setInForm({ projectCode: '', stage: 'Structure', progressPct: '0', photoRef: '', defects: '', observations: '' });
                  notify('Installation update logged.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Project Code *" value={inForm.projectCode} onChange={(e) => setInForm({ ...inForm, projectCode: e.target.value })} className={inputCls} />
                <select value={inForm.stage} onChange={(e) => setInForm({ ...inForm, stage: e.target.value as FeInstallationLog['stage'] })} className={inputCls}>
                  <option value="Structure">Structure</option>
                  <option value="Solar Panels">Solar Panels</option>
                  <option value="Alignment">Alignment</option>
                  <option value="Inverter">Inverter</option>
                  <option value="DC/AC Wiring">DC/AC Wiring</option>
                  <option value="Earthing & Protection">Earthing & Protection</option>
                </select>
                <input type="number" min="0" max="100" placeholder="Progress %" value={inForm.progressPct} onChange={(e) => setInForm({ ...inForm, progressPct: e.target.value })} className={inputCls} />
                <input placeholder="Photo Ref" value={inForm.photoRef} onChange={(e) => setInForm({ ...inForm, photoRef: e.target.value })} className={inputCls} />
                <input placeholder="Defects (if any)" value={inForm.defects} onChange={(e) => setInForm({ ...inForm, defects: e.target.value })} className={inputCls} />
                <input placeholder="Observations" value={inForm.observations} onChange={(e) => setInForm({ ...inForm, observations: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Log Installation Progress</button>
              </form>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                <MediaProofUploader
                  uploaderBadge="FE-01"
                  uploaderName={actor}
                  defaultCategory="installation-during"
                  allowedCategories={['installation-before', 'installation-during', 'installation-after', 'equipment-qr']}
                  schoolCode={inForm.projectCode || 'INS-SITE'}
                  schoolName={inForm.projectCode || 'Assigned Solar Site'}
                  projectCode={inForm.projectCode || undefined}
                  compact
                  onUploaded={(item) => {
                    setInForm((prev) => ({ ...prev, photoRef: item.checksum }));
                    notify(`Geo-tagged installation proof (${item.checksum}) uploaded and linked.`);
                  }}
                />
                <ProofGalleryPanel
                  roleBadge="FE-01"
                  categoryFilter={['installation-before', 'installation-during', 'installation-after', 'equipment-qr']}
                  title="Before / During / After Installation Photos (F.47–F.50)"
                  emptyMessage="No installation proof photos uploaded yet. Capture stage photos on the left."
                  allowDelete
                  columns={1}
                  onSyncComplete={(n) => notify(`Synced ${n} offline installation proof(s).`)}
                />
              </div>
              {state.installations.length === 0 ? (
                <EmptyCard title="No installation updates" message="Monitor structure, panel alignment, inverter, DC/AC wiring, and earthing progress here." />
              ) : (
                state.installations.map((l) => (
                  <div key={l.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-white">{l.projectCode} • {l.stage} ({l.progressPct}%)</strong>
                      <div className="text-[11px] text-slate-400">{l.observations || '—'}{l.defects ? ` • Defect: ${l.defects}` : ''}</div>
                    </div>
                    <StatusPill status={l.status} />
                  </div>
                ))
              )}
            </div>
          )}

          {/* 6. TECHNICAL INSPECTION & QUALITY */}
          {section === 'inspections' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Technical Inspection & Quality</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const no = `INSP-${String(state.inspections.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({ ...prev, inspections: [{ id: uid('ISP'), inspectionNo: no, ...ispForm, projectCode: ispForm.projectCode.trim().toUpperCase(), correctionVerified: false, status: 'Submitted', createdBy: actor, reviewedBy: '', createdAt: nowStamp() }, ...prev.inspections] }),
                    { action: `Submitted inspection ${no}`, target: ispForm.projectCode, module: 'Inspections' }
                  );
                  setIspForm({ projectCode: '', checklistSummary: '', specVerified: true, workmanshipRating: 'Pass', measurements: '', defects: '', nonComplianceNotes: '', correctiveAction: '', photoRef: '' });
                  notify(`${no} submitted.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Project Code *" value={ispForm.projectCode} onChange={(e) => setIspForm({ ...ispForm, projectCode: e.target.value })} className={inputCls} />
                <select value={ispForm.workmanshipRating} onChange={(e) => setIspForm({ ...ispForm, workmanshipRating: e.target.value as 'Pass' | 'Minor Issues' | 'Non-Compliant' })} className={inputCls}>
                  <option value="Pass">Pass</option>
                  <option value="Minor Issues">Minor Issues</option>
                  <option value="Non-Compliant">Non-Compliant</option>
                </select>
                <input placeholder="Measurements" value={ispForm.measurements} onChange={(e) => setIspForm({ ...ispForm, measurements: e.target.value })} className={inputCls} />
                <input placeholder="Checklist Summary" value={ispForm.checklistSummary} onChange={(e) => setIspForm({ ...ispForm, checklistSummary: e.target.value })} className={inputCls} />
                <input placeholder="Defects Found" value={ispForm.defects} onChange={(e) => setIspForm({ ...ispForm, defects: e.target.value })} className={inputCls} />
                <input placeholder="Corrective Action Request" value={ispForm.correctiveAction} onChange={(e) => setIspForm({ ...ispForm, correctiveAction: e.target.value })} className={inputCls} />
                <input placeholder="Non-Compliance Notes" value={ispForm.nonComplianceNotes} onChange={(e) => setIspForm({ ...ispForm, nonComplianceNotes: e.target.value })} className={inputCls} />
                <input placeholder="Photo Evidence Ref" value={ispForm.photoRef} onChange={(e) => setIspForm({ ...ispForm, photoRef: e.target.value })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input type="checkbox" checked={ispForm.specVerified} onChange={(e) => setIspForm({ ...ispForm, specVerified: e.target.checked })} className="accent-indigo-500" /> Specs Verified
                </label>
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Submit Inspection Report</button>
              </form>
              {state.inspections.length === 0 ? (
                <EmptyCard title="No inspections recorded" message="Conduct technical checklists, record defects, issue corrective actions, and submit reports above." />
              ) : (
                state.inspections.map((i) => (
                  <div key={i.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span className="font-mono text-indigo-300">{i.inspectionNo}</span> {i.projectCode} <StatusPill status={i.workmanshipRating} /> <StatusPill status={i.status} />
                      </div>
                      <div className="text-[11px] text-slate-400">CA: {i.correctiveAction || 'None'} • Verified: {i.correctionVerified ? 'Yes' : 'No'}</div>
                    </div>
                    <div className="flex gap-1.5">
                      {i.correctiveAction && !i.correctionVerified && (
                        <button type="button" onClick={() => commit((p) => ({ ...p, inspections: p.inspections.map((x) => (x.id === i.id ? { ...x, correctionVerified: true } : x)) }), { action: `Verified CA on ${i.inspectionNo}`, target: i.projectCode, module: 'Inspections' })} className={btnGhostCls}>Verify CA</button>
                      )}
                      {i.status === 'Submitted' && (
                        <button type="button" onClick={() => {
                          const chk = canApproveFeSubmission(i, reviewer, 'approveInstallationInspections', perms);
                          if (!chk.allowed) return notify(chk.reason || 'Approval blocked.', 'err');
                          commit((p) => ({ ...p, inspections: p.inspections.map((x) => (x.id === i.id ? { ...x, status: 'Approved', reviewedBy: reviewer } : x)) }), { action: `Approved ${i.inspectionNo}`, target: i.projectCode, module: 'Inspections' });
                        }} className={btnGhostCls}>Approve</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 7. TESTING & COMMISSIONING */}
          {section === 'commissioning' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Testing & Commissioning</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const no = `COM-${String(state.commissionings.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({ ...prev, commissionings: [{ id: uid('COM'), reportNo: no, ...cmForm, projectCode: cmForm.projectCode.trim().toUpperCase(), status: 'Submitted', createdBy: actor, reviewedBy: '', createdAt: nowStamp() }, ...prev.commissionings] }),
                    { action: `Submitted commissioning report ${no}`, target: cmForm.projectCode, module: 'Commissioning' }
                  );
                  setCmForm({ projectCode: '', inverterInfo: '', stringInfo: '', safetyChecklistOk: false, voltageCurrent: '', insulationResistance: '', earthingOhm: '', inverterParams: '', gridSyncOk: false, generationTest: '', evidenceRef: '' });
                  notify(`${no} submitted.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Project Code *" value={cmForm.projectCode} onChange={(e) => setCmForm({ ...cmForm, projectCode: e.target.value })} className={inputCls} />
                <input placeholder="Inverter Info" value={cmForm.inverterInfo} onChange={(e) => setCmForm({ ...cmForm, inverterInfo: e.target.value })} className={inputCls} />
                <input placeholder="Panel & String Info" value={cmForm.stringInfo} onChange={(e) => setCmForm({ ...cmForm, stringInfo: e.target.value })} className={inputCls} />
                <input placeholder="Voltage / Current Readings" value={cmForm.voltageCurrent} onChange={(e) => setCmForm({ ...cmForm, voltageCurrent: e.target.value })} className={inputCls} />
                <input placeholder="Insulation Resistance (MΩ)" value={cmForm.insulationResistance} onChange={(e) => setCmForm({ ...cmForm, insulationResistance: e.target.value })} className={inputCls} />
                <input placeholder="Earthing Resistance (Ω)" value={cmForm.earthingOhm} onChange={(e) => setCmForm({ ...cmForm, earthingOhm: e.target.value })} className={inputCls} />
                <input placeholder="Inverter Operating Params" value={cmForm.inverterParams} onChange={(e) => setCmForm({ ...cmForm, inverterParams: e.target.value })} className={inputCls} />
                <input placeholder="Generation Test Observations" value={cmForm.generationTest} onChange={(e) => setCmForm({ ...cmForm, generationTest: e.target.value })} className={inputCls} />
                <input placeholder="Evidence Ref" value={cmForm.evidenceRef} onChange={(e) => setCmForm({ ...cmForm, evidenceRef: e.target.value })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={cmForm.safetyChecklistOk} onChange={(e) => setCmForm({ ...cmForm, safetyChecklistOk: e.target.checked })} className="accent-indigo-500" /> Safety Checklist Verified</label>
                <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={cmForm.gridSyncOk} onChange={(e) => setCmForm({ ...cmForm, gridSyncOk: e.target.checked })} className="accent-indigo-500" /> Grid Sync Verified</label>
                <button type="submit" className={btnPrimaryCls}>Submit Commissioning</button>
              </form>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                <MediaProofUploader
                  uploaderBadge="FE-01"
                  uploaderName={actor}
                  defaultCategory="commissioning-test"
                  allowedCategories={['commissioning-test', 'equipment-qr']}
                  schoolCode={cmForm.projectCode || 'COM-SITE'}
                  schoolName={cmForm.projectCode || 'Commissioning School Site'}
                  projectCode={cmForm.projectCode || undefined}
                  includeSignature
                  defaultSignerRole="School Headmaster / Commissioning Signatory"
                  compact
                  onUploaded={(item) => {
                    setCmForm((prev) => ({ ...prev, evidenceRef: item.checksum }));
                    notify(`Commissioning proof & handover signature (${item.checksum}) saved.`);
                  }}
                />
                <ProofGalleryPanel
                  roleBadge="FE-01"
                  categoryFilter="commissioning-test"
                  title="Commissioning Test & Digital Handover Proofs (G.23 / G.36)"
                  emptyMessage="No commissioning test photos or handover signatures uploaded yet."
                  allowDelete
                  columns={1}
                  onSyncComplete={(n) => notify(`Synced ${n} offline commissioning proof(s).`)}
                />
              </div>
              {state.commissionings.length === 0 ? (
                <EmptyCard title="No commissioning reports" message="Record safety checklists, voltage/current, insulation resistance, earthing, grid sync, and generation tests here." />
              ) : (
                state.commissionings.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center gap-2"><span className="font-mono text-indigo-300">{c.reportNo}</span> {c.projectCode} <StatusPill status={c.status} /></div>
                      <div className="text-[11px] text-slate-400">V/I: {c.voltageCurrent || '—'} • IR: {c.insulationResistance || '—'} • Earth: {c.earthingOhm || '—'} • Sync: {c.gridSyncOk ? 'Yes' : 'No'}</div>
                    </div>
                    <div className="flex gap-1.5">
                      {c.status === 'Submitted' && (
                        <button type="button" onClick={() => {
                          const chk = canApproveFeSubmission(c, reviewer, 'approveCommissioningReports', perms);
                          if (!chk.allowed) return notify(chk.reason || 'Approval blocked.', 'err');
                          commit((p) => ({ ...p, commissionings: p.commissionings.map((x) => (x.id === c.id ? { ...x, status: 'Approved', reviewedBy: reviewer } : x)) }), { action: `Approved ${c.reportNo}`, target: c.projectCode, module: 'Commissioning' });
                        }} className={btnGhostCls}>Approve</button>
                      )}
                      <button type="button" onClick={() => handlePrint('Commissioning Report', c.reportNo, [['Project', c.projectCode], ['Inverter', c.inverterInfo], ['Strings', c.stringInfo], ['V/I', c.voltageCurrent], ['Insulation', c.insulationResistance], ['Earthing', c.earthingOhm], ['Grid Sync', c.gridSyncOk ? 'Verified' : 'No'], ['Status', c.status]])} className={btnGhostCls}><Printer className="w-3.5 h-3.5" /> PDF</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 8. EQUIPMENT & ASSET VERIFICATION */}
          {section === 'equipment' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Equipment & Asset Verification</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({ ...prev, equipment: [{ id: uid('EQP'), ...eqForm, projectCode: eqForm.projectCode.trim().toUpperCase(), qty: Number(eqForm.qty) || 1, createdAt: nowStamp() }, ...prev.equipment] }),
                    { action: `Verified ${eqForm.equipmentType} (${eqForm.serialNumber})`, target: eqForm.projectCode, module: 'Equipment' }
                  );
                  setEqForm({ projectCode: '', equipmentType: 'Solar Panel', serialNumber: '', manufacturer: '', specs: '', qty: '1', installDate: '', warrantyInfo: '', photoRef: '', condition: 'Verified', remarks: '' });
                  notify('Equipment verification logged.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="Project Code *" value={eqForm.projectCode} onChange={(e) => setEqForm({ ...eqForm, projectCode: e.target.value })} className={inputCls} />
                <select value={eqForm.equipmentType} onChange={(e) => setEqForm({ ...eqForm, equipmentType: e.target.value as FeEquipment['equipmentType'] })} className={inputCls}>
                  {['Solar Panel', 'Inverter', 'Structure', 'DCDB/ACDB', 'Cable', 'Meter/Gateway', 'Other'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input required placeholder="Serial Number *" value={eqForm.serialNumber} onChange={(e) => setEqForm({ ...eqForm, serialNumber: e.target.value })} className={inputCls} />
                <input placeholder="Manufacturer" value={eqForm.manufacturer} onChange={(e) => setEqForm({ ...eqForm, manufacturer: e.target.value })} className={inputCls} />
                <input placeholder="Specs" value={eqForm.specs} onChange={(e) => setEqForm({ ...eqForm, specs: e.target.value })} className={inputCls} />
                <input type="number" min="1" placeholder="Qty" value={eqForm.qty} onChange={(e) => setEqForm({ ...eqForm, qty: e.target.value })} className={inputCls} />
                <input type="date" value={eqForm.installDate} onChange={(e) => setEqForm({ ...eqForm, installDate: e.target.value })} className={inputCls} />
                <input placeholder="Warranty Info" value={eqForm.warrantyInfo} onChange={(e) => setEqForm({ ...eqForm, warrantyInfo: e.target.value })} className={inputCls} />
                <select value={eqForm.condition} onChange={(e) => setEqForm({ ...eqForm, condition: e.target.value as FeEquipment['condition'] })} className={inputCls}>
                  <option value="Verified">Verified</option>
                  <option value="Damaged">Damaged</option>
                  <option value="Incorrect">Incorrect</option>
                </select>
                <input placeholder="Photo Ref" value={eqForm.photoRef} onChange={(e) => setEqForm({ ...eqForm, photoRef: e.target.value })} className={inputCls} />
                <input placeholder="Remarks" value={eqForm.remarks} onChange={(e) => setEqForm({ ...eqForm, remarks: e.target.value })} className={`${inputCls} lg:col-span-2`} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}>Submit Equipment Verification</button>
              </form>
              {state.equipment.length === 0 ? (
                <EmptyCard title="No equipment verified yet" message="Verify installed solar panel and inverter serial numbers, specs, quantities, and warranties above." />
              ) : (
                state.equipment.map((eq) => (
                  <div key={eq.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-white">{eq.equipmentType} • {eq.manufacturer || '—'}</strong> <span className="font-mono text-indigo-300">{eq.serialNumber}</span>
                      <div className="text-[11px] text-slate-400">Project: {eq.projectCode} • Qty: {eq.qty} • Warranty: {eq.warrantyInfo || '—'}</div>
                    </div>
                    <StatusPill status={eq.condition} />
                  </div>
                ))
              )}
            </div>
          )}

          {/* 9. IOT & TECHNICAL MONITORING (STRICTLY READ-ONLY) */}
          {section === 'iot' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">IoT & Technical Monitoring (Read-Only)</h2>
                <button
                  type="button"
                  onClick={() => notify(canModifyIotReading().reason, 'err')}
                  className={btnGhostCls}
                >
                  <Lock className="w-3.5 h-3.5 text-indigo-400" /> Readings Locked
                </button>
              </div>
              <PermNotice text="Field Engineers cannot modify original IoT readings. Any simulated prototype stream, if connected later, will be explicitly badged as Simulated Data." />
              <div className="p-10 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
                <WifiOff className="w-10 h-10 text-slate-500 mx-auto" />
                <div className="text-base font-bold text-white">No Sensors or IoT Devices Connected</div>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  Inverter operational status, power generation, voltage/current, string/MPPT metrics, communication health, and technical alarms appear only when real plant telemetry is connected. Zero default or simulated readings are displayed.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
                  {['Power Output', 'Voltage / Current', 'MPPT / String', 'Comm. Status'].map((lbl) => (
                    <div key={lbl} className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70">
                      <div className="text-[10px] text-slate-400">{lbl}</div>
                      <div className="text-lg font-bold text-slate-300">—</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. MAINTENANCE & TROUBLESHOOTING */}
          {section === 'maintenance' && (
            <div className="space-y-4">
              <SharedMaintenanceModule role="field-engineer" actorName={actor} />
            </div>
          )}

          {/* 11. MATERIAL & SPARE PARTS REQUESTS */}
          {section === 'materials' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material & Spare Parts Requests</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const no = `FMR-${String(state.materialRequests.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({ ...prev, materialRequests: [{ id: uid('FMR'), reqNo: no, ...mrForm, projectCode: mrForm.projectCode.trim().toUpperCase(), qty: Number(mrForm.qty) || 1, usedQty: 0, status: 'Pending', createdBy: actor, createdAt: nowStamp() }, ...prev.materialRequests] }),
                    { action: `Requested ${mrForm.qty} × ${mrForm.itemName} (${no})`, target: mrForm.projectCode, module: 'Materials' }
                  );
                  setMrForm({ projectCode: '', itemType: 'Material', itemName: '', qty: '1', justification: '', photoRef: '' });
                  notify(`${no} submitted.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Project Code *" value={mrForm.projectCode} onChange={(e) => setMrForm({ ...mrForm, projectCode: e.target.value })} className={inputCls} />
                <select value={mrForm.itemType} onChange={(e) => setMrForm({ ...mrForm, itemType: e.target.value as 'Material' | 'Spare Part' | 'Damaged Replacement' })} className={inputCls}>
                  <option value="Material">Material</option>
                  <option value="Spare Part">Spare Part</option>
                  <option value="Damaged Replacement">Damaged Replacement</option>
                </select>
                <input required placeholder="Item Name *" value={mrForm.itemName} onChange={(e) => setMrForm({ ...mrForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" placeholder="Qty" value={mrForm.qty} onChange={(e) => setMrForm({ ...mrForm, qty: e.target.value })} className={inputCls} />
                <input placeholder="Technical Justification" value={mrForm.justification} onChange={(e) => setMrForm({ ...mrForm, justification: e.target.value })} className={inputCls} />
                <input placeholder="Photo Ref" value={mrForm.photoRef} onChange={(e) => setMrForm({ ...mrForm, photoRef: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Submit Material / Spare Request</button>
              </form>
              {state.materialRequests.length === 0 ? (
                <EmptyCard title="No material requests" message="Request materials, spares, or damaged equipment replacements with technical justification above." />
              ) : (
                state.materialRequests.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div><strong className="text-white">{m.reqNo} • {m.itemName} ({m.qty})</strong> <StatusPill status={m.status} /><div className="text-[11px] text-slate-400">{m.itemType} • {m.projectCode} • {m.justification || '—'}</div></div>
                    {m.status === 'Pending' && perms.additional.approveSpareRequests && (
                      <button type="button" onClick={() => commit((p) => ({ ...p, materialRequests: p.materialRequests.map((x) => (x.id === m.id ? { ...x, status: 'Approved' } : x)) }), { action: `Approved ${m.reqNo}`, target: m.projectCode, module: 'Materials' })} className={btnGhostCls}>Approve</button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 12. FIELD VISITS & WORKFORCE */}
          {section === 'visits' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Field Visit & Workforce Coordination</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({ ...prev, visits: [{ id: uid('VIS'), ...vsForm, projectCode: vsForm.projectCode.trim().toUpperCase(), status: vsForm.departureTime ? 'Completed' : 'Scheduled' }, ...prev.visits] }),
                    { action: `Logged field visit (${vsForm.schoolName})`, target: vsForm.projectCode, module: 'Field Visits' }
                  );
                  setVsForm({ visitDate: new Date().toISOString().slice(0, 10), projectCode: '', schoolName: '', arrivalTime: '', departureTime: '', teamDetails: '', workforceNotes: '', photoRef: '', dailyReport: '' });
                  notify('Field visit saved.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input type="date" value={vsForm.visitDate} onChange={(e) => setVsForm({ ...vsForm, visitDate: e.target.value })} className={inputCls} />
                <input required placeholder="Project Code *" value={vsForm.projectCode} onChange={(e) => setVsForm({ ...vsForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="School / Site Name *" value={vsForm.schoolName} onChange={(e) => setVsForm({ ...vsForm, schoolName: e.target.value })} className={inputCls} />
                <input placeholder="Arrival Time" value={vsForm.arrivalTime} onChange={(e) => setVsForm({ ...vsForm, arrivalTime: e.target.value })} className={inputCls} />
                <input placeholder="Departure Time" value={vsForm.departureTime} onChange={(e) => setVsForm({ ...vsForm, departureTime: e.target.value })} className={inputCls} />
                <input placeholder="Contractor / Sub Team" value={vsForm.teamDetails} onChange={(e) => setVsForm({ ...vsForm, teamDetails: e.target.value })} className={inputCls} />
                <input placeholder="Workforce Observations" value={vsForm.workforceNotes} onChange={(e) => setVsForm({ ...vsForm, workforceNotes: e.target.value })} className={inputCls} />
                <input placeholder="Visit Photo Ref" value={vsForm.photoRef} onChange={(e) => setVsForm({ ...vsForm, photoRef: e.target.value })} className={inputCls} />
                <input placeholder="Daily Field Report" value={vsForm.dailyReport} onChange={(e) => setVsForm({ ...vsForm, dailyReport: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Save Site Visit Log</button>
              </form>
              {state.visits.length === 0 ? (
                <EmptyCard title="No field visits logged" message="Schedule visits, log arrival/departure times, coordinate workforce teams, and submit daily reports above." />
              ) : (
                state.visits.map((v) => (
                  <div key={v.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div><strong className="text-white">{v.visitDate} • {v.schoolName} ({v.projectCode})</strong><div className="text-[11px] text-slate-400">Arrival: {v.arrivalTime || '—'} • Departure: {v.departureTime || '—'} • Team: {v.teamDetails || '—'}</div></div>
                    <StatusPill status={v.status} />
                  </div>
                ))
              )}
            </div>
          )}

          {/* 13. TECHNICAL DOCUMENTATION */}
          {section === 'documents' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Technical Documentation</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({ ...prev, documents: [{ id: uid('DOC'), ...dcForm, projectCode: dcForm.projectCode.trim().toUpperCase(), uploadedAt: nowStamp() }, ...prev.documents] }),
                    { action: `Added document "${dcForm.title}"`, target: dcForm.category, module: 'Documents' }
                  );
                  setDcForm({ title: '', category: 'Site Survey', projectCode: '', refOrLink: '', confidential: false });
                  notify('Document reference saved.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="Document Title *" value={dcForm.title} onChange={(e) => setDcForm({ ...dcForm, title: e.target.value })} className={inputCls} />
                <select value={dcForm.category} onChange={(e) => setDcForm({ ...dcForm, category: e.target.value as FeDocument['category'] })} className={inputCls}>
                  {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Project Code" value={dcForm.projectCode} onChange={(e) => setDcForm({ ...dcForm, projectCode: e.target.value })} className={inputCls} />
                <input placeholder="File Ref / Link" value={dcForm.refOrLink} onChange={(e) => setDcForm({ ...dcForm, refOrLink: e.target.value })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={dcForm.confidential} onChange={(e) => setDcForm({ ...dcForm, confidential: e.target.checked })} className="accent-indigo-500" /> Confidential</label>
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>Add Technical Document</button>
              </form>
              {state.documents.filter((d) => !d.confidential || perms.additional.accessConfidentialDocs).length === 0 ? (
                <EmptyCard title="No technical documents" message="Store references for site surveys, engineering drawings, specs, checklists, warranties, and photos here." />
              ) : (
                state.documents.filter((d) => !d.confidential || perms.additional.accessConfidentialDocs).map((d) => (
                  <div key={d.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2 text-xs">
                    <div><strong className="text-white">{d.title}</strong> • {d.category} • {d.projectCode || '—'}</div>
                    <span className="font-mono text-[10px] text-slate-400">{d.refOrLink || 'Ref saved'}</span>
                  </div>
                ))
              )}
              <ProofGalleryPanel
                roleBadge="FE-01"
                title="All Authenticated Field Proofs & Uploaded Media"
                emptyMessage="All geo-tagged photos, PDFs, and digital acknowledgments uploaded from Surveys, Installation, or Commissioning appear here."
                allowDelete
                onSyncComplete={(n) => notify(`Synced ${n} offline proof(s).`)}
              />
            </div>
          )}

          {/* 14. REPORTS & ANALYTICS */}
          {section === 'reports' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Reports & Analytics (CSV / PDF)</h2>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-3">
                <select value={selectedReport} onChange={(e) => setSelectedReport(e.target.value as FeReportType)} className={`${inputCls} flex-1 min-w-60`}>
                  {REPORT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <button type="button" disabled={!perms.actions.export} onClick={() => { triggerCsvDownload(`field-engineer-${selectedReport}.csv`, buildFeReportCsv(state, selectedReport, perms)); notify(`Exported ${selectedReport}.csv`); }} className={btnPrimaryCls}><Download className="w-3.5 h-3.5" /> Export CSV</button>
                <button type="button" disabled={!perms.actions.export} onClick={() => handlePrint(REPORT_OPTIONS.find((o) => o.id === selectedReport)?.label || 'Field Report', nowStamp(), [['Assigned Projects', String(metrics.totalProjects)], ['Surveys (Pend/Done)', `${metrics.pendingSurveys}/${metrics.completedSurveys}`], ['Inspections Pending', String(metrics.pendingInspections)], ['Commissioning Pending', String(metrics.pendingCommissioning)], ['Open Issues', String(metrics.openIssues)]])} className={btnGhostCls}><Printer className="w-3.5 h-3.5" /> Export PDF</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {REPORT_OPTIONS.map((o) => (
                  <button key={o.id} type="button" onClick={() => setSelectedReport(o.id)} className={`p-3 rounded-xl border text-left ${selectedReport === o.id ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200 font-bold' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>{o.label}</button>
                ))}
              </div>
            </div>
          )}

          {/* 15. COMMUNICATION & NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Communication & Notifications</h2>
              {alerts.length === 0 ? (
                <EmptyCard title="No notifications" message="Survey assignments, visit reminders, corrective actions, technical issues, material updates, and approval notifications trigger automatically." />
              ) : (
                alerts.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3 text-xs">
                    <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${a.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'}`} />
                    <div><div className="font-bold text-white">{a.category} <span className="font-mono text-[10px] text-slate-400">({a.ref})</span></div><div className="text-slate-300">{a.message}</div></div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 16. USER PROFILE */}
          {section === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Field Engineer Profile & Settings</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit((prev) => ({ ...prev }), { action: 'Updated Field Engineer profile', target: state.profile.fullName || 'Profile', module: 'Profile' });
                  notify('Profile saved.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <input placeholder="Full Name" value={state.profile.fullName} onChange={(e) => setState({ ...state, profile: { ...state.profile, fullName: e.target.value } })} className={inputCls} />
                <input placeholder="Employee ID" value={state.profile.employeeId} onChange={(e) => setState({ ...state, profile: { ...state.profile, employeeId: e.target.value } })} className={inputCls} />
                <input placeholder="Designation" value={state.profile.designation} onChange={(e) => setState({ ...state, profile: { ...state.profile, designation: e.target.value } })} className={inputCls} />
                <input placeholder="Department" value={state.profile.department} onChange={(e) => setState({ ...state, profile: { ...state.profile, department: e.target.value } })} className={inputCls} />
                <input placeholder="Technical Qualifications" value={state.profile.qualifications} onChange={(e) => setState({ ...state, profile: { ...state.profile, qualifications: e.target.value } })} className={inputCls} />
                <input placeholder="Email" value={state.profile.email} onChange={(e) => setState({ ...state, profile: { ...state.profile, email: e.target.value } })} className={inputCls} />
                <input placeholder="Phone" value={state.profile.phone} onChange={(e) => setState({ ...state, profile: { ...state.profile, phone: e.target.value } })} className={inputCls} />
                <select value={state.profile.language} onChange={(e) => setState({ ...state, profile: { ...state.profile, language: e.target.value as 'en' | 'ta' | 'te' } })} className={inputCls}>
                  <option value="en">English (EN)</option>
                  <option value="ta">தமிழ் (TA)</option>
                  <option value="te">తెలుగు (TE)</option>
                </select>
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2`}>Save Profile Settings</button>
              </form>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" /> Immutable Portal Audit Trail ({state.auditTrail.length})
                </div>
                {state.auditTrail.length === 0 ? (
                  <div className="text-xs text-slate-500">No actions logged yet.</div>
                ) : (
                  <div className="space-y-1 max-h-56 overflow-y-auto text-[11px]">
                    {state.auditTrail.map((a) => (
                      <div key={a.id} className="p-2 rounded bg-slate-800/60 flex justify-between gap-2">
                        <span className="text-slate-200"><strong>{a.module}:</strong> {a.action} ({a.target})</span>
                        <span className="font-mono text-slate-400 shrink-0">{a.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {printDoc && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-8 z-50">
          <h1 className="text-xl font-bold">{printDoc.title}</h1>
          <div className="text-xs mb-4">Ref: {printDoc.ref} • ENIL Field Engineer Portal (FE-01)</div>
          <table className="w-full text-xs border border-gray-300">
            <tbody>
              {printDoc.lines.map(([k, v]) => (
                <tr key={k} className="border-b border-gray-200">
                  <td className="p-2 font-bold w-1/3">{k}</td>
                  <td className="p-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
