import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canApproveCmmsAction,
  canCloseServiceWorkOrder,
  classifyWarrantyExpiry,
  computeMtbfHours,
  computeMttrHours,
  INITIAL_CMMS_STATE,
} from './logic';

test('canApproveCmmsAction enforces no self-approval and blocks Super Admin', () => {
  assert.equal(canApproveCmmsAction('Super Administrator', 'Aishvarya S', 'V. Aravind').allowed, false);
  assert.equal(canApproveCmmsAction('Maintenance Manager', 'V. Aravind', 'V. Aravind').allowed, false);
  assert.equal(canApproveCmmsAction('Maintenance Manager', 'K. Rajan', 'V. Aravind').allowed, true);
});

test('canCloseServiceWorkOrder enforces mandatory checklist, evidence, and customer ack', () => {
  const blocked = canCloseServiceWorkOrder(INITIAL_CMMS_STATE.workOrders[0], 'Maintenance Manager', 'K. Rajan');
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.blockers.length >= 3);

  const ok = canCloseServiceWorkOrder(INITIAL_CMMS_STATE.workOrders[1], 'Maintenance Manager', 'K. Rajan');
  assert.equal(ok.allowed, true);
});

test('computeMttrHours and computeMtbfHours refuse to invent missing/insufficient values', () => {
  assert.equal(computeMttrHours('2026-12-28T21:25:00Z', undefined).valid, false);
  assert.equal(computeMttrHours('2026-12-28T09:00:00Z', '2026-12-28T11:30:00Z').hours, 2.5);

  assert.equal(computeMtbfHours(48, 1).status, 'Insufficient History');
  assert.equal(computeMtbfHours(1840, 0).status, 'No Recorded Failures');
  assert.equal(computeMtbfHours(2450, 2).hours, 1225);
});

test('classifyWarrantyExpiry uses configurable reminder intervals', () => {
  assert.equal(classifyWarrantyExpiry(-2, [90, 60, 30, 7]), 'Expired');
  assert.equal(classifyWarrantyExpiry(20, [90, 60, 30, 7]), 'Expiring in ≤30d');
  assert.equal(classifyWarrantyExpiry(200, [90, 60, 30, 7]), 'Active');
});
