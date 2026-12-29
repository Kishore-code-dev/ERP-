import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  LayoutDashboard,
  FolderKanban,
  School,
  Building2,
  Wrench,
  Activity,
  ClipboardCheck,
  Users,
  Package,
  Wallet,
  Receipt,
  AlertTriangle,
  BarChart3,
  Bell,
  UserCircle,
  MapPin,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Send,
  Download,
  Printer,
} from 'lucide-react';
import {
  DmPermissionConfig,
  DmSection,
  DmState,
  DmVerifyStatus,
} from './types';
import { INITIAL_DM_STATE } from './seedData';
import {
  DM_STATE_STORAGE_KEY,
  buildDmReportCsv,
  canVerifyDistrictRecord,
  filterDmProjects,
  loadDmPermissions,
} from './logic';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

const fmtINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const verifyBadge = (s: DmVerifyStatus) => {
  if (s === 'Govt Approved' || s === 'RM Approved') return 'bg-emerald-500/20 text-emerald-300';
  if (s === 'Verified (Forwarded to RM)') return 'bg-sky-500/20 text-sky-300';
  if (s === 'Rejected') return 'bg-rose-500/20 text-rose-300';
  if (s === 'Clarification Req.') return 'bg-amber-500/20 text-amber-300';
  return 'bg-slate-700/80 text-slate-200';
};

