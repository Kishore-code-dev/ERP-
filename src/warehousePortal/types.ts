export type WmSection =
  | 'dashboard'
  | 'warehouses'
  | 'inventory'
  | 'receiving'
  | 'issues'
  | 'requests'
  | 'transfers'
  | 'spares'
  | 'adjustments'
  | 'returns'
  | 'traceability'
  | 'procurement'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'maintenance';

export type WmActionPerm =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'receive'
  | 'issue'
  | 'transfer'
  | 'approve'
  | 'reject'
  | 'export';

export interface WmAdditionalFlags {
  manageMultipleWarehouses: boolean;
  approveMaterialIssues: boolean;
  approveStockAdjustments: boolean;
  modifyInventoryRecords: boolean;
  manageCategoriesAndSpecs: boolean;
  accessInventoryValuation: boolean;
  accessSupplierProcurement: boolean;
  manageDamagedRejected: boolean;
  approveMaterialReturns: boolean;
  accessAdditionalFinancials: boolean;
  exportConfidentialReports: boolean;
}

export interface WmPermChangeEntry {
  id: string;
  timestamp: string;
  changedBy: string;
  detail: string;
}

export interface WmPermissionConfig {
  roleCode: 'WAREHOUSE_MANAGER';
  assignmentType: 'permanent' | 'temporary';
  expiryDate: string;
  assignedWarehouses: string[];
  allowedCategories: string[];
  allowedProjects: string[];
  actions: Record<WmActionPerm, boolean>;
  additional: WmAdditionalFlags;
  changeHistory: WmPermChangeEntry[];
}

export interface WmWarehouse {
  id: string;
  code: string;
  name: string;
  location: string;
  capacity: number;
  usedCapacity: number;
  managerName: string;
  managerContact: string;
  status: 'Active' | 'Maintenance' | 'Closed';
  zones: string; // e.g., Zone A, Zone B
  racksBins: string; // e.g., R1-B01..B10
  createdAt: string;
}

export interface WmInventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  specs: string;
  manufacturer: string;
  serialOrBatch: string;
  uom: string;
  availableQty: number;
  reservedQty: number;
  issuedQty: number;
  minStockLevel: number;
  unitCost: number;
  warehouseCode: string;
  storageLocation: string; // zone / rack / bin
  condition: 'Good' | 'Damaged' | 'Rejected' | 'Obsolete';
  warrantyInfo: string;
  supplier: string;
  poRef: string;
  updatedAt: string;
}

export interface WmGoodsReceipt {
  id: string;
  grnNumber: string;
  poRef: string;
  supplier: string;
  warehouseCode: string;
  sku: string;
  itemName: string;
  expectedQty: number;
  receivedQty: number;
  damagedQty: number;
  missingQty: number;
  rejectedQty: number;
  serialOrBatch: string;
  documentRef: string;
  photoRef: string;
  remarks: string;
  status: 'Pending' | 'Received' | 'Partial' | 'Rejected';
  createdAt: string;
  createdBy: string;
}

export interface WmMaterialRequest {
  id: string;
  requestNumber: string;
  requesterType: 'Project Team' | 'Main Contractor' | 'Subcontractor' | 'Maintenance';
  requesterName: string;
  projectCode: string;
  sku: string;
  itemName: string;
  requestedQty: number;
  fulfilledQty: number;
  status: 'Pending' | 'Approved' | 'Partially Fulfilled' | 'Rejected' | 'Info Requested' | 'Forwarded to Procurement';
  remarks: string;
  createdAt: string;
}

export interface WmMaterialIssue {
  id: string;
  minNumber: string;
  requestId: string;
  requestNumber: string;
  projectCode: string;
  recipientType: 'Contractor' | 'Subcontractor' | 'Project Site' | 'Maintenance';
  recipientName: string;
  warehouseCode: string;
  sku: string;
  itemName: string;
  issuedQty: number;
  serialOrBatch: string;
  status: 'Pending Approval' | 'Approved' | 'Issued' | 'Rejected';
  receiverAck: boolean;
  receiverAckBy: string;
  createdAt: string;
  createdBy: string;
}

