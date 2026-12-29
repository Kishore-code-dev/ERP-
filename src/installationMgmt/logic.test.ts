import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_INSTALLATION_STATE,
  canApproveInstallationStage,
  canCompleteActivity,
  computeInstallationProgress,
  computeSiteReadinessStatus,
  detectWorkforceConflicts,
  validateDuplicateAssetSerial,
} from './logic.ts';

test('Activity dependency guard blocks completion when mandatory prerequisite is pending', () => {
  const sch = INITIAL_INSTALLATION_STATE.schools[1]; // Madurai: structure-erection delayed
  const res = canCompleteActivity(sch.activities, 'solar-panels');
  assert.equal(res.allowed, false);
  assert.ok(res.missingPrerequisites.includes('Structure Erection'));

  const prep = canCompleteActivity(sch.activities, 'site-prep');
  assert.equal(prep.allowed, true);
});

test('Site readiness returns Ready, Partially Ready, Not Ready, or On Hold correctly', () => {
  const ready = INITIAL_INSTALLATION_STATE.schools[0].readiness;
  assert.equal(computeSiteReadinessStatus(ready), 'Ready');

  const partial = INITIAL_INSTALLATION_STATE.schools[1].readiness;
  assert.equal(computeSiteReadinessStatus(partial), 'Partially Ready');

  const onHold = { ...ready, onHoldReason: 'Storm warning' };
  assert.equal(computeSiteReadinessStatus(onHold), 'On Hold');
});

test('Configurable installation progress calculates weighted vs quantity mode deterministically', () => {
  const schDone = INITIAL_INSTALLATION_STATE.schools[2]; // all completed
  assert.equal(computeInstallationProgress(schDone.activities, INITIAL_INSTALLATION_STATE.activityWeights, 'weighted'), 100);
  assert.equal(computeInstallationProgress(schDone.activities, INITIAL_INSTALLATION_STATE.activityWeights, 'quantity'), 100);

  const schMid = INITIAL_INSTALLATION_STATE.schools[0];
  const pct = computeInstallationProgress(schMid.activities, INITIAL_INSTALLATION_STATE.activityWeights, 'weighted');
  assert.ok(pct > 50 && pct < 100);
});

test('Workforce conflict detection flags overlapping school allocations for same employee', () => {
  const conflicts = detectWorkforceConflicts(INITIAL_INSTALLATION_STATE.workforce);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].empId, 'EMP-104');
});

test('Asset serial duplicate guard blocks existing serial numbers', () => {
  const dup = validateDuplicateAssetSerial(INITIAL_INSTALLATION_STATE.assets, 'waa545-26-0001');
  assert.equal(dup.valid, false);
  const ok = validateDuplicateAssetSerial(INITIAL_INSTALLATION_STATE.assets, 'NEW-INV-2026-9999');
  assert.equal(ok.valid, true);
});

test('Installation approval enforces no self-approval and blocks Super Administrator', () => {
  const sa = canApproveInstallationStage('Super Administrator', 'Karthik Rajan', 'Aishvarya S');
  assert.equal(sa.allowed, false);

  const self = canApproveInstallationStage('Installation Supervisor', 'Senthil Kumar', 'senthil kumar');
  assert.equal(self.allowed, false);

  const ok = canApproveInstallationStage('Quality Engineer', 'Karthik Rajan', 'Praveen QA');
  assert.equal(ok.allowed, true);
});
