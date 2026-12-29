import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MAINT_PERMS,
  TICKET_WORKFLOW,
  advanceExpenseStage,
  buildMaintCsv,
  canReopenTicket,
  canVerifyTicket,
  convertIotAlertToTicket,
} from './logic';
import { SEED_MAINTENANCE_STATE } from './seedData';

test('ticket workflow defines all 8 required lifecycle stages', () => {
  assert.deepEqual(TICKET_WORKFLOW, [
    'New',
    'Under Review',
    'Assigned',
    'In Progress',
    'Waiting for Spare Parts',
    'Resolved',
    'Verification Pending',
    'Closed',
  ]);
});

test('canVerifyTicket enforces strict no self-approval and role permission', () => {
  const t = SEED_MAINTENANCE_STATE.tickets.find((x) => x.ticketNo === 'MTK-1002')!;
  // Subcontractor has verify=false
  assert.equal(canVerifyTicket(t, 'District Manager', 'subcontractor', DEFAULT_MAINT_PERMS).allowed, false);
  // Same actor who completed work cannot verify even as field-engineer
  assert.equal(canVerifyTicket(t, t.completedBy, 'field-engineer', DEFAULT_MAINT_PERMS).allowed, false);
  // Independent District Manager can verify
  assert.equal(canVerifyTicket(t, 'District Manager', 'district-manager', DEFAULT_MAINT_PERMS).allowed, true);
});

test('canReopenTicket requires explanatory remarks', () => {
  assert.equal(canReopenTicket('').allowed, false);
  assert.equal(canReopenTicket('   ').allowed, false);
  assert.equal(canReopenTicket('Alarm recurred after 2 hours').allowed, true);
});

test('advanceExpenseStage separates District Verification, Govt Approval, and Finance Payment', () => {
  const exp = SEED_MAINTENANCE_STATE.expenses[0]; // Pending/Pending/Unpaid
  // Cannot jump straight to Govt Approval before verification
  assert.equal(advanceExpenseStage(exp, 'govt-approve', 'Approved', 'gov-authority').ok, false);
  // Cannot pay before Govt approval
  assert.equal(advanceExpenseStage(exp, 'pay', 'Paid', 'regional-manager').ok, false);

  const v = advanceExpenseStage(exp, 'verify', 'Verified', 'district-manager');
  assert.equal(v.ok, true);
  assert.equal(v.updated!.verificationStatus, 'Verified');

  const g = advanceExpenseStage(v.updated!, 'govt-approve', 'Approved', 'gov-authority');
  assert.equal(g.ok, true);
  assert.equal(g.updated!.govtApprovalStatus, 'Approved');

  const p = advanceExpenseStage(g.updated!, 'pay', 'Paid', 'regional-manager');
  assert.equal(p.ok, true);
  assert.equal(p.updated!.financePaymentStatus, 'Paid');
});

test('convertIotAlertToTicket creates linked MTK ticket and prevents duplicate conversion', () => {
  const state = SEED_MAINTENANCE_STATE;
  const next = convertIotAlertToTicket(state, 'iot-3', 'Field Engineer', 'field-engineer');
  assert.equal(next.tickets.length, state.tickets.length + 1);
  const converted = next.iotAlerts.find((a) => a.id === 'iot-3')!;
  assert.ok(converted.convertedTicketNo?.startsWith('MTK-'));
  // Calling again does not duplicate
  const again = convertIotAlertToTicket(next, 'iot-3', 'Field Engineer', 'field-engineer');
  assert.equal(again.tickets.length, next.tickets.length);
});

test('buildMaintCsv gates expense section by financial visibility', () => {
  const noFin = buildMaintCsv(SEED_MAINTENANCE_STATE, false);
  assert.ok(!noFin.includes('MBL-701'));
  const withFin = buildMaintCsv(SEED_MAINTENANCE_STATE, true);
  assert.ok(withFin.includes('MBL-701'));
});
