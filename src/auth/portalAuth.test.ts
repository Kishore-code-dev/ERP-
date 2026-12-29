import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PORTAL_ACCOUNTS,
  canManagePlatformPortals,
  filterAccessibleApprovals,
  filterAccessibleAuditLogs,
  filterAccessiblePortals,
} from './portalAuth';
import { INITIAL_PORTALS } from '../data/initialPortals';
import { INITIAL_APPROVALS, INITIAL_AUDIT_LOGS } from '../data/initialData';

test('RBAC scoping restricts Regional Manager to regional-manager portals, notifications, and audit logs only', () => {
  const rm = PORTAL_ACCOUNTS.find((a) => a.badge === 'RM-01')!;
  assert.equal(canManagePlatformPortals(rm), false);

  const portals = filterAccessiblePortals(rm, INITIAL_PORTALS);
  assert.equal(portals.length, 1);
  assert.equal(portals[0].id, 'regional-manager');

  const approvals = filterAccessibleApprovals(rm, INITIAL_APPROVALS);
  assert.ok(approvals.length > 0);
  assert.ok(approvals.every((a) => a.portalId === 'regional-manager'));

  const logs = filterAccessibleAuditLogs(rm, INITIAL_AUDIT_LOGS);
  assert.ok(logs.length > 0);
  assert.ok(logs.every((l) => l.portalId === 'regional-manager'));
});

test('RBAC scoping guarantees zero cross-portal notifications or logs leak to clean-start roles (SM-01, WM-01, FE-01)', () => {
  for (const badge of ['SM-01', 'WM-01', 'FE-01']) {
    const acct = PORTAL_ACCOUNTS.find((a) => a.badge === badge)!;
    assert.equal(canManagePlatformPortals(acct), false);
    assert.equal(filterAccessiblePortals(acct, INITIAL_PORTALS).length, 1);
    assert.equal(filterAccessibleApprovals(acct, INITIAL_APPROVALS).length, 0);
    assert.equal(filterAccessibleAuditLogs(acct, INITIAL_AUDIT_LOGS).length, 0);
  }
});

test('Super Admin SA-00 retains full cross-portal visibility and management privileges', () => {
  const sa = PORTAL_ACCOUNTS.find((a) => a.badge === 'SA-00')!;
  assert.equal(canManagePlatformPortals(sa), true);
  assert.equal(filterAccessiblePortals(sa, INITIAL_PORTALS).length, INITIAL_PORTALS.length);
  assert.equal(filterAccessibleApprovals(sa, INITIAL_APPROVALS).length, INITIAL_APPROVALS.length);
  assert.equal(filterAccessibleAuditLogs(sa, INITIAL_AUDIT_LOGS).length, INITIAL_AUDIT_LOGS.length);
});

test('Fleet Controller FL-01 is strictly scoped to fleet-portal and catalog has zero corporate demo portals', () => {
  const fl = PORTAL_ACCOUNTS.find((a) => a.badge === 'FL-01')!;
  assert.ok(fl, 'FL-01 Fleet Controller account should exist');
  assert.equal(canManagePlatformPortals(fl), false);

  const portals = filterAccessiblePortals(fl, INITIAL_PORTALS);
  assert.equal(portals.length, 1);
  assert.equal(portals[0].id, 'fleet-portal');

  const approvals = filterAccessibleApprovals(fl, INITIAL_APPROVALS);
  assert.ok(approvals.length > 0);
  assert.ok(approvals.every((a) => a.portalId === 'fleet-portal'));

  const deprecatedIds = new Set(['eoc', 'hct', 'cft', 'crm']);
  assert.equal(
    INITIAL_PORTALS.some((p) => deprecatedIds.has(p.id)),
    false,
    'Deprecated generic corporate demo portals must not exist in INITIAL_PORTALS'
  );
});
