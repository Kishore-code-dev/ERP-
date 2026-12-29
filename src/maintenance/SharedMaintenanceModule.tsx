import React, { useEffect, useMemo, useState } from 'react';
import {
  Wrench,
  LayoutDashboard,
  Ticket,
  CalendarCheck,
  ClipboardList,
  Cpu,
  Package,
  Activity,
  ShieldCheck,
  Award,
  Wallet,
  Calendar,
  BarChart3,
  Plus,
  Download,
  Printer,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Palette,
  WifiOff,
  Lock,
} from 'lucide-react';
import {
  MaintRoleId,
  MaintState,
  MaintTab,
  MaintTicket,
  TicketPriority,
  TicketStatus,
  VelvetTheme,
} from './types';
import {
  TICKET_WORKFLOW,
  VELVET_THEMES,
  advanceExpenseStage,
  buildMaintCsv,
  canPerformMaintAction,
  canReopenTicket,
  canVerifyTicket,
  computeMaintAnalytics,
  convertIotAlertToTicket,
  loadMaintPerms,
  loadMaintState,
  loadVelvetTheme,
  saveMaintState,
  saveVelvetTheme,
} from './logic';
import { StatusPill, inputCls, btnGhostCls, triggerCsvDownload } from '../warehousePortal/uiHelpers';

interface Props {
  role: MaintRoleId;
  actorName: string;
  scopeDistrict?: string;
  scopeSchool?: string;
}

