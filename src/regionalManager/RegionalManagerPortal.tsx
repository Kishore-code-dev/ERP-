import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  LayoutDashboard,
  FolderKanban,
  Map,
  School,
  Building2,
  Wrench,
  Users,
  CheckSquare,
  Truck,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  Bell,
  UserCircle,
  Wallet,
  Cog,
  Receipt,
  FileSpreadsheet,
  Landmark,
  PieChart,
  GitBranch,
  KeyRound,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Lock,
  Download,
  Printer,
  Send,
  Copy,
} from 'lucide-react';
import {
  ExpenseCategory,
  ExpenseWorkflowStatus,
  RmApprovalItem,
  RmPermissionConfig,
  RmSection,
  RmState,
} from './types';
import { INITIAL_RM_STATE } from './seedData';
import {
  RM_STATE_STORAGE_KEY,
  buildRmReportCsv,
  canApproveOperationalItem,
  canForwardToGovt,
  canVerifyRegionalSubmission,
  computeFinancialSummary,
  detectDuplicateBills,
  filterRmProjects,
  loadRmPermissions,
} from './logic';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

const fmtINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const statusBadge = (s: ExpenseWorkflowStatus) => {
  if (s === 'Paid' || s === 'Govt Approved') return 'bg-emerald-500/20 text-emerald-300';
  if (s === 'Rejected' || s === 'Govt Rejected') return 'bg-rose-500/20 text-rose-300';
  if (s === 'Govt Partially Approved' || s === 'Clarification Req.') return 'bg-amber-500/20 text-amber-300';
  if (s === 'Forwarded to Govt' || s === 'Finance Processing') return 'bg-blue-500/20 text-blue-300';
  return 'bg-violet-500/20 text-violet-300';
};

