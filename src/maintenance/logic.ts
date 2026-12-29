import {
  MaintAction,
  MaintExpense,
  MaintPermissionConfig,
  MaintRoleId,
  MaintState,
  MaintTab,
  MaintTicket,
  TicketStatus,
  VelvetTheme,
} from './types';
import { SEED_MAINTENANCE_STATE } from './seedData';

export const MAINT_STORAGE_KEY = 'enil_shared_maintenance_v1';
export const MAINT_PERM_STORAGE_KEY = 'enil_maintenance_perms_v1';
export const MAINT_THEME_KEY = 'enil_velvet_theme_v1';

export const TICKET_WORKFLOW: TicketStatus[] = [
  'New',
  'Under Review',
  'Assigned',
  'In Progress',
  'Waiting for Spare Parts',
  'Resolved',
  'Verification Pending',
  'Closed',
];

export const VELVET_THEMES: { id: VelvetTheme; label: string; bar: string; accent: string; badge: string }[] = [
  { id: 'emerald-velvet', label: 'Emerald Green Velvet', bar: 'border-emerald-500/40 bg-[#071815]', accent: 'bg-emerald-600 hover:bg-emerald-500', badge: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' },
  { id: 'copper-velvet', label: 'Copper Rust Velvet', bar: 'border-amber-600/40 bg-[#1a110b]', accent: 'bg-amber-700 hover:bg-amber-600', badge: 'text-amber-300 bg-amber-500/15 border-amber-500/30' },
  { id: 'royal-velvet', label: 'Royal Purple Velvet', bar: 'border-purple-500/40 bg-[#140d1e]', accent: 'bg-purple-600 hover:bg-purple-500', badge: 'text-purple-300 bg-purple-500/15 border-purple-500/30' },
];

const ALL_TABS: MaintTab[] = ['dashboard', 'tickets', 'pm', 'work-orders', 'equipment', 'spares', 'iot', 'verify', 'warranty', 'expenses', 'calendar', 'reports'];

/**
 * Modular role-based maintenance policy map.
 * Uses existing ENIL roles only — no separate Maintenance Manager role is introduced yet.
 * Adding a dedicated role later only requires adding one entry here.
 */
export const DEFAULT_MAINT_PERMS: MaintPermissionConfig = {
  categories: [
    'Inverter Fault',
    'Panel Cleaning',
    'Electrical Safety',
    'IoT Connectivity',
    'Battery Issue',
    'Mounting Structure',
    'Cable / Connector',
    'Warranty Replacement',
  ],
  roles: {
    'gov-authority': {
      view: true, create: false, edit: false, assign: false, verify: false, approve: true, close: false, viewFinancials: true, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'equipment', 'warranty', 'expenses', 'reports'],
    },
    'regional-manager': {
      view: true, create: true, edit: true, assign: true, verify: true, approve: true, close: true, viewFinancials: true, configureCategories: false,
      visibleTabs: ALL_TABS,
    },
    'district-manager': {
      view: true, create: true, edit: true, assign: true, verify: true, approve: false, close: true, viewFinancials: true, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'work-orders', 'equipment', 'spares', 'iot', 'verify', 'expenses', 'calendar', 'reports'],
    },
    'school-portal': {
      view: true, create: true, edit: false, assign: false, verify: false, approve: false, close: false, viewFinancials: false, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'warranty', 'calendar'],
    },
    'field-engineer': {
      view: true, create: true, edit: true, assign: false, verify: true, approve: false, close: false, viewFinancials: false, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'work-orders', 'equipment', 'spares', 'iot', 'verify', 'calendar', 'reports'],
    },
    'warehouse-portal': {
      view: true, create: false, edit: true, assign: false, verify: false, approve: false, close: false, viewFinancials: false, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'spares', 'equipment', 'reports'],
    },
    'main-contractor': {
      view: true, create: true, edit: true, assign: true, verify: true, approve: false, close: false, viewFinancials: false, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'work-orders', 'equipment', 'spares', 'verify', 'calendar', 'reports'],
    },
    'subcontractor': {
      view: true, create: false, edit: true, assign: false, verify: false, approve: false, close: false, viewFinancials: false, configureCategories: false,
      visibleTabs: ['dashboard', 'tickets', 'pm', 'work-orders', 'calendar'],
    },
    'super-admin': {
      view: true, create: true, edit: true, assign: true, verify: true, approve: false, close: false, viewFinancials: true, configureCategories: true,
      visibleTabs: ALL_TABS,
    },
  },
  changeHistory: [],
};