const ALL_TAB_DEFS: { id: MaintTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tickets', label: 'Tickets', icon: Ticket },
  { id: 'pm', label: 'PM & Corrective', icon: CalendarCheck },
  { id: 'work-orders', label: 'Work Orders', icon: ClipboardList },
  { id: 'equipment', label: 'Equipment', icon: Cpu },
  { id: 'spares', label: 'Spare Parts', icon: Package },
  { id: 'iot', label: 'IoT Alerts', icon: Activity },
  { id: 'verify', label: 'Verification', icon: ShieldCheck },
  { id: 'warranty', label: 'Warranty & AMC', icon: Award },
  { id: 'expenses', label: 'Expenses & Bills', icon: Wallet },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const nowStamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

export const SharedMaintenanceModule: React.FC<Props> = ({
  role,
  actorName,
  scopeDistrict,
  scopeSchool,
}) => {
  const [state, setState] = useState<MaintState>(() => loadMaintState());
  const [perms, setPerms] = useState(() => loadMaintPerms());
  const [themeId, setThemeId] = useState<VelvetTheme>(() => loadVelvetTheme());
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  const policy = perms.roles[role];
  const visibleTabs = useMemo(
    () => ALL_TAB_DEFS.filter((t) => policy?.visibleTabs.includes(t.id)),
    [policy]
  );
  const [tab, setTab] = useState<MaintTab>(() => visibleTabs[0]?.id || 'dashboard');
  const theme = VELVET_THEMES.find((t) => t.id === themeId) || VELVET_THEMES[0];

  // Cross-portal live synchronization
  useEffect(() => {
    const sync = () => {
      setState(loadMaintState());
      setPerms(loadMaintPerms());
    };
    window.addEventListener('enil-maint-sync', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('enil-maint-sync', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const commit = (next: MaintState, action?: string, target?: string) => {
    const stamped: MaintState = action
      ? {
          ...next,
          auditTrail: [
            { id: `ma-${Date.now()}`, timestamp: nowStamp(), actor: actorName, role, action, target: target || 'Maintenance' },
            ...next.auditTrail,
          ],
        }
      : next;
    setState(stamped);
    saveMaintState(stamped);
  };

  // Scope filter (district/school if passed)
  const scopedTickets = useMemo(() => {
    return state.tickets.filter((t) => {
      if (scopeDistrict && t.district.toLowerCase() !== scopeDistrict.toLowerCase()) return false;
      if (scopeSchool && !t.schoolName.toLowerCase().includes(scopeSchool.toLowerCase())) return false;
      return true;
    });
  }, [state.tickets, scopeDistrict, scopeSchool]);

  const analytics = useMemo(() => computeMaintAnalytics({ ...state, tickets: scopedTickets }), [state, scopedTickets]);

  // Forms / filters
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [ticketForm, setTicketForm] = useState({
    kind: 'Service Request' as MaintTicket['kind'],
    schoolName: scopeSchool || '',
    district: scopeDistrict || 'Madurai',
    projectCode: '',
    equipmentName: '',
    category: perms.categories[0] || 'Inverter Fault',
    description: '',
    priority: 'Medium' as TicketPriority,
  });
  const [reopenRemark, setReopenRemark] = useState<Record<string, string>>({});
  const [verifyActor, setVerifyActor] = useState('');
  const [calMode, setCalMode] = useState<'Daily' | 'Weekly' | 'Monthly'>('Monthly');
  const [calDistrict, setCalDistrict] = useState('All');
  const [woForm, setWoForm] = useState({ ticketNo: '', scope: '', assignedTo: 'Field Engineer (ENIL)', deadline: '', requiredSpares: '' });
  const [spareForm, setSpareForm] = useState({ ticketNo: '', sku: '', partName: '', qty: '1', unitCost: '0' });

  const filteredTickets = useMemo(() => {
    return scopedTickets.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      return true;
    });
  }, [scopedTickets, statusFilter, priorityFilter]);

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${theme.bar}`}>
      {/* Header + 3 Velvet Theme Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${theme.badge}`}>
            <Wrench className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-extrabold text-white">Unified Maintenance Management</h2>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${theme.badge}`}>
                Synced Role: {role}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Shared ERP maintenance module (no separate portal/role) • Real-time sync across all 9 portals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <Palette className="w-3.5 h-3.5 text-slate-400" />
          {VELVET_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => {
                setThemeId(th.id);
                saveVelvetTheme(th.id);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                themeId === th.id ? `${th.badge} border-current` : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {th.label.replace(' Velvet', '')}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/15 border-rose-500/30 text-rose-200'}`}>
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Horizontal Tab Bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              tab === id ? `${theme.accent} text-white` : 'bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Open Tickets</div>
              <div className="text-xl font-extrabold text-white mt-0.5">{analytics.openTickets}</div>
              <div className="text-[10px] text-rose-300">{analytics.criticalOpen} critical</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Closed Tickets</div>
              <div className="text-xl font-extrabold text-white mt-0.5">{analytics.closedTickets}</div>
              <div className="text-[10px] text-emerald-300">Verified</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">PM Compliance</div>
              <div className="text-xl font-extrabold text-white mt-0.5">{analytics.pmCompliancePct}%</div>
              <div className="text-[10px] text-amber-300">{analytics.pmOverdue} overdue</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Downtime</div>
              <div className="text-xl font-extrabold text-white mt-0.5">{analytics.totalDowntimeHrs}h</div>
              <div className="text-[10px] text-slate-400">Logged hrs</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Warranty / AMC</div>
              <div className="text-xl font-extrabold text-white mt-0.5">{analytics.renewalsDue}</div>
              <div className="text-[10px] text-amber-300">Claims / due</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Expenses</div>
              <div className="text-xl font-extrabold text-white mt-0.5">
                {policy.viewFinancials ? `₹${analytics.totalActual.toLocaleString()}` : '—'}
              </div>
              <div className="text-[10px] text-slate-400">{policy.viewFinancials ? `Budget ₹${analytics.totalBudget.toLocaleString()}` : 'Restricted'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-white">District-wise Ticket Performance</div>
              {Object.entries(analytics.byDistrict).map(([d, c]) => (
                <div key={d} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>{d}</span>
                    <span>{c.open} open / {c.closed} closed</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex">
                    <div className="bg-amber-500" style={{ width: `${(c.open / Math.max(1, c.open + c.closed)) * 100}%` }} />
                    <div className="bg-emerald-500" style={{ width: `${(c.closed / Math.max(1, c.open + c.closed)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" /> Recent Synchronized Activity
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto text-[11px]">
                {state.auditTrail.slice(0, 6).map((a) => (
                  <div key={a.id} className="p-2 rounded bg-slate-800/60 flex justify-between gap-2">
                    <span className="text-slate-200 truncate"><strong>{a.actor}:</strong> {a.action}</span>
                    <span className="font-mono text-slate-400 shrink-0">{a.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. TICKETS */}
      {tab === 'tickets' && (
        <div className="space-y-4">
          {canPerformMaintAction(role, 'create', perms) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ticketForm.schoolName.trim() || !ticketForm.description.trim()) return;
                const no = `MTK-${1001 + state.tickets.length}`;
                const stamp = nowStamp();
                const nt: MaintTicket = {
                  id: `mtk-${Date.now()}`,
                  ticketNo: no,
                  kind: ticketForm.kind,
                  schoolName: ticketForm.schoolName.trim(),
                  district: ticketForm.district.trim() || 'Madurai',
                  projectCode: ticketForm.projectCode.trim().toUpperCase(),
                  plantCode: '',
                  equipmentName: ticketForm.equipmentName.trim(),
                  category: ticketForm.category,
                  description: ticketForm.description.trim(),
                  priority: ticketForm.priority,
                  status: 'New',
                  assignedTo: 'Unassigned',
                  assignedRole: 'field-engineer',
                  attachmentRef: '',
                  beforePhotoRef: '',
                  afterPhotoRef: '',
                  downtimeHours: 0,
                  createdBy: actorName,
                  completedBy: '',
                  verifiedBy: '',
                  createdAt: stamp,
                  updatedAt: stamp,
                  remarks: [{ timestamp: stamp, actor: actorName, role, note: 'Ticket created.' }],
                };
                commit({ ...state, tickets: [nt, ...state.tickets] }, `Created ticket ${no}`, no);
                setTicketForm({ ...ticketForm, projectCode: '', equipmentName: '', description: '' });
                notify(`Created ${no} — synchronized to all portals.`);
              }}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              <select value={ticketForm.kind} onChange={(e) => setTicketForm({ ...ticketForm, kind: e.target.value as MaintTicket['kind'] })} className={inputCls}>
                <option value="Service Request">Service Request</option>
                <option value="Corrective">Corrective Maintenance</option>
                <option value="Preventive">Preventive Maintenance</option>
              </select>
              <input required placeholder="School Name *" value={ticketForm.schoolName} onChange={(e) => setTicketForm({ ...ticketForm, schoolName: e.target.value })} className={inputCls} />
              <input placeholder="District" value={ticketForm.district} onChange={(e) => setTicketForm({ ...ticketForm, district: e.target.value })} className={inputCls} />
              <input placeholder="Equipment / Plant" value={ticketForm.equipmentName} onChange={(e) => setTicketForm({ ...ticketForm, equipmentName: e.target.value })} className={inputCls} />
              <select value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })} className={inputCls}>
                {perms.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={ticketForm.priority} onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value as TicketPriority })} className={inputCls}>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input required placeholder="Fault Description *" value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} className={`${inputCls} lg:col-span-2`} />
              <button type="submit" className={`px-3.5 py-2 rounded-lg text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 sm:col-span-2 lg:col-span-4 ${theme.accent}`}>
                <Plus className="w-3.5 h-3.5" /> Raise Maintenance Ticket
              </button>
            </form>
          )}

          <div className="flex flex-wrap gap-2">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} w-48`}>
              <option value="All">All Statuses</option>
              {TICKET_WORKFLOW.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className={`${inputCls} w-40`}>
              <option value="All">All Priorities</option>
              {['Critical', 'High', 'Medium', 'Low'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredTickets.map((t) => (
              <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-white">{t.ticketNo}</span>
                      <StatusPill status={t.priority} />
                      <StatusPill status={t.status} />
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{t.kind}</span>
                    </div>
                    <div className="font-semibold text-slate-100 mt-1">{t.schoolName} ({t.district}) — {t.equipmentName || t.category}</div>
                    <div className="text-[11px] text-slate-400">{t.description}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {canPerformMaintAction(role, 'edit', perms) && t.status !== 'Closed' && (
                      <select
                        aria-label={`Change status for ${t.ticketNo}`}
                        value={t.status}
                        onChange={(e) => {
                          const nextSt = e.target.value as TicketStatus;
                          if (nextSt === 'Closed' && !canPerformMaintAction(role, 'close', perms)) {
                            return notify('Close permission restricted by Super Admin.', 'err');
                          }
                          commit(
                            {
                              ...state,
                              tickets: state.tickets.map((x) =>
                                x.id === t.id
                                  ? {
                                      ...x,
                                      status: nextSt,
                                      completedBy: nextSt === 'Verification Pending' || nextSt === 'Resolved' ? actorName : x.completedBy,
                                      updatedAt: nowStamp(),
                                      remarks: [{ timestamp: nowStamp(), actor: actorName, role, note: `Status updated to ${nextSt}.` }, ...x.remarks],
                                    }
                                  : x
                              ),
                            },
                            `Changed ${t.ticketNo} to ${nextSt}`,
                            t.ticketNo
                          );
                          notify(`${t.ticketNo} → ${nextSt}`);
                        }}
                        className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-[11px]"
                      >
                        {TICKET_WORKFLOW.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                    {canPerformMaintAction(role, 'assign', perms) && (
                      <select
                        aria-label={`Assign ${t.ticketNo}`}
                        value={t.assignedTo}
                        onChange={(e) => {
                          commit(
                            { ...state, tickets: state.tickets.map((x) => (x.id === t.id ? { ...x, assignedTo: e.target.value, status: x.status === 'New' ? 'Assigned' : x.status } : x)) },
                            `Assigned ${t.ticketNo} to ${e.target.value}`,
                            t.ticketNo
                          );
                        }}
                        className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-[11px]"
                      >
                        {['Unassigned', 'Field Engineer (ENIL)', 'Apex Solar EPC', 'Madurai Steel & Solar (Sub)'].map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400">Assigned: <strong className="text-slate-200">{t.assignedTo}</strong> • Downtime: {t.downtimeHours}h • Latest: {t.remarks[0]?.note || '—'}</div>
                {t.status === 'Closed' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      placeholder="Mandatory remark to reopen..."
                      value={reopenRemark[t.id] || ''}
                      onChange={(e) => setReopenRemark({ ...reopenRemark, [t.id]: e.target.value })}
                      className={`${inputCls} max-w-xs`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const r = reopenRemark[t.id] || '';
                        const check = canReopenTicket(r);
                        if (!check.allowed) return notify(check.reason || 'Remark required.', 'err');
                        commit(
                          {
                            ...state,
                            tickets: state.tickets.map((x) =>
                              x.id === t.id
                                ? { ...x, status: 'Under Review', updatedAt: nowStamp(), remarks: [{ timestamp: nowStamp(), actor: actorName, role, note: `REOPENED: ${r}` }, ...x.remarks] }
                                : x
                            ),
                          },
                          `Reopened ${t.ticketNo}: ${r}`,
                          t.ticketNo
                        );
                        setReopenRemark({ ...reopenRemark, [t.id]: '' });
                        notify(`${t.ticketNo} reopened.`);
                      }}
                      className={btnGhostCls}
                    >
                      <RotateCcw className="w-3 h-3" /> Reopen
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PM & CORRECTIVE */}
      {tab === 'pm' && (
        <div className="space-y-3">
          {state.pmSchedules.map((p) => (
            <div key={p.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-white flex items-center gap-2">
                  <span>{p.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{p.frequency}</span>
                  <StatusPill status={p.status} />
                </div>
                <div className="text-[11px] text-slate-400">{p.schoolName} ({p.district}) • {p.equipmentType} • Due: {p.nextDueDate} • Assigned: {p.assignedTo}</div>
              </div>
              {canPerformMaintAction(role, 'edit', perms) && p.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => {
                    commit(
                      { ...state, pmSchedules: state.pmSchedules.map((x) => (x.id === p.id ? { ...x, status: 'Completed', lastDoneDate: nowStamp().slice(0, 10) } : x)) },
                      `Completed PM schedule "${p.title}"`,
                      p.schoolName
                    );
                    notify('PM marked completed.');
                  }}
                  className={btnGhostCls}
                >
                  Mark Completed
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 4. WORK ORDERS */}
      {tab === 'work-orders' && (
        <div className="space-y-4">
          {canPerformMaintAction(role, 'create', perms) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const no = `WO-${3001 + state.workOrders.length}`;
                commit(
                  {
                    ...state,
                    workOrders: [
                      {
                        id: `wo-${Date.now()}`, woNumber: no, ticketNo: woForm.ticketNo || 'MTK-1001',
                        schoolName: 'Linked School', district: scopeDistrict || 'Madurai', projectCode: 'PRJ-LINK',
                        scope: woForm.scope, assignedTo: woForm.assignedTo, priority: 'High',
                        deadline: woForm.deadline, requiredSpares: woForm.requiredSpares || 'None',
                        progressPct: 0, status: 'Open', createdBy: actorName, verifiedBy: '', createdAt: nowStamp().slice(0, 10),
                      },
                      ...state.workOrders,
                    ],
                  },
                  `Generated work order ${no}`,
                  no
                );
                setWoForm({ ticketNo: '', scope: '', assignedTo: 'Field Engineer (ENIL)', deadline: '', requiredSpares: '' });
                notify(`${no} generated.`);
              }}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
            >
              <input placeholder="Ticket Ref (e.g. MTK-1001)" value={woForm.ticketNo} onChange={(e) => setWoForm({ ...woForm, ticketNo: e.target.value })} className={inputCls} />
              <input required placeholder="Work Scope *" value={woForm.scope} onChange={(e) => setWoForm({ ...woForm, scope: e.target.value })} className={inputCls} />
              <input placeholder="Assigned To" value={woForm.assignedTo} onChange={(e) => setWoForm({ ...woForm, assignedTo: e.target.value })} className={inputCls} />
              <input type="date" value={woForm.deadline} onChange={(e) => setWoForm({ ...woForm, deadline: e.target.value })} className={inputCls} />
              <button type="submit" className={`px-3 py-2 rounded-lg text-white text-xs font-bold ${theme.accent}`}>+ Work Order</button>
            </form>
          )}
          <div className="space-y-2">
            {state.workOrders.map((wo) => (
              <div key={wo.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-white flex items-center gap-2"><span className="font-mono">{wo.woNumber}</span> • {wo.ticketNo} <StatusPill status={wo.status} /></div>
                  <div className="text-[11px] text-slate-400">{wo.scope} • Spares: {wo.requiredSpares} • Due: {wo.deadline} • Progress: {wo.progressPct}%</div>
                </div>
                {wo.status !== 'Closed' && canPerformMaintAction(role, 'edit', perms) && (
                  <button type="button" onClick={() => commit({ ...state, workOrders: state.workOrders.map((x) => (x.id === wo.id ? { ...x, progressPct: 100, status: 'Submitted' } : x)) }, `Submitted ${wo.woNumber}`, wo.woNumber)} className={btnGhostCls}>Submit Done</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. EQUIPMENT */}
      {tab === 'equipment' && (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase text-slate-400 border-b border-slate-700">
              <tr>
                <th className="py-2 px-3">Asset / Type</th>
                <th className="py-2 px-3">Serial No</th>
                <th className="py-2 px-3">School / District</th>
                <th className="py-2 px-3">Install / Warranty</th>
                <th className="py-2 px-3">Faults / Repairs</th>
                <th className="py-2 px-3">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.equipment.map((eq) => (
                <tr key={eq.id}>
                  <td className="py-2 px-3"><strong className="text-white">{eq.equipmentType}</strong><div className="text-[10px] font-mono text-slate-400">{eq.assetCode}</div></td>
                  <td className="py-2 px-3 font-mono text-[11px]">{eq.serialNumber}</td>
                  <td className="py-2 px-3">{eq.schoolName} ({eq.district})</td>
                  <td className="py-2 px-3 text-[11px]">{eq.installDate} → {eq.warrantyUntil}</td>
                  <td className="py-2 px-3">{eq.activeFaults} active / {eq.previousRepairs} prev<div className="text-[10px] text-slate-400">{eq.replacementHistory}</div></td>
                  <td className="py-2 px-3"><StatusPill status={eq.condition} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. SPARE PARTS */}
      {tab === 'spares' && (
        <div className="space-y-3">
          {canPerformMaintAction(role, 'create', perms) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const no = `MSR-${501 + state.spareRequests.length}`;
                commit(
                  {
                    ...state,
                    spareRequests: [
                      { id: `spr-${Date.now()}`, reqNo: no, ticketNo: spareForm.ticketNo || 'MTK-1001', sku: spareForm.sku.toUpperCase(), partName: spareForm.partName, qty: Number(spareForm.qty) || 1, availableStock: 0, unitCost: Number(spareForm.unitCost) || 0, projectCode: 'PRJ-LINK', status: 'Requested', requestedBy: actorName, createdAt: nowStamp().slice(0, 10) },
                      ...state.spareRequests,
                    ],
                  },
                  `Requested spare part ${spareForm.partName} (${no})`,
                  no
                );
                setSpareForm({ ticketNo: '', sku: '', partName: '', qty: '1', unitCost: '0' });
                notify(`Spare request ${no} synced to Warehouse Management.`);
              }}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
            >
              <input placeholder="Ticket No" value={spareForm.ticketNo} onChange={(e) => setSpareForm({ ...spareForm, ticketNo: e.target.value })} className={inputCls} />
              <input required placeholder="SKU *" value={spareForm.sku} onChange={(e) => setSpareForm({ ...spareForm, sku: e.target.value })} className={inputCls} />
              <input required placeholder="Part Name *" value={spareForm.partName} onChange={(e) => setSpareForm({ ...spareForm, partName: e.target.value })} className={inputCls} />
              <input type="number" min="1" placeholder="Qty" value={spareForm.qty} onChange={(e) => setSpareForm({ ...spareForm, qty: e.target.value })} className={inputCls} />
              <button type="submit" className={`px-3 py-2 rounded-lg text-white text-xs font-bold ${theme.accent}`}>Request Spare</button>
            </form>
          )}
          <div className="space-y-2">
            {state.spareRequests.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
                <div><strong className="text-white">{s.reqNo} • {s.partName} ({s.qty})</strong> • Ticket {s.ticketNo} <StatusPill status={s.status} /><div className="text-[11px] text-slate-400">SKU: {s.sku} • Stock: {s.availableStock} • Cost: ₹{(s.qty * s.unitCost).toLocaleString()}</div></div>
                {role === 'warehouse-portal' && s.status !== 'Issued' && (
                  <button type="button" onClick={() => commit({ ...state, spareRequests: state.spareRequests.map((x) => (x.id === s.id ? { ...x, status: 'Issued' } : x)) }, `Issued spare ${s.reqNo}`, s.reqNo)} className={btnGhostCls}>Issue from Stock</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. IOT ALERTS (Demo Data badged; Equipment Failure vs Comm Loss) */}
      {tab === 'iot' && (
        <div className="space-y-3">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span><strong>Demo Data Stream:</strong> Simulated IoT readings are explicitly marked below. <strong>Equipment Failure</strong> is separated from <strong>Communication Loss</strong>.</span>
          </div>
          {state.iotAlerts.map((a) => (
            <div key={a.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">DEMO DATA</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${a.faultKind === 'Equipment Failure' ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : a.faultKind === 'Communication Loss' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'}`}>
                    {a.faultKind}
                  </span>
                  <strong className="text-white">{a.plantCode} • {a.schoolName}</strong>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">{a.message} ({a.metric})</div>
              </div>
              {a.convertedTicketNo ? (
                <span className="text-[11px] font-mono text-emerald-300">Linked: {a.convertedTicketNo}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const updated = convertIotAlertToTicket(state, a.id, actorName, role);
                    commit(updated);
                    notify('Converted Demo IoT alert into a maintenance ticket.');
                  }}
                  className={btnGhostCls}
                >
                  Convert to Ticket
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 8. VERIFICATION (Strict No Self-Approval) */}
      {tab === 'verify' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Verifier Identity (no self-approval enforced):</span>
            <input placeholder={`Default: ${actorName}`} value={verifyActor} onChange={(e) => setVerifyActor(e.target.value)} className={`${inputCls} w-64`} />
          </div>
          {scopedTickets.filter((t) => t.status === 'Verification Pending' || t.status === 'Resolved').length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-900 border border-dashed border-slate-700 text-center text-xs text-slate-400">No tickets awaiting verification.</div>
          ) : (
            scopedTickets.filter((t) => t.status === 'Verification Pending' || t.status === 'Resolved').map((t) => {
              const reviewer = verifyActor.trim() || actorName;
              const check = canVerifyTicket(t, reviewer, role, perms);
              return (
                <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-white">{t.ticketNo} • {t.schoolName} <StatusPill status={t.status} /></div>
                    <div className="text-[11px] text-slate-400">Completed by: {t.completedBy || '—'} • Before: {t.beforePhotoRef || 'None'} • After: {t.afterPhotoRef || 'None'}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!check.allowed) return notify(check.reason || 'Verification blocked.', 'err');
                        commit(
                          { ...state, tickets: state.tickets.map((x) => (x.id === t.id ? { ...x, status: 'Closed', verifiedBy: reviewer } : x)) },
                          `Verified & closed ${t.ticketNo}`,
                          t.ticketNo
                        );
                        notify(`${t.ticketNo} verified and closed.`);
                      }}
                      className={btnGhostCls}
                    >
                      Verify & Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        commit(
                          { ...state, tickets: state.tickets.map((x) => (x.id === t.id ? { ...x, status: 'In Progress' } : x)) },
                          `Rejected completion on ${t.ticketNo} (reopened)`,
                          t.ticketNo
                        );
                        notify(`${t.ticketNo} rejected & returned to In Progress.`);
                      }}
                      className={btnGhostCls}
                    >
                      Reject / Reopen
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 9. WARRANTY & AMC */}
      {tab === 'warranty' && (
        <div className="space-y-2.5">
          {state.warrantyAmc.map((w) => (
            <div key={w.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-white flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px]">{w.type}</span>{w.assetOrContract} <StatusPill status={w.claimStatus} /></div>
                <div className="text-[11px] text-slate-400">{w.oemOrVendor} • {w.schoolName} • Valid until: {w.validUntil} • Next service: {w.nextServiceDate}</div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border self-center ${w.coverage === 'Covered' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>{w.coverage}</span>
            </div>
          ))}
        </div>
      )}

      {/* 10. EXPENSES & BILLING (Separate Verification -> Govt Approval -> Finance Payment) */}
      {tab === 'expenses' && (
        <div className="space-y-3">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
            Separate stages enforced: <strong>1. Expense Verification</strong> → <strong>2. Government Approval</strong> → <strong>3. Finance Payment Processing</strong>
          </div>
          {state.expenses.map((ex) => (
            <div key={ex.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <strong className="text-white">{ex.billNo} • {ex.category}</strong> ({ex.vendor}) — Ticket {ex.ticketNo}
                  <div className="text-[11px] text-slate-400">{ex.schoolName} ({ex.district}) • Budget ₹{ex.budgetAmount.toLocaleString()} vs Actual <strong className={ex.actualAmount > ex.budgetAmount ? 'text-rose-300' : 'text-emerald-300'}>₹{ex.actualAmount.toLocaleString()}</strong></div>
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-200">Verify: <strong>{ex.verificationStatus}</strong></span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-200">Govt: <strong>{ex.govtApprovalStatus}</strong></span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-200">Pay: <strong>{ex.financePaymentStatus}</strong></span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ex.verificationStatus === 'Pending' && (
                  <button type="button" onClick={() => {
                    const res = advanceExpenseStage(ex, 'verify', 'Verified', role);
                    if (!res.ok) return notify(res.error || 'Blocked.', 'err');
                    commit({ ...state, expenses: state.expenses.map((x) => (x.id === ex.id ? res.updated! : x)) }, `Verified expense ${ex.billNo}`, ex.billNo);
                  }} className={btnGhostCls}>Verify Expense</button>
                )}
                {ex.verificationStatus === 'Verified' && ex.govtApprovalStatus === 'Pending' && (
                  <button type="button" onClick={() => {
                    const res = advanceExpenseStage(ex, 'govt-approve', 'Approved', role);
                    if (!res.ok) return notify(res.error || 'Blocked.', 'err');
                    commit({ ...state, expenses: state.expenses.map((x) => (x.id === ex.id ? res.updated! : x)) }, `Govt approved ${ex.billNo}`, ex.billNo);
                  }} className={btnGhostCls}>Govt Approve</button>
                )}
                {ex.govtApprovalStatus === 'Approved' && ex.financePaymentStatus !== 'Paid' && (
                  <button type="button" onClick={() => {
                    const res = advanceExpenseStage(ex, 'pay', 'Paid', role);
                    if (!res.ok) return notify(res.error || 'Blocked.', 'err');
                    commit({ ...state, expenses: state.expenses.map((x) => (x.id === ex.id ? res.updated! : x)) }, `Marked ${ex.billNo} paid`, ex.billNo);
                  }} className={btnGhostCls}>Mark Paid</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 11. CALENDAR */}
      {tab === 'calendar' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(['Daily', 'Weekly', 'Monthly'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setCalMode(m)} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${calMode === m ? theme.badge : 'bg-slate-900 border-slate-800 text-slate-400'}`}>{m}</button>
              ))}
            </div>
            <select value={calDistrict} onChange={(e) => setCalDistrict(e.target.value)} className={`${inputCls} w-44`}>
              <option value="All">All Districts</option>
              {['Madurai', 'Chennai', 'Coimbatore'].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {state.pmSchedules.filter((p) => calDistrict === 'All' || p.district === calDistrict).map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex justify-between gap-2"><span className="font-mono text-indigo-300">{p.nextDueDate}</span><StatusPill status={p.status} /></div>
                <div className="font-bold text-white">{p.title}</div>
                <div className="text-[11px] text-slate-400">{calMode} view • {p.schoolName} ({p.district})</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12. REPORTS & ANALYTICS */}
      {tab === 'reports' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                triggerCsvDownload('enil-maintenance-report.csv', buildMaintCsv(state, policy.viewFinancials));
                notify('Exported maintenance CSV report.');
              }}
              className={`px-3.5 py-2 rounded-lg text-white text-xs font-bold inline-flex items-center gap-1.5 ${theme.accent}`}
            >
              <Download className="w-3.5 h-3.5" /> Export CSV / Excel
            </button>
            <button type="button" onClick={() => window.print()} className={btnGhostCls}>
              <Printer className="w-3.5 h-3.5" /> Print / PDF Summary
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-slate-400">Open / Closed</div><div className="text-lg font-bold text-white">{analytics.openTickets} / {analytics.closedTickets}</div></div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-slate-400">PM Compliance</div><div className="text-lg font-bold text-white">{analytics.pmCompliancePct}%</div></div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-slate-400">Total Downtime</div><div className="text-lg font-bold text-white">{analytics.totalDowntimeHrs} hrs</div></div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-slate-400">Spare Consumption</div><div className="text-lg font-bold text-white">₹{analytics.spareCost.toLocaleString()}</div></div>
          </div>
        </div>
      )}

      {!policy?.view && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Super Admin has disabled Maintenance access for this role.
        </div>
      )}
    </div>
  );
};
