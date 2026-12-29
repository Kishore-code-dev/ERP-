import {
  WmAlert,
  WmPermissionConfig,
  WmReportType,
  WmState,
  WmStockAdjustment,
  WmWarehouse,
} from './types';

export const WM_PERM_STORAGE_KEY = 'enil_wm_perms_v1';
export const WM_STATE_STORAGE_KEY = 'enil_wm_state_v1';

export const INVENTORY_CATEGORIES: string[] = [
  'Solar Panels',
  'Inverters',
  'Mounting Structures',
  'Batteries',
  'DC & AC Cables',
  'Electrical Components',
  'Distribution Boards',
  'Protection Equipment',
  'Connectors & Accessories',
  'Monitoring Devices & Gateways',
  'Spare Parts & Replacement',
  'Safety Equipment',
  'Tools & Installation Equipment',
];

/**
 * Intentionally empty initial state — zero default, fake, or simulated warehouse data.
 */
export const EMPTY_WM_STATE: WmState = {
  warehouses: [],
  inventory: [],
  receipts: [],
  requests: [],
  issues: [],
  transfers: [],
  spareLogs: [],
  adjustments: [],
  returns: [],
  purchaseOrders: [],
  movements: [],
  auditTrail: [],
  profile: {
    fullName: '',
    designation: 'Warehouse Manager',
    department: 'Warehouse & Inventory Operations',
    email: '',
    phone: '',
    language: 'en',
    notifyLowStock: true,
    notifyRequests: true,
    notifyTransfers: true,
  },
};

export const DEFAULT_WM_PERMISSIONS: WmPermissionConfig = {
  roleCode: 'WAREHOUSE_MANAGER',
  assignmentType: 'permanent',
  expiryDate: '',
  assignedWarehouses: [],
  allowedCategories: [],
  allowedProjects: [],
  actions: {
    view: true,
    create: true,
    edit: true,
    delete: false,
    receive: true,
    issue: true,
    transfer: true,
    approve: false,
    reject: false,
    export: true,
  },
  additional: {
    manageMultipleWarehouses: false,
    approveMaterialIssues: false,
    approveStockAdjustments: false,
    modifyInventoryRecords: false,
    manageCategoriesAndSpecs: false,
    accessInventoryValuation: false,
    accessSupplierProcurement: false,
    manageDamagedRejected: false,
    approveMaterialReturns: false,
    accessAdditionalFinancials: false,
    exportConfidentialReports: false,
  },
  changeHistory: [],
};

