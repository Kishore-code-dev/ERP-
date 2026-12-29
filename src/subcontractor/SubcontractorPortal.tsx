import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import { MediaProofUploader } from '../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../proof/ProofGalleryPanel';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Wrench,
  Users,
  Package,
  Camera,
  ShieldCheck,
  AlertCircle,
  FileText,
  BarChart3,
  Bell,
  Receipt,
  UserCircle,
  LogOut,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  Download,
  Printer,
  Send,
  Play,
  Pause,
} from 'lucide-react';
import {
  SubPermissionConfig,
  SubProject,
  SubSection,
  SubState,
  SubTask,
} from './types';
import { INITIAL_SUB_STATE } from './seedData';
import {
  SUB_STATE_STORAGE_KEY,
  buildSubReportCsv,
  canApproveSubWork,
  canSubmitSubInvoice,
  filterSubProjects,
  loadSubPermissions,
} from './logic';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

export const SubcontractorPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<SubState>(() => {
    try {
      const saved = localStorage.getItem(SUB_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_SUB_STATE;
  });

  const [perms, setPerms] = useState<SubPermissionConfig>(() => loadSubPermissions());
  const [section, setSection] = useState<SubSection>('dashboard');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Forms
  const [workerName, setWorkerName] = useState('');
  const [workerRole, setWorkerRole] = useState<'Fitter' | 'Welder' | 'Electrician' | 'Helper'>('Fitter');
  const [matReqItem, setMatReqItem] = useState('');
  const [matReqQty, setMatReqQty] = useState('');
  const [matReqProject, setMatReqProject] = useState('SOL-MDU-008');
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evProject, setEvProject] = useState('SOL-MDU-008');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueCat, setIssueCat] = useState<'Site' | 'Technical' | 'Material' | 'Workforce' | 'Delay'>('Site');
  const [issueDesc, setIssueDesc] = useState('');
  const [issueProject, setIssueProject] = useState('SOL-MDU-008');

  useEffect(() => {
    try {
      localStorage.setItem(SUB_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Refresh live Super Admin permissions on section switch
  useEffect(() => {
    setPerms(loadSubPermissions());
  }, [section]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const visibleProjects = filterSubProjects(state.projects, state.company.name, perms);
  const inProgressTasks = state.tasks.filter((t) => t.status === 'In Progress').length;
  const completedTasks = state.tasks.filter((t) => t.status === 'Completed' || t.status === 'Submitted').length;
  const rejectedTasks = state.tasks.filter((t) => t.status === 'Rejected').length;
  const pendingSubs = state.submissions.filter((s) => s.status === 'Pending').length;
  const approvedSubs = state.submissions.filter((s) => s.status === 'Approved').length;
  const rejectedSubs = state.submissions.filter((s) => s.status === 'Rejected').length;
  const availableWorkers = state.workers.filter((w) => w.available).length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const updateTaskStatus = (
    taskId: string,
    nextStatus: SubTask['status'],
    verificationStatus?: SubTask['verificationStatus']
  ) => {
    if (nextStatus === 'Submitted' && !perms.actions.submit) {
      showMsg('err', 'Submit permission is disabled by Super Admin.');
      return;
    }
    if (nextStatus !== 'Submitted' && !perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: nextStatus,
              verificationStatus: verificationStatus || t.verificationStatus,
              rejectionRemark: nextStatus === 'Submitted' ? undefined : t.rejectionRemark,
            }
          : t
      ),
    }));
    showMsg('ok', `Task updated to ${nextStatus}.`);
  };

  const updateStage = (projectId: string, key: keyof SubProject['stages'], delta: number) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        if (p.govtApproved) {
          showMsg('err', 'Government-approved record is locked.');
          return p;
        }
        const nextVal = Math.max(0, Math.min(100, p.stages[key] + delta));
        const stages = { ...p.stages, [key]: nextVal };
        const avg = Math.round((stages.structure + stages.panels + stages.inverter + stages.wiring) / 4);
        return { ...p, stages, progressPct: avg };
      }),
    }));
  };

  const handleAddWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.additional.manageWorkforceRecords || !perms.actions.create) {
      showMsg('err', 'Workforce creation is restricted by Super Admin.');
      return;
    }
    if (!workerName.trim()) return;
    setState((prev) => ({
      ...prev,
      workers: [
        ...prev.workers,
        {
          id: `sw-${Date.now()}`,
          name: workerName.trim(),
          role: workerRole,
          team: 'Steel Team 1',
          site: visibleProjects[0]?.code || 'SOL-MDU-008',
          taskAssigned: 'General erection support',
          presentToday: true,
          available: true,
          productivityPct: 85,
        },
      ],
    }));
    setWorkerName('');
    showMsg('ok', 'Worker added to team.');
  };

  const handleToggleWorker = (id: string, field: 'presentToday' | 'available') => {
    if (!perms.additional.manageWorkforceRecords || !perms.actions.edit) {
      showMsg('err', 'Workforce edits are restricted by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) => (w.id === id ? { ...w, [field]: !w[field] } : w)),
    }));
  };

  const handleMaterialAction = (
    matId: string,
    deliveryStatus: 'Receipt Confirmed' | 'Damaged' | 'Missing',
    note: string
  ) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === matId ? { ...m, deliveryStatus, issueNote: note } : m
      ),
    }));
    showMsg('ok', `Material marked: ${deliveryStatus}.`);
  };

  const handleMaterialRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!matReqItem.trim() || !matReqQty.trim()) return;
    setState((prev) => ({
      ...prev,
      materials: [
        {
          id: `sm-${Date.now()}`,
          projectCode: matReqProject,
          item: matReqItem.trim(),
          spec: 'Requested by subcontractor',
          qtyAllocated: matReqQty.trim(),
          qtyUsed: '0',
          deliveryStatus: 'Requested',
          issueNote: 'Awaiting Main Contractor approval',
        },
        ...prev.materials,
      ],
    }));
    setMatReqItem('');
    setMatReqQty('');
    showMsg('ok', 'Additional material request submitted.');
  };

  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.submit) {
      showMsg('err', 'Submit permission is disabled by Super Admin.');
      return;
    }
    if (!evTitle.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      submissions: [
        {
          id: `subm-${Date.now()}`,
          projectCode: evProject,
          title: evTitle.trim(),
          description: evDesc.trim() || 'Daily installation progress report & site photos',
          photoCount: 6,
          docName: `Evidence_${evProject}.pdf`,
          submittedBy: state.company.representative,
          submittedAt: now,
          status: 'Pending',
        },
        ...prev.submissions,
      ],
    }));
    setEvTitle('');
    setEvDesc('');
    showMsg('ok', 'Work evidence submitted for Main Contractor verification.');
  };

  const handleTrySelfApprove = (subId: string) => {
    const target = state.submissions.find((s) => s.id === subId);
    if (!target) return;
    const check = canApproveSubWork(target, state.company.representative, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Self-approval blocked.');
      return;
    }
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) => (s.id === subId ? { ...s, status: 'Approved' } : s)),
    }));
    showMsg('ok', 'Submission approved.');
  };

  const handleResubmitEvidence = (subId: string) => {
    if (!perms.actions.submit) {
      showMsg('err', 'Submit permission is disabled by Super Admin.');
      return;
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === subId
          ? {
              ...s,
              status: 'Pending',
              submittedAt: now,
              remark: 'Corrected photos resubmitted for Main Contractor review.',
            }
          : s
      ),
    }));
    showMsg('ok', 'Corrected evidence resubmitted.');
  };

  const handleSubmitDefectCorrection = (qId: string) => {
    if (!perms.actions.submit) {
      showMsg('err', 'Submit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      quality: prev.quality.map((q) =>
        q.id === qId
          ? { ...q, caStatus: 'Correction Submitted', clearanceStatus: 'Ready for Inspection' }
          : q
      ),
    }));
    showMsg('ok', 'Defect correction evidence submitted.');
  };

  const handleReportIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!issueTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      issues: [
        {
          id: `si-${Date.now()}`,
          projectCode: issueProject,
          category: issueCat,
          title: issueTitle.trim(),
          description: issueDesc.trim() || 'Site issue reported to Main Contractor',
          status: 'Open',
          reportedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.issues,
      ],
    }));
    setIssueTitle('');
    setIssueDesc('');
    showMsg('ok', 'Issue reported to Main Contractor.');
  };

  const handleSubmitInvoice = (invId: string) => {
    if (!canSubmitSubInvoice(perms)) {
      showMsg('err', 'Invoice submission is restricted by Super Admin.');
      return;
    }
    const target = state.invoices.find((i) => i.id === invId);
    if (target && !target.completionVerified) {
      showMsg('err', 'Work completion must be verified by Main Contractor before billing.');
      return;
    }
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => (i.id === invId ? { ...i, status: 'Submitted' } : i)),
    }));
    showMsg('ok', 'Invoice submitted to Main Contractor.');
  };

  const handleExportReport = (reportName: string) => {
    if (!perms.actions.export) {
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildSubReportCsv(visibleProjects, perms.additional.viewContractFinancials);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', `Exported ${reportName}.`);
  };

  const navItems: { id: SubSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'projects', label: 'Assigned Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'tasks', label: 'Task Management', icon: <CheckSquare className="w-4 h-4" />, badge: rejectedTasks },
    { id: 'installation', label: 'Installation Mgmt', icon: <Wrench className="w-4 h-4" /> },
    { id: 'workforce', label: 'Workforce Mgmt', icon: <Users className="w-4 h-4" /> },
    { id: 'materials', label: 'Material Mgmt', icon: <Package className="w-4 h-4" /> },
    { id: 'evidence', label: 'Progress & Evidence', icon: <Camera className="w-4 h-4" />, badge: rejectedSubs },
    { id: 'quality', label: 'Quality & Inspection', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'issues', label: 'Issues & Support', icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'notifications', label: 'Comms & Alerts', icon: <Bell className="w-4 h-4" />, badge: unreadNotifs },
    { id: 'billing', label: 'Billing & Payments', icon: <Receipt className="w-4 h-4" /> },
    { id: 'maintenance', label: 'Maintenance', icon: <Wrench className="w-4 h-4" /> },
    { id: 'profile', label: 'User Profile', icon: <UserCircle className="w-4 h-4" /> },
  ];

  const visibleDocs = state.documents.filter(
    (d) => !d.restricted || perms.additional.accessAdditionalDocsReports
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
              <Wrench className="w-4 h-4 text-[#f6d48f]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                <span className="truncate">Subcontractor Portal</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                  SC-01
                </span>
              </div>
              <div className="text-[10px] text-[#cdc3b6] truncate">
                {state.company.name} • {state.company.representative} • Main Contractor:{' '}
                {state.company.mainContractor}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> Peer data isolated • No self-approval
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
              SUBCONTRACTOR
            </div>
            <div className="text-[10px] text-[#cdc3b6]">14 Modules · RBAC Synced</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Subcontractor Sidebar"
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
              Invoices:{' '}
              <strong className={canSubmitSubInvoice(perms) ? 'text-[#f6d48f]' : 'text-[#9e9486]'}>
                {canSubmitSubInvoice(perms) ? 'Allowed' : 'Restricted'}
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
                  <div className="text-[10px] text-[#b9ae9e]">{visibleProjects.length} sites active</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
                    Tasks (Active / Done)
                  </div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
                    {inProgressTasks} / {completedTasks}
                  </div>
                  <div className="text-[10px] text-rose-300">{rejectedTasks} need correction</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    Submissions
                  </div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                    {approvedSubs} / {pendingSubs}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Approved / Pending • {rejectedSubs} rejected
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    Workforce Available
                  </div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">
                    {availableWorkers}/{state.workers.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Across assigned sites</div>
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
                        <span className="font-mono text-cyan-400 shrink-0">
                          {p.progressPct}% • Due {p.deadline}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-cyan-500" style={{ width: `${p.progressPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
                  <h3 className="text-sm font-bold text-white">Important Notifications</h3>
                  {state.notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-lg border ${
                        n.read ? 'bg-slate-800/40 border-slate-800 text-slate-400' : 'bg-slate-800/80 border-cyan-500/40 text-white'
                      }`}
                    >
                      <div className="flex justify-between">
                        <strong className="truncate">{n.title}</strong>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">{n.time}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{n.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                Assigned Projects ({visibleProjects.length} visible)
              </h2>
              <div className="grid grid-cols-1 gap-4 text-xs">
                {visibleProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">
                          {p.schoolName}{' '}
                          <span className="font-mono text-xs text-cyan-300">({p.code})</span>
                        </div>
                        <div className="text-slate-400">
                          {p.siteName} • {p.district} • Main Contractor: {p.mainContractorContact}
                        </div>
                      </div>
                      <span className="h-fit text-[10px] font-bold px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                        {p.status} ({p.progressPct}%)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-800">
                      <div>
                        <strong>Scope:</strong> {p.scope}
                      </div>
                      <div>
                        <strong>Specifications:</strong> {p.specs}
                      </div>
                      <div>
                        <strong>Allocation:</strong> {p.allocation}
                      </div>
                      <div>
                        <strong>Timeline:</strong> <span className="font-mono">{p.timeline}</span>
                      </div>
                      {perms.additional.viewContractFinancials && (
                        <div className="text-amber-300 font-mono">
                          <strong>Authorised Value:</strong> ₹{p.contractValueINR.toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.milestones.map((m, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'tasks' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Task Management</h2>
              <div className="space-y-3 text-xs">
                {state.tasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{t.title}</div>
                        <div className="text-[11px] text-slate-400">
                          <span className="font-mono text-cyan-300">{t.projectCode}</span> • {t.site} •
                          Priority: <strong>{t.priority}</strong> • Due {t.deadline}
                        </div>
                      </div>
                      <span
                        className={`h-fit text-[10px] font-bold px-2 py-0.5 rounded ${
                          t.status === 'Rejected'
                            ? 'bg-rose-500/20 text-rose-300'
                            : t.status === 'Submitted' || t.status === 'Completed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-cyan-500/20 text-cyan-300'
                        }`}
                      >
                        {t.status} • {t.verificationStatus}
                      </span>
                    </div>
                    <p className="text-slate-300">{t.description}</p>
                    <div className="text-[11px] text-slate-400">Dependencies: {t.dependencies}</div>
                    {t.rejectionRemark && (
                      <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-200">
                        <strong>Rejection Remark:</strong> {t.rejectionRemark}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={() => updateTaskStatus(t.id, 'In Progress')}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> Start
                      </button>
                      <button
                        onClick={() => updateTaskStatus(t.id, 'Paused')}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold inline-flex items-center gap-1"
                      >
                        <Pause className="w-3 h-3" /> Pause
                      </button>
                      <button
                        onClick={() => updateTaskStatus(t.id, 'Completed', 'Pending')}
                        className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold"
                      >
                        Mark Complete
                      </button>
                      <button
                        onClick={() => updateTaskStatus(t.id, 'Submitted', 'Under Review')}
                        className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold inline-flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" /> {t.status === 'Rejected' ? 'Resubmit Fix' : 'Submit Work'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'installation' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Installation Management</h2>
              <div className="space-y-4 text-xs">
                {visibleProjects.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-mono text-cyan-300 font-bold">{p.code}</span> —{' '}
                        <strong className="text-white">{p.schoolName}</strong>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">
                        {p.photoCount} photos • {p.progressPct}%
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
                            <div className="h-full bg-cyan-500" style={{ width: `${p.stages[k]}%` }} />
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => updateStage(p.id, k, -10)}
                              disabled={p.govtApproved}
                              className="flex-1 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-[10px] font-bold"
                            >
                              -10%
                            </button>
                            <button
                              onClick={() => updateStage(p.id, k, 10)}
                              disabled={p.govtApproved}
                              className="flex-1 py-1 rounded bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-[10px] font-bold"
                            >
                              +10%
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-300 bg-slate-800/40 p-2.5 rounded">
                      <strong>Daily Note:</strong> {p.dailyNote} • Checklist:{' '}
                      <strong className={p.checklistDone ? 'text-emerald-300' : 'text-amber-300'}>
                        {p.checklistDone ? 'Completed' : 'In Progress'}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'workforce' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Workforce Management</h2>
              <form
                onSubmit={handleAddWorker}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
              >
                <input
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="Add team member name..."
                  className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <select
                  value={workerRole}
                  onChange={(e) => setWorkerRole(e.target.value as any)}
                  className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="Fitter">Fitter</option>
                  <option value="Welder">Welder</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Helper">Helper</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Member
                </button>
              </form>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Member</th>
                      <th className="py-2.5 px-3">Role / Team</th>
                      <th className="py-2.5 px-3">Site / Task</th>
                      <th className="py-2.5 px-3">Productivity</th>
                      <th className="py-2.5 px-3">Attendance</th>
                      <th className="py-2.5 px-3">Available</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.workers.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 px-3 font-semibold text-white">{w.name}</td>
                        <td className="py-2.5 px-3">
                          {w.role} • {w.team}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-cyan-300">{w.site}</span> — {w.taskAssigned}
                        </td>
                        <td className="py-2.5 px-3 font-mono">{w.productivityPct}%</td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'materials' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material Management</h2>
              <form
                onSubmit={handleMaterialRequest}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <select
                  value={matReqProject}
                  onChange={(e) => setMatReqProject(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  {visibleProjects.map((p) => (
                    <option key={p.id} value={p.code}>
                      {p.code}
                    </option>
                  ))}
                </select>
                <input
                  value={matReqItem}
                  onChange={(e) => setMatReqItem(e.target.value)}
                  placeholder="Request additional material..."
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <input
                  value={matReqQty}
                  onChange={(e) => setMatReqQty(e.target.value)}
                  placeholder="Qty"
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                >
                  + Request Material
                </button>
              </form>
              <div className="space-y-3 text-xs">
                {state.materials.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {m.item} <span className="font-mono text-cyan-300">({m.projectCode})</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Spec: {m.spec} • Allocated: {m.qtyAllocated} • Used: {m.qtyUsed}
                        {m.issueNote && ` • ${m.issueNote}`}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300">
                        {m.deliveryStatus}
                      </span>
                      {m.deliveryStatus === 'Delivered' && (
                        <>
                          <button
                            onClick={() => handleMaterialAction(m.id, 'Receipt Confirmed', 'Verified on site')}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                          >
                            Confirm Receipt
                          </button>
                          <button
                            onClick={() => handleMaterialAction(m.id, 'Damaged', 'Damage reported on arrival')}
                            className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold"
                          >
                            Report Damage
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'evidence' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Work Progress & Evidence</h2>
              <form
                onSubmit={handleSubmitEvidence}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <select
                  value={evProject}
                  onChange={(e) => setEvProject(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  {visibleProjects.map((p) => (
                    <option key={p.id} value={p.code}>
                      {p.code}
                    </option>
                  ))}
                </select>
                <input
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="Submission title..."
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <input
                  value={evDesc}
                  onChange={(e) => setEvDesc(e.target.value)}
                  placeholder="Work remarks..."
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                >
                  Submit Evidence
                </button>
              </form>
              {(() => {
                const pickedProj =
                  visibleProjects.find((p) => p.code === evProject) || visibleProjects[0];
                return (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                    <MediaProofUploader
                      uploaderBadge="SC-01"
                      uploaderName={state.company.name || 'Subcontractor Crew'}
                      defaultCategory="installation-during"
                      allowedCategories={[
                        'installation-before',
                        'installation-during',
                        'installation-after',
                        'equipment-qr',
                      ]}
                      schoolCode={pickedProj?.code || evProject || 'SUB-SITE'}
                      schoolName={pickedProj?.schoolName || evProject || 'Assigned School'}
                      projectCode={pickedProj?.code || evProject}
                      compact
                      onUploaded={(item) => {
                        setEvTitle((prev) => prev || item.title);
                        setEvDesc((prev) => prev || item.notes);
                        showMsg(
                          'ok',
                          `Geo-tagged installation proof (${item.checksum}) uploaded for ${item.schoolName}.`
                        );
                      }}
                    />
                    <ProofGalleryPanel
                      roleBadge="SC-01"
                      categoryFilter={[
                        'installation-before',
                        'installation-during',
                        'installation-after',
                        'equipment-qr',
                      ]}
                      title="Subcontractor Geo-Tagged Photo Evidence (F.47–F.50)"
                      emptyMessage="No geo-tagged installation photos uploaded yet. Capture Before/During/After photos on the left to sync with Main Contractor & Government Proof Dossier."
                      allowDelete
                      columns={1}
                      onSyncComplete={(n) => showMsg('ok', `Synced ${n} offline subcontractor proof(s).`)}
                    />
                  </div>
                );
              })()}
              <div className="space-y-3 text-xs">
                {state.submissions.map((s) => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{s.title}</div>
                        <div className="text-[11px] text-slate-400">
                          <span className="font-mono text-cyan-300">{s.projectCode}</span> •{' '}
                          {s.photoCount} photos • {s.docName} • {s.submittedAt}
                        </div>
                      </div>
                      <span
                        className={`h-fit text-[10px] font-bold px-2 py-0.5 rounded ${
                          s.status === 'Approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : s.status === 'Rejected'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="text-slate-300">{s.description}</p>
                    {s.remark && (
                      <div className="p-2 rounded bg-slate-800/70 text-[11px] text-amber-200">
                        <strong>Remark:</strong> {s.remark}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {s.status === 'Rejected' && (
                        <button
                          onClick={() => handleResubmitEvidence(s.id)}
                          className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                        >
                          Resubmit Corrected Evidence
                        </button>
                      )}
                      {s.status === 'Pending' && (
                        <button
                          onClick={() => handleTrySelfApprove(s.id)}
                          className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold inline-flex items-center gap-1"
                        >
                          <Lock className="w-3 h-3 text-cyan-400" /> Verify (MC Only)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'quality' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Quality & Inspection</h2>
              <div className="space-y-3 text-xs">
                {state.quality.map((q) => (
                  <div key={q.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-mono text-cyan-300 font-bold">{q.projectCode}</span> •{' '}
                        <strong className="text-white">{q.checklist}</strong>
                        <div className="text-[11px] text-slate-400">
                          Schedule: {q.scheduleDate} • Observation: {q.observation}
                        </div>
                      </div>
                      <span className="h-fit text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                        {q.clearanceStatus}
                      </span>
                    </div>
                    {q.defect && (
                      <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-200 flex flex-wrap justify-between items-center gap-2">
                        <span>
                          <strong>Defect:</strong> {q.defect} — {q.caRequest} ({q.caStatus})
                        </span>
                        {q.caStatus === 'Open' && (
                          <button
                            onClick={() => handleSubmitDefectCorrection(q.id)}
                            className="px-2.5 py-1 rounded bg-cyan-600 text-white font-bold"
                          >
                            Submit Correction
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'issues' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Issue & Support Management</h2>
              <form
                onSubmit={handleReportIssue}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <select
                  value={issueProject}
                  onChange={(e) => setIssueProject(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  {visibleProjects.map((p) => (
                    <option key={p.id} value={p.code}>
                      {p.code}
                    </option>
                  ))}
                </select>
                <select
                  value={issueCat}
                  onChange={(e) => setIssueCat(e.target.value as any)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="Site">Site Issue</option>
                  <option value="Technical">Technical</option>
                  <option value="Material">Material Shortage</option>
                  <option value="Workforce">Workforce</option>
                  <option value="Delay">Delay</option>
                </select>
                <input
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder="Describe issue..."
                  className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                >
                  Report Issue
                </button>
              </form>
              <div className="space-y-3 text-xs">
                {state.issues.map((iss) => (
                  <div key={iss.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <div className="font-bold text-white">
                        <span className="font-mono text-cyan-300">{iss.projectCode}</span> • {iss.title}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        {iss.category} • {iss.status}
                      </span>
                    </div>
                    <p className="text-slate-300">{iss.description}</p>
                    {iss.mcResponse && (
                      <div className="p-2 rounded bg-cyan-950/30 border border-cyan-500/20 text-cyan-200">
                        <strong>Main Contractor Response:</strong> {iss.mcResponse}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'documents' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                Documents ({visibleDocs.length} visible)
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
                        <td className="py-2.5 px-3 font-mono text-cyan-300">{d.code}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">{d.title}</td>
                        <td className="py-2.5 px-3">{d.category}</td>
                        <td className="py-2.5 px-3 font-mono">{d.projectCode}</td>
                        <td className="py-2.5 px-3 font-mono">{d.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-lg font-bold text-white">Reports</h2>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 inline-flex items-center gap-1.5 border border-slate-700"
                >
                  <Printer className="w-3.5 h-3.5" /> Export PDF / Print
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  'Daily Work Progress Report',
                  'Task Completion Report',
                  'School-wise Work Report',
                  'Workforce Attendance Report',
                  'Material Utilisation Report',
                  'Installation Progress Report',
                  'Quality Inspection Report',
                ].map((name) => (
                  <div
                    key={name}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">{name}</div>
                      <div className="text-[10px] text-slate-400">
                        Scope: {visibleProjects.length} assigned projects
                      </div>
                    </div>
                    <button
                      onClick={() => handleExportReport(name)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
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
                  className="text-xs text-cyan-400 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              {state.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border text-xs flex justify-between gap-3 ${
                    n.read ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-900 border-cyan-500/40 text-white'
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

          {section === 'billing' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Billing & Payment Tracking</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Invoice / WO</th>
                      <th className="py-2.5 px-3">Project</th>
                      <th className="py-2.5 px-3">Milestone</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2.5 px-3">
                          <div className="font-mono text-cyan-300 font-bold">{inv.id}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{inv.workOrderNo}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono">{inv.projectCode}</td>
                        <td className="py-2.5 px-3 text-white">{inv.milestone}</td>
                        <td className="py-2.5 px-3 font-mono">
                          {perms.additional.viewContractFinancials
                            ? `₹${inv.amountINR.toLocaleString()}`
                            : 'Restricted'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              inv.status === 'Paid'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : inv.status === 'Submitted'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {inv.status === 'Draft' ? (
                            <button
                              onClick={() => handleSubmitInvoice(inv.id)}
                              className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                            >
                              Submit Invoice
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-500">
                              {inv.paidDate ? `Paid ${inv.paidDate}` : 'Locked'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'maintenance' && (
            <SharedMaintenanceModule role="subcontractor" actorName="Madurai Steel & Solar (Sub)" />
          )}

          {section === 'profile' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">Subcontractor Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Company</span>
                  <strong className="text-white">{state.company.name}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Registration No</span>
                  <strong className="font-mono text-cyan-300">{state.company.regNo}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Representative</span>
                  <strong className="text-white">{state.company.representative}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/60">
                  <span className="text-slate-400 text-[10px] block">Assigned Main Contractor</span>
                  <strong className="text-white">{state.company.mainContractor}</strong>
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
                          company: { ...prev.company, language: e.target.value as 'en' | 'ta' | 'te' },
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
                      className="accent-cyan-500"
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
