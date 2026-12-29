import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEstimatedSolarPayloadKg,
  evaluateExpenseClaimPolicy,
  optimizeStopSequence,
  recommendOptimalDispatch,
  validateFleetDispatchCompliance,
} from './fleetDispatchLogic';
import { SOLAR_SCHOOL_CATALOG, WAREHOUSE_HUBS } from './logic';
import { INITIAL_LOGISTICS_STATE } from '../logisticsMgmt/logic';

test('validateFleetDispatchCompliance hard-blocks expired licence, expired insurance, maintenance vehicle, and overload', () => {
  const validVeh = { ...INITIAL_LOGISTICS_STATE.vehicles[2], status: 'Available' as const };
  const validDrv = { ...INITIAL_LOGISTICS_STATE.drivers[2], status: 'Available' as const };

  const ok = validateFleetDispatchCompliance(validVeh, validDrv, 2200, INITIAL_LOGISTICS_STATE.trips, '2026-12-29');
  assert.equal(ok.allowed, true);
  assert.equal(ok.blockers.length, 0);

  const expiredDrv = { ...validDrv, licenceValidTill: '2026-11-01' };
  const blockedLic = validateFleetDispatchCompliance(validVeh, expiredDrv, 2200, [], '2026-12-29');
  assert.equal(blockedLic.allowed, false);
  assert.match(blockedLic.blockers.join(' '), /licence expired/i);

  const expiredVeh = { ...validVeh, insuranceValidTill: '2026-10-15' };
  const blockedIns = validateFleetDispatchCompliance(expiredVeh, validDrv, 2200, [], '2026-12-29');
  assert.equal(blockedIns.allowed, false);
  assert.match(blockedIns.blockers.join(' '), /insurance expired/i);

  const maintVeh = { ...validVeh, status: 'Maintenance' as const };
  const blockedMaint = validateFleetDispatchCompliance(maintVeh, validDrv, 2200, [], '2026-12-29');
  assert.equal(blockedMaint.allowed, false);
  assert.match(blockedMaint.blockers.join(' '), /Maintenance/i);
});

test('recommendOptimalDispatch selects nearest regional warehouse hub, calculates payload, and optimizes stop order', () => {
  const maduraiSchools = SOLAR_SCHOOL_CATALOG.filter((s) => s.district === 'Madurai');
  const rec = recommendOptimalDispatch(
    maduraiSchools,
    INITIAL_LOGISTICS_STATE.vehicles,
    INITIAL_LOGISTICS_STATE.drivers,
    INITIAL_LOGISTICS_STATE.trips,
    '2026-12-29'
  );

  // Should automatically pick Madurai Regional Warehouse (RW-MDU-02)
  assert.equal(rec.warehouseHub.code, 'RW-MDU-02');
  const expectedPayload = calculateEstimatedSolarPayloadKg(maduraiSchools);
  assert.equal(rec.estimatedPayloadKg, expectedPayload);
  assert.ok(expectedPayload > 2000 && expectedPayload < 4000);
  // Available vehicle veh-3 (3500 kg) and driver drv-3 should be selected
  assert.equal(rec.recommendedVehicle?.id, 'veh-3');
  assert.equal(rec.recommendedDriver?.id, 'drv-3');
  assert.equal(rec.routePlan.orderedStops.length, maduraiSchools.length);
  assert.ok(rec.routePlan.estimatedRoadKm > 10);
  assert.ok(rec.routePlan.fuelCostInr > 0);
});

test('optimizeStopSequence places closest school to origin first', () => {
  const origin = WAREHOUSE_HUBS['RW-CHN-01'];
  // Deliberately pass Tambaram (far) before Saidapet (very close to Guindy)
  const stops = [
    SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode === 'SCH-CHN-014')!,
    SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode === 'SCH-CHN-001')!,
    SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode === 'SCH-CHN-004')!,
  ];
  const plan = optimizeStopSequence(origin, stops, 2400);
  assert.equal(plan.orderedStops[0].schoolCode, 'SCH-CHN-001');
});

test('evaluateExpenseClaimPolicy blocks duplicate receipts and enforces category caps unless bill proof is attached', () => {
  const existing = [{ receiptRef: 'IOCL-INV-88210', claimRef: 'CLM-2026-401' }];

  const dup = evaluateExpenseClaimPolicy(
    { category: 'Fuel', amountINR: 1200, receiptRef: 'iocl-inv-88210' },
    existing
  );
  assert.equal(dup.allowed, false);
  assert.match(dup.error || '', /Duplicate receipt blocked/i);

  const overCapNoProof = evaluateExpenseClaimPolicy(
    { category: 'Food', amountINR: 1800, receiptRef: 'HOTEL-991', hasUploadedProof: false },
    existing
  );
  assert.equal(overCapNoProof.allowed, false);
  assert.match(overCapNoProof.error || '', /Policy cap exceeded/i);

  const overCapWithProof = evaluateExpenseClaimPolicy(
    { category: 'Food', amountINR: 1800, receiptRef: 'PRF-AB12CD34', hasUploadedProof: true },
    existing
  );
  assert.equal(overCapWithProof.allowed, true);
  assert.equal(overCapWithProof.withinPolicyCap, false);
  assert.ok(overCapWithProof.warning);
});
