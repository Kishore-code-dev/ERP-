import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bucketAgingDays,
  canApproveMaterialOrAdjustment,
  canReserveWithoutDoubleCount,
  classifyStockAlert,
  computeNetAvailableStock,
} from './advancedInventoryData.ts';

test('Net available stock subtracts reserved and quarantined stock', () => {
  assert.equal(computeNetAvailableStock(100, 35, 10), 55);
  assert.equal(computeNetAvailableStock(20, 25, 0), 0);
});

test('Stock alert classifier flags Out of Stock, Critical Low, Reorder Alert, and Healthy', () => {
  assert.equal(classifyStockAlert(0, 10, 20), 'Out of Stock');
  assert.equal(classifyStockAlert(5, 10, 20), 'Critical Low');
  assert.equal(classifyStockAlert(15, 10, 20), 'Reorder Alert');
  assert.equal(classifyStockAlert(40, 10, 20), 'Healthy');
});

test('Double reservation guard blocks reserving beyond unreserved stock', () => {
  const blocked = canReserveWithoutDoubleCount(100, 80, 30);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.maxReservable, 20);
  const ok = canReserveWithoutDoubleCount(100, 80, 20);
  assert.equal(ok.allowed, true);
});

test('Material issue & adjustment approvals block self-approval and Super Admin', () => {
  assert.equal(canApproveMaterialOrAdjustment('Super Administrator', 'User A', 'Admin').allowed, false);
  assert.equal(canApproveMaterialOrAdjustment('Warehouse Manager', 'Rajeshwari V', 'rajeshwari v').allowed, false);
  assert.equal(canApproveMaterialOrAdjustment('Warehouse Manager', 'Karthik Rajan', 'Rajeshwari V').allowed, true);
});

test('Aging bucket categorization classifies day ranges deterministically', () => {
  assert.equal(bucketAgingDays(15), '0–30 Days');
  assert.equal(bucketAgingDays(60), '31–90 Days');
  assert.equal(bucketAgingDays(120), '91–180 Days');
  assert.equal(bucketAgingDays(220), '180+ Days');
});
