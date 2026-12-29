import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CAPACITY_RULE,
  INITIAL_SURVEY_STATE,
  canApproveSurveyStage,
  computeDistrictMis,
  computeSurveyCompletion,
  computeZoneMis,
  evaluateProposedCapacity,
  haversineDistanceMeters,
  validateSurveySubmission,
} from './logic.ts';

test('GPS haversine distance detects accurate check-in vs mismatch beyond 150m', () => {
  const close = haversineDistanceMeters(13.0213, 80.2231, 13.0215, 80.2233);
  assert.ok(close < 150, `Expected <150m, got ${close}`);
  const far = haversineDistanceMeters(17.6905, 83.2094, 17.6938, 83.2112);
  assert.ok(far > 300, `Expected >300m, got ${far}`);
});

test('Configurable placeholder solar capacity rule calculates deterministically', () => {
  const res = evaluateProposedCapacity(500, DEFAULT_CAPACITY_RULE);
  assert.equal(res.rawKw, 50);
  assert.equal(res.calculatedKw, 45);
});

test('Survey submission validation blocks incomplete mandatory fields and checklist', () => {
  const complete = INITIAL_SURVEY_STATE.surveys[0];
  assert.equal(validateSurveySubmission(complete).valid, true);
  assert.equal(computeSurveyCompletion(complete).percent, 100);

  const incomplete = INITIAL_SURVEY_STATE.surveys[2];
  const check = validateSurveySubmission(incomplete);
  assert.equal(check.valid, false);
  assert.ok(check.reasons.length >= 1);
});

test('Technical approval enforces no self-approval and blocks Super Admin approval', () => {
  assert.equal(canApproveSurveyStage('Supervisor Verification', 'Super Administrator', 'Aishvarya S', 'Karthik Rajan').allowed, false);
  assert.equal(canApproveSurveyStage('Supervisor Verification', 'District Manager', 'Karthik Rajan', 'Karthik Rajan').allowed, false);
  assert.equal(canApproveSurveyStage('Supervisor Verification', 'District Manager', 'Senthil Kumar', 'Karthik Rajan').allowed, true);
  assert.equal(canApproveSurveyStage('Design Engineer / Technical Review', 'Survey Engineer', 'Anitha', 'Karthik Rajan').allowed, false);
  assert.equal(canApproveSurveyStage('Design Engineer / Technical Review', 'Design Engineer', 'Arvind N', 'Karthik Rajan').allowed, true);
});

test('Zone and district MIS aggregate all surveys cleanly', () => {
  const zoneMis = computeZoneMis(INITIAL_SURVEY_STATE.surveys);
  assert.equal(zoneMis.length, 4);
  const totalAllocated = zoneMis.reduce((s, z) => s + z.allocated, 0);
  assert.equal(totalAllocated, INITIAL_SURVEY_STATE.surveys.length);

  const distMis = computeDistrictMis(INITIAL_SURVEY_STATE.surveys);
  assert.ok(distMis.length >= 4);
});
