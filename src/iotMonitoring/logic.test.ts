import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bucketPendingAgingHours,
  canAutoCloseTicket,
  checkDuplicateTicket,
  computeAvailabilityBreakdown,
  evaluateSlaStatus,
  formatUniqueTicketId,
  INITIAL_IOT_STATE,
  suggestBestTechnician,
} from './logic';

test('checkDuplicateTicket blocks duplicate unresolved tickets for same device/school/category', () => {
  const dup = checkDuplicateTicket(INITIAL_IOT_STATE.tickets, 'GW-ENIL-MDU-012', 'SCH-MDU-012', 'Gateway Fault');
  assert.equal(dup.isDuplicate, true);
  assert.equal(dup.existingTicketRef, 'ENIL-2026-MDU-0102');
  const diff = checkDuplicateTicket(INITIAL_IOT_STATE.tickets, 'GW-ENIL-MDU-012', 'SCH-MDU-012', 'Meter Fault');
  assert.equal(diff.isDuplicate, false);
});

test('formatUniqueTicketId produces formatted ticket references', () => {
  assert.equal(formatUniqueTicketId('ENIL-{YYYY}-{ZONE}-{SEQ}', 42, 'CHN'), 'ENIL-2026-CHN-0042');
});

test('suggestBestTechnician prefers matching zone, district, skill and lowest workload', () => {
  const best = suggestBestTechnician(INITIAL_IOT_STATE.technicians, 'Chennai & North Zone', 'Chennai', 'Data Failure');
  assert.equal(best?.name, 'V. Aravind');
  const none = suggestBestTechnician(INITIAL_IOT_STATE.technicians, 'Coastal Andhra Zone', 'Visakhapatnam', 'Power Failure');
  assert.equal(none, null);
});

test('canAutoCloseTicket blocks single heartbeat and physical-repair tickets', () => {
  const physical = canAutoCloseTicket(INITIAL_IOT_STATE.tickets[0], 120, true, INITIAL_IOT_STATE.autoClosure);
  assert.equal(physical.allowed, false);

  const singleBeat = canAutoCloseTicket(INITIAL_IOT_STATE.tickets[1], 10, true, INITIAL_IOT_STATE.autoClosure);
  assert.equal(singleBeat.allowed, false);

  const eligible = canAutoCloseTicket(INITIAL_IOT_STATE.tickets[1], 75, true, INITIAL_IOT_STATE.autoClosure);
  assert.equal(eligible.allowed, true);
});

test('evaluateSlaStatus detects breach, met, paused, and aging buckets accurately', () => {
  assert.equal(evaluateSlaStatus('2026-12-28T21:25:00Z', undefined, 2, false).status, 'Breached');
  assert.equal(evaluateSlaStatus('2026-12-28T23:00:00Z', 0.4, 4, false).status, 'Met');
  assert.equal(evaluateSlaStatus('2026-12-28T23:00:00Z', undefined, 4, true).status, 'Paused');
  assert.equal(bucketPendingAgingHours(3.2), '< 4 hrs');
  assert.equal(bucketPendingAgingHours(18), '8–24 hrs');
});

test('computeAvailabilityBreakdown uses registered population and tracks unknown', () => {
  const brk = computeAvailabilityBreakdown(INITIAL_IOT_STATE.devices);
  assert.equal(brk.total, 5);
  assert.equal(brk.onlinePct, 40);
  assert.equal(brk.offlinePct, 20);
  assert.equal(brk.unknownPct, 20);
});