export const RegionalManagerPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<RmState>(() => {
    try {
      const saved = localStorage.getItem(RM_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_RM_STATE;
  });

  const [perms, setPerms] = useState<RmPermissionConfig>(() => loadRmPermissions());
  const [section, setSection] = useState<RmSection>('dashboard');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [remarkMap, setRemarkMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(RM_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Refresh live Super Admin permissions on section switch
  useEffect(() => {
    setPerms(loadRmPermissions());
  }, [section]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const visibleProjects = filterRmProjects(state.projects, perms);
  const visibleDistricts = state.districts.filter(
    (d) => perms.additional.accessOutsideZones || perms.assignedZones.includes(d.zone)
  );
  const activeCount = visibleProjects.filter((p) => p.status === 'Active').length;
  const completedCount = visibleProjects.filter((p) => p.status === 'Completed').length;
  const awaitingCount = visibleProjects.filter((p) => p.status === 'Awaiting Approval').length;
  const delayedCount = visibleProjects.filter((p) => p.status === 'Delayed').length;
  const pendingOpApprovals = state.approvals.filter((a) => a.status === 'Pending').length;
  const avgProgress =
    visibleProjects.length > 0
      ? Math.round(visibleProjects.reduce((acc, p) => acc + p.progressPct, 0) / visibleProjects.length)
      : 0;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;
  const duplicateBillIds = detectDuplicateBills(state.bills);
  const finSummary = computeFinancialSummary(state.expenses, state.bills);

  const appendAudit = (entity: string, action: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    return { id: `RMA-${Date.now()}`, entity, action, actor: state.profile.name, time: now };
  };

  const handleOpDecision = (item: RmApprovalItem, decision: 'Approved' | 'Rejected' | 'Clarification Req.') => {
    const check = canApproveOperationalItem(item, state.profile.name, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Blocked by policy.');
      return;
    }
    if (decision === 'Rejected' && !perms.actions.reject) {
      showMsg('err', 'Reject permission is disabled by Super Admin.');
      return;
    }
    const remark = (remarkMap[item.id] || '').trim() || `${decision} by Regional Manager`;
    setState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) => (a.id === item.id ? { ...a, status: decision, remark } : a)),
      auditHistory: [appendAudit(`${item.projectCode} (${item.type})`, `${decision}: ${remark}`), ...prev.auditHistory],
    }));
    showMsg('ok', `${item.projectCode} marked ${decision}.`);
  };

  const handleExpenseDecision = (
    expId: string,
    nextStatus: ExpenseWorkflowStatus,
    actionLabel: string
  ) => {
    const exp = state.expenses.find((e) => e.id === expId);
    if (!exp) return;
    const isGovtLocked = ['Govt Approved', 'Govt Partially Approved', 'Paid', 'Finance Processing'].includes(exp.status);
    if (nextStatus === 'Forwarded to Govt' && !canForwardToGovt(perms)) {
      showMsg('err', 'Forwarding to Government Authority is restricted by Super Admin.');
      return;
    }
    if (nextStatus === 'Rejected' && !perms.financial.rejectSubmissions) {
      showMsg('err', 'Reject financial submissions is disabled by Super Admin.');
      return;
    }
    const check = canVerifyRegionalSubmission(exp.submittedBy, state.profile.name, isGovtLocked, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action blocked.');
      return;
    }
    const remark = (remarkMap[expId] || '').trim() || actionLabel;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === expId ? { ...e, status: nextStatus, remark } : e)),
      auditHistory: [appendAudit(`${expId} (${exp.projectCode})`, `${actionLabel}: ${remark}`), ...prev.auditHistory],
    }));
    showMsg('ok', `${expId} updated to ${nextStatus}.`);
  };

  const handleBillDecision = (
    billId: string,
    nextStatus: ExpenseWorkflowStatus,
    actionLabel: string
  ) => {
    const bill = state.bills.find((b) => b.id === billId);
    if (!bill) return;
    const isGovtLocked = ['Govt Approved', 'Paid', 'Finance Processing'].includes(bill.status);
    if (nextStatus === 'Forwarded to Govt' && !canForwardToGovt(perms)) {
      showMsg('err', 'Forwarding bills to Government Authority is restricted by Super Admin.');
      return;
    }
    const check = canVerifyRegionalSubmission(bill.submittedBy, state.profile.name, isGovtLocked, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action blocked.');
      return;
    }
    const remark = (remarkMap[billId] || '').trim() || actionLabel;
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === billId ? { ...b, status: nextStatus, remark } : b)),
      auditHistory: [appendAudit(`${billId} (${bill.projectCode})`, `${actionLabel}: ${remark}`), ...prev.auditHistory],
    }));
    showMsg('ok', `Bill ${billId} updated to ${nextStatus}.`);
  };

  const handleEscalateIssue = (issueId: string) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) => (i.id === issueId ? { ...i, escalated: true } : i)),
      auditHistory: [appendAudit(issueId, 'Escalated unresolved issue'), ...prev.auditHistory],
    }));
    showMsg('ok', 'Issue escalated and recorded in audit trail.');
  };

  const handleExportReport = (name: string, includeFin: boolean) => {
    if (!perms.actions.export || (includeFin && !perms.financial.exportFinancialReports)) {
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildRmReportCsv(visibleProjects, includeFin && perms.financial.viewFinancialRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', `Exported ${name} (Excel/CSV).`);
  };

  const opsNav: { id: RmSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: '1. Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'projects', label: '2. Regional Projects', icon: <FolderKanban className="w-3.5 h-3.5" /> },
    { id: 'districts', label: '3. Districts', icon: <Map className="w-3.5 h-3.5" /> },
    { id: 'schools', label: '4. Schools & Plants', icon: <School className="w-3.5 h-3.5" /> },
    { id: 'contractors', label: '5. Main Contractors', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'subcontractors', label: '6. Subcontractors', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'workforce', label: '7. Workforce', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'approvals', label: '8. Execution & Approval', icon: <CheckSquare className="w-3.5 h-3.5" />, badge: pendingOpApprovals },
    { id: 'materials', label: '9. Materials & Logistics', icon: <Truck className="w-3.5 h-3.5" /> },
    { id: 'quality', label: '10. Quality & Compliance', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'issues', label: '11. Issues & Escalation', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    { id: 'reports', label: '12. Reports & Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'notifications', label: '13. Comms & Alerts', icon: <Bell className="w-3.5 h-3.5" />, badge: unreadNotifs },
    { id: 'maintenance', label: '15. Maintenance', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'profile', label: '14. User Profile', icon: <UserCircle className="w-3.5 h-3.5" /> },
  ];

  const finNav: { id: RmSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'labour-costs', label: '15. Labour Costs', icon: <Wallet className="w-3.5 h-3.5" /> },
    { id: 'spare-parts', label: '16. Spare Parts Costs', icon: <Cog className="w-3.5 h-3.5" /> },
    { id: 'other-expenses', label: '17. Other Expenses', icon: <Receipt className="w-3.5 h-3.5" /> },
    { id: 'billing', label: '18. Contractor Billing', icon: <FileSpreadsheet className="w-3.5 h-3.5" />, badge: duplicateBillIds.size || undefined },
    { id: 'govt-approvals', label: '19. Govt Approval Track', icon: <Landmark className="w-3.5 h-3.5" /> },
    { id: 'financial-dashboard', label: '20. Financial Dashboard', icon: <PieChart className="w-3.5 h-3.5" /> },
    { id: 'workflow', label: '21. Approval Workflow', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'financial-permissions', label: '22. Financial Perms', icon: <KeyRound className="w-3.5 h-3.5" /> },
  ];

  const renderExpenseTable = (category: ExpenseCategory, title: string) => {
    if (!perms.financial.viewFinancialRecords) {
      return (
        <div className="p-5 rounded-xl bg-slate-900 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
          <Lock className="w-4 h-4 text-rose-400" />
          Financial records access is restricted by Super Admin.
        </div>
      );
    }
    const rows = state.expenses.filter((e) => e.category === category);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-lg font-bold text-white">{title} ({rows.length})</h2>
          <button
            onClick={() => handleExportReport(title, true)}
            className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs text-white font-semibold inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
        <div className="space-y-3 text-xs">
          {rows.map((e) => {
            const overBudget = e.requestedINR > e.budgetINR;
            return (
              <div key={e.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">
                      <span className="font-mono text-violet-300">{e.id}</span> • {e.subType} ({e.projectCode} • {e.district})
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {e.description} • Doc: <span className="font-mono">{e.docRef}</span>
                    </div>
                  </div>
                  <span className={`h-fit text-[10px] font-bold px-2.5 py-0.5 rounded ${statusBadge(e.status)}`}>
                    {e.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-[11px] font-mono">
                  <span>Budget: <strong className="text-slate-200">{fmtINR(e.budgetINR)}</strong></span>
                  <span>
                    Requested:{' '}
                    <strong className={overBudget ? 'text-rose-300' : 'text-violet-300'}>
                      {fmtINR(e.requestedINR)} {overBudget ? '(Over Budget)' : ''}
                    </strong>
                  </span>
                  {typeof e.approvedINR === 'number' && (
                    <span>Govt Approved: <strong className="text-emerald-300">{fmtINR(e.approvedINR)}</strong></span>
                  )}
                </div>
                {e.remark && (
                  <div className="p-2 rounded bg-slate-800/60 text-[11px] text-slate-300">{e.remark}</div>
                )}
                {e.status === 'Pending Regional' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      value={remarkMap[e.id] || ''}
                      onChange={(ev) => setRemarkMap({ ...remarkMap, [e.id]: ev.target.value })}
                      placeholder="Verification remarks..."
                      className="flex-1 min-w-[200px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
                    />
                    <button
                      onClick={() => handleExpenseDecision(e.id, 'Forwarded to Govt', 'Verified & Forwarded to Govt')}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" /> Verify & Forward to Govt
                    </button>
                    <button
                      onClick={() => handleExpenseDecision(e.id, 'Clarification Req.', 'Clarification requested')}
                      className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold"
                    >
                      Clarify
                    </button>
                    <button
                      onClick={() => handleExpenseDecision(e.id, 'Rejected', 'Rejected by Regional Manager')}
                      className="px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-bold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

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
              <Map className="w-4 h-4 text-[#f6d48f]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                <span className="truncate">Regional Manager Portal</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                  RM-01
                </span>
              </div>
              <div className="text-[10px] text-[#cdc3b6] truncate">
                {state.profile.name} • Zones: {perms.additional.accessOutsideZones ? 'All Zones (Admin Grant)' : perms.assignedZones.join(', ')}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> No self-approval • Govt locked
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
        <div className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${feedback.type === 'err' ? 'bg-rose-500/15 border-rose-500/30 text-rose-200' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'}`}>
          {feedback.type === 'err' ? <AlertTriangle className="w-4 h-4 text-rose-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar / Horizontal Pill Strip */}
        <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[22px] lg:rounded-[26px] p-3 lg:p-3.5 h-fit lg:sticky lg:top-24">
          <div className="px-2.5 lg:px-3 py-1.5 lg:py-2 mb-2 border-b border-white/14 flex items-center justify-between lg:block">
            <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">REGIONAL MANAGER</div>
            <div className="text-[10px] text-[#cdc3b6]">22 Modules · Ops + Finance</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Regional Manager Sidebar"
            navClassName="flex lg:flex-col gap-1.5 lg:gap-3 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1"
          >
            <div className="contents lg:block">
              <div className="hidden lg:block px-2 pb-1 text-[9px] uppercase font-bold tracking-wider text-[#b9ae9e]">Operations (1–14)</div>
              <div className="contents lg:block lg:space-y-0.5">
                {opsNav.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSection(item.id)}
                    className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11px] whitespace-nowrap transition-all ${
                      section === item.id
                        ? 'lg-primary-btn font-semibold'
                        : 'text-[#dfd7ce] font-medium bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">{item.icon}<span className="truncate">{item.label}</span></span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${section === item.id ? 'bg-black/15 text-[#1b1409]' : 'bg-[#ff9b82]/20 text-[#ffc1b0]'}`}>{item.badge}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="contents lg:block lg:pt-2 lg:border-t lg:border-white/14">
              <div className="hidden lg:block px-2 pb-1 text-[9px] uppercase font-bold tracking-wider text-[#f6d48f]">Financial & Govt (15–22)</div>
              <div className="contents lg:block lg:space-y-0.5">
                {finNav.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSection(item.id)}
                    className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11px] whitespace-nowrap transition-all ${
                      section === item.id
                        ? 'lg-primary-btn font-semibold'
                        : 'text-[#dfd7ce] font-medium bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">{item.icon}<span className="truncate">{item.label}</span></span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${section === item.id ? 'bg-black/15 text-[#1b1409]' : 'bg-[#f3cd82]/20 text-[#f6d48f]'}`}>{item.badge}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </ModuleScrollStrip>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {section === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Districts / Schools</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{visibleDistricts.length} / {visibleProjects.length}</div>
                  <div className="text-[10px] text-[#b9ae9e]">{visibleProjects.length} solar projects</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Active / Done / Wait</div>
                  <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{activeCount} / {completedCount} / {awaitingCount}</div>
                  <div className="text-[10px] text-[#ffb09b]">{delayedCount} delayed</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Overall Progress</div>
                  <div className="text-2xl font-bold font-mono text-[#8ec6ff] mt-1">{avgProgress}%</div>
                  <div className="text-[10px] text-[#b9ae9e]">{pendingOpApprovals} approvals waiting</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Pending Regional Bills</div>
                  <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{fmtINR(finSummary.pendingRegional)}</div>
                  <div className="text-[10px] text-[#ffb09b]">{duplicateBillIds.size} dup alert(s)</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="p-5 rounded-[24px] lg-glass space-y-3">
                  <h3 className="text-sm font-bold text-white">District-wise Project Performance</h3>
                  {visibleDistricts.map((d) => (
                    <div key={d.id} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[#ebe5dc]">{d.name} ({d.manager})</span>
                        <span className="font-mono text-[#f6d48f]">{d.progressPct}% • {d.workforce} crew</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#f3cd82] to-[#c99748]" style={{ width: `${d.progressPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-5 rounded-[24px] lg-glass space-y-2.5">
                  <h3 className="text-sm font-bold text-white">Critical Alerts & Regional Activities</h3>
                  {state.notifications.map((n) => (
                    <div key={n.id} className={`p-3 rounded-2xl lg-tile ${n.read ? 'opacity-70' : 'border-[#f3cd82]/35'}`}>
                      <div className="flex justify-between gap-2"><strong className="text-white">{n.title}</strong><span className="text-[10px] font-mono text-[#b9ae9e] shrink-0">{n.time}</span></div>
                      <div className="text-[11px] text-[#cdc3b6] mt-0.5">{n.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Regional Project Management ({visibleProjects.length} in scope)</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Project / School</th>
                      <th className="py-2.5 px-3">District / Zone</th>
                      <th className="py-2.5 px-3">Contractor</th>
                      <th className="py-2.5 px-3">Progress</th>
                      <th className="py-2.5 px-3">Dependencies</th>
                      <th className="py-2.5 px-3">Govt Lock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {visibleProjects.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 px-3"><div className="font-semibold text-white">{p.schoolName}</div><div className="text-[10px] font-mono text-violet-300">{p.code} • {p.capacityKw} kWp</div></td>
                        <td className="py-2.5 px-3"><div>{p.district}</div><div className="text-[10px] text-slate-400">{p.zone}</div></td>
                        <td className="py-2.5 px-3"><div>{p.contractor}</div><div className="text-[10px] text-slate-400">Sub: {p.subcontractor}</div></td>
                        <td className="py-2.5 px-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded ${p.status === 'Delayed' ? 'bg-rose-500/20 text-rose-300' : p.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-violet-500/20 text-violet-300'}`}>{p.status} ({p.progressPct}%)</span></td>
                        <td className="py-2.5 px-3 text-[11px]">{p.dependencies}</td>
                        <td className="py-2.5 px-3">{p.govtApproved ? <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-bold"><Lock className="w-3 h-3" /> Locked</span> : <span className="text-[10px] text-slate-500">Open</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'districts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {visibleDistricts.map((d) => (
                <div key={d.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between"><div className="font-bold text-white text-sm">{d.name} District</div><span className="font-mono text-violet-300 font-bold">{d.progressPct}%</span></div>
                  <div className="text-slate-400">{d.zone} • District Manager: <strong className="text-slate-200">{d.manager}</strong></div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                    <div>Schools/Projects: <strong>{d.schools} / {d.projects}</strong></div>
                    <div>Workforce: <strong>{d.workforce}</strong></div>
                    <div>Pending Approvals: <strong className="text-amber-300">{d.pendingApprovals}</strong></div>
                    <div>Open Issues: <strong className={d.issuesOpen > 0 ? 'text-rose-300' : 'text-emerald-300'}>{d.issuesOpen}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'schools' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {visibleProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between"><div className="font-bold text-white">{p.schoolName}</div><span className="font-mono text-emerald-400 font-bold">{p.capacityKw} kWp</span></div>
                  <div className="text-slate-400">{p.district} • {p.photoCount} site photos • Commissioning: <strong>{p.commissioning}</strong> • Handover: <strong>{p.handover}</strong></div>
                  <div className="flex flex-wrap gap-1.5">{p.milestones.map((m, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{m}</span>)}</div>
                </div>
              ))}
            </div>
          )}

          {section === 'contractors' && (
            <div className="space-y-3 text-xs">
              {state.contractors.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between"><div className="font-bold text-white text-sm">{c.name}</div><span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{c.compliance}</span></div>
                  <div className="text-slate-400">{c.contact} • Districts: {c.districts.join(', ')} • Workforce: {c.workforce}</div>
                  <div>Projects: <strong className="font-mono text-violet-300">{c.projects.join(', ')}</strong> • Progress: <strong>{c.progressPct}%</strong> • Subs: {c.subcontractors.join(', ')}</div>
                </div>
              ))}
            </div>
          )}

          {section === 'subcontractors' && (
            <div className="space-y-3 text-xs">
              {state.subcontractors.map((s) => (
                <div key={s.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="font-bold text-white text-sm">{s.name}</div>
                    <div className="text-slate-400">Under: {s.mainContractor} • {s.activity} • Projects: {s.projects.join(', ')}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-violet-300 font-bold">{s.progressPct}% • {s.workforce} crew</div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.qaStatus === 'Cleared' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{s.qaStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'workforce' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {visibleDistricts.map((d) => (
                <div key={d.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="font-bold text-white">{d.name}</div>
                  <div className="text-2xl font-mono font-bold text-violet-400">{d.workforce} crew</div>
                  <div className="text-slate-400">Manager: {d.manager} • Progress: {d.progressPct}%</div>
                </div>
              ))}
            </div>
          )}

          {section === 'approvals' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-lg font-bold text-white">Project Execution & Approval Queue</h2>
              {state.approvals.map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-bold text-white">{a.title}</div>
                      <div className="text-slate-400"><span className="font-mono text-violet-300">{a.projectCode}</span> • {a.district} • {a.type} • By {a.submittedBy}</div>
                    </div>
                    <span className={`h-fit text-[10px] font-bold px-2 py-0.5 rounded ${a.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-300' : a.status === 'Rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>{a.status}</span>
                  </div>
                  {a.govtLocked ? (
                    <div className="text-[11px] text-emerald-300 flex items-center gap-1"><Lock className="w-3 h-3" /> Locked after Government acceptance.</div>
                  ) : a.status === 'Pending' ? (
                    <div className="flex flex-wrap gap-2">
                      <input value={remarkMap[a.id] || ''} onChange={(e) => setRemarkMap({ ...remarkMap, [a.id]: e.target.value })} placeholder="Add approval remarks..." className="flex-1 min-w-[180px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white" />
                      <button onClick={() => handleOpDecision(a, 'Approved')} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Approve</button>
                      <button onClick={() => handleOpDecision(a, 'Clarification Req.')} className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold">Request Fix</button>
                      <button onClick={() => handleOpDecision(a, 'Rejected')} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Reject</button>
                    </div>
                  ) : a.remark && <div className="text-slate-300">Remark: {a.remark}</div>}
                </div>
              ))}
            </div>
          )}

          {section === 'materials' && (
            <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                  <tr><th className="py-2.5 px-3">District</th><th className="py-2.5 px-3">Material</th><th className="py-2.5 px-3">Required / Avail</th><th className="py-2.5 px-3">Utilisation</th><th className="py-2.5 px-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {state.materials.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3">{m.district}</td>
                      <td className="py-2.5 px-3 text-white font-semibold">{m.item}</td>
                      <td className="py-2.5 px-3 font-mono">{m.required} / {m.available}</td>
                      <td className="py-2.5 px-3 font-mono">{m.utilisationPct}%</td>
                      <td className="py-2.5 px-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded ${m.dispatchStatus === 'Shortage' || m.dispatchStatus === 'Delayed' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{m.dispatchStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'quality' && (
            <div className="space-y-3 text-xs">
              {state.quality.map((q) => (
                <div key={q.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="font-bold text-white"><span className="font-mono text-violet-300">{q.projectCode}</span> ({q.district})</div>
                    <div className="text-slate-300">{q.detail}</div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${q.status === 'Cleared' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>{q.status} • CA: {q.caStatus}</span>
                    <div className="text-[10px] font-mono text-slate-400 mt-1">Commissioning: {q.commissioningPct}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'issues' && (
            <div className="space-y-3 text-xs">
              {state.issues.map((i) => (
                <div key={i.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="font-bold text-white"><span className="font-mono text-violet-300">{i.projectCode}</span> • {i.title}</div>
                    <div className="text-slate-400">{i.district} • Source: {i.source} • Assignee: {i.assignee}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${i.escalated ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>{i.escalated ? 'Escalated' : i.status}</span>
                    {!i.escalated && (
                      <button onClick={() => handleEscalateIssue(i.id)} className="px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-bold">Escalate</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white">Reports & Analytics</h2>
                <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200 border border-slate-700 inline-flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Print / PDF</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { name: 'Regional Project Progress Report', fin: false },
                  { name: 'District-wise Performance Report', fin: false },
                  { name: 'Contractor & Subcontractor Report', fin: false },
                  { name: 'Workforce Productivity Report', fin: false },
                  { name: 'Material Utilisation Report', fin: false },
                  { name: 'Quality & Compliance Report', fin: false },
                  { name: 'Budget vs Actual Expenditure Report', fin: true },
                  { name: 'Govt Approved Expenditure Report', fin: true },
                ].map((r) => (
                  <div key={r.name} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <div className="font-bold text-white">{r.name}</div>
                    <button onClick={() => handleExportReport(r.name, r.fin)} className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Excel/CSV</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between"><h2 className="text-lg font-bold text-white">Communication & Notifications</h2><button onClick={() => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))} className="text-violet-400 hover:underline">Mark all read</button></div>
              {state.notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl border flex justify-between ${n.read ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-900 border-violet-500/40 text-white'}`}>
                  <div><div className="font-bold">{n.title}</div><div className="text-[11px] text-slate-400">{n.detail}</div></div>
                  <span className="font-mono text-[10px] text-slate-500">{n.time}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'maintenance' && (
            <SharedMaintenanceModule role="regional-manager" actorName="Regional Manager" />
          )}

          {section === 'profile' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">Regional Manager Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Name</span><strong className="text-white">{state.profile.name}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Designation</span><strong className="text-white">{state.profile.designation}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Assigned Zones</span><strong className="text-violet-300">{perms.assignedZones.join(', ')}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Assigned Districts</span><strong className="text-white">{perms.assignedDistricts.join(', ')}</strong></div>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-800">
                <select value={state.profile.language} onChange={(e) => setState((prev) => ({ ...prev, profile: { ...prev.profile, language: e.target.value as any } }))} className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white">
                  <option value="en">English</option><option value="ta">Tamil (தமிழ்)</option><option value="te">Telugu (తెలుగు)</option>
                </select>
                {onSignOut && <button onClick={onSignOut} className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 text-white font-bold">Sign Out</button>}
              </div>
            </div>
          )}

          {section === 'labour-costs' && renderExpenseTable('Labour', 'Labour & Workforce Cost Management')}
          {section === 'spare-parts' && renderExpenseTable('Spare Parts', 'Spare Parts & Material Cost Management')}
          {section === 'other-expenses' && renderExpenseTable('Other', 'Other Project Expenses')}

          {section === 'billing' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Contractor & Subcontractor Billing</h2>
              {!perms.financial.viewInvoices ? (
                <div className="p-5 rounded-xl bg-slate-900 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2"><Lock className="w-4 h-4 text-rose-400" /> Invoice viewing is restricted by Super Admin.</div>
              ) : (
                <div className="space-y-3 text-xs">
                  {state.bills.map((b) => {
                    const isDup = duplicateBillIds.has(b.id);
                    return (
                      <div key={b.id} className={`p-4 rounded-xl bg-slate-900 border space-y-2 ${isDup ? 'border-rose-500/60' : 'border-slate-800'}`}>
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <div className="font-bold text-white flex items-center gap-2">
                              <span className="font-mono text-violet-300">{b.id}</span>
                              <span>{b.vendorName} ({b.vendorType})</span>
                              {isDup && <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300"><Copy className="w-3 h-3" /> Possible Duplicate</span>}
                            </div>
                            <div className="text-slate-400">{b.projectCode} • {b.milestone} • MC Verified: {b.mcVerified ? 'Yes' : 'No'} • Work Verified: {b.workVerified ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-bold text-white">{fmtINR(b.amountINR)}</div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge(b.status)}`}>{b.status}</span>
                          </div>
                        </div>
                        {b.status === 'Pending Regional' && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button onClick={() => handleBillDecision(b.id, 'Forwarded to Govt', 'Verified & Forwarded to Govt')} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1"><Send className="w-3 h-3" /> Verify & Forward</button>
                            <button onClick={() => handleBillDecision(b.id, 'Clarification Req.', 'Clarification requested')} className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold">Clarify</button>
                            <button onClick={() => handleBillDecision(b.id, 'Rejected', 'Rejected by Regional Manager')} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold">Reject</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {section === 'govt-approvals' && (
            <div className="space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">Government Approval Tracking</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr><th className="py-2.5 px-3">Ref</th><th className="py-2.5 px-3">Project / Category</th><th className="py-2.5 px-3">Requested</th><th className="py-2.5 px-3">Approved</th><th className="py-2.5 px-3">Status</th><th className="py-2.5 px-3">Remarks</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.expenses.filter((e) => e.status !== 'Pending Regional').map((e) => (
                      <tr key={e.id}>
                        <td className="py-2.5 px-3 font-mono text-violet-300">{e.id}</td>
                        <td className="py-2.5 px-3">{e.projectCode} • {e.category}</td>
                        <td className="py-2.5 px-3 font-mono">{fmtINR(e.requestedINR)}</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300">{e.approvedINR ? fmtINR(e.approvedINR) : '—'}</td>
                        <td className="py-2.5 px-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge(e.status)}`}>{e.status}</span></td>
                        <td className="py-2.5 px-3 text-[11px]">{e.remark || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'financial-dashboard' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Regional Financial Dashboard</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Total Submitted</div><div className="text-xl font-bold font-mono text-white mt-1">{fmtINR(finSummary.totalSubmitted)}</div></div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Pending Regional</div><div className="text-xl font-bold font-mono text-amber-400 mt-1">{fmtINR(finSummary.pendingRegional)}</div></div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Pending Govt</div><div className="text-xl font-bold font-mono text-blue-400 mt-1">{fmtINR(finSummary.pendingGovt)}</div></div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Govt Approved / Paid</div><div className="text-xl font-bold font-mono text-emerald-400 mt-1">{fmtINR(finSummary.govtApproved)}</div></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <h3 className="font-bold text-white">Expenditure Breakdown</h3>
                  <div className="flex justify-between"><span>Labour Expenditure</span><strong className="font-mono">{fmtINR(finSummary.labour)}</strong></div>
                  <div className="flex justify-between"><span>Spare Parts Expenditure</span><strong className="font-mono">{fmtINR(finSummary.spareParts)}</strong></div>
                  <div className="flex justify-between"><span>Other Project Expenses</span><strong className="font-mono">{fmtINR(finSummary.other)}</strong></div>
                  <div className="flex justify-between pt-2 border-t border-slate-800"><span>Main Contractor Billing</span><strong className="font-mono text-amber-300">{fmtINR(finSummary.mainContractorBills)}</strong></div>
                  <div className="flex justify-between"><span>Subcontractor Billing</span><strong className="font-mono text-cyan-300">{fmtINR(finSummary.subcontractorBills)}</strong></div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <h3 className="font-bold text-white">Budget vs Actual by Project</h3>
                  {visibleProjects.map((p) => {
                    const pct = Math.round((p.actualINR / p.budgetINR) * 100);
                    return (
                      <div key={p.id} className="space-y-1">
                        <div className="flex justify-between"><span>{p.code}</span><span className="font-mono">{fmtINR(p.actualINR)} / {fmtINR(p.budgetINR)} ({pct}%)</span></div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div className={`h-full ${pct > 95 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, pct)}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'workflow' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
              <h2 className="text-lg font-bold text-white">Financial Approval Workflow</h2>
              <div className="space-y-2">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Subcontractor Billing Flow</div>
                <div className="flex flex-wrap items-center gap-2">
                  {['Subcontractor Submission', 'Main Contractor Verification', 'Regional Manager Verification', 'Government Authority Approval', 'Finance Processing', 'Payment Completion'].map((step, i, arr) => (
                    <React.Fragment key={step}>
                      <span className={`px-3 py-2 rounded-lg border font-semibold ${step.includes('Regional') ? 'bg-violet-600/30 border-violet-500 text-violet-200' : 'bg-slate-800 border-slate-700 text-slate-200'}`}>{step}</span>
                      {i < arr.length - 1 && <span className="text-slate-500">→</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Main Contractor Billing Flow</div>
                <div className="flex flex-wrap items-center gap-2">
                  {['Main Contractor Submission', 'Regional Manager Verification', 'Government Authority Approval', 'Finance Processing', 'Payment Completion'].map((step, i, arr) => (
                    <React.Fragment key={step}>
                      <span className={`px-3 py-2 rounded-lg border font-semibold ${step.includes('Regional') ? 'bg-violet-600/30 border-violet-500 text-violet-200' : 'bg-slate-800 border-slate-700 text-slate-200'}`}>{step}</span>
                      {i < arr.length - 1 && <span className="text-slate-500">→</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-violet-400" /> Government Authority approval and Finance payment processing remain strictly separate stages.</p>
            </div>
          )}

          {section === 'financial-permissions' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <h2 className="text-lg font-bold text-white">Financial Permission Status (Managed by Super Admin)</h2>
              <p className="text-slate-400">Live snapshot of your 11 financial permissions configured in the ENIL Super Admin Portal.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {Object.entries(perms.financial).map(([k, v]) => (
                  <div key={k} className="p-2.5 rounded-lg bg-slate-800/60 flex justify-between items-center">
                    <span className="capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${v ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>{v ? 'Granted' : 'Restricted'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
