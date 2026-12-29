import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FORECAST_RECORDS,
  canApproveForecast,
  compareForecastVersions,
  computeCalculatedForecast,
  computeDistrictForecastRollups,
  computeForecastDashboardMetrics,
  filterForecasts,
  transitionForecastWorkflow,
} from './forecastLogic';

test('computeCalculatedForecast responds to configurable team & lead assumptions', () => {
  const fast = computeCalculatedForecast({
    baselineCompletionDate: '2027-01-25',
    baselineCompletionPct: 80,
    actualCompletionPct: 60,
    capacityKw: 20,
    dataCompletenessPct: 92,
    assumptions: {
      activeTeamsAssigned: 4,
      materialLeadBufferDays: 0,
      approvalInspectionLagDays: 3,
      weatherOrExamBufferDays: 0,
      weeklyCapacityKwRate: 12,
      assumptionNotes: 'Accelerated crew allocation',
    },
  });

  const slow = computeCalculatedForecast({
    baselineCompletionDate: '2027-01-25',
    baselineCompletionPct: 80,
    actualCompletionPct: 60,
    capacityKw: 20,
    dataCompletenessPct: 55,
    assumptions: {
      activeTeamsAssigned: 1,
      materialLeadBufferDays: 20,
      approvalInspectionLagDays: 12,
      weatherOrExamBufferDays: 5,
      weeklyCapacityKwRate: 6,
      assumptionNotes: 'Material and crew constrained',
    },
  });

  assert.ok(fast.projectedDelayDays < slow.projectedDelayDays);
  assert.equal(fast.confidenceLevel, 'High');
  assert.equal(slow.confidenceLevel, 'Low');
});

test('transitionForecastWorkflow blocks self-approval, non-approver roles, and short rejection remarks', () => {
  const submitted = INITIAL_FORECAST_RECORDS.find((r) => r.workflowStatus === 'Submitted');
  assert.ok(submitted);

  // Self-approval blocked
  const selfAttempt = transitionForecastWorkflow({
    record: submitted,
    nextStatus: 'Approved',
    actorName: submitted.createdBy,
    actorRole: 'CEO / Director',
    remarks: 'Trying self approval',
  });
  assert.equal(selfAttempt.ok, false);

  // Unauthorized role blocked
  assert.equal(canApproveForecast('School Administrator'), false);
  const roleAttempt = transitionForecastWorkflow({
    record: submitted,
    nextStatus: 'Approved',
    actorName: 'External Reviewer',
    actorRole: 'School Administrator',
    remarks: 'School admin review',
  });
  assert.equal(roleAttempt.ok, false);

  // Short remark rejected
  const shortReject = transitionForecastWorkflow({
    record: submitted,
    nextStatus: 'Rejected',
    actorName: 'Aishvarya S',
    actorRole: 'CEO / Director',
    remarks: 'No',
  });
  assert.equal(shortReject.ok, false);

  // Valid approval succeeds
  const validApprove = transitionForecastWorkflow({
    record: submitted,
    nextStatus: 'Approved',
    actorName: 'Aishvarya S',
    actorRole: 'CEO / Director',
    remarks: 'Verified recovery crew schedule and approved.',
  });
  assert.equal(validApprove.ok, true);
  if (validApprove.ok) {
    assert.equal(validApprove.updated.workflowStatus, 'Approved');
    assert.equal(validApprove.updated.reviewedBy, 'Aishvarya S');
  }
});

test('compareForecastVersions and filterForecasts preserve role zone scoping and version deltas', () => {
  const versioned = INITIAL_FORECAST_RECORDS.find((r) => r.versions.length >= 2);
  assert.ok(versioned);
  const delta = compareForecastVersions(versioned.versions[1], versioned.versions[0]);
  assert.equal(typeof delta.completionDateShiftDays, 'number');
  assert.equal(typeof delta.forecastPctDelta, 'number');

  const regional = filterForecasts(
    INITIAL_FORECAST_RECORDS,
    {
      financialYear: 'All FY',
      zoneId: 'ALL',
      districtId: 'ALL',
      schoolCode: 'ALL',
      projectCode: 'ALL',
      workflowStatus: 'ALL',
    },
    'Regional Manager'
  );
  assert.ok(regional.every((f) => f.zoneId === 'z-chennai'));

  const metrics = computeForecastDashboardMetrics(INITIAL_FORECAST_RECORDS);
  assert.equal(metrics.total, INITIAL_FORECAST_RECORDS.length);
  assert.ok(metrics.missingUpdates >= 2);

  const distRollups = computeDistrictForecastRollups(INITIAL_FORECAST_RECORDS);
  assert.ok(distRollups[0].maxDelay >= distRollups[distRollups.length - 1].maxDelay);
});
