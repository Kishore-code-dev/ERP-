import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  Wrench,
  LayoutDashboard,
  FolderKanban,
  School,
  ClipboardCheck,
  FileCheck2,
  Award,
  BarChart3,
  FileText,
  Bell,
  UserCircle,
  Landmark,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Printer,
  Lock,
  Plus,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  GovApprovalRecord,
  GovPermissionConfig,
  GovProject,
  GovSection,
  GovState,
} from './types';
import { INITIAL_GOV_STATE } from './seedData';
import {
  GOV_STATE_STORAGE_KEY,
  buildProjectsCsv,
  canDecideStage,
  filterVisibleProjects,
  loadGovPermissions,
} from './logic';
import { GovLoginScreen } from './GovLoginScreen';
import { GovProofDossierView } from './GovProofDossierView';
import { LiveSolarPlantMonitor } from '../iotMonitoring/LiveSolarPlantMonitor';

const GOV_SESSION_KEY = 'enil_gov_logged_in_v1';

interface Props {
  onBackToHub: () => void;
  skipLogin?: boolean;
  onSignOut?: () => void;
}

export const GovAuthorityPortal: React.FC<Props> = ({ onBackToHub, skipLogin = false, onSignOut }) => {
  const [state, setState] = useState<GovState>(() => {
    try {
      const saved = localStorage.getItem(GOV_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_GOV_STATE;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(GOV_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [perms, setPerms] = useState<GovPermissionConfig>(() => loadGovPermissions());
  const [section, setSection] = useState<GovSection>('dashboard');
  const [selectedProject, setSelectedProject] = useState<GovProject | null>(null);
  const [remarkInputs, setRemarkInputs] = useState<Record<string, string>>({});
  const [caInputs, setCaInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(GOV_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Refresh live Super Admin permissions on section switch
  useEffect(() => {
    setPerms(loadGovPermissions());
  }, [section, isLoggedIn]);

  if (!skipLogin && !isLoggedIn) {
    return (
      <GovLoginScreen
        official={state.official}
        onSuccess={() => {
          sessionStorage.setItem(GOV_SESSION_KEY, 'true');
          setIsLoggedIn(true);
        }}
        onBackToHub={onBackToHub}
      />
    );
  }

  const visibleProjects = filterVisibleProjects(state.projects, perms);
  const completedCount = visibleProjects.filter((p) => p.installationStatus === 'Completed').length;
  const inProgressCount = visibleProjects.filter((p) => p.installationStatus === 'In Progress').length;
  const delayedCount = visibleProjects.filter((p) => p.installationStatus === 'Delayed').length;
  const pendingInspections = state.inspections.filter((i) => i.status !== 'Completed').length;
  const pendingHandovers = visibleProjects.filter((p) => p.handoverStatus === 'Pending Approval').length;
  const pendingAcceptances = visibleProjects.filter((p) => p.acceptanceStatus === 'Pending Acceptance').length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleStageDecision = (
    project: GovProject,
    stage: 'handover' | 'acceptance',
    decision: 'Approved' | 'Rejected'
  ) => {
    const check = canDecideStage(project, stage, state.official.name, decision, perms);
    if (!check.allowed) {
      showMsg('err', check.error || 'Action not allowed.');
      return;
    }
    const remarks = (remarkInputs[project.id] || '').trim() || `${decision} by ${state.official.name}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const record: GovApprovalRecord = {
      id: `AH-${Date.now()}`,
      projectId: project.id,
      projectCode: project.code,
      stage,
      decision,
      actor: state.official.name,
      timestamp: now,
      remarks,
    };

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== project.id) return p;
        if (stage === 'handover') {
          return {
            ...p,
            handoverStatus: decision,
            acceptanceStatus: decision === 'Approved' ? 'Pending Acceptance' : 'Not Ready',
            statusHistory: [
              { date: now.slice(0, 10), note: `Handover ${decision}: ${remarks}`, actor: state.official.name },
              ...p.statusHistory,
            ],
          };
        }
        return {
          ...p,
          acceptanceStatus: decision === 'Approved' ? 'Accepted' : 'Rejected',
          statusHistory: [
            { date: now.slice(0, 10), note: `Final Acceptance ${decision}: ${remarks}`, actor: state.official.name },
            ...p.statusHistory,
          ],
        };
      }),
      approvalHistory: [record, ...prev.approvalHistory],
      notifications: [
        {
          id: `n-${Date.now()}`,
          type: stage,
          title: `${stage === 'handover' ? 'Handover' : 'Acceptance'} ${decision}`,
          detail: `${project.code} (${project.schoolName}) — ${remarks}`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showMsg('ok', `${project.code} ${stage} ${decision.toLowerCase()} and locked in history.`);
  };

  const handleAddInspectionRemark = (inspId: string) => {
    const text = (remarkInputs[inspId] || '').trim();
    if (!text) return;
    setState((prev) => ({
      ...prev,
      inspections: prev.inspections.map((i) =>
        i.id === inspId
          ? {
              ...i,
              remarks: [
                ...i.remarks,
                { id: `rm-${Date.now()}`, author: state.official.name, date: new Date().toISOString().slice(0, 10), text },
              ],
            }
          : i
      ),
    }));
    setRemarkInputs((prev) => ({ ...prev, [inspId]: '' }));
    showMsg('ok', 'Inspection remark recorded.');
  };

  const handleAddCorrectiveAction = (inspId: string) => {
    const issue = (caInputs[inspId] || '').trim();
    if (!issue) return;
    setState((prev) => ({
      ...prev,
      inspections: prev.inspections.map((i) =>
        i.id === inspId
          ? {
              ...i,
              status: 'Action Required',
              observations: [...i.observations, `Non-compliance: ${issue}`],
              correctiveActions: [
                ...i.correctiveActions,
                {
                  id: `CA-${Date.now().toString().slice(-4)}`,
                  issue,
                  requestedBy: state.official.name,
                  status: 'Open',
                  dueDate: '2026-03-15',
                },
              ],
            }
          : i
      ),
    }));
    setCaInputs((prev) => ({ ...prev, [inspId]: '' }));
    showMsg('ok', 'Corrective action requested.');
  };

  const handleExportReport = (reportName: string) => {
    if (!perms.actions.export) {
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildProjectsCsv(visibleProjects, perms.additional.viewInternalCosts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', `Exported ${reportName} (Excel-compatible CSV).`);
  };

  const navItems: { id: GovSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'proof-dossier', label: 'Gov Proof Dossier', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'live-solar', label: 'Live Solar Plants', icon: <Sun className="w-4 h-4" /> },
    { id: 'projects', label: 'Project Monitoring', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'schools', label: 'School Management', icon: <School className="w-4 h-4" /> },
    { id: 'inspections', label: 'Inspection Management', icon: <ClipboardCheck className="w-4 h-4" />, badge: pendingInspections },
    { id: 'handovers', label: 'Handover Approval', icon: <FileCheck2 className="w-4 h-4" />, badge: pendingHandovers },
    { id: 'acceptance', label: 'Project Acceptance', icon: <Award className="w-4 h-4" />, badge: pendingAcceptances },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadNotifs },
    { id: 'maintenance', label: 'Maintenance', icon: <Wrench className="w-4 h-4" /> },
    { id: 'profile', label: 'User Profile', icon: <UserCircle className="w-4 h-4" /> },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem(GOV_SESSION_KEY);
    setIsLoggedIn(false);
    if (onSignOut) onSignOut();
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
              <Landmark className="w-4 h-4 text-[#f6d48f]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                <span className="truncate">Government Authority Portal</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                  GA-01
                </span>
              </div>
              <div className="text-[10px] text-[#cdc3b6] truncate">
                {state.official.name} • {state.official.designation} • Scope: {perms.additional.accessOutOfScopeProjects ? 'All Zones (Admin Grant)' : perms.assignedDistricts.join(', ')}
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white border border-white/18 inline-flex items-center gap-1.5 font-semibold transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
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
            <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">GOV AUTHORITY</div>
            <div className="text-[10px] text-[#cdc3b6]">Perms managed by Super Admin</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Government Authority Sidebar"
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
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${section === item.id ? 'bg-black/15 text-[#1b1409]' : 'bg-[#f3cd82]/20 text-[#f6d48f]'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </ModuleScrollStrip>
          <div className="hidden lg:block mt-3 pt-3 border-t border-white/14 px-2 text-[10px] text-[#cdc3b6] space-y-1">
            <div className="flex items-center gap-1"><Lock className="w-3 h-3 text-[#f6d48f]" /> Internal Costs: <strong className={perms.additional.viewInternalCosts ? 'text-[#f6d48f]' : 'text-[#9e9486]'}>{perms.additional.viewInternalCosts ? 'Visible' : 'Hidden'}</strong></div>
            <div>Access Type: <strong className="text-white capitalize">{perms.assignmentType}</strong> ({perms.expiryDate})</div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {section === 'proof-dossier' && (
            <GovProofDossierView
              projects={visibleProjects}
              official={state.official}
              perms={perms}
              onNotify={showMsg}
            />
          )}
          {section === 'live-solar' && (
            <LiveSolarPlantMonitor
              portalMode="gov"
              onNotify={(msg, kind) => showMsg(kind || 'ok', msg)}
            />
          )}
          {section === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Assigned Schools</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{visibleProjects.length}</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Solar Projects</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{visibleProjects.length}</div>
                  <div className="text-[10px] text-[#b9ae9e]">{inProgressCount} in progress • {completedCount} completed</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Pending Inspections</div>
                  <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{pendingInspections}</div>
                </div>
                <div className="p-4 rounded-[22px] lg-glass">
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">Approvals Waiting</div>
                  <div className="text-2xl font-bold font-mono text-[#8ec6ff] mt-1">{pendingHandovers + pendingAcceptances}</div>
                  <div className="text-[10px] text-[#b9ae9e]">{pendingHandovers} handover • {pendingAcceptances} acceptance</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-5 rounded-[24px] lg-glass space-y-3">
                  <h3 className="text-sm font-bold text-white">District-wise Project Progress</h3>
                  {visibleProjects.map((p) => (
                    <div key={p.id} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#ebe5dc]">{p.district} — {p.schoolName}</span>
                        <span className="font-mono text-[#f6d48f]">{p.progressPct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full rounded-full ${p.installationStatus === 'Delayed' ? 'bg-rose-500' : 'bg-[#f3cd82]'}`} style={{ width: `${p.progressPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-[24px] lg-glass space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#ff9b82]" /> Critical Alerts & Delayed Projects ({delayedCount})
                  </h3>
                  {visibleProjects.filter((p) => p.installationStatus === 'Delayed').map((p) => (
                    <div key={p.id} className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs">
                      <div className="font-bold text-rose-200">{p.code} • {p.schoolName}</div>
                      <div className="text-rose-200/80 text-[11px]">{p.delayReason}</div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Recent Approval History</div>
                    {state.approvalHistory.slice(0, 3).map((a) => (
                      <div key={a.id} className="text-[11px] text-slate-300 flex justify-between">
                        <span>{a.projectCode} {a.stage} — <strong>{a.decision}</strong></span>
                        <span className="font-mono text-slate-500">{a.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Project Monitoring ({visibleProjects.length} visible)</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Project / School</th>
                      <th className="py-2.5 px-3">District / Zone</th>
                      <th className="py-2.5 px-3">Contractor</th>
                      <th className="py-2.5 px-3">Status</th>
                      {perms.additional.viewInternalCosts && <th className="py-2.5 px-3">Internal Cost</th>}
                      <th className="py-2.5 px-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {visibleProjects.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3"><div className="font-semibold text-white">{p.schoolName}</div><div className="text-[10px] font-mono text-emerald-300">{p.code} • {p.capacityKw} kWp</div></td>
                        <td className="py-2.5 px-3"><div>{p.district}</div><div className="text-[10px] text-slate-400">{p.zone}</div></td>
                        <td className="py-2.5 px-3"><div>{p.contractor}</div><div className="text-[10px] text-slate-400">Sub: {p.subcontractor}</div></td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            p.installationStatus === 'Completed' ? 'bg-emerald-500/15 text-emerald-300' : p.installationStatus === 'Delayed' ? 'bg-rose-500/15 text-rose-300' : 'bg-blue-500/15 text-blue-300'
                          }`}>{p.installationStatus} ({p.progressPct}%)</span>
                        </td>
                        {perms.additional.viewInternalCosts && (
                          <td className="py-2.5 px-3 font-mono text-amber-300">₹{p.internalCostINR.toLocaleString()}</td>
                        )}
                        <td className="py-2.5 px-3 text-right">
                          <button onClick={() => setSelectedProject(p)} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white">Timeline</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {selectedProject && (
                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-white">{selectedProject.code} — Milestones & Evidence</h3>
                    <button onClick={() => setSelectedProject(null)} className="text-slate-400 hover:text-white">Close</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    {selectedProject.milestones.map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700">
                        <div className="font-semibold text-white">{m.label}</div>
                        <div className="text-[10px] text-slate-400">{m.date} • {m.status}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-slate-300"><strong>Evidence:</strong> {selectedProject.evidenceLabel}</div>
                </div>
              )}
            </div>
          )}

          {section === 'schools' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">School Management ({visibleProjects.length} assigned)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleProjects.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-bold text-white text-sm">{p.schoolName}</div>
                        <div className="text-[11px] text-slate-400">{p.district} • {p.zone}</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">{p.capacityKw} kWp</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                      <div>Building: <strong className="text-slate-200">{p.buildingName}</strong></div>
                      <div>Plant: <strong className="font-mono text-slate-200">{p.plantName}</strong></div>
                      <div>Install: <strong>{p.installationStatus}</strong></div>
                      <div>Commissioning: <strong>{p.commissioningStatus}</strong></div>
                      <div>Handover: <strong>{p.handoverStatus}</strong></div>
                      <div>Evidence: <strong>{p.evidenceLabel}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'inspections' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Inspection Management ({state.inspections.length})</h2>
              <div className="space-y-4">
                {state.inspections.map((insp) => (
                  <div key={insp.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-300">{insp.id}</span>
                          <span className="font-bold text-white">{insp.schoolName}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">Inspector: {insp.inspector} • Scheduled: {insp.scheduledDate} • {insp.photoCount} site photos</div>
                      </div>
                      <span className={`h-fit text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        insp.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-300' : insp.status === 'Action Required' ? 'bg-rose-500/15 text-rose-300' : 'bg-blue-500/15 text-blue-300'
                      }`}>{insp.status}</span>
                    </div>
                    <p className="text-slate-300 bg-slate-800/50 p-2.5 rounded-lg">{insp.technicalSummary}</p>
                    {insp.observations.length > 0 && (
                      <div className="text-[11px] text-amber-200 space-y-0.5">
                        {insp.observations.map((o, i) => <div key={i}>• {o}</div>)}
                      </div>
                    )}
                    {insp.correctiveActions.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-bold text-rose-300">Corrective Actions</div>
                        {insp.correctiveActions.map((ca) => (
                          <div key={ca.id} className="p-2 rounded bg-rose-500/10 border border-rose-500/20 flex justify-between">
                            <span>{ca.issue}</span>
                            <span className="font-mono text-[10px] text-rose-300">{ca.status} • Due {ca.dueDate}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {insp.remarks.length > 0 && (
                      <div className="space-y-1">
                        {insp.remarks.map((r) => (
                          <div key={r.id} className="text-[11px] text-emerald-200 bg-emerald-950/30 p-2 rounded">
                            <strong>{r.author}</strong> ({r.date}): {r.text}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                      <div className="flex gap-1.5">
                        <input value={remarkInputs[insp.id] || ''} onChange={(e) => setRemarkInputs({ ...remarkInputs, [insp.id]: e.target.value })} placeholder="Add inspection remark..." className="flex-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
                        <button onClick={() => handleAddInspectionRemark(insp.id)} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">Add Remark</button>
                      </div>
                      <div className="flex gap-1.5">
                        <input value={caInputs[insp.id] || ''} onChange={(e) => setCaInputs({ ...caInputs, [insp.id]: e.target.value })} placeholder="Request corrective action..." className="flex-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
                        <button onClick={() => handleAddCorrectiveAction(insp.id)} className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold inline-flex items-center gap-1"><Plus className="w-3 h-3" /> Request</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(section === 'handovers' || section === 'acceptance') && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">
                {section === 'handovers' ? 'Handover Approval' : 'Final Project Acceptance'}
              </h2>
              <div className="space-y-3">
                {visibleProjects
                  .filter((p) =>
                    section === 'handovers'
                      ? p.handoverStatus !== 'Not Ready'
                      : p.acceptanceStatus !== 'Not Ready'
                  )
                  .map((p) => {
                    const isPending =
                      section === 'handovers'
                        ? p.handoverStatus === 'Pending Approval'
                        : p.acceptanceStatus === 'Pending Acceptance';
                    const stageLabel = section === 'handovers' ? p.handoverStatus : p.acceptanceStatus;
                    return (
                      <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <div className="font-bold text-white text-sm">{p.code} — {p.schoolName}</div>
                            <div className="text-slate-400">{p.district} • {p.capacityKw} kWp • Contractor: {p.contractor}</div>
                          </div>
                          <span className="h-fit text-[10px] font-bold uppercase px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300">{stageLabel}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div className="p-2 rounded bg-slate-800/60">Completion Report: <strong className={p.completionReportReady ? 'text-emerald-400' : 'text-rose-400'}>{p.completionReportReady ? 'Verified' : 'Missing'}</strong></div>
                          <div className="p-2 rounded bg-slate-800/60">Quality Clearance: <strong className={p.qaCleared ? 'text-emerald-400' : 'text-rose-400'}>{p.qaCleared ? 'Cleared' : 'Pending'}</strong></div>
                          <div className="p-2 rounded bg-slate-800/60">Commissioning: <strong className={p.commissioningReportReady ? 'text-emerald-400' : 'text-rose-400'}>{p.commissioningReportReady ? 'Ready' : 'Pending'}</strong></div>
                          <div className="p-2 rounded bg-slate-800/60">School Ack: <strong className={p.schoolAcknowledged ? 'text-emerald-400' : 'text-rose-400'}>{p.schoolAcknowledged ? 'Signed' : 'Pending'}</strong></div>
                        </div>
                        {isPending ? (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              value={remarkInputs[p.id] || ''}
                              onChange={(e) => setRemarkInputs({ ...remarkInputs, [p.id]: e.target.value })}
                              placeholder="Enter official approval / rejection remarks..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white"
                            />
                            <button
                              onClick={() => handleStageDecision(p, section === 'handovers' ? 'handover' : 'acceptance', 'Approved')}
                              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleStageDecision(p, section === 'handovers' ? 'handover' : 'acceptance', 'Rejected')}
                              className="px-4 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold inline-flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                            <Lock className="w-3 h-3" /> Decision recorded & retained in permanent approval history.
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
              {state.approvalHistory.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                  <h3 className="font-bold text-slate-300 uppercase text-[11px]">Approval History</h3>
                  {state.approvalHistory.map((h) => (
                    <div key={h.id} className="p-2 rounded bg-slate-800/50 flex justify-between gap-2">
                      <span><strong>{h.projectCode}</strong> ({h.stage}) — <strong className="text-emerald-300">{h.decision}</strong> by {h.actor}: {h.remarks}</span>
                      <span className="font-mono text-[10px] text-slate-500 shrink-0">{h.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-lg font-bold text-white">Reports & Analytics</h2>
                <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 inline-flex items-center gap-1.5 border border-slate-700">
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  'Project Completion Report',
                  'District-wise Installation Report',
                  'School-wise Project Report',
                  'Inspection Report',
                  'Quality & Compliance Report',
                  'Handover Report',
                  'Acceptance Report',
                  'Delayed Project Report',
                ].map((name) => (
                  <div key={name} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{name}</div>
                      <div className="text-[10px] text-slate-400">Scope: {visibleProjects.length} projects</div>
                    </div>
                    <button onClick={() => handleExportReport(name)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> Excel / CSV
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'documents' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Project Documents ({state.documents.length})</h2>
              <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">Title</th><th className="py-2.5 px-3">Category</th><th className="py-2.5 px-3">Project</th><th className="py-2.5 px-3">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.documents.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 px-3 font-mono text-emerald-300">{d.code}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">{d.title}</td>
                        <td className="py-2.5 px-3">{d.category}</td>
                        <td className="py-2.5 px-3 font-mono">{d.projectCode}</td>
                        <td className="py-2.5 px-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded ${d.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{d.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white">Notifications ({unreadNotifs} unread)</h2>
                <button
                  onClick={() => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))}
                  className="text-xs text-emerald-400 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              {state.notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl border text-xs flex justify-between gap-3 ${n.read ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-900 border-emerald-500/40 text-white'}`}>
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
            <SharedMaintenanceModule role="gov-authority" actorName={state.official.name || 'Government Authority'} />
          )}

          {section === 'profile' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <h2 className="text-lg font-bold text-white">Government Official Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Name</span><strong className="text-white">{state.official.name}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Badge ID</span><strong className="font-mono text-emerald-300">{state.official.badgeId}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Designation</span><strong className="text-white">{state.official.designation}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Department</span><strong className="text-white">{state.official.department}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Assigned Zones</span><strong className="text-white">{perms.assignedZones.join(', ')}</strong></div>
                <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Assigned Districts</span><strong className="text-white">{perms.assignedDistricts.join(', ')}</strong></div>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>Language:</span>
                  <select
                    value={state.official.language}
                    onChange={(e) => setState((prev) => ({ ...prev, official: { ...prev.official, language: e.target.value as any } }))}
                    className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="en">English</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="te">Telugu (తెలుగు)</option>
                  </select>
                </div>
                <button onClick={handleLogout} className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold">Sign Out</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
