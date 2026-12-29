import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WM_PERMISSIONS,
  EMPTY_WM_STATE,
  buildWmReportCsv,
  canApproveAdjustment,
  canIssueMaterial,
  computeWmDashboardMetrics,
  filterVisibleWarehouses,
} from './logic';
import { WmStockAdjustment, WmWarehouse } from './types';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('EMPTY_WM_STATE has strictly zero default records or fake inventory', () => {
  assert.equal(EMPTY_WM_STATE.warehouses.length, 0);
  assert.equal(EMPTY_WM_STATE.inventory.length, 0);
  assert.equal(EMPTY_WM_STATE.receipts.length, 0);
  assert.equal(EMPTY_WM_STATE.requests.length, 0);
  assert.equal(EMPTY_WM_STATE.issues.length, 0);
  assert.equal(EMPTY_WM_STATE.transfers.length, 0);
  assert.equal(EMPTY_WM_STATE.spareLogs.length, 0);
  assert.equal(EMPTY_WM_STATE.adjustments.length, 0);
  assert.equal(EMPTY_WM_STATE.returns.length, 0);
  assert.equal(EMPTY_WM_STATE.purchaseOrders.length, 0);
  assert.equal(EMPTY_WM_STATE.movements.length, 0);
  assert.equal(EMPTY_WM_STATE.auditTrail.length, 0);
  assert.equal(EMPTY_WM_STATE.profile.fullName, '');
});

test('filterVisibleWarehouses restricts to assigned warehouses unless manageMultipleWarehouses is granted', () => {
  const whs: WmWarehouse[] = [
    { id: '1', code: 'WH-MDU', name: 'Madurai Hub', location: 'Madurai', capacity: 100, usedCapacity: 0, managerName: 'A', managerContact: '', status: 'Active', zones: '', racksBins: '', createdAt: '' },
    { id: '2', code: 'WH-CHN', name: 'Chennai Hub', location: 'Chennai', capacity: 200, usedCapacity: 0, managerName: 'B', managerContact: '', status: 'Active', zones: '', racksBins: '', createdAt: '' },
  ];
  const scoped = {
    ...DEFAULT_WM_PERMISSIONS,
    assignedWarehouses: ['WH-MDU'],
    additional: { ...DEFAULT_WM_PERMISSIONS.additional, manageMultipleWarehouses: false },
  };
  assert.deepEqual(filterVisibleWarehouses(whs, scoped).map((w) => w.code), ['WH-MDU']);

  const expanded = {
    ...scoped,
    additional: { ...scoped.additional, manageMultipleWarehouses: true },
  };
  assert.equal(filterVisibleWarehouses(whs, expanded).length, 2);
});

test('canApproveAdjustment blocks self-approval, missing reason, and already-finalized records', () => {
  const approverPerms = {
    ...DEFAULT_WM_PERMISSIONS,
    actions: { ...DEFAULT_WM_PERMISSIONS.actions, approve: true },
    additional: { ...DEFAULT_WM_PERMISSIONS.additional, approveStockAdjustments: true },
  };
  const baseAdj: WmStockAdjustment = {
    id: 'adj-1',
    adjustmentNumber: 'ADJ-001',
    warehouseCode: 'WH-MDU',
    sku: 'PNL-550',
    itemName: '550W Panel',
    systemQty: 10,
    physicalQty: 9,
    variance: -1,
    category: 'Damaged',
    reason: 'Cracked during handling',
    status: 'Pending Approval',
    createdBy: 'Warehouse Manager A',
    reviewedBy: '',
    reviewRemarks: '',
    createdAt: '2026-12-28',
  };

  assert.equal(canApproveAdjustment(baseAdj, 'Warehouse Manager A', approverPerms).allowed, false);
  assert.equal(canApproveAdjustment({ ...baseAdj, reason: '' }, 'Auditor B', approverPerms).allowed, false);
  assert.equal(canApproveAdjustment(baseAdj, 'Auditor B', approverPerms).allowed, true);
  assert.equal(canApproveAdjustment({ ...baseAdj, status: 'Approved' }, 'Auditor B', approverPerms).allowed, false);
});

test('canIssueMaterial requires authorized request link and enforces available stock cap', () => {
  assert.equal(canIssueMaterial('', 'Approved', 10, 2, DEFAULT_WM_PERMISSIONS).allowed, false);
  assert.equal(canIssueMaterial('req-1', 'Pending', 10, 2, DEFAULT_WM_PERMISSIONS).allowed, false);
  assert.equal(canIssueMaterial('req-1', 'Approved', 5, 6, DEFAULT_WM_PERMISSIONS).allowed, false);
  assert.equal(canIssueMaterial('req-1', 'Approved', 10, 4, DEFAULT_WM_PERMISSIONS).allowed, true);
});

test('buildWmReportCsv and dashboard metrics gate confidential valuation & supplier fields', () => {
  const populated = {
    ...EMPTY_WM_STATE,
    inventory: [
      {
        id: 'i1',
        sku: 'INV-5KW',
        name: '5kW Inverter',
        category: 'Inverters',
        specs: '',
        manufacturer: 'OEM',
        serialOrBatch: 'SN-1',
        uom: 'Nos',
        availableQty: 4,
        reservedQty: 1,
        issuedQty: 0,
        minStockLevel: 2,
        unitCost: 50000,
        warehouseCode: 'WH-MDU',
        storageLocation: 'A-1',
        condition: 'Good' as const,
        warrantyInfo: '',
        supplier: 'SecretVendor',
        poRef: 'PO-9',
        updatedAt: '2026-12-28',
      },
    ],
  };

  assert.equal(computeWmDashboardMetrics(populated, DEFAULT_WM_PERMISSIONS).totalStockValue, null);
  const restrictedCsv = buildWmReportCsv(populated, 'warehouse-stock', DEFAULT_WM_PERMISSIONS);
  assert.ok(!restrictedCsv.includes('Stock Value'));
  assert.ok(!restrictedCsv.includes('SecretVendor'));

  const fullPerms = {
    ...DEFAULT_WM_PERMISSIONS,
    additional: {
      ...DEFAULT_WM_PERMISSIONS.additional,
      accessInventoryValuation: true,
      exportConfidentialReports: true,
      accessSupplierProcurement: true,
    },
  };
  assert.equal(computeWmDashboardMetrics(populated, fullPerms).totalStockValue, 250000);
  const fullCsv = buildWmReportCsv(populated, 'warehouse-stock', fullPerms);
  assert.ok(fullCsv.includes('Stock Value'));
  assert.ok(fullCsv.includes('SecretVendor'));
});

test('unified login authenticates Warehouse Manager account and scopes to WM-01 only', () => {
  const res = authenticatePortalUser('warehouse.mgr@enilsolar.org', 'Warehouse@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(res.user!.badge, 'WM-01');
  assert.equal(canUserAccessPortal(res.user!, 'warehouse-portal'), true);
  assert.equal(canUserAccessPortal(res.user!, 'super-admin'), false);
  assert.equal(canUserAccessPortal(res.user!, 'school-portal'), false);
});
