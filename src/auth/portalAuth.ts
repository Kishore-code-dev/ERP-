import { checkStoredUserAccessBlocked } from '../superAdmin/uamLogic';

export type AuthRoleId = 'super-admin' | 'gov-authority' | 'main-contractor' | 'subcontractor' | 'regional-manager' | 'district-manager' | 'school-portal' | 'warehouse-portal' | 'field-engineer' | 'fleet-portal' | 'enterprise';

export interface PortalUserAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  title: string;
  roleId: AuthRoleId;
  portalId: string | null; // null opens Master Hub
  badge: string;
  accent: string;
  allowedPortals: string[]; // ['*'] for Super Admin
}

export const PORTAL_SESSION_STORAGE_KEY = 'omnicenter_auth_session_v1';

export const PORTAL_ACCOUNTS: PortalUserAccount[] = [
  {
    id: 'u-admin',
    email: 'aishvarya.satheeshkumar@gmail.com',
    password: 'Admin@2026',
    name: 'Aishvarya S',
    title: 'Super Administrator',
    roleId: 'super-admin',
    portalId: 'super-admin',
    badge: 'SA-00',
    accent: 'blue',
    allowedPortals: ['*'],
  },
  {
    id: 'gov-off-01',
    email: 'nodal.authority@tn.gov.in',
    password: 'GovLogin@2026',
    name: 'Dr. R. Kavitha, IAS',
    title: 'Director & State Nodal Officer',
    roleId: 'gov-authority',
    portalId: 'gov-authority',
    badge: 'GA-01',
    accent: 'emerald',
    allowedPortals: ['gov-authority'],
  },
  {
    id: 'fl-rep-01',
    email: 'fleet.mgr@enilsolar.org',
    password: 'Fleet@2026',
    name: 'S. Karthikeyan',
    title: 'Fleet & Route Controller',
    roleId: 'fleet-portal',
    portalId: 'fleet-portal',
    badge: 'FL-01',
    accent: 'amber',
    allowedPortals: ['fleet-portal'],
  },
  {
    id: 'mc-rep-01',
    email: 'ops@apexsolarepc.com',
    password: 'Contractor@2026',
    name: 'Suresh Menon',
    title: 'Main Contractor Project Director',
    roleId: 'main-contractor',
    portalId: 'main-contractor',
    badge: 'MC-01',
    accent: 'amber',
    allowedPortals: ['main-contractor'],
  },
  {
    id: 'sc-rep-01',
    email: 'lead@maduraisteel.in',
    password: 'Subcon@2026',
    name: 'K. Murugan',
    title: 'Subcontractor Site Lead',
    roleId: 'subcontractor',
    portalId: 'subcontractor',
    badge: 'SC-01',
    accent: 'cyan',
    allowedPortals: ['subcontractor'],
  },
  {
    id: 'rm-rep-01',
    email: 'regional.mgr@enilsolar.org',
    password: 'Regional@2026',
    name: 'N.Aravindh Kumar',
    title: 'Regional Manager',
    roleId: 'regional-manager',
    portalId: 'regional-manager',
    badge: 'RM-01',
    accent: 'violet',
    allowedPortals: ['regional-manager'],
  },
  {
    id: 'dm-rep-01',
    email: 'district.mdu@enilsolar.org',
    password: 'District@2026',
    name: 'K. Kaviyarasan',
    title: 'District Manager (Madurai)',
    roleId: 'district-manager',
    portalId: 'district-manager',
    badge: 'DM-01',
    accent: 'sky',
    allowedPortals: ['district-manager'],
  },
  {
    id: 'sm-rep-01',
    email: 'school.admin@enilsolar.org',
    password: 'School@2026',
    name: 'School Administrator',
    title: 'School Portal Admin',
    roleId: 'school-portal',
    portalId: 'school-portal',
    badge: 'SM-01',
    accent: 'teal',
    allowedPortals: ['school-portal'],
  },
  {
    id: 'wm-rep-01',
    email: 'warehouse.mgr@enilsolar.org',
    password: 'Warehouse@2026',
    name: 'Warehouse Manager',
    title: 'Warehouse Portal Manager',
    roleId: 'warehouse-portal',
    portalId: 'warehouse-portal',
    badge: 'WM-01',
    accent: 'orange',
    allowedPortals: ['warehouse-portal'],
  },
  {
    id: 'fe-rep-01',
    email: 'field.eng@enilsolar.org',
    password: 'Field@2026',
    name: 'Field Engineer',
    title: 'Field Engineer Portal',
    roleId: 'field-engineer',
    portalId: 'field-engineer',
    badge: 'FE-01',
    accent: 'indigo',
    allowedPortals: ['field-engineer'],
  },
];

export function authenticatePortalUser(
  email: string,
  password: string
): { ok: boolean; user?: PortalUserAccount; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Please enter both email address and password.' };
  }
  const found = PORTAL_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail);
  if (!found || found.password !== password) {
    return { ok: false, error: 'Invalid email or password. Use a valid portal account.' };
  }
  const accessCheck = checkStoredUserAccessBlocked(cleanEmail);
  if (accessCheck.blocked) {
    return { ok: false, error: accessCheck.reason || 'Account access is disabled.' };
  }
  return { ok: true, user: found };
}

export function canUserAccessPortal(user: PortalUserAccount, portalId: string): boolean {
  return user.allowedPortals.includes('*') || user.allowedPortals.includes(portalId);
}

export function canManagePlatformPortals(user: PortalUserAccount | null | undefined): boolean {
  return Boolean(user && user.allowedPortals.includes('*'));
}

export function filterAccessiblePortals<T extends { id: string }>(
  user: PortalUserAccount,
  portals: T[]
): T[] {
  return portals.filter((p) => canUserAccessPortal(user, p.id));
}

export function filterAccessibleApprovals<T extends { portalId: string }>(
  user: PortalUserAccount,
  approvals: T[]
): T[] {
  return approvals.filter((a) => canUserAccessPortal(user, a.portalId));
}

export function filterAccessibleAuditLogs<T extends { portalId: string }>(
  user: PortalUserAccount,
  logs: T[]
): T[] {
  return logs.filter((l) => canUserAccessPortal(user, l.portalId));
}

export function loadSavedSession(): PortalUserAccount | null {
  try {
    const raw = sessionStorage.getItem(PORTAL_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const id = JSON.parse(raw)?.id;
    return PORTAL_ACCOUNTS.find((a) => a.id === id) || null;
  } catch {
    return null;
  }
}

export function saveSession(user: PortalUserAccount | null): void {
  try {
    if (!user) sessionStorage.removeItem(PORTAL_SESSION_STORAGE_KEY);
    else sessionStorage.setItem(PORTAL_SESSION_STORAGE_KEY, JSON.stringify({ id: user.id }));
  } catch {
    // ignore
  }
}
