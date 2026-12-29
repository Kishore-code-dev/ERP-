import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_RM_PERMISSIONS,
  buildRmReportCsv,
  canForwardToGovt,
  canVerifyRegionalSubmission,
  computeFinancialSummary,
  detectDuplicateBills,
  filterRmProjects,
} from './logic';
import { INITIAL_RM_STATE } from './seedData';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('filterRmProjects enforces assigned zones unless Super Admin grants accessOutsideZones', () => {
  const defaultVisible = filterRmProjects(INITIAL_RM_STATE.projects, DEFAULT_RM_PERMISSIONS);
  assert.equal(defaultVisible.length, 3);
  assert.ok(defaultVisible.every((p) => p.code !== 'SOL-VZG-003'));

  const expanded = filterRmProjects(INITIAL_RM_STATE.projects, {
    ...DEFAULT_RM_PERMISSIONS,
    additional: { ...DEFAULT_RM_PERMISSIONS.additional, accessOutsideZones: true },
  });
  assert.equal(expanded.length, 4);
});

test('canVerifyRegionalSubmission blocks self-approval and government-locked records', () => {
  assert.equal(
    canVerifyRegionalSubmission('N.Aravindh Kumar', 'N.Aravindh Kumar', false, DEFAULT_RM_PERMISSIONS).allowed,
    false
  );
  assert.equal(
    canVerifyRegionalSubmission('Suresh Menon', 'N.Aravindh Kumar', true, DEFAULT_RM_PERMISSIONS).allowed,
    false
  );
  assert.equal(
    canVerifyRegionalSubmission('Suresh Menon', 'N.Aravindh Kumar', false, DEFAULT_RM_PERMISSIONS).allowed,
    true
  );
});

test('detectDuplicateBills catches matching project, vendor, milestone, and amount', () => {
  const dups = detectDuplicateBills(INITIAL_RM_STATE.bills);
  assert.ok(dups.has('SINV-102'));
  assert.ok(dups.has('SINV-102-DUP'));
  assert.ok(!dups.has('INV-401'));
});

test('computeFinancialSummary aggregates expenses & bills and gates CSV financials', () => {
  const s = computeFinancialSummary(INITIAL_RM_STATE.expenses, INITIAL_RM_STATE.bills);
  assert.equal(s.labour, 407000);
  assert.equal(s.spareParts, 78500);
  assert.equal(s.other, 109500);
  assert.equal(canForwardToGovt(DEFAULT_RM_PERMISSIONS), true);
  assert.ok(!buildRmReportCsv(INITIAL_RM_STATE.projects.slice(0, 2), false).includes('Budget INR'));
  assert.ok(buildRmReportCsv(INITIAL_RM_STATE.projects.slice(0, 2), true).includes('Budget INR'));
});

test('unified login authenticates Regional Manager account and scopes to RM-01 only', () => {
  const res = authenticatePortalUser('regional.mgr@enilsolar.org', 'Regional@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(canUserAccessPortal(res.user, 'regional-manager'), true);
  assert.equal(canUserAccessPortal(res.user, 'super-admin'), false);
});
