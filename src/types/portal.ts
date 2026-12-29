export type PortalStatus = 'active' | 'in_development' | 'maintenance' | 'planned';
export type ModuleStatus = 'operational' | 'syncing' | 'needs_review' | 'degraded';
export type ModuleCategory = 'operations' | 'analytics' | 'management' | 'governance' | 'workflows';

export interface PortalKPI {
  id: string;
  label: string;
  value: string;
  change: string;
  period: string;
  trend: 'up' | 'down' | 'neutral';
}

export interface PortalModule {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  status: ModuleStatus;
  category: ModuleCategory;
  features: string[];
  metric: {
    label: string;
    value: string;
    change: string;
    positive?: boolean;
  };
  records?: Array<{
    id: string;
    title: string;
    status: string;
    updatedAt: string;
    meta?: string;
    assignee?: string;
  }>;
}

export interface PortalTheme {
  primary: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  gradient: string;
}

export interface Portal {
  id: string;
  name: string;
  code: string;
  tagline: string;
  department: string;
  icon: string;
  leadRole: string;
  activeUsersCount: number;
  status: PortalStatus;
  theme: PortalTheme;
  modules: PortalModule[];
  kpis: PortalKPI[];
  isCustom?: boolean;
  createdAt: string;
}

export interface ApprovalItem {
  id: string;
  portalId: string;
  portalName: string;
  title: string;
  requester: string;
  department: string;
  amount?: string;
  type: 'leave' | 'expense' | 'compliance' | 'access' | 'procurement';
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  details?: string;
}

export interface AuditLog {
  id: string;
  portalId: string;
  portalName: string;
  timestamp: string;
  actor: string;
  action: string;
  module: string;
  status: 'success' | 'warning' | 'alert';
}

export interface UserRole {
  id: string;
  name: string;
  title: string;
  avatar: string;
  permissions: string[];
  accessiblePortals: string[]; // portal IDs, or ['*'] for all
}
