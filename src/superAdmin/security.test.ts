import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTogglePermission,
  detectPermissionConflicts,
  evaluateAccessRequestDecision,
  reopenLockedAccessRequest,
  buildUsersCsv,
  computeUserStats,
} from './security';
import { AccessRequest, SARole, SAUser } from './types';

test('blocks edit/delete/create on audit_logs and business approval on SUPER_ADMIN', () => {
  assert.equal(canTogglePermission('SUPER_ADMIN', 'audit_logs', 'delete').allowed, false);
  assert.equal(canTogglePermission('SUPER_ADMIN', 'audit_logs', 'edit').allowed, false);
  assert.equal(canTogglePermission('SUPER_ADMIN', 'payments', 'approve').allowed, false);
  assert.equal(canTogglePermission('SUPER_ADMIN', 'commissioning', 'approve').allowed, false);
  assert.equal(canTogglePermission('SUPER_ADMIN', 'users', 'edit').allowed, true);
  assert.equal(canTogglePermission('FIN_APPROVER', 'payments', 'approve').allowed, true);
});

test('detects conflicting create+approve and super admin business approval violations', () => {
  const badRole: SARole = {
    id: 'r1',
    name: 'Super Admin',
    code: 'SUPER_ADMIN',
    description: 'test',
    permissions: {
      payments: { view: true, create: true, edit: false, delete: false, export: true, approve: true },
      audit_logs: { view: true, create: false, edit: true, delete: false, export: true, approve: false },
    },
    fieldRestrictions: [],
    conflictsChecked: false,
  };
  const conflicts = detectPermissionConflicts(badRole);
  assert.ok(conflicts.length >= 3);
});

test('prevents self-approval and enforces locking on access requests', () => {
  const req: AccessRequest = {
    id: 'AR-1',
    type: 'role_assignment',
    requesterId: 'u-admin',
    requesterName: 'Admin',
    targetUserName: 'Admin',
    targetUserEmail: 'admin@enil.org',
    requestedRoleOrChange: 'Finance Approver',
    reason: 'Need access',
    submittedAt: '2026-03-01 10:00',
    status: 'pending',
  };

  const selfAttempt = evaluateAccessRequestDecision(req, 'u-admin', 'Admin', 'approved');
  assert.equal(selfAttempt.allowed, false);
  assert.ok(selfAttempt.error?.includes('Self-approval'));

  const valid = evaluateAccessRequestDecision(req, 'u-other', 'Other Admin', 'approved', 'OK');
  assert.equal(valid.allowed, true);
  assert.equal(valid.updated?.locked, true);

  const relockAttempt = evaluateAccessRequestDecision(valid.updated!, 'u-other', 'Other Admin', 'rejected');
  assert.equal(relockAttempt.allowed, false);
});

test('reopening a locked record requires reason and creates audit entry', () => {
  const lockedReq: AccessRequest = {
    id: 'AR-2',
    type: 'access_extension',
    requesterId: 'u2',
    requesterName: 'User 2',
    targetUserName: 'User 2',
    targetUserEmail: 'u2@enil.org',
    requestedRoleOrChange: 'Extend 6 months',
    reason: 'Project ongoing',
    submittedAt: '2026-03-01 09:00',
    status: 'approved',
    locked: true,
  };
  assert.equal(reopenLockedAccessRequest(lockedReq, 'Admin', 'SUPER_ADMIN', 'no').allowed, false);
  const ok = reopenLockedAccessRequest(lockedReq, 'Admin', 'SUPER_ADMIN', 'Revised scope approved by COO');
  assert.equal(ok.allowed, true);
  assert.equal(ok.updated?.status, 'pending');
  assert.equal(ok.updated?.locked, false);
  assert.equal(ok.audit?.category, 'reopen');
});

test('computes user stats and exports CSV safely', () => {
  const users: SAUser[] = [
    {
      id: 'u1', empId: 'EMP-1', name: 'Alice', email: 'a@x.com', phone: '1',
      roleId: 'r1', departmentId: 'd1', designationId: 'dg1',
      zoneIds: ['ALL'], districtIds: ['ALL'], schoolIds: ['ALL'], projects: ['P1'],
      status: 'active', accessExpiry: '2027-01-01', lastLogin: 'Today', activityLog: [],
    },
    {
      id: 'u2', empId: 'EMP-2', name: 'Bob', email: 'b@x.com', phone: '2',
      roleId: 'r2', departmentId: 'd1', designationId: 'dg1',
      zoneIds: ['z1'], districtIds: ['dt1'], schoolIds: ['s1'], projects: ['P1'],
      status: 'suspended', accessExpiry: '2026-12-01', lastLogin: 'Yesterday', activityLog: [],
    },
  ];
  const stats = computeUserStats(users);
  assert.equal(stats.total, 2);
  assert.equal(stats.active, 1);
  assert.equal(stats.suspended, 1);
  const csv = buildUsersCsv(users, { r1: 'Super Admin', r2: 'Engineer' }, { d1: 'IT' });
  assert.ok(csv.includes('EMP-1'));
  assert.ok(csv.includes('Super Admin'));
});
