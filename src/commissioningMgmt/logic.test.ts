import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canClosePunchListItem,
  canGenerateCommissioningCertificate,
  canIssueCompletionCertificate,
  canProgressPastMandatoryTests,
  checkEngineerOverlap,
  computeDossierCompleteness,
  computeFieldDashboardDeviation,
  computeMaterialReconciliation,
  INITIAL_COMMISSIONING_STATE,
} from './logic';

test('checkEngineerOverlap blocks overlapping engineer allocations', () => {
  const res = checkEngineerOverlap(
    INITIAL_COMMISSIONING_STATE.schedules,
    'ce-1',
    '2026-12-28',
    '2026-12-31'
  );
  assert.equal(res.hasConflict, true);
  const ok = checkEngineerOverlap(
    INITIAL_COMMISSIONING_STATE.schedules,
    'ce-3',
    '2026-12-28',
    '2026-12-31'
  );
  assert.equal(ok.hasConflict, false);
});

test('computeFieldDashboardDeviation flags non-comparable timestamp skew and mismatch', () => {
  const skew = computeFieldDashboardDeviation(50, 49.9, 1, '2026-12-28T09:00:00Z', '2026-12-28T10:15:00Z');
  assert.equal(skew.status, 'Non-Comparable Context');
  const mismatch = computeFieldDashboardDeviation(28.4, 26.1, 3, '2026-12-28T11:10:00Z', '2026-12-28T11:12:00Z');
  assert.equal(mismatch.status, 'Mismatch');
  const match = computeFieldDashboardDeviation(612.4, 610.8, 2, '2026-12-28T11:00:00Z', '2026-12-28T11:03:00Z');
  assert.equal(match.status, 'Match');
});

test('canProgressPastMandatoryTests blocks when mandatory failure is open', () => {
  const blocked = canProgressPastMandatoryTests(INITIAL_COMMISSIONING_STATE.failuresCapa, 'SCH-MDU-012');
  assert.equal(blocked.allowed, false);
  const clear = canProgressPastMandatoryTests(INITIAL_COMMISSIONING_STATE.failuresCapa, 'SCH-CHN-001');
  assert.equal(clear.allowed, true);
});

test('canClosePunchListItem blocks Super Admin, self-approval, and missing mandatory evidence', () => {
  const sa = canClosePunchListItem(
    { mandatory: true, evidenceSubmitted: true, reportedBy: 'R. Karthik' },
    'Super Administrator',
    'Aishvarya S'
  );
  assert.equal(sa.allowed, false);

  const self = canClosePunchListItem(
    { mandatory: true, evidenceSubmitted: true, reportedBy: 'R. Karthik' },
    'Quality Engineer',
    'R. Karthik'
  );
  assert.equal(self.allowed, false);

  const noEv = canClosePunchListItem(
    { mandatory: true, evidenceSubmitted: false, reportedBy: 'R. Karthik' },
    'Quality Engineer',
    'M. Elangovan'
  );
  assert.equal(noEv.allowed, false);

  const ok = canClosePunchListItem(
    { mandatory: true, evidenceSubmitted: true, reportedBy: 'R. Karthik' },
    'Quality Engineer',
    'M. Elangovan'
  );
  assert.equal(ok.allowed, true);
});

test('certificate gates distinguish commissioning approval, school ack, and govt acceptance', () => {
  const fa1 = INITIAL_COMMISSIONING_STATE.finalAcceptances[0];
  assert.equal(canGenerateCommissioningCertificate(fa1, 1).allowed, false);
  const fa2 = INITIAL_COMMISSIONING_STATE.finalAcceptances[1];
  assert.equal(canIssueCompletionCertificate(fa2, 0).allowed, true);
  assert.equal(
    canIssueCompletionCertificate({ ...fa2, govtAcceptanceApproved: false }, 0).allowed,
    false
  );
});

test('material reconciliation and dossier completeness calculate accurately', () => {
  const rec = computeMaterialReconciliation(INITIAL_COMMISSIONING_STATE.materialRecon[1]);
  assert.equal(rec.totalIssued, 350);
  assert.equal(rec.unaccountedQty, 2);
  const dos = computeDossierCompleteness(INITIAL_COMMISSIONING_STATE.dossierItems);
  assert.equal(dos.completedMandatory, 5);
  assert.equal(dos.completenessPct, 63);
});