export function loadWmPermissions(): WmPermissionConfig {
  try {
    const raw = localStorage.getItem(WM_PERM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_WM_PERMISSIONS,
        ...parsed,
        actions: { ...DEFAULT_WM_PERMISSIONS.actions, ...(parsed.actions || {}) },
        additional: { ...DEFAULT_WM_PERMISSIONS.additional, ...(parsed.additional || {}) },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_WM_PERMISSIONS;
}

export function saveWmPermissions(cfg: WmPermissionConfig): void {
  try {
    localStorage.setItem(WM_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function loadWmState(): WmState {
  try {
    const raw = localStorage.getItem(WM_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...EMPTY_WM_STATE,
        ...parsed,
        profile: { ...EMPTY_WM_STATE.profile, ...(parsed.profile || {}) },
      };
    }
  } catch {
    // ignore
  }
  return EMPTY_WM_STATE;
}

export function saveWmState(state: WmState): void {
  try {
    localStorage.setItem(WM_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

/**
 * Warehouse Managers can access only assigned warehouses by default
 * unless Super Admin grants `manageMultipleWarehouses`.
 * When no warehouse filter is assigned yet (clean start), newly added records remain visible.
 */
export function filterVisibleWarehouses(
  warehouses: WmWarehouse[],
  perms: WmPermissionConfig
): WmWarehouse[] {
  if (perms.additional.manageMultipleWarehouses || perms.assignedWarehouses.length === 0) {
    return warehouses;
  }
  const allowed = new Set(perms.assignedWarehouses.map((c) => c.trim().toUpperCase()));
  return warehouses.filter((w) => allowed.has(w.code.trim().toUpperCase()));
}

export function isWarehouseAllowed(warehouseCode: string, perms: WmPermissionConfig): boolean {
  if (perms.additional.manageMultipleWarehouses || perms.assignedWarehouses.length === 0) {
    return true;
  }
  const code = warehouseCode.trim().toUpperCase();
  return perms.assignedWarehouses.some((w) => w.trim().toUpperCase() === code);
}

/**
 * Security Rules:
 * - Stock adjustments require a recorded reason and appropriate approval.
 * - The user creating a stock adjustment cannot approve their own adjustment.
 * - Approved/rejected stock records retain their immutable decision history.
 */
export function canApproveAdjustment(
  adj: WmStockAdjustment,
  currentActor: string,
  perms: WmPermissionConfig
): { allowed: boolean; reason?: string } {
  if (adj.status !== 'Pending Approval') {
    return { allowed: false, reason: 'This stock adjustment is already finalized and locked for history.' };
  }
  if (!adj.reason || !adj.reason.trim()) {
    return { allowed: false, reason: 'A recorded reason is mandatory before approving a stock adjustment.' };
  }
  if (!perms.actions.approve || !perms.additional.approveStockAdjustments) {
    return { allowed: false, reason: 'Super Admin has not granted Stock Adjustment approval permission.' };
  }
  if (adj.createdBy.trim().toLowerCase() === currentActor.trim().toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: the creator cannot approve their own stock adjustment.' };
  }
  return { allowed: true };
}

/**
 * Security Rule:
 * - Material issues must be linked to authorised requests or allocations.
 */
export function canIssueMaterial(
  requestId: string,
  requestStatus: string | undefined,
  availableQty: number,
  issueQty: number,
  perms: WmPermissionConfig
): { allowed: boolean; reason?: string } {
  if (!perms.actions.issue) {
    return { allowed: false, reason: 'Super Admin has restricted material issue permission.' };
  }
  if (!requestId.trim()) {
    return { allowed: false, reason: 'Material issue must be linked to an authorised material request.' };
  }
  if (!requestStatus || !['Approved', 'Partially Fulfilled'].includes(requestStatus)) {
    return { allowed: false, reason: 'Linked material request must be Approved or Partially Fulfilled before issuing.' };
  }
  if (issueQty <= 0) {
    return { allowed: false, reason: 'Issue quantity must be greater than zero.' };
  }
  if (issueQty > availableQty) {
    return { allowed: false, reason: `Insufficient available stock (${availableQty} available, ${issueQty} requested).` };
  }
  return { allowed: true };
}

export function computeWmAlerts(state: WmState): WmAlert[] {
  const alerts: WmAlert[] = [];

  for (const item of state.inventory) {
    if (item.availableQty <= 0) {
      alerts.push({
        id: `alt-oos-${item.id}`,
        severity: 'critical',
        category: 'Out of Stock',
        message: `${item.name} (${item.sku}) is out of stock in ${item.warehouseCode}.`,
        ref: item.sku,
      });
    } else if (item.availableQty <= item.minStockLevel && item.minStockLevel > 0) {
      alerts.push({
        id: `alt-low-${item.id}`,
        severity: 'warning',
        category: 'Low Stock',
        message: `${item.name} (${item.sku}) at ${item.availableQty} ${item.uom} (min ${item.minStockLevel}).`,
        ref: item.sku,
      });
    }
    if (item.condition === 'Damaged' || item.condition === 'Rejected') {
      alerts.push({
        id: `alt-dmg-${item.id}`,
        severity: 'warning',
        category: 'Damaged Material',
        message: `${item.name} (${item.sku}) marked as ${item.condition}.`,
        ref: item.sku,
      });
    }
  }

  for (const grn of state.receipts) {
    if (grn.status === 'Pending' || grn.status === 'Partial') {
      alerts.push({
        id: `alt-grn-${grn.id}`,
        severity: 'info',
        category: 'Pending Goods Receipt',
        message: `${grn.grnNumber} (${grn.poRef}) awaiting full verification.`,
        ref: grn.grnNumber,
      });
    }
    if (grn.damagedQty > 0 || grn.rejectedQty > 0 || grn.missingQty > 0) {
      alerts.push({
        id: `alt-grn-disc-${grn.id}`,
        severity: 'warning',
        category: 'Receiving Discrepancy',
        message: `${grn.grnNumber}: dmg ${grn.damagedQty}, missing ${grn.missingQty}, rejected ${grn.rejectedQty}.`,
        ref: grn.grnNumber,
      });
    }
  }

  for (const req of state.requests) {
    if (req.status === 'Pending') {
      alerts.push({
        id: `alt-req-${req.id}`,
        severity: 'info',
        category: 'Material Request',
        message: `${req.requestNumber} from ${req.requesterName} (${req.requestedQty} ${req.sku}).`,
        ref: req.requestNumber,
      });
    }
  }

  for (const iss of state.issues) {
    if (iss.status === 'Pending Approval') {
      alerts.push({
        id: `alt-iss-${iss.id}`,
        severity: 'info',
        category: 'Issue Approval',
        message: `${iss.minNumber} (${iss.projectCode}) awaiting approval.`,
        ref: iss.minNumber,
      });
    }
  }

  for (const tr of state.transfers) {
    if (tr.status === 'Delayed') {
      alerts.push({
        id: `alt-tr-del-${tr.id}`,
        severity: 'critical',
        category: 'Delayed Transfer',
        message: `${tr.transferNumber} (${tr.sourceWarehouse} → ${tr.destWarehouse}) is delayed.`,
        ref: tr.transferNumber,
      });
    } else if (tr.status === 'Discrepancy') {
      alerts.push({
        id: `alt-tr-disc-${tr.id}`,
        severity: 'warning',
        category: 'Stock Discrepancy',
        message: `${tr.transferNumber} has discrepancy qty ${tr.discrepancyQty}.`,
        ref: tr.transferNumber,
      });
    } else if (tr.status === 'Requested' || tr.status === 'Dispatched') {
      alerts.push({
        id: `alt-tr-${tr.id}`,
        severity: 'info',
        category: 'Stock Transfer',
        message: `${tr.transferNumber}: ${tr.status} (${tr.sourceWarehouse} → ${tr.destWarehouse}).`,
        ref: tr.transferNumber,
      });
    }
  }

  for (const adj of state.adjustments) {
    if (adj.status === 'Pending Approval') {
      alerts.push({
        id: `alt-adj-${adj.id}`,
        severity: 'warning',
        category: 'Pending Reconciliation',
        message: `${adj.adjustmentNumber} (${adj.sku}) variance ${adj.variance} awaiting approval.`,
        ref: adj.adjustmentNumber,
      });
    }
  }

  return alerts;
}

export function computeWmDashboardMetrics(state: WmState, perms: WmPermissionConfig) {
  const visibleWarehouses = filterVisibleWarehouses(state.warehouses, perms);
  const items = state.inventory.filter((i) => isWarehouseAllowed(i.warehouseCode, perms));
  const availableStock = items.reduce((s, i) => s + i.availableQty, 0);
  const reservedStock = items.reduce((s, i) => s + i.reservedQty, 0);
  const issuedStock = items.reduce((s, i) => s + i.issuedQty, 0);
  const lowStockItems = items.filter((i) => i.availableQty > 0 && i.availableQty <= i.minStockLevel && i.minStockLevel > 0).length;
  const outOfStockItems = items.filter((i) => i.availableQty <= 0).length;
  const damagedRejected = items.filter((i) => i.condition === 'Damaged' || i.condition === 'Rejected').length;
  const rawValue = items.reduce((s, i) => s + (i.availableQty + i.reservedQty) * i.unitCost, 0);

  return {
    totalWarehouses: visibleWarehouses.length,
    totalItems: items.length,
    totalStockValue: perms.additional.accessInventoryValuation ? rawValue : null,
    availableStock,
    reservedStock,
    issuedStock,
    lowStockItems,
    outOfStockItems,
    pendingReceipts: state.receipts.filter((r) => r.status === 'Pending' || r.status === 'Partial').length,
    pendingRequests: state.requests.filter((r) => r.status === 'Pending' || r.status === 'Info Requested').length,
    pendingIssues: state.issues.filter((i) => i.status === 'Pending Approval' || i.status === 'Approved').length,
    pendingTransfers: state.transfers.filter((t) => t.status === 'Requested' || t.status === 'Dispatched' || t.status === 'Delayed').length,
    damagedRejected,
  };
}

export function buildWmReportCsv(
  state: WmState,
  reportType: WmReportType,
  perms: WmPermissionConfig
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const row = (cols: unknown[]) => cols.map(esc).join(',');
  const showValue = perms.additional.accessInventoryValuation && perms.additional.exportConfidentialReports;
  const showSupplier = perms.additional.accessSupplierProcurement;

  if (reportType === 'goods-receipts') {
    const header = ['GRN', 'PO Ref', 'Warehouse', 'SKU', 'Item', 'Expected', 'Received', 'Damaged', 'Missing', 'Rejected', 'Status'];
    if (showSupplier) header.splice(2, 0, 'Supplier');
    return [
      row(header),
      ...state.receipts.map((r) => {
        const cols: unknown[] = [r.grnNumber, r.poRef, r.warehouseCode, r.sku, r.itemName, r.expectedQty, r.receivedQty, r.damagedQty, r.missingQty, r.rejectedQty, r.status];
        if (showSupplier) cols.splice(2, 0, r.supplier);
        return row(cols);
      }),
    ].join('\n');
  }

  if (reportType === 'material-issues' || reportType === 'project-consumption') {
    return [
      row(['MIN', 'Request', 'Project', 'Recipient', 'Warehouse', 'SKU', 'Item', 'Issued Qty', 'Status', 'Ack']),
      ...state.issues.map((i) =>
        row([i.minNumber, i.requestNumber, i.projectCode, i.recipientName, i.warehouseCode, i.sku, i.itemName, i.issuedQty, i.status, i.receiverAck ? 'Yes' : 'No'])
      ),
    ].join('\n');
  }

  if (reportType === 'stock-transfers') {
    return [
      row(['Transfer No', 'Source', 'Destination', 'SKU', 'Item', 'Dispatched', 'Received', 'Discrepancy', 'Status']),
      ...state.transfers.map((t) =>
        row([t.transferNumber, t.sourceWarehouse, t.destWarehouse, t.sku, t.itemName, t.dispatchedQty, t.receivedQty, t.discrepancyQty, t.status])
      ),
    ].join('\n');
  }

  if (reportType === 'material-returns') {
    return [
      row(['MRN', 'Source', 'Project', 'Warehouse', 'SKU', 'Item', 'Qty', 'Inspection', 'Status']),
      ...state.returns.map((r) =>
        row([r.mrnNumber, r.sourceName, r.projectCode, r.warehouseCode, r.sku, r.itemName, r.qty, r.inspectionClass, r.status])
      ),
    ].join('\n');
  }

  if (reportType === 'spare-parts') {
    return [
      row(['Type', 'Action', 'SKU', 'Item', 'Qty', 'Equipment Ref', 'Project', 'Date']),
      ...state.spareLogs.map((s) =>
        row([s.partType, s.action, s.sku, s.itemName, s.qty, s.equipmentRef, s.projectCode, s.createdAt])
      ),
    ].join('\n');
  }

  if (reportType === 'stock-adjustments') {
    return [
      row(['Adj No', 'Warehouse', 'SKU', 'System Qty', 'Physical Qty', 'Variance', 'Category', 'Reason', 'Status', 'Created By', 'Reviewed By']),
      ...state.adjustments.map((a) =>
        row([a.adjustmentNumber, a.warehouseCode, a.sku, a.systemQty, a.physicalQty, a.variance, a.category, a.reason, a.status, a.createdBy, a.reviewedBy])
      ),
    ].join('\n');
  }

  if (reportType === 'movements') {
    return [
      row(['Timestamp', 'Type', 'SKU', 'Serial/Batch', 'Qty Delta', 'Warehouse', 'Ref', 'Actor', 'Note']),
      ...state.movements.map((m) =>
        row([m.timestamp, m.type, m.sku, m.serialOrBatch, m.qtyDelta, m.warehouseCode, m.projectOrRef, m.actor, m.note])
      ),
    ].join('\n');
  }

  // Default: inventory-based reports (warehouse-stock, availability, valuation, low-stock, out-of-stock)
  let items = state.inventory;
  if (reportType === 'low-stock') {
    items = items.filter((i) => i.availableQty > 0 && i.availableQty <= i.minStockLevel && i.minStockLevel > 0);
  } else if (reportType === 'out-of-stock') {
    items = items.filter((i) => i.availableQty <= 0);
  }

  const header = ['SKU', 'Item', 'Category', 'Warehouse', 'Location', 'Available', 'Reserved', 'Issued', 'Min Level', 'Condition'];
  if (showValue) header.push('Unit Cost', 'Stock Value');
  if (showSupplier) header.push('Supplier', 'PO Ref');

  return [
    row(header),
    ...items.map((i) => {
      const cols: unknown[] = [i.sku, i.name, i.category, i.warehouseCode, i.storageLocation, i.availableQty, i.reservedQty, i.issuedQty, i.minStockLevel, i.condition];
      if (showValue) cols.push(i.unitCost, (i.availableQty + i.reservedQty) * i.unitCost);
      if (showSupplier) cols.push(i.supplier, i.poRef);
      return row(cols);
    }),
  ].join('\n');
}