export interface WmStockTransfer {
  id: string;
  transferNumber: string;
  sourceWarehouse: string;
  destWarehouse: string;
  sku: string;
  itemName: string;
  requestedQty: number;
  dispatchedQty: number;
  receivedQty: number;
  discrepancyQty: number;
  status: 'Requested' | 'Dispatched' | 'Received' | 'Delayed' | 'Discrepancy';
  remarks: string;
  createdAt: string;
  createdBy: string;
}

export interface WmSparePartLog {
  id: string;
  partType: 'Inverter Spare' | 'Electrical Component' | 'Mechanical' | 'Replacement' | 'Other';
  sku: string;
  itemName: string;
  action: 'Issued' | 'Returned' | 'Defective' | 'Replaced';
  qty: number;
  equipmentRef: string;
  projectCode: string;
  remarks: string;
  createdAt: string;
}

export interface WmStockAdjustment {
  id: string;
  adjustmentNumber: string;
  warehouseCode: string;
  sku: string;
  itemName: string;
  systemQty: number;
  physicalQty: number;
  variance: number;
  category: 'Damaged' | 'Expired/Obsolete' | 'Lost/Missing' | 'Count Variance';
  reason: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  createdBy: string;
  reviewedBy: string;
  reviewRemarks: string;
  createdAt: string;
}

export interface WmMaterialReturn {
  id: string;
  mrnNumber: string;
  sourceType: 'Contractor' | 'Subcontractor' | 'Project Site' | 'Spare Return';
  sourceName: string;
  projectCode: string;
  warehouseCode: string;
  sku: string;
  itemName: string;
  qty: number;
  inspectionClass: 'Pending' | 'Reusable' | 'Damaged' | 'Rejected';
  status: 'Received' | 'Approved' | 'Rejected';
  remarks: string;
  createdAt: string;
}

export interface WmPurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  warehouseCode: string;
  sku: string;
  itemName: string;
  orderedQty: number;
  receivedQty: number;
  expectedDate: string;
  unitPrice: number;
  status: 'Pending' | 'Partial' | 'Received' | 'Discrepancy' | 'Shortage Reported';
  remarks: string;
  createdAt: string;
}

export interface WmMovementEntry {
  id: string;
  timestamp: string;
  type: 'GRN' | 'ISSUE' | 'TRANSFER' | 'ADJUSTMENT' | 'RETURN' | 'SPARE' | 'PROCUREMENT' | 'WAREHOUSE';
  sku: string;
  serialOrBatch: string;
  qtyDelta: number;
  warehouseCode: string;
  projectOrRef: string;
  actor: string;
  note: string;
}

export interface WmAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  module: string;
}

export interface WmProfile {
  fullName: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  language: 'en' | 'ta' | 'te';
  notifyLowStock: boolean;
  notifyRequests: boolean;
  notifyTransfers: boolean;
}

export interface WmState {
  warehouses: WmWarehouse[];
  inventory: WmInventoryItem[];
  receipts: WmGoodsReceipt[];
  requests: WmMaterialRequest[];
  issues: WmMaterialIssue[];
  transfers: WmStockTransfer[];
  spareLogs: WmSparePartLog[];
  adjustments: WmStockAdjustment[];
  returns: WmMaterialReturn[];
  purchaseOrders: WmPurchaseOrder[];
  movements: WmMovementEntry[];
  auditTrail: WmAuditEntry[];
  profile: WmProfile;
}

export interface WmAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  ref: string;
}

export type WmReportType =
  | 'warehouse-stock'
  | 'availability'
  | 'valuation'
  | 'low-stock'
  | 'out-of-stock'
  | 'goods-receipts'
  | 'material-issues'
  | 'stock-transfers'
  | 'material-returns'
  | 'spare-parts'
  | 'stock-adjustments'
  | 'project-consumption'
  | 'movements';
