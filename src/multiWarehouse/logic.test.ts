import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_MW_STATE,
  buildStockLedgerWithBalance,
  canApproveStockControl,
  canPostExcessToAvailable,
  generateBarcodeBars,
  generateQrMatrix,
  validateUniqueSerial,
  verifyInwardQuantity,
} from './logic.ts';

test('Inward quantity verification detects matched, shortage, and excess accurately', () => {
  assert.equal(verifyInwardQuantity(100, 100, 100).status, 'Matched');
  const sh = verifyInwardQuantity(500, 500, 488);
  assert.equal(sh.status, 'Shortage');
  assert.equal(sh.diffVsOrder, -12);
  const ex = verifyInwardQuantity(5000, 5200, 5200);
  assert.equal(ex.status, 'Excess');
  assert.equal(ex.diffVsOrder, 200);
});

test('Unique serial number guard prevents duplicate registration', () => {
  assert.equal(validateUniqueSerial('WAA545-26-0001', INITIAL_MW_STATE.serials).valid, false);
  assert.equal(validateUniqueSerial('waa545-26-0001', INITIAL_MW_STATE.serials).valid, false);
  assert.equal(validateUniqueSerial('WAA545-26-9999', INITIAL_MW_STATE.serials).valid, true);
});

test('Stock control guard blocks self-approval and unapproved excess posting', () => {
  assert.equal(canApproveStockControl('Kavya Nair', 'Kavya Nair').allowed, false);
  assert.equal(canApproveStockControl('Rajeshwari V', 'Kavya Nair').allowed, true);
  const pendingExcess = INITIAL_MW_STATE.exceptions.find((e) => e.kind === 'Excess')!;
  assert.equal(canPostExcessToAvailable(pendingExcess), false);
  assert.equal(canPostExcessToAvailable({ ...pendingExcess, status: 'Approved', postedToAvailable: false }), true);
});

test('Stock ledger computes chronological running balances per warehouse and item', () => {
  const rows = buildStockLedgerWithBalance(INITIAL_MW_STATE.ledger);
  const chnLatest = rows.find((r) => r.txRef === 'TX-2026-0143')!;
  assert.equal(chnLatest.runningBalance, 1592);
});

test('Barcode and QR generators produce deterministic visual geometry', () => {
  const bars = generateBarcodeBars('WAA545-26-0001');
  assert.ok(bars.length > 5);
  const qr = generateQrMatrix('RW-CHN-01/SEC-A/R1/B1');
  assert.equal(qr.length, 21);
  assert.equal(qr[0].length, 21);
  assert.equal(qr[0][0], true);
});
