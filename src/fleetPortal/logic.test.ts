import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FIELD_ROSTER,
  assignOfficerToSchool,
  estimateTripFuelAndCost,
  interpolateRoutePosition,
  isComplianceExpiringSoon,
  validateNewDriver,
  validateNewVehicle,
} from './logic';
import { INITIAL_LOGISTICS_STATE } from '../logisticsMgmt/logic';

test('interpolateRoutePosition smoothly tracks vehicle coordinates along route path', () => {
  const path = [
    { lat: 13.0067, lng: 80.2206 },
    { lat: 13.0213, lng: 80.2231 },
    { lat: 12.9756, lng: 80.2207 },
  ];
  const start = interpolateRoutePosition(path, 0);
  assert.equal(start.coveredKm, 0);
  assert.ok(start.totalKm > 5);
  assert.equal(start.position.lat, path[0].lat);

  const mid = interpolateRoutePosition(path, 0.5);
  assert.ok(mid.coveredKm > 0 && mid.remainingKm > 0);
  assert.ok(Math.abs(mid.coveredKm + mid.remainingKm - mid.totalKm) <= 0.2);

  const end = interpolateRoutePosition(path, 1);
  assert.equal(end.remainingKm, 0);
  assert.equal(end.position.lat, path[2].lat);
});

test('estimateTripFuelAndCost computes realistic fuel and cost metrics', () => {
  const est = estimateTripFuelAndCost(82, 3200);
  assert.equal(est.kmPerLitre, 8.2);
  assert.equal(est.fuelLitres, 10);
  assert.equal(est.fuelCostInr, 924);
  assert.ok(est.co2Kg > 20);
});

test('isComplianceExpiringSoon flags expired and upcoming renewals accurately', () => {
  const expired = isComplianceExpiringSoon('2026-12-01', 45, '2026-12-29');
  assert.equal(expired.expired, true);

  const soon = isComplianceExpiringSoon('2027-01-12', 45, '2026-12-29');
  assert.equal(soon.expired, false);
  assert.equal(soon.expiringSoon, true);
  assert.equal(soon.daysRemaining, 14);

  const healthy = isComplianceExpiringSoon('2028-04-30', 45, '2026-12-29');
  assert.equal(healthy.expired, false);
  assert.equal(healthy.expiringSoon, false);
});

test('validateNewDriver rejects duplicate licence and short phone numbers', () => {
  const dup = validateNewDriver(
    { name: 'Test Driver', phone: '9840112233', licenceNo: 'TN01-20160044112', licenceValidTill: '2028-06-01' },
    INITIAL_LOGISTICS_STATE.drivers
  );
  assert.equal(dup.valid, false);

  const badPhone = validateNewDriver(
    { name: 'Test Driver', phone: '12345', licenceNo: 'TN09-20260099111', licenceValidTill: '2028-06-01' },
    INITIAL_LOGISTICS_STATE.drivers
  );
  assert.equal(badPhone.valid, false);

  const ok = validateNewDriver(
    { name: 'Selvam K', phone: '9840556677', licenceNo: 'TN09-20260099111', licenceValidTill: '2029-03-31' },
    INITIAL_LOGISTICS_STATE.drivers
  );
  assert.equal(ok.valid, true);
});

test('validateNewVehicle rejects duplicate registration and out-of-range payload', () => {
  const dup = validateNewVehicle(
    { regNo: 'TN-01-BZ-4421', type: '14ft Truck', makeModel: 'Tata LPT', maxLoadKg: 5000, insuranceValidTill: '2028-01-01' },
    INITIAL_LOGISTICS_STATE.vehicles
  );
  assert.equal(dup.valid, false);

  const badLoad = validateNewVehicle(
    { regNo: 'TN-22-XY-8899', type: 'Pickup', makeModel: 'Eicher', maxLoadKg: 100, insuranceValidTill: '2028-01-01' },
    INITIAL_LOGISTICS_STATE.vehicles
  );
  assert.equal(badLoad.valid, false);

  const ok = validateNewVehicle(
    { regNo: 'TN-22-XY-8899', type: '14ft Container', makeModel: 'Tata Ultra', maxLoadKg: 4500, insuranceValidTill: '2028-06-30' },
    INITIAL_LOGISTICS_STATE.vehicles
  );
  assert.equal(ok.valid, true);
});

test('assignOfficerToSchool appends new school without duplicates', () => {
  const updated = assignOfficerToSchool(INITIAL_FIELD_ROSTER, 'fo-1', 'GHSS Tambaram', '2026-12-29');
  const officer = updated.find((o) => o.id === 'fo-1')!;
  assert.ok(officer.assignedSchools.includes('GHSS Tambaram'));

  const idempotent = assignOfficerToSchool(updated, 'fo-1', 'GHSS Tambaram', '2026-12-29');
  assert.equal(
    idempotent.find((o) => o.id === 'fo-1')!.assignedSchools.filter((s) => s === 'GHSS Tambaram').length,
    1
  );
});
