import {
  AccessRequest,
  AuditEntry,
  PermissionAction,
  SARole,
  SAUser,
} from './types';

export const RESTRICTED_SUPER_ADMIN_ACTIONS = [
  'Approve project payments',
  'Release payments',
  'Approve technical designs',
  'Approve quality clearance',
  'Approve commissioning on behalf of the authorised engineer',
  'Give government acceptance',
  'Approve maintenance service closure',
  'Modify installation records without the relevant permission',
  'Edit or delete audit logs',
  'Bypass self-approval restrictions',
] as const;

export const PERMISSION_MODULES = [
  'users',
  'roles',
  'organisation',
  'master_data',
  'access_requests',
  'installation_records',
  'payments',
  'technical_designs',
  'quality_clearance',
  'commissioning',
  'govt_acceptance',
  'maintenance_closure',
  'audit_logs',
] as const;

const BUSINESS_APPROVAL_MODULES = new Set([
  'payments',
  'technical_designs',
  'quality_clearance',
  'commissioning',
  'govt_acceptance',
  'maintenance_closure',
]);

export function detectPermissionConflicts(role: SARole): string[] {
  const conflicts: string[] = [];

  if (role.code === 'SUPER_ADMIN') {
    for (const mod of BUSINESS_APPROVAL_MODULES) {
      if (role.permissions[mod]?.approve) {
        conflicts.push(
          `Super Admin cannot hold business approval authority on "${mod.replace(/_/g, ' ')}".`
        );
      }
    }
    const auditPerms = role.permissions.audit_logs;
    if (auditPerms?.edit || auditPerms?.delete || auditPerms?.create) {
      conflicts.push('Audit logs are strictly read-only. Edit/Create/Delete must remain disabled.');
    }
  }

  for (const [mod, actions] of Object.entries(role.permissions)) {
    if (actions.approve && actions.create && BUSINESS_APPROVAL_MODULES.has(mod)) {
      conflicts.push(
        `Self-approval risk in "${mod.replace(/_/g, ' ')}": cannot combine Create and Approve.`
      );
    }
    if ((actions.edit || actions.delete || actions.approve || actions.verify || actions.reject || actions.configure || actions.assign) && !actions.view) {
      conflicts.push(
        `Invalid permission in "${mod.replace(/_/g, ' ')}": View must be enabled before Edit/Delete/Assign/Verify/Approve/Reject/Configure.`
      );
    }
  }

  return conflicts;
}

export function canTogglePermission(
  roleCode: string,
  module: string,
  action: PermissionAction
): { allowed: boolean; reason?: string } {
  if (module === 'audit_logs' && (action === 'edit' || action === 'delete' || action === 'create' || action === 'configure')) {
    return {
      allowed: false,
      reason: 'Audit logs are strictly read-only and cannot be created, edited, deleted, or reconfigured manually.',
    };
  }
  if (roleCode === 'SUPER_ADMIN' && action === 'approve' && BUSINESS_APPROVAL_MODULES.has(module)) {
    return {
      allowed: false,
      reason: `Universal Restriction: Super Admin cannot approve ${module.replace(/_/g, ' ')}.`,
    };
  }
  return { allowed: true };
}

export function evaluateAccessRequestDecision(
  request: AccessRequest,
  actorId: string,
  actorName: string,
  decision: 'approved' | 'rejected',
  note?: string
): { allowed: boolean; error?: string; updated?: AccessRequest } {
  if (request.locked && request.status !== 'pending') {
    return {
      allowed: false,
      error: 'Approved/processed records are locked. Reopen with a documented reason first.',
    };
  }
  if (request.requesterId === actorId) {
    return {
      allowed: false,
      error: 'Universal Security Rule: Self-approval or self-processing of your own access request is blocked.',
    };
  }

  return {
    allowed: true,
    updated: {
      ...request,
      status: decision,
      locked: true,
      decisionBy: actorName,
      decisionAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      decisionNote: note?.trim() || (decision === 'approved' ? 'Verified and approved.' : 'Request declined.'),
    },
  };
}

export function reopenLockedAccessRequest(
  request: AccessRequest,
  actorName: string,
  actorRole: string,
  reason: string
): { allowed: boolean; error?: string; updated?: AccessRequest; audit?: AuditEntry } {
  const cleanReason = reason.trim();
  if (cleanReason.length < 5) {
    return {
      allowed: false,
      error: 'A clear reason (at least 5 characters) is mandatory to reopen a locked record.',
    };
  }

  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return {
    allowed: true,
    updated: {
      ...request,
      status: 'pending',
      locked: false,
      reopenReason: cleanReason,
    },
    audit: {
      id: `AUD-${Date.now()}`,
      timestamp: now,
      actor: actorName,
      actorRole,
      category: 'reopen',
      module: 'Access Requests',
      action: `Reopened locked access request ${request.id}`,
      target: request.targetUserName,
      reason: cleanReason,
      severity: 'warning',
    },
  };
}

export function computeUserStats(users: SAUser[]) {
  return {
    total: users.length,
    active: users.filter((u) => u.status === 'active').length,
    inactive: users.filter((u) => u.status === 'inactive').length,
    suspended: users.filter((u) => u.status === 'suspended').length,
    pending: users.filter((u) => u.status === 'pending').length,
  };
}

export function filterSAUsers(
  users: SAUser[],
  opts: { search?: string; status?: string; roleId?: string; zoneId?: string }
): SAUser[] {
  const q = (opts.search || '').trim().toLowerCase();
  return users.filter((u) => {
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.empId.toLowerCase().includes(q);
    const matchStatus = !opts.status || opts.status === 'all' || u.status === opts.status;
    const matchRole = !opts.roleId || opts.roleId === 'all' || u.roleId === opts.roleId;
    const matchZone =
      !opts.zoneId || opts.zoneId === 'all' || u.zoneIds.includes(opts.zoneId) || u.zoneIds.includes('ALL');
    return matchQ && matchStatus && matchRole && matchZone;
  });
}

export function buildUsersCsv(
  users: SAUser[],
  roleNameMap: Record<string, string>,
  deptNameMap: Record<string, string>
): string {
  const headers = ['Employee ID', 'Name', 'Email', 'Role', 'Department', 'Status', 'Access Expiry', 'Last Login'];
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = users.map((u) =>
    [
      u.empId,
      u.name,
      u.email,
      roleNameMap[u.roleId] || u.roleId,
      deptNameMap[u.departmentId] || u.departmentId,
      u.status,
      u.accessExpiry,
      u.lastLogin,
    ]
      .map(esc)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function createImmutableAuditEntry(
  partial: Omit<AuditEntry, 'id' | 'timestamp'>
): AuditEntry {
  return Object.freeze({
    ...partial,
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
}
