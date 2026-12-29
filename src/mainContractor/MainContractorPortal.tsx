import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  LayoutDashboard,
  FolderKanban,
  MapPin,
  Users2,
  HardHat,
  Wrench,
  Package,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Zap,
  FileText,
  Receipt,
  BarChart3,
  Bell,
  UserCircle,
  LogOut,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  Plus,
  Download,
  Printer,
} from 'lucide-react';
import {
  McPermissionConfig,
  McProject,
  McSection,
  McState,
  McSubcontractor,
} from './types';
import { INITIAL_MC_STATE } from './seedData';
import {
  MC_STATE_STORAGE_KEY,
  buildMcReportCsv,
  canApproveSubcontractorSubmission,
  filterMcProjects,
  loadMcPermissions,
} from './logic';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

export const MainContractorPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<McState>(() => {
    try {
      const saved = localStorage.getItem(MC_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_MC_STATE;
  });

  const [perms, setPerms] = useState<McPermissionConfig>(() => loadMcPermissions());
  const [section, setSection] = useState<McSection>('dashboard');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Form inputs
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProject, setTaskProject] = useState('SOL-MDU-008');
  const [taskAssignee, setTaskAssignee] = useState('Team Beta (Madurai)');
  const [matItem, setMatItem] = useState('');
  const [matQty, setMatQty] = useState('');
  const [matProject, setMatProject] = useState('SOL-MDU-008');
  const [selectedSite, setSelectedSite] = useState<McProject | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MC_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Refresh live Super Admin permissions on section switch
  useEffect(() => {
    setPerms(loadMcPermissions());
  }, [section]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const visibleProjects = filterMcProjects(state.projects, perms);
  const activeCount = visibleProjects.filter((p) => p.status === 'Active').length;
  const completedCount = visibleProjects.filter((p) => p.status === 'Completed').length;
  const awaitingCount = visibleProjects.filter((p) => p.status === 'Awaiting Approval').length;
  const delayedCount = visibleProjects.filter((p) => p.status === 'Delayed').length;
  const pendingTasks = state.tasks.filter((t) => t.status !== 'Done').length;
  const pendingSubReviews = state.subcontractors.filter((s) => s.submissionStatus === 'Pending Review').length;
  const availableWorkers = state.workers.filter((w) => w.available).length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const avgProgress =
    visibleProjects.length > 0
      ? Math.round(visibleProjects.reduce((acc, p) => acc + p.progressPct, 0) / visibleProjects.length)
      : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!taskTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          id: `t-${Date.now()}`,
          projectCode: taskProject,
          title: taskTitle.trim(),
          assignee: taskAssignee.trim() || 'Field Team',
          dueDate: '2026-03-05',
          status: 'Pending',
        },
        ...prev.tasks,
      ],
    }));
    setTaskTitle('');
    showMsg('ok', 'Project task created and assigned.');
  };

  const handleSubDecision = (sub: McSubcontractor, decision: 'Approved' | 'Rejected') => {
    const check = canApproveSubcontractorSubmission(sub, state.company.representative, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action blocked.');
      return;
    }
    if (decision === 'Rejected' && !perms.actions.reject) {
      showMsg('err', 'Reject permission is disabled by Super Admin.');
      return;
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      subcontractors: prev.subcontractors.map((s) =>
        s.id === sub.id ? { ...s, submissionStatus: decision } : s
      ),
      approvalHistory: [
        {
          id: `AH-M${Date.now()}`,
          entity: `${sub.name} (${sub.assignedProjects.join(', ')})`,
          decision,
          actor: state.company.representative,
          time: now,
        },
        ...prev.approvalHistory,
      ],
    }));
    showMsg('ok', `${sub.name} submission ${decision.toLowerCase()} and locked in history.`);
  };

  const handleToggleWorker = (workerId: string, field: 'available' | 'presentToday') => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) => (w.id === workerId ? { ...w, [field]: !w[field] } : w)),
    }));
  };

  const handleStageUpdate = (
    projectId: string,
    stageKey: keyof McProject['stages'],
    delta: number
  ) => {
    if (!perms.additional.modifyExecutionRecords || !perms.actions.edit) {
      showMsg('err', 'Modifying execution records is restricted by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        if (p.govtApproved) {
          showMsg('err', 'Cannot override a Government-approved record.');
          return p;
        }
        const nextVal = Math.max(0, Math.min(100, p.stages[stageKey] + delta));
        const nextStages = { ...p.stages, [stageKey]: nextVal };
        const avg = Math.round(
          (nextStages.structure + nextStages.panels + nextStages.inverter + nextStages.wiring) / 4
        );
        return { ...p, stages: nextStages, progressPct: avg };
      }),
    }));
  };

  const handleCreateMaterialReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!matItem.trim() || !matQty.trim()) return;
    setState((prev) => ({
      ...prev,
      materials: [
        {
          id: `m-${Date.now()}`,
          projectCode: matProject,
          item: matItem.trim(),
          qty: matQty.trim(),
          status: 'Requested',
          issueNote: 'Pending store allocation',
        },
        ...prev.materials,
      ],
    }));
    setMatItem('');
    setMatQty('');
    showMsg('ok', 'Material request submitted.');
  };

  const handleConfirmDelivery = (deliveryId: string) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d) =>
        d.id === deliveryId
          ? { ...d, status: 'Received', evidence: `Signed receipt by ${state.company.representative}` }
          : d
      ),
    }));
    showMsg('ok', 'Delivery receipt confirmed.');
  };

  const handleCaAdvance = (qualityId: string, nextStatus: 'Submitted' | 'Cleared') => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      quality: prev.quality.map((q) =>
        q.id === qualityId
          ? {
              ...q,
              caStatus: nextStatus,
              clearanceStatus: nextStatus === 'Cleared' ? 'Cleared' : q.clearanceStatus,
            }
          : q
      ),
    }));
    showMsg('ok', `Corrective action marked ${nextStatus}.`);
  };

  const handleExportReport = (reportName: string) => {
    if (!perms.actions.export) {
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildMcReportCsv(visibleProjects, perms.additional.viewInternalFinancials);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', `Exported ${reportName} (Excel-compatible CSV).`);
  };

  const navItems: { id: McSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'projects', label: 'Project Management', icon: <FolderKanban className="w-4 h-4" />, badge: pendingTasks },
    { id: 'sites', label: 'School & Site Mgmt', icon: <MapPin className="w-4 h-4" /> },
    { id: 'subcontractors', label: 'Subcontractors', icon: <Users2 className="w-4 h-4" />, badge: pendingSubReviews },
    { id: 'workforce', label: 'Workforce Mgmt', icon: <HardHat className="w-4 h-4" /> },
    { id: 'installation', label: 'Installation Mgmt', icon: <Wrench className="w-4 h-4" /> },
    { id: 'materials', label: 'Material & Inventory', icon: <Package className="w-4 h-4" /> },
    { id: 'procurement', label: 'Procurement Coord.', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'logistics', label: 'Logistics & Delivery', icon: <Truck className="w-4 h-4" /> },
    { id: 'quality', label: 'Quality & Compliance', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'commissioning', label: 'Testing & Comm.', icon: <Zap className="w-4 h-4" /> },
    { id: 'documents', label: 'Document Mgmt', icon: <FileText className="w-4 h-4" /> },
    { id: 'billing', label: 'Billing & Payments', icon: <Receipt className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'notifications', label: 'Comms & Alerts', icon: <Bell className="w-4 h-4" />, badge: unreadNotifs },
    { id: 'maintenance', label: 'Maintenance', icon: <Wrench className="w-4 h-4" /> },
    { id: 'profile', label: 'User Profile', icon: <UserCircle className="w-4 h-4" /> },
  ];

  const visibleDocs = state.documents.filter(
    (d) => !d.confidential || perms.additional.viewConfidentialDocs
  );

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[24px] px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e7e0d6] hover:text-white px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/14 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>
          <span className="text-white/20 hidden sm:inline">|</span>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#f3cd82]/14 border border-[#f3cd82]/32 flex items-center justify-center shrink-0">
              <HardHat className="w-4 h-4 text-[#f6d48f]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                <span className="truncate">Main Contractor Portal</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                  MC-01
                </span>
              </div>
              <div className="text-[10px] text-[#cdc3b6] truncate">
                {state.company.name} • {state.company.representative} • Scope:{' '}
                {perms.additional.accessOutOfScopeAreas
                  ? 'All Zones (Admin Grant)'
                  : `${visibleProjects.length} assigned projects`}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> Govt approvals locked (read-only)
          </span>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white border border-white/18 inline-flex items-center gap-1.5 font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${
            feedback.type === 'err'
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
          }`}
        >
          {feedback.type === 'err' ? (
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar / Horizontal Pill Strip */}
        <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[22px] lg:rounded-[26px] p-3 lg:p-3.5 h-fit lg:sticky lg:top-24">
          <div className="px-2.5 lg:px-3 py-1.5 lg:py-2 mb-2 border-b border-white/14 flex items-center justify-between lg:block">
            <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">
              MAIN CONTRACTOR
            </div>
            <div className="text-[10px] text-[#cdc3b6]">16 Modules · RBAC Synced</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Main Contractor Sidebar"
            navClassName="flex lg:flex-col gap-1.5 lg:gap-0 lg:space-y-0.5 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11px] whitespace-nowrap transition-all ${
                  section === item.id
                    ? 'lg-primary-btn font-semibold'
                    : 'text-[#dfd7ce] font-medium bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                      section === item.id
                        ? 'bg-black/15 text-[#1b1409]'
                        : 'bg-[#ff9b82]/20 text-[#ffc1b0]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </ModuleScrollStrip>
          <div className="hidden lg:block mt-3 pt-3 border-t border-white/14 px-2 text-[10px] text-[#cdc3b6] space-y-1">
            <div>
              Financials:{' '}
              <strong
                className={
                  perms.additional.viewInternalFinancials ? 'text-[#f6d48f]' : 'text-[#9e9486]'
                }
              >
                {perms.additional.viewInternalFinancials ? 'Visible' : 'Hidden'}
              </strong>
            </div>
            <div>
              Access: <strong className="text-white capitalize">{perms.assignmentType}</strong>{' '}
              ({perms.expiryDate})
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {section === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
                    Assigned Projects
                  </div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">
                    {visibleProjects.length}
                  </div>
                  <div className="text-[10px] text-[#b9ae9e]">
                    {activeCount} active • {completedCount} done
                  </div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    Awaiting / Delayed
                  </div>
                  <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
                    {awaitingCount} / {delayedCount}
                  </div>
                  <div className="text-[10px] text-slate-400">{pendingTasks} pending tasks</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    Install Progress
                  </div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                    {avgProgress}%
                  </div>
                  <div className="text-[10px] text-slate-400">Avg across scope</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    Workforce & Mats
                  </div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">
                    {availableWorkers}/{state.workers.length}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {state.materials.filter((m) => m.status === 'Delivered').length}/
                    {state.materials.length} mats ready
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white">Upcoming Deadlines & Progress</h3>
                  {visibleProjects.map((p) => (
                    <div key={p.id} className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-200 truncate">
                          {p.code} — {p.schoolName}
                        </span>
                        <span className="font-mono text-amber-400 shrink-0">
                          {p.progressPct}% • Due {p.deadline}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            p.status === 'Delayed' ? 'bg-rose-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${p.progressPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-white">
                    Subcontractor Performance & Alerts
                  </h3>
                  {state.subcontractors.map((s) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-lg bg-slate-800/60 flex justify-between items-center"
                    >
                      <div>
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {s.specialty} • Rating {s.rating}/5
                        </div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">{s.progressPct}%</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    {state.notifications.slice(0, 2).map((n) => (
                      <div key={n.id} className="text-[11px] text-slate-300 flex justify-between">
                        <span className="truncate">{n.title}</span>
                        <span className="text-slate-500 font-mono shrink-0">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                Project Management ({visibleProjects.length} visible)
              </h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Project / School</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Dependencies</th>
                      <th className="py-2.5 px-3">Deadline</th>
                      {perms.additional.viewInternalFinancials && (
                        <th className="py-2.5 px-3">Contract Value</th>
                      )}
                      <th className="py-2.5 px-3">Govt Lock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {visibleProjects.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-white">{p.schoolName}</div>
                          <div className="text-[10px] font-mono text-amber-300">
                            {p.code} • {p.capacityKw} kWp
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              p.status === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : p.status === 'Delayed'
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {p.status} ({p.progressPct}%)
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px]">{p.dependencies}</td>
                        <td className="py-2.5 px-3 font-mono">{p.deadline}</td>
                        {perms.additional.viewInternalFinancials && (
                          <td className="py-2.5 px-3 font-mono text-amber-300">
                            ₹{p.contractValueINR.toLocaleString()}
                          </td>
                        )}
                        <td className="py-2.5 px-3">
                          {p.govtApproved ? (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-bold">
                              <Lock className="w-3 h-3" /> Locked
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500">Open</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                <h3 className="font-bold text-white">Task Creation & Tracking</h3>
                <form onSubmit={handleCreateTask} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={taskProject}
                    onChange={(e) => setTaskProject(e.target.value)}
                    className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                  >
                    {visibleProjects.map((p) => (
                      <option key={p.id} value={p.code}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                  <input
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="New task description..."
                    className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Assign Task
                  </button>
                </form>
                <div className="space-y-1.5">
                  {state.tasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-lg bg-slate-800/60 flex flex-wrap justify-between gap-2"
                    >
                      <span>
                        <strong className="font-mono text-amber-300">{t.projectCode}</strong> —{' '}
                        {t.title} <span className="text-slate-400">({t.assignee})</span>
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          t.status === 'Done'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : t.status === 'Delayed'
                            ? 'bg-rose-500/15 text-rose-300'
                            : 'bg-blue-500/15 text-blue-300'
                        }`}
                      >
                        {t.status} • Due {t.dueDate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'sites' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                School & Site Management ({visibleProjects.length} sites)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {visibleProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{p.schoolName}</div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-400" /> {p.district} • {p.latLng}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                        {p.siteReady ? 'Site Ready' : 'Pending'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-800">
                      <div>
                        Building: <strong className="text-slate-200">{p.building}</strong>
                      </div>
                      <div>
                        Survey: <strong className="text-emerald-300">{p.surveyStatus}</strong>
                      </div>
                      <div className="col-span-2">
                        Access: <span className="text-slate-300">{p.accessNotes}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedSite(p)}
                      className="text-[11px] text-amber-400 hover:underline font-semibold"
                    >
                      View Site Map Coordinates & Progress
                    </button>
                  </div>
                ))}
              </div>
              {selectedSite && (
                <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/40 text-xs flex justify-between items-center">
                  <div>
                    <strong className="text-white">{selectedSite.schoolName}</strong> — GPS:{' '}
                    <span className="font-mono text-amber-300">{selectedSite.latLng}</span> •
                    Progress: {selectedSite.progressPct}%
                  </div>
                  <button
                    onClick={() => setSelectedSite(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          )}

          {section === 'subcontractors' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Subcontractor Management</h2>
              <div className="space-y-3 text-xs">
                {state.subcontractors.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{s.name}</div>
                        <div className="text-slate-400">
                          {s.specialty} • Team: {s.teamSize} • Projects:{' '}
                          {s.assignedProjects.join(', ')} • Rating: {s.rating}/5
                        </div>
                      </div>
                      <span
                        className={`h-fit text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                          s.submissionStatus === 'Approved'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : s.submissionStatus === 'Rejected'
                            ? 'bg-rose-500/15 text-rose-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {s.submissionStatus}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-800/60">
                      <div>
                        <strong>Task:</strong> {s.allocatedTask} ({s.progressPct}%)
                      </div>
                      <div className="text-slate-300 mt-0.5">
                        <strong>Evidence:</strong> {s.evidenceNote} (Submitted by: {s.submittedBy})
                      </div>
                    </div>
                    {s.submissionStatus === 'Pending Review' ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSubDecision(s, 'Approved')}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Submission
                        </button>
                        <button
                          onClick={() => handleSubDecision(s, 'Rejected')}
                          className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                        <Lock className="w-3 h-3" /> Decision locked in permanent approval history.
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <h3 className="font-bold text-slate-300 uppercase text-[11px]">
                  Subcontractor Approval History
                </h3>
                {state.approvalHistory.map((h) => (
                  <div
                    key={h.id}
                    className="p-2 rounded bg-slate-800/50 flex justify-between gap-2"
                  >
                    <span>
                      <strong>{h.entity}</strong> —{' '}
                      <strong className="text-emerald-300">{h.decision}</strong> by {h.actor}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'workforce' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Workforce Management</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Worker</th>
                      <th className="py-2.5 px-3">Role / Team</th>
                      <th className="py-2.5 px-3">Assigned Site</th>
                      <th className="py-2.5 px-3">Productivity</th>
                      <th className="py-2.5 px-3">Availability</th>
                      <th className="py-2.5 px-3">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.workers.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 px-3 font-semibold text-white">{w.name}</td>
                        <td className="py-2.5 px-3">
                          {w.role} • {w.team}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{w.site}</td>
                        <td className="py-2.5 px-3 font-mono">{w.productivityPct}%</td>
                        <td className="py-2.5 px-3">
                          <button
                            onClick={() => handleToggleWorker(w.id, 'available')}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              w.available
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-700 text-slate-400'
                            }`}
                          >
                            {w.available ? 'Available' : 'Unavailable'}
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          <button
                            onClick={() => handleToggleWorker(w.id, 'presentToday')}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              w.presentToday
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {w.presentToday ? 'Present' : 'Absent'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'installation' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Installation Management</h2>
              <div className="space-y-4 text-xs">
                {visibleProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-mono text-amber-300 font-bold">{p.code}</span> —{' '}
                        <strong className="text-white">{p.schoolName}</strong>
                      </div>
                      <span className="font-mono font-bold text-emerald-400">
                        {p.progressPct}% overall
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {(['structure', 'panels', 'inverter', 'wiring'] as const).map((k) => (
                        <div key={k} className="p-3 rounded-lg bg-slate-800/60 space-y-2">
                          <div className="flex justify-between capitalize">
                            <span className="text-slate-300">{k}</span>
                            <span className="font-mono text-white font-bold">{p.stages[k]}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                            <div
                              className="h-full bg-amber-500"
                              style={{ width: `${p.stages[k]}%` }}
                            />
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleStageUpdate(p.id, k, -10)}
                              disabled={p.govtApproved}
                              className="flex-1 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-[10px] font-bold"
                            >
                              -10%
                            </button>
                            <button
                              onClick={() => handleStageUpdate(p.id, k, 10)}
                              disabled={p.govtApproved}
                              className="flex-1 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white text-[10px] font-bold"
                            >
                              +10%
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'materials' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material & Inventory Management</h2>
              <form
                onSubmit={handleCreateMaterialReq}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <select
                  value={matProject}
                  onChange={(e) => setMatProject(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  {visibleProjects.map((p) => (
                    <option key={p.id} value={p.code}>
                      {p.code}
                    </option>
                  ))}
                </select>
                <input
                  value={matItem}
                  onChange={(e) => setMatItem(e.target.value)}
                  placeholder="Material name (e.g. SPD Kit)"
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <input
                  value={matQty}
                  onChange={(e) => setMatQty(e.target.value)}
                  placeholder="Qty (e.g. 10 sets)"
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold"
                >
                  + Request Material
                </button>
              </form>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Project</th>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Qty</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Issue / Balance Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.materials.map((m) => (
                      <tr key={m.id}>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{m.projectCode}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">{m.item}</td>
                        <td className="py-2.5 px-3 font-mono">{m.qty}</td>
                        <td className="py-2.5 px-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300">
                            {m.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px]">{m.issueNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'procurement' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Procurement Coordination</h2>
              {!perms.additional.accessProcurementSuppliers ? (
                <div className="p-5 rounded-xl bg-slate-900 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-rose-400" />
                  Access to procurement and supplier records is restricted by Super Admin.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="py-2.5 px-3">PO #</th>
                        <th className="py-2.5 px-3">Project</th>
                        <th className="py-2.5 px-3">Supplier</th>
                        <th className="py-2.5 px-3">Items</th>
                        <th className="py-2.5 px-3">Expected</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {state.purchaseOrders.map((po) => (
                        <tr key={po.id}>
                          <td className="py-2.5 px-3 font-mono text-amber-300">{po.poNumber}</td>
                          <td className="py-2.5 px-3 font-mono">{po.projectCode}</td>
                          <td className="py-2.5 px-3 text-white font-semibold">{po.supplier}</td>
                          <td className="py-2.5 px-3">
                            {po.itemSummary}
                            {po.shortageFlag && (
                              <span className="ml-2 text-[10px] text-rose-300 font-bold">
                                ({po.shortageFlag})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono">{po.expectedDate}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                po.status === 'Delivered'
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : po.status === 'Delayed'
                                  ? 'bg-rose-500/15 text-rose-300'
                                  : 'bg-blue-500/15 text-blue-300'
                              }`}
                            >
                              {po.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {section === 'logistics' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Logistics & Delivery Tracking</h2>
              <div className="space-y-3 text-xs">
                {state.deliveries.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {d.vehicleNo} • <span className="font-mono text-amber-300">{d.projectCode}</span>
                      </div>
                      <div className="text-slate-400">
                        Driver: {d.driver} • ETA: {d.eta}
                        {d.evidence && ` • ${d.evidence}`}
                      </div>
                    </div>
                    {d.status === 'Received' ? (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300">
                        Received
                      </span>
                    ) : (
                      <button
                        onClick={() => handleConfirmDelivery(d.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        Confirm Receipt
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'quality' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Quality & Compliance</h2>
              <div className="space-y-3 text-xs">
                {state.quality.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-mono text-amber-300 font-bold">{q.projectCode}</span>{' '}
                        • <strong className="text-white">{q.checklist}</strong>
                        <div className="text-[11px] text-slate-400">Scheduled: {q.scheduleDate}</div>
                      </div>
                      <span
                        className={`h-fit text-[10px] font-bold px-2 py-0.5 rounded ${
                          q.clearanceStatus === 'Cleared'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        QA: {q.clearanceStatus}
                      </span>
                    </div>
                    {q.defect && (
                      <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-200 flex flex-wrap justify-between items-center gap-2">
                        <span>
                          <strong>Defect:</strong> {q.defect} — CA: {q.correctiveAction} ({q.caStatus})
                        </span>
                        {q.caStatus === 'Open' && (
                          <button
                            onClick={() => handleCaAdvance(q.id, 'Submitted')}
                            className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold"
                          >
                            Submit CA
                          </button>
                        )}
                        {q.caStatus === 'Submitted' && (
                          <button
                            onClick={() => handleCaAdvance(q.id, 'Cleared')}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                          >
                            Mark Cleared
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'commissioning' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Testing & Commissioning Coordination</h2>
              <div className="space-y-3 text-xs">
                {state.commissioning.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">
                        <span className="font-mono text-amber-300">{c.projectCode}</span> • Test Date:{' '}
                        {c.testDate}
                      </div>
                      <div className="text-slate-400">
                        Engineer: {c.engineer} • Corrections: {c.pendingCorrections}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-emerald-400">{c.progressPct}%</div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300">
                        {c.approvalStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'documents' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                Document Management ({visibleDocs.length} visible)
              </h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Code</th>
                      <th className="py-2.5 px-3">Title</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Project</th>
                      <th className="py-2.5 px-3">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {visibleDocs.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{d.code}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">
                          {d.title}{' '}
                          {d.confidential && (
                            <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                              Confidential
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">{d.category}</td>
                        <td className="py-2.5 px-3 font-mono">{d.projectCode}</td>
                        <td className="py-2.5 px-3 font-mono">{d.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!perms.additional.viewConfidentialDocs && (
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> Confidential documents are hidden
                  by Super Admin policy.
                </div>
              )}
            </div>
          )}

          {section === 'billing' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Billing & Payment Tracking</h2>
              {!perms.additional.accessBillingPayments ? (
                <div className="p-5 rounded-xl bg-slate-900 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-rose-400" />
                  Billing and payment information is restricted by Super Admin.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="py-2.5 px-3">Invoice</th>
                        <th className="py-2.5 px-3">Project</th>
                        <th className="py-2.5 px-3">Milestone</th>
                        <th className="py-2.5 px-3">Amount (INR)</th>
                        <th className="py-2.5 px-3">Sub Payout</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {state.invoices.map((inv) => (
                        <tr key={inv.id}>
                          <td className="py-2.5 px-3 font-mono text-amber-300">{inv.id}</td>
                          <td className="py-2.5 px-3 font-mono">{inv.projectCode}</td>
                          <td className="py-2.5 px-3 text-white">{inv.milestone}</td>
                          <td className="py-2.5 px-3 font-mono">₹{inv.amountINR.toLocaleString()}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-400">
                            {inv.subcontractorPayout
                              ? `₹${inv.subcontractorPayout.toLocaleString()}`
                              : '—'}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                inv.status === 'Paid'
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : inv.status === 'Approved'
                                  ? 'bg-blue-500/15 text-blue-300'
                                  : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-lg font-bold text-white">Reports & Analytics</h2>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 inline-flex items-center gap-1.5 border border-slate-700"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  'Project Progress Report',
                  'Installation Status Report',
                  'Subcontractor Performance Report',
                  'Workforce Productivity Report',
                  'Material Utilization Report',
                  'Delivery Tracking Report',
                  'Quality & Compliance Report',
                  'Delayed Project Report',
                ].map((name) => (
                  <div
                    key={name}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">{name}</div>
                      <div className="text-[10px] text-slate-400">
                        Scope: {visibleProjects.length} projects • Financials:{' '}
                        {perms.additional.viewInternalFinancials ? 'Included' : 'Hidden'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleExportReport(name)}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Excel / CSV
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white">
                  Communication & Notifications ({unreadNotifs} unread)
                </h2>
                <button
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                    }))
                  }
                  className="text-xs text-amber-400 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              {state.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border text-xs flex justify-between gap-3 ${
                    n.read
                      ? 'bg-slate-900/50 border-slate-800 text-slate-400'
                      : 'bg-slate-900 border-amber-500/40 text-white'
                  }`}
                >
                  <div>
                    <div className="font-bold">{n.title}</div>
                    <div className="text-[11px] text-slate-400">{n.detail}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">{n.time}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'maintenance' && (
            <SharedMaintenanceModule role="main-contractor" actorName="Apex Solar EPC" />
          )}

          {section === 'profile' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">Contractor Profile & Preferences</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Company</span>
                  <strong className="text-white">{state.company.name}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Registration No</span>
                  <strong className="font-mono text-amber-300">{state.company.regNo}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Representative</span>
                  <strong className="text-white">{state.company.representative}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Email / Phone</span>
                  <strong className="text-white">
                    {state.company.email} • {state.company.phone}
                  </strong>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2">
                    <span>Language:</span>
                    <select
                      value={state.company.language}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          company: {
                            ...prev.company,
                            language: e.target.value as 'en' | 'ta' | 'te',
                          },
                        }))
                      }
                      className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
                    >
                      <option value="en">English</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                      <option value="te">Telugu (తెలుగు)</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={state.company.alertsEnabled}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          company: { ...prev.company, alertsEnabled: e.target.checked },
                        }))
                      }
                      className="accent-amber-500"
                    />
                    <span>Alerts Enabled</span>
                  </label>
                </div>
                {onSignOut && (
                  <button
                    onClick={onSignOut}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold"
                  >
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
