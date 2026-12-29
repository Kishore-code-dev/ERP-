import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canApproveCommercialOrExpense,
  computeAdvanceSettlement,
  computeBudgetUtilisationPct,
  detectDuplicateReceiptHash,
  detectFullTimeTeamConflict,
  evaluateBillingEligibility,
  INITIAL_WFC_STATE,
} from './logic';

test('detectFullTimeTeamConflict prevents conflicting full-time team assignment', () => {
  assert.equal(detectFullTimeTeamConflict(INITIAL_WFC_STATE.teams, 'EMP-2041', 'tm-2').hasConflict, true);
  assert.equal(detectFullTimeTeamConflict(INITIAL_WFC_STATE.teams, 'EMP-9999', 'tm-2').hasConflict, false);
});

test('detectDuplicateReceiptHash flags repeated bill receipts', () => {
  assert.equal(detectDuplicateReceiptHash(INITIAL_WFC_STATE.expenses, 'RCP-99102', 'ex-1'), true);
  assert.equal(detectDuplicateReceiptHash(INITIAL_WFC_STATE.expenses, 'RCP-UNIQUE'), false);
});

test('computeAdvanceSettlement reconciles refund vs extra reimbursement accurately', () => {
  const s1 = computeAdvanceSettlement(INITIAL_WFC_STATE.advances[0]);
  assert.equal(s1.refundDueInr, 3150);
  assert.equal(s1.extraReimbursementInr, 0);

  const s2 = computeAdvanceSettlement(INITIAL_WFC_STATE.advances[1]);
  assert.equal(s2.refundDueInr, 0);
  assert.equal(s2.extraReimbursementInr, 1450);
});

test('canApproveCommercialOrExpense enforces no self-approval and blocks Super Admin', () => {
  assert.equal(canApproveCommercialOrExpense('Super Administrator', 'Aishvarya S', 'Dr. Sundar V').allowed, false);
  assert.equal(canApproveCommercialOrExpense('Finance Manager', 'Dr. Sundar V', 'Dr. Sundar V').allowed, false);
  assert.equal(canApproveCommercialOrExpense('Finance Manager', 'Meera Fin', 'Dr. Sundar V').allowed, true);
});

test('evaluateBillingEligibility blocks incomplete installation and unverified evidence', () => {
  assert.equal(evaluateBillingEligibility(INITIAL_WFC_STATE.billingEligibility[0]).eligible, true);
  const blocked = evaluateBillingEligibility(INITIAL_WFC_STATE.billingEligibility[1]);
  assert.equal(blocked.eligible, false);
  assert.ok(blocked.blockers.length >= 2);
});

test('computeBudgetUtilisationPct calculates committed + actual ratio', () => {
  assert.equal(computeBudgetUtilisationPct(25000000, 6400000, 14200000), 82.4);
});
