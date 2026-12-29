import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SUB_PERMISSIONS,
  buildSubReportCsv,
  canApproveSubWork,
  canSubmitSubInvoice,
  filterSubProjects,
} from './logic';
import { INITIAL_SUB_STATE } from './seedData';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('filterSubProjects isolates peer subcontractors unless Super Admin grants additional access', () => {
  const defaultVisible = filterSubProjects(
    INITIAL_SUB_STATE.projects,
    'Madurai Steel Fabricators',
    DEFAULT_SUB_PERMISSIONS
  );
  assert.equal(defaultVisible.length, 2);
  assert.ok(defaultVisible.every((p) => p.code !== 'SOL-VLR-014'));

  const expanded = filterSubProjects(INITIAL_SUB_STATE.projects, 'Madurai Steel Fabricators', {
    ...DEFAULT_SUB_PERMISSIONS,
    additional: { ...DEFAULT_SUB_PERMISSIONS.additional, accessAdditionalProjects: true },
  });
  assert.equal(expanded.length, 3);
});

test('canApproveSubWork blocks self-approval and government-locked records', () => {
  const ownSub = INITIAL_SUB_STATE.submissions[0];
  const selfAttempt = canApproveSubWork(ownSub, 'K. Murugan', {
    ...DEFAULT_SUB_PERMISSIONS,
    actions: { ...DEFAULT_SUB_PERMISSIONS.actions, approve: true },
    additional: { ...DEFAULT_SUB_PERMISSIONS.additional, approveAssignedWork: true },
  });
  assert.equal(selfAttempt.allowed, false);
  assert.match(selfAttempt.error || '', /own submitted work/i);

  const govtLockedAttempt = canApproveSubWork(
    { ...ownSub, govtLocked: true },
    'Other Reviewer',
    {
      ...DEFAULT_SUB_PERMISSIONS,
      actions: { ...DEFAULT_SUB_PERMISSIONS.actions, approve: true },
      additional: { ...DEFAULT_SUB_PERMISSIONS.additional, approveAssignedWork: true },
    }
  );
  assert.equal(govtLockedAttempt.allowed, false);
  assert.match(govtLockedAttempt.error || '', /Government-approved/i);
});

test('canSubmitSubInvoice and buildSubReportCsv obey Super Admin permission flags', () => {
  assert.equal(canSubmitSubInvoice(DEFAULT_SUB_PERMISSIONS), true);
  assert.equal(
    canSubmitSubInvoice({
      ...DEFAULT_SUB_PERMISSIONS,
      additional: { ...DEFAULT_SUB_PERMISSIONS.additional, submitManageInvoices: false },
    }),
    false
  );

  const hiddenCsv = buildSubReportCsv(INITIAL_SUB_STATE.projects.slice(0, 2), false);
  assert.ok(!hiddenCsv.includes('Contract Value INR'));
  const visibleCsv = buildSubReportCsv(INITIAL_SUB_STATE.projects.slice(0, 2), true);
  assert.ok(visibleCsv.includes('Contract Value INR'));
});

test('unified login authenticates Subcontractor account and scopes to SC-01 only', () => {
  const res = authenticatePortalUser('lead@maduraisteel.in', 'Subcon@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(canUserAccessPortal(res.user, 'subcontractor'), true);
  assert.equal(canUserAccessPortal(res.user, 'main-contractor'), false);
  assert.equal(canUserAccessPortal(res.user, 'super-admin'), false);
});