export function loadMaintState(): MaintState {
  try {
    const raw = localStorage.getItem(MAINT_STORAGE_KEY);
    if (raw) return { ...SEED_MAINTENANCE_STATE, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return SEED_MAINTENANCE_STATE;
}

export function saveMaintState(state: MaintState): void {
  try {
    localStorage.setItem(MAINT_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event('enil-maint-sync'));
  } catch {
    // ignore
  }
}

export function loadMaintPerms(): MaintPermissionConfig {
  try {
    const raw = localStorage.getItem(MAINT_PERM_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...DEFAULT_MAINT_PERMS,
        ...p,
        roles: { ...DEFAULT_MAINT_PERMS.roles, ...(p.roles || {}) },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_MAINT_PERMS;
}

export function saveMaintPerms(cfg: MaintPermissionConfig): void {
  try {
    localStorage.setItem(MAINT_PERM_STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event('enil-maint-sync'));
  } catch {
    // ignore
  }
}

export function loadVelvetTheme(): VelvetTheme {
  try {
    const raw = localStorage.getItem(MAINT_THEME_KEY) as VelvetTheme | null;
    if (raw && VELVET_THEMES.some((t) => t.id === raw)) return raw;
  } catch {
    // ignore
  }
  return 'emerald-velvet';
}

export function saveVelvetTheme(theme: VelvetTheme): void {
  try {
    localStorage.setItem(MAINT_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function canPerformMaintAction(
  role: MaintRoleId,
  action: MaintAction,
  perms: MaintPermissionConfig
): boolean {
  return !!perms.roles[role]?.[action];
}

/**
 * Security Rule: Strict no self-approval on maintenance verification.
 */
export function canVerifyTicket(
  ticket: MaintTicket,
  actorName: string,
  role: MaintRoleId,
  perms: MaintPermissionConfig
): { allowed: boolean; reason?: string } {
  if (!canPerformMaintAction(role, 'verify', perms)) {
    return { allowed: false, reason: `Role "${role}" is not permitted to verify maintenance completions.` };
  }
  if (ticket.status === 'Closed') {
    return { allowed: false, reason: 'Ticket is already closed. Reopen with remarks if unresolved.' };
  }
  const actor = actorName.trim().toLowerCase();
  if (
    (ticket.completedBy && ticket.completedBy.trim().toLowerCase() === actor) ||
    (!ticket.completedBy && ticket.createdBy.trim().toLowerCase() === actor)
  ) {
    return { allowed: false, reason: 'Self-approval blocked: the person who completed or submitted work cannot verify it.' };
  }
  return { allowed: true };
}

export function canReopenTicket(remarks: string): { allowed: boolean; reason?: string } {
  if (!remarks || !remarks.trim()) {
    return { allowed: false, reason: 'Reopening a rejected or unresolved ticket requires explanatory remarks.' };
  }
  return { allowed: true };
}

/**
 * Separate stages: Expense Verification -> Government Approval -> Finance Payment Processing.
 */
export function advanceExpenseStage(
  exp: MaintExpense,
  stage: 'verify' | 'govt-approve' | 'pay',
  decision: 'Approved' | 'Verified' | 'Rejected' | 'Paid' | 'Scheduled',
  role: MaintRoleId
): { ok: boolean; updated?: MaintExpense; error?: string } {
  if (stage === 'verify') {
    if (!['district-manager', 'regional-manager'].includes(role)) {
      return { ok: false, error: 'Only District or Regional Management can verify maintenance expenses.' };
    }
    return { ok: true, updated: { ...exp, verificationStatus: decision === 'Rejected' ? 'Rejected' : 'Verified' } };
  }
  if (stage === 'govt-approve') {
    if (exp.verificationStatus !== 'Verified') {
      return { ok: false, error: 'Expense must be verified by District/Regional Management before Government approval.' };
    }
    if (!['gov-authority', 'regional-manager'].includes(role)) {
      return { ok: false, error: 'Only Government Authority can issue Government approval.' };
    }
    return { ok: true, updated: { ...exp, govtApprovalStatus: decision === 'Rejected' ? 'Rejected' : 'Approved' } };
  }
  if (exp.govtApprovalStatus !== 'Approved') {
    return { ok: false, error: 'Finance payment requires completed Government approval first.' };
  }
  return { ok: true, updated: { ...exp, financePaymentStatus: decision === 'Paid' ? 'Paid' : 'Scheduled' } };
}

export function convertIotAlertToTicket(
  state: MaintState,
  alertId: string,
  actor: string,
  role: MaintRoleId
): MaintState {
  const alert = state.iotAlerts.find((a) => a.id === alertId);
  if (!alert || alert.convertedTicketNo) return state;
  const nextNo = `MTK-${1001 + state.tickets.length}`;
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const newTicket: MaintTicket = {
    id: `mtk-${Date.now()}`,
    ticketNo: nextNo,
    kind: 'IoT Alert',
    schoolName: alert.schoolName,
    district: alert.district,
    projectCode: alert.plantCode,
    plantCode: alert.plantCode,
    equipmentName: `${alert.faultKind} (${alert.plantCode})`,
    category: alert.faultKind === 'Communication Loss' ? 'IoT Connectivity' : 'Inverter Fault',
    description: `[Demo IoT Alert] ${alert.message} (${alert.metric})`,
    priority: alert.severity === 'Critical' ? 'Critical' : 'High',
    status: 'New',
    assignedTo: 'Unassigned',
    assignedRole: 'field-engineer',
    attachmentRef: '',
    beforePhotoRef: '',
    afterPhotoRef: '',
    downtimeHours: 0,
    createdBy: actor,
    completedBy: '',
    verifiedBy: '',
    createdAt: stamp,
    updatedAt: stamp,
    remarks: [{ timestamp: stamp, actor, role, note: `Converted from Demo IoT Alert (${alert.faultKind}).` }],
  };
  return {
    ...state,
    tickets: [newTicket, ...state.tickets],
    iotAlerts: state.iotAlerts.map((a) => (a.id === alertId ? { ...a, convertedTicketNo: nextNo } : a)),
    auditTrail: [
      { id: `ma-${Date.now()}`, timestamp: stamp, actor, role, action: `Converted IoT alert (${alert.faultKind}) to ${nextNo}`, target: alert.plantCode },
      ...state.auditTrail,
    ],
  };
}

export function computeMaintAnalytics(state: MaintState) {
  const openTickets = state.tickets.filter((t) => t.status !== 'Closed').length;
  const closedTickets = state.tickets.filter((t) => t.status === 'Closed').length;
  const criticalOpen = state.tickets.filter((t) => t.status !== 'Closed' && t.priority === 'Critical').length;
  const pmTotal = state.pmSchedules.length;
  const pmCompliant = state.pmSchedules.filter((p) => p.status !== 'Overdue').length;
  const pmCompliancePct = pmTotal > 0 ? Math.round((pmCompliant / pmTotal) * 100) : 0;
  const totalDowntimeHrs = state.tickets.reduce((s, t) => s + t.downtimeHours, 0);
  const totalBudget = state.expenses.reduce((s, e) => s + e.budgetAmount, 0);
  const totalActual = state.expenses.reduce((s, e) => s + e.actualAmount, 0);
  const spareCost = state.spareRequests.reduce((s, r) => s + r.qty * r.unitCost, 0);
  const renewalsDue = state.warrantyAmc.filter((w) => w.claimStatus === 'Renewal Due' || w.claimStatus === 'Claim Open').length;

  const byDistrict: Record<string, { open: number; closed: number }> = {};
  for (const t of state.tickets) {
    if (!byDistrict[t.district]) byDistrict[t.district] = { open: 0, closed: 0 };
    if (t.status === 'Closed') byDistrict[t.district].closed += 1;
    else byDistrict[t.district].open += 1;
  }

  return {
    openTickets,
    closedTickets,
    criticalOpen,
    pmCompliancePct,
    pmOverdue: state.pmSchedules.filter((p) => p.status === 'Overdue').length,
    totalDowntimeHrs,
    totalBudget,
    totalActual,
    spareCost,
    renewalsDue,
    byDistrict,
  };
}

export function buildMaintCsv(state: MaintState, includeFinancials: boolean): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const row = (cols: unknown[]) => cols.map(esc).join(',');
  const header = ['Ticket No', 'Type', 'School', 'District', 'Equipment', 'Category', 'Priority', 'Status', 'Assigned To', 'Downtime Hrs'];
  const lines = [
    row(header),
    ...state.tickets.map((t) =>
      row([t.ticketNo, t.kind, t.schoolName, t.district, t.equipmentName, t.category, t.priority, t.status, t.assignedTo, t.downtimeHours])
    ),
  ];
  if (includeFinancials) {
    lines.push('');
    lines.push(row(['Bill No', 'Ticket', 'District', 'Category', 'Budget', 'Actual', 'Verification', 'Govt Approval', 'Payment']));
    for (const e of state.expenses) {
      lines.push(row([e.billNo, e.ticketNo, e.district, e.category, e.budgetAmount, e.actualAmount, e.verificationStatus, e.govtApprovalStatus, e.financePaymentStatus]));
    }
  }
  return lines.join('\n');
}
