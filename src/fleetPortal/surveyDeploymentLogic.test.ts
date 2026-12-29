import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FIELD_ROSTER, SOLAR_SCHOOL_CATALOG } from './logic';
import {
  applyMultiAreaSurveyPlan,
  generateMultiAreaSurveyPlan,
  validateSurveyEmployeeAssignment,
} from './surveyDeploymentLogic';

test('validateSurveyEmployeeAssignment blocks Fleet Drivers, On Leave officers, and duplicate active school surveys', () => {
  const driver = INITIAL_FIELD_ROSTER.find((o) => o.role === 'Fleet Driver')!;
  const targetSchool = SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode === 'SCH-CHN-014')!; // GHSS Tambaram

  const driverCheck = validateSurveyEmployeeAssignment(driver, targetSchool, INITIAL_FIELD_ROSTER, SOLAR_SCHOOL_CATALOG);
  assert.equal(driverCheck.allowed, false);
  assert.ok(driverCheck.blockers.some((b) => /Fleet Driver/i.test(b)));

  // Leave officer blocked
  const onLeaveOfficer = { ...INITIAL_FIELD_ROSTER[2], status: 'On Leave' as const };
  const leaveCheck = validateSurveyEmployeeAssignment(onLeaveOfficer, targetSchool, INITIAL_FIELD_ROSTER, SOLAR_SCHOOL_CATALOG);
  assert.equal(leaveCheck.allowed, false);
  assert.ok(leaveCheck.blockers.some((b) => /On Leave/i.test(b)));

  // Duplicate survey guard: GHSS Melur is already assigned to Praveen Kumar (Survey Officer)
  const melur = SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode === 'SCH-MDU-005')!;
  const harini = INITIAL_FIELD_ROSTER.find((o) => o.id === 'fo-4')!;
  const dupCheck = validateSurveyEmployeeAssignment(harini, melur, INITIAL_FIELD_ROSTER, SOLAR_SCHOOL_CATALOG);
  assert.equal(dupCheck.allowed, false);
  assert.ok(dupCheck.blockers.some((b) => /Duplicate survey guard/i.test(b)));
  assert.ok(dupCheck.warnings.some((w) => /Cross-zone assignment/i.test(w)));
});

test('generateMultiAreaSurveyPlan clusters schools by zone/district, excludes drivers, and sequences routes', () => {
  const plan = generateMultiAreaSurveyPlan(
    INITIAL_FIELD_ROSTER,
    SOLAR_SCHOOL_CATALOG,
    ['Chennai', 'Chengalpattu', 'Madurai', 'Coimbatore']
  );

  assert.equal(plan.totalSchoolsPlanned, SOLAR_SCHOOL_CATALOG.length);
  assert.equal(plan.assignedSchoolsCount, SOLAR_SCHOOL_CATALOG.length);
  assert.equal(plan.crossZoneDeployments, 0);
  assert.ok(plan.officerPlans.every((p) => p.role !== 'Fleet Driver'));

  // Madurai schools go to Madurai Survey Officer (Praveen Kumar)
  const mduPlan = plan.officerPlans.find((p) => p.homeDistrict === 'Madurai');
  assert.ok(mduPlan);
  assert.equal(mduPlan!.orderedSchools.length, 3);
  assert.ok(mduPlan!.totalRouteKm > 0);
  assert.ok(mduPlan!.totalShiftHours > 5);

  // Applying plan updates the live roster without disturbing Fleet Driver entries
  const nextRoster = applyMultiAreaSurveyPlan(INITIAL_FIELD_ROSTER, plan);
  const updatedPraveen = nextRoster.find((o) => o.id === 'fo-3')!;
  assert.equal(updatedPraveen.assignedSchools.length, 3);
  assert.ok(updatedPraveen.assignedSchools.includes('GHSS Thirumangalam'));
});