export const DistrictManagerPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<DmState>(() => {
    try {
      const saved = localStorage.getItem(DM_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_DM_STATE;
  });

  const [perms, setPerms] = useState<DmPermissionConfig>(() => loadDmPermissions());
  const [section, setSection] = useState<DmSection>('dashboard');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [remarkMap, setRemarkMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(DM_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Refresh live Super Admin permissions on section switch
  useEffect(() => {
    setPerms(loadDmPermissions());
  }, [section]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const appendAudit = (entity: string, action: string) => ({
    id: `DMA-${Date.now()}`,
    entity,
    action,
    actor: state.profile.name,
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });

  const visibleProjects = filterDmProjects(state.projects, perms);
  const activeCount = visibleProjects.filter((p) => p.status === 'Active').length;
  const completedCount = visibleProjects.filter((p) => p.status === 'Completed').length;
  const awaitingCount = visibleProjects.filter((p) => p.status === 'Awaiting Verification').length;
  const delayedCount = visibleProjects.filter((p) => p.status === 'Delayed').length;
  const commissionedCount = visibleProjects.filter((p) => p.commissioning === 'Commissioned').length;
  const pendingInspections = state.inspections.filter((i) => i.status !== 'Verified').length;
  const pendingExpCount = state.expenses.filter((e) => e.status === 'Pending District').length;
  const pendingBillCount = state.bills.filter((b) => b.status === 'Pending District').length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;
  const avgProgress =
    visibleProjects.length > 0
      ? Math.round(visibleProjects.reduce((acc, p) => acc + p.progressPct, 0) / visibleProjects.length)
      : 0;

  const handleInspectionRemark = (inspId: string, forward: boolean) => {
    const text = (remarkMap[inspId] || '').trim();
    if (!forward && !text) return;
    if (forward && !perms.actions.verify) {
      showMsg('err', 'Verify permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      inspections: prev.inspections.map((i) =>
        i.id === inspId
          ? {
              ...i,
              remarks: text ? [...i.remarks, text] : i.remarks,
              status: forward ? 'Verified' : i.status,
              forwardedToRegional: forward ? true : i.forwardedToRegional,
            }
          : i
      ),
      auditHistory: [
        appendAudit(inspId, forward ? 'Inspection verified & forwarded to Regional Management' : `Added inspection remark: ${text}`),
        ...prev.auditHistory,
      ],
    }));
    setRemarkMap((prev) => ({ ...prev, [inspId]: '' }));
    showMsg('ok', forward ? 'Inspection findings forwarded to Regional Management.' : 'Inspection remark saved.');
  };

  const handleRaiseCa = (inspId: string) => {
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    const text = (remarkMap[inspId] || '').trim() || 'Deficiency correction requested by District Manager.';
    setState((prev) => ({
      ...prev,
      inspections: prev.inspections.map((i) =>
        i.id === inspId ? { ...i, status: 'Action Required', caStatus: 'Open', remarks: [...i.remarks, `CA Raised: ${text}`] } : i
      ),
      auditHistory: [appendAudit(inspId, `Corrective action raised: ${text}`), ...prev.auditHistory],
    }));
    setRemarkMap((prev) => ({ ...prev, [inspId]: '' }));
    showMsg('ok', 'Corrective action request raised.');
  };

  const handleEscalateMaterial = (matId: string) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => (m.id === matId ? { ...m, escalated: true } : m)),
      auditHistory: [appendAudit(matId, 'Material shortage escalated to Regional Management'), ...prev.auditHistory],
    }));
    showMsg('ok', 'Material escalation forwarded to Regional Management.');
  };

  const handleExpenseDecision = (expId: string, nextStatus: DmVerifyStatus, label: string) => {
    const exp = state.expenses.find((e) => e.id === expId);
    if (!exp) return;
    if (nextStatus === 'Rejected' && !perms.actions.reject) {
      showMsg('err', 'Reject permission is disabled by Super Admin.');
      return;
    }
    const check = canVerifyDistrictRecord(exp.submittedBy, state.profile.name, exp.status, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action blocked.');
      return;
    }
    const remark = (remarkMap[expId] || '').trim() || label;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === expId ? { ...e, status: nextStatus, remark } : e)),
      auditHistory: [appendAudit(`${expId} (${exp.projectCode})`, `${label}: ${remark}`), ...prev.auditHistory],
    }));
    showMsg('ok', `${expId} marked ${nextStatus}. (Requires Regional & Govt approval separately.)`);
  };

  const handleBillDecision = (billId: string, nextStatus: DmVerifyStatus, label: string) => {
    const bill = state.bills.find((b) => b.id === billId);
    if (!bill) return;
    if (nextStatus === 'Rejected' && !perms.actions.reject) {
      showMsg('err', 'Reject permission is disabled by Super Admin.');
      return;
    }
    const check = canVerifyDistrictRecord(bill.submittedBy, state.profile.name, bill.status, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action blocked.');
      return;
    }
    const remark = (remarkMap[billId] || '').trim() || label;
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === billId ? { ...b, status: nextStatus, remark } : b)),
      auditHistory: [appendAudit(`${billId} (${bill.projectCode})`, `${label}: ${remark}`), ...prev.auditHistory],
    }));
    showMsg('ok', `Bill ${billId} marked ${nextStatus}.`);
  };

  const handleEscalateIssue = (issueId: string) => {
    if (!perms.actions.edit) {
      showMsg('err', 'Edit permission is disabled by Super Admin.');
      return;
    }
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) => (i.id === issueId ? { ...i, escalatedToRegional: true } : i)),
      auditHistory: [appendAudit(issueId, 'Issue escalated to Regional Management'), ...prev.auditHistory],
    }));
    showMsg('ok', 'Issue escalated to Regional Management.');
  };

  const handleExportReport = (name: string, includeFin: boolean) => {
    if (!perms.actions.export || (includeFin && !perms.additional.accessAdditionalFinancialReports && !perms.additional.viewConfidentialFinancials)) {
      if (includeFin) {
        showMsg('err', 'Financial report export requires Super Admin grant.');
        return;
      }
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildDmReportCsv(visibleProjects, includeFin && perms.additional.viewConfidentialFinancials);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', `Exported ${name} (Excel/CSV).`);
  };

  const navItems: { id: DmSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: '1. Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'projects', label: '2. Projects', icon: <FolderKanban className="w-3.5 h-3.5" /> },
    { id: 'schools', label: '3. Schools', icon: <School className="w-3.5 h-3.5" /> },
    { id: 'contractors', label: '4. Contractors', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'subcontractors', label: '5. Subcontractors', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'installation', label: '6. Installation', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'inspections', label: '7. Inspection & Verify', icon: <ClipboardCheck className="w-3.5 h-3.5" />, badge: pendingInspections },
    { id: 'workforce', label: '8. Labour & Workforce', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'materials', label: '9. Materials & Spares', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'expense-verify', label: '10. Expense Verify', icon: <Wallet className="w-3.5 h-3.5" />, badge: pendingExpCount },
    { id: 'billing-verify', label: '11. Billing Verify', icon: <Receipt className="w-3.5 h-3.5" />, badge: pendingBillCount },
    { id: 'issues', label: '12. Issues & Escalation', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    { id: 'reports', label: '13. Reports & Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'notifications', label: '14. Comms & Alerts', icon: <Bell className="w-3.5 h-3.5" />, badge: unreadNotifs },
    { id: 'maintenance', label: '16. Maintenance', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'profile', label: '15. User Profile', icon: <UserCircle className="w-3.5 h-3.5" /> },
  ];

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
              <MapPin className="w-4 h-4 text-[#f6d48f]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                <span className="truncate">District Management Portal</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                  DM-01
                </span>
              </div>
              <div className="text-[10px] text-[#cdc3b6] truncate">
                {state.profile.name} • District: {perms.additional.accessOutsideDistrict ? 'All Districts (Admin Grant)' : perms.assignedDistrict}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> District verify ≠ Regional/Govt approval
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
            <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">DISTRICT MANAGER</div>
            <div className="text-[10px] text-[#cdc3b6]">16 Modules · {perms.assignedDistrict}</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="District Manager Sidebar"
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
                <span className="flex items-center gap-2 truncate">{item.icon}<span className="truncate">{item.label}</span></span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${section === item.id ? 'bg-black/15 text-[#1b1409]' : 'bg-[#f3cd82]/20 text-[#f6d48f]'}`}>{item.badge}</span>
                )}
              </button>
            ))}
          </ModuleScrollStrip>
          <div className="hidden lg:block mt-3 pt-3 border-t border-white/14 px-2 text-[10px] text-[#cdc3b6] space-y-1">
            <div>Verify: <strong className={perms.actions.verify ? 'text-[#f6d48f]' : 'text-[#9e9486]'}>{perms.actions.verify ? 'Enabled' : 'Disabled'}</strong></div>
            <div>Access: <strong className="text-white capitalize">{perms.assignmentType}</strong> ({perms.expiryDate})</div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {section === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Schools / Projects</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{visibleProjects.length}</div>
                  <div className="text-[10px] text-[#b9ae9e]">{commissionedCount} commissioned</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Active / Done / Wait</div>
                  <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{activeCount} / {completedCount} / {awaitingCount}</div>
                  <div className="text-[10px] text-[#ffb09b]">{delayedCount} delayed</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Install Progress</div>
                  <div className="text-2xl font-bold font-mono text-[#8ec6ff] mt-1">{avgProgress}%</div>
                  <div className="text-[10px] text-[#b9ae9e]">{pendingInspections} inspection(s) open</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Pending Verifications</div>
                  <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{pendingExpCount + pendingBillCount}</div>
                  <div className="text-[10px] text-[#b9ae9e]">{pendingExpCount} exp • {pendingBillCount} bills</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="p-5 rounded-[24px] lg-glass space-y-3">
                  <h3 className="text-sm font-bold text-white">School Installation Progress</h3>
                  {visibleProjects.map((p) => (
                    <div key={p.id} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[#ebe5dc]">{p.code} — {p.schoolName}</span>
                        <span className="font-mono text-[#f6d48f]">{p.progressPct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full ${p.status === 'Delayed' ? 'bg-rose-500' : 'bg-[#f3cd82]'}`} style={{ width: `${p.progressPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-5 rounded-[24px] lg-glass space-y-2.5">
                  <h3 className="text-sm font-bold text-white">Critical Alerts & Escalations</h3>
                  {state.notifications.map((n) => (
                    <div key={n.id} className={`p-2.5 rounded-lg border ${n.read ? 'bg-slate-800/40 border-slate-800 text-slate-400' : 'bg-slate-800/80 border-sky-500/40 text-white'}`}>
                      <div className="flex justify-between"><strong>{n.title}</strong><span className="text-[10px] font-mono text-slate-500">{n.time}</span></div>
                      <div className="text-[11px] text-slate-400">{n.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">District Projects ({visibleProjects.length} in scope)</h2>
              {visibleProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-bold text-white text-sm">{p.schoolName} <span className="font-mono text-xs text-sky-300">({p.code})</span></div>
                      <div className="text-slate-400">{p.district} • {p.capacityKw} kWp • {p.schedule} • Contractor: {p.contractor}</div>
                    </div>
                    <span className={`h-fit text-[10px] font-bold px-2.5 py-0.5 rounded ${p.status === 'Delayed' ? 'bg-rose-500/20 text-rose-300' : p.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'}`}>{p.status} ({p.progressPct}%)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">{p.milestones.map((m, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{m}</span>)}</div>
                  {p.regionalFeedback && <div className="p-2 rounded bg-sky-950/30 border border-sky-500/20 text-sky-200"><strong>Regional Feedback:</strong> {p.regionalFeedback}</div>}
                </div>
              ))}
            </div>
          )}

          {section === 'schools' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {visibleProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between"><div className="font-bold text-white text-sm">{p.schoolName}</div><span className="font-mono text-emerald-400 font-bold">{p.capacityKw} kWp</span></div>
                  <div className="text-slate-400">{p.building} • {p.schoolContact}</div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                    <div>Readiness: <strong>{p.readiness}</strong></div>
                    <div>Photos: <strong>{p.photoCount}</strong></div>
                    <div>Commissioning: <strong>{p.commissioning}</strong></div>
                    <div>Handover: <strong>{p.handover}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'contractors' && (
            <div className="space-y-3 text-xs">
              {state.contractors.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between"><div className="font-bold text-white text-sm">{c.name}</div><span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">{c.compliance}</span></div>
                  <div className="text-slate-400">{c.contact} • Projects: {c.projects.join(', ')} • Workforce: {c.workforce}</div>
                  <div>Progress: <strong>{c.progressPct}%</strong> • Delayed: <strong className="text-rose-300">{c.delayedCount}</strong> • Subs: {c.subcontractors.join(', ')}</div>
                </div>
              ))}
            </div>
          )}

          {section === 'subcontractors' && (
            <div className="space-y-3 text-xs">
              {state.subcontractors.map((s) => (
                <div key={s.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2">
                  <div><div className="font-bold text-white text-sm">{s.name}</div><div className="text-slate-400">Under: {s.mainContractor} • {s.activity} • {s.projects.join(', ')}</div></div>
                  <div className="text-right">
                    <div className="font-mono text-sky-300 font-bold">{s.progressPct}% • {s.evidenceCount} evidence</div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.qaStatus === 'Verified' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{s.qaStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'installation' && (
            <div className="space-y-4 text-xs">
              {visibleProjects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex justify-between"><div><span className="font-mono text-sky-300 font-bold">{p.code}</span> — <strong className="text-white">{p.schoolName}</strong></div><span className="font-mono text-emerald-400 font-bold">{p.progressPct}%</span></div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(['structure', 'panels', 'inverter', 'wiring'] as const).map((k) => (
                      <div key={k} className="p-2.5 rounded-lg bg-slate-800/60 space-y-1.5">
                        <div className="flex justify-between capitalize"><span className="text-slate-300">{k}</span><span className="font-mono text-white">{p.stages[k]}%</span></div>
                        <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden"><div className="h-full bg-sky-500" style={{ width: `${p.stages[k]}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'inspections' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-lg font-bold text-white">Inspection & Verification</h2>
              {state.inspections.map((i) => (
                <div key={i.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <div className="flex justify-between">
                    <div><div className="font-bold text-white">{i.id} — {i.schoolName} ({i.projectCode})</div><div className="text-slate-400">Scheduled: {i.scheduledDate} • CA Status: {i.caStatus}</div></div>
                    <span className={`h-fit text-[10px] font-bold px-2 py-0.5 rounded ${i.status === 'Verified' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{i.status}</span>
                  </div>
                  <p className="text-slate-300">{i.observations}</p>
                  {i.deficiency && <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-200">Deficiency: {i.deficiency}</div>}
                  {i.remarks.map((r, idx) => <div key={idx} className="text-[11px] text-sky-200">• {r}</div>)}
                  {!i.forwardedToRegional && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input value={remarkMap[i.id] || ''} onChange={(e) => setRemarkMap({ ...remarkMap, [i.id]: e.target.value })} placeholder="Inspection remark or CA note..." className="flex-1 min-w-[180px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white" />
                      <button onClick={() => handleInspectionRemark(i.id, false)} className="px-2.5 py-1 rounded bg-slate-700 text-white font-semibold">Add Remark</button>
                      <button onClick={() => handleRaiseCa(i.id)} className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold">Raise CA</button>
                      <button onClick={() => handleInspectionRemark(i.id, true)} className="px-3 py-1 rounded bg-sky-600 text-white font-bold inline-flex items-center gap-1"><Send className="w-3 h-3" /> Forward to RM</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {section === 'workforce' && (
            <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <table className="w-full text-left text-slate-300">
                <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                  <tr><th className="py-2.5 px-3">Name</th><th className="py-2.5 px-3">Role / Org</th><th className="py-2.5 px-3">Site</th><th className="py-2.5 px-3">Present</th><th className="py-2.5 px-3">Productivity</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {state.workers.map((w) => (
                    <tr key={w.id}>
                      <td className="py-2.5 px-3 font-semibold text-white">{w.name}</td>
                      <td className="py-2.5 px-3">{w.role} • {w.org}</td>
                      <td className="py-2.5 px-3 font-mono text-sky-300">{w.site}</td>
                      <td className="py-2.5 px-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded ${w.presentToday ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>{w.presentToday ? 'Yes' : 'No'}</span></td>
                      <td className="py-2.5 px-3 font-mono">{w.productivityPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'materials' && (
            <div className="space-y-3 text-xs">
              {state.materials.map((m) => (
                <div key={m.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="font-bold text-white">{m.item} <span className="font-mono text-sky-300">({m.projectCode})</span></div>
                    <div className="text-slate-400">Req: {m.required} • Alloc: {m.allocated} • Consumed: {m.consumed}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${m.status === 'Shortage' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{m.status}</span>
                    {m.status === 'Shortage' && !m.escalated && (
                      <button onClick={() => handleEscalateMaterial(m.id)} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold">Escalate to RM</button>
                    )}
                    {m.escalated && <span className="text-[10px] text-amber-300 font-bold">Escalated</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'expense-verify' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-lg font-bold text-white">Labour, Spare Parts & Expense Verification</h2>
              <p className="text-[11px] text-slate-400">District verification forwards submissions to Regional Management; it does not auto-approve regionally or with Government Authority.</p>
              {state.expenses.map((e) => (
                <div key={e.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <div className="font-bold text-white"><span className="font-mono text-sky-300">{e.id}</span> • {e.category} ({e.projectCode})</div>
                      <div className="text-slate-400">{e.description} • Doc: <span className="font-mono">{e.docRef}</span> • Work Verified: {e.workVerified ? 'Yes' : 'Pending'}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white">{fmtINR(e.requestedINR)} <span className="text-slate-400 text-[10px]">/ {fmtINR(e.budgetINR)}</span></div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${verifyBadge(e.status)}`}>{e.status}</span>
                    </div>
                  </div>
                  {e.remark && <div className="text-[11px] text-amber-200">{e.remark}</div>}
                  {e.status === 'Pending District' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input value={remarkMap[e.id] || ''} onChange={(ev) => setRemarkMap({ ...remarkMap, [e.id]: ev.target.value })} placeholder="Verification remarks..." className="flex-1 min-w-[180px] px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white" />
                      <button onClick={() => handleExpenseDecision(e.id, 'Verified (Forwarded to RM)', 'District verified & forwarded to RM')} className="px-3 py-1 rounded bg-sky-600 text-white font-bold inline-flex items-center gap-1"><Send className="w-3 h-3" /> Verify & Forward to RM</button>
                      <button onClick={() => handleExpenseDecision(e.id, 'Clarification Req.', 'Additional documents requested')} className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold">Request Docs</button>
                      <button onClick={() => handleExpenseDecision(e.id, 'Rejected', 'Rejected by District Manager')} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {section === 'billing-verify' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-lg font-bold text-white">Contractor Billing Verification</h2>
              {state.bills.map((b) => (
                <div key={b.id} className={`p-4 rounded-xl bg-slate-900 border space-y-2 ${b.discrepancy ? 'border-amber-500/50' : 'border-slate-800'}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <div className="font-bold text-white"><span className="font-mono text-sky-300">{b.id}</span> • {b.vendorName} ({b.vendorType})</div>
                      <div className="text-slate-400">{b.projectCode} • {b.milestone}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white">{fmtINR(b.amountINR)} <span className="text-slate-400 text-[10px]">/ {fmtINR(b.budgetINR)}</span></div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${verifyBadge(b.status)}`}>{b.status}</span>
                    </div>
                  </div>
                  {b.discrepancy && <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-amber-200">Discrepancy: {b.discrepancy}</div>}
                  {b.status === 'Pending District' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button onClick={() => handleBillDecision(b.id, 'Verified (Forwarded to RM)', 'Bill verified & forwarded to RM')} className="px-3 py-1 rounded bg-sky-600 text-white font-bold inline-flex items-center gap-1"><Send className="w-3 h-3" /> Verify & Forward to RM</button>
                      <button onClick={() => handleBillDecision(b.id, 'Clarification Req.', 'Clarification requested')} className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold">Clarify</button>
                      <button onClick={() => handleBillDecision(b.id, 'Rejected', 'Rejected by District Manager')} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {section === 'issues' && (
            <div className="space-y-3 text-xs">
              {state.issues.map((i) => (
                <div key={i.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="font-bold text-white"><span className="font-mono text-sky-300">{i.projectCode}</span> • {i.title}</div>
                    <div className="text-slate-400">{i.category} • Assignee: {i.assignee} • {i.status}</div>
                  </div>
                  {i.escalatedToRegional ? (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-rose-500/20 text-rose-300">Escalated to RM</span>
                  ) : (
                    <button onClick={() => handleEscalateIssue(i.id)} className="px-2.5 py-1 rounded bg-rose-600/80 text-white font-bold">Escalate to RM</button>
                  )}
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
                  { name: 'District Project Progress Report', fin: false },
                  { name: 'School-wise Installation Report', fin: false },
                  { name: 'Contractor & Subcontractor Report', fin: false },
                  { name: 'Inspection & Quality Report', fin: false },
                  { name: 'Workforce Deployment Report', fin: false },
                  { name: 'Material Utilisation Report', fin: false },
                  { name: 'Labour & Spare Parts Expenditure', fin: true },
                  { name: 'Budget vs Actual & Billing Report', fin: true },
                ].map((r) => (
                  <div key={r.name} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <div className="font-bold text-white">{r.name}</div>
                    <button onClick={() => handleExportReport(r.name, r.fin)} className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Excel/CSV</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between"><h2 className="text-lg font-bold text-white">Communication & Notifications</h2><button onClick={() => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))} className="text-sky-400 hover:underline">Mark all read</button></div>
              {state.notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl border flex justify-between ${n.read ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-900 border-sky-500/40 text-white'}`}>
                  <div><div className="font-bold">{n.title}</div><div className="text-[11px] text-slate-400">{n.detail}</div></div>
                  <span className="font-mono text-[10px] text-slate-500">{n.time}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'maintenance' && (
            <SharedMaintenanceModule role="district-manager" actorName="District Manager (Madurai)" scopeDistrict="Madurai" />
          )}

          {section === 'profile' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">District Manager Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Name</span><strong className="text-white">{state.profile.name}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Designation</span><strong className="text-white">{state.profile.designation}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Assigned District</span><strong className="text-sky-300">{perms.assignedDistrict}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Schools</span><strong className="text-white">{perms.assignedSchools.join(', ')}</strong></div>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-800">
                <select value={state.profile.language} onChange={(e) => setState((prev) => ({ ...prev, profile: { ...prev.profile, language: e.target.value as any } }))} className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white">
                  <option value="en">English</option><option value="ta">Tamil (தமிழ்)</option><option value="te">Telugu (తెలుగు)</option>
                </select>
                {onSignOut && <button onClick={onSignOut} className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 text-white font-bold">Sign Out</button>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
