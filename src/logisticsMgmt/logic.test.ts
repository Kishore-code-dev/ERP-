import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_LOGISTICS_STATE,
  canApproveTripOrExpense,
  canCloseTrip,
  computeDeliveryGpsMismatch,
  computeExpenseBreakdown,
  detectTripResourceConflict,
  validateVehicleCapacity,
} from './logic.ts';

test('Vehicle capacity guard blocks shipments exceeding max load', () => {
  const over = validateVehicleCapacity(6000, 5500);
  assert.equal(over.allowed, false);
  assert.ok(over.utilizationPct > 100);

  const ok = validateVehicleCapacity(3820, 5500);
  assert.equal(ok.allowed, true);
  assert.equal(ok.utilizationPct, 69);
});

test('Resource conflict guard blocks active vehicle or driver double-assignment', () => {
  const conflict = detectTripResourceConflict(INITIAL_LOGISTICS_STATE.trips, 'veh-1', 'drv-3');
  assert.equal(conflict.hasConflict, true);

  const clear = detectTripResourceConflict(INITIAL_LOGISTICS_STATE.trips, 'veh-3', 'drv-3');
  assert.equal(clear.hasConflict, false);
});

test('Trip closure guard blocks closing when stop ePOD, exceptions, or expenses remain open', () => {
  const trip = INITIAL_LOGISTICS_STATE.trips[0]; // stop 2 pending, no ePOD
  const res = canCloseTrip(trip, 0, 0);
  assert.equal(res.allowed, false);
  assert.ok(res.blockers.length > 0);

  const closed = INITIAL_LOGISTICS_STATE.trips[2];
  const resClosed = canCloseTrip(closed, 0, 0);
  assert.equal(resClosed.allowed, false);
});

test('Trip/expense approval enforces no self-approval and blocks Super Admin', () => {
  assert.equal(canApproveTripOrExpense('Super Administrator', 'Velu S', 'Aishvarya').allowed, false);
  assert.equal(canApproveTripOrExpense('Logistics Manager', 'Velu S', 'velu s').allowed, false);
  assert.equal(canApproveTripOrExpense('Finance Manager', 'Velu S', 'Finance Manager').allowed, true);
});

test('Delivery GPS mismatch and expense breakdown calculate accurately', () => {
  const close = computeDeliveryGpsMismatch(13.0213, 80.2231, 13.0215, 80.2232);
  assert.equal(close.isMismatch, false);
  const far = computeDeliveryGpsMismatch(13.0213, 80.2231, 13.025, 80.225);
  assert.equal(far.isMismatch, true);

  const totals = computeExpenseBreakdown(INITIAL_LOGISTICS_STATE.expenses);
  assert.equal(totals.fuel, 4250);
  assert.equal(totals.toll, 680);
  assert.equal(totals.rental, 6500);
  assert.equal(totals.claimed, 11430);
});
