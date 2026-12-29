export type MwSectionView =
  | 'dashboard'
  | 'warehouses'
  | 'locations'
  | 'user-allocation'
  | 'suppliers'
  | 'purchase-orders'
  | 'delivery-schedule'
  | 'gate-entry'
  | 'challans'
  | 'vehicles'
  | 'inward'
  | 'verify-qty'
  | 'grn'
  | 'quality-inspection'
  | 'accepted'
  | 'rejected'
  | 'damaged'
  | 'shortages'
  | 'excess'
  | 'batches'
  | 'serials'
  | 'barcodes'
  | 'qrcodes'
  | 'scanner'
  | 'racks'
  | 'bins'
  | 'storage-tracking'
  | 'opening-stock'
  | 'stock-ledger'
  | 'available-stock'
  | 'transfers'
  | 'reserved-stock'
  | 'min-stock-alerts'
  | 'aging-reports'
  | 'school-bom-reserve'
  | 'material-issues'
  | 'packing-gatepass'
  | 'returns-replacements'
  | 'stock-control'
  | 'inventory-mis';

export interface RegionalWarehouse {
  id: string;
  code: string;
  name: string;
  zone: string;
  region: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  managerName: string;
  capacityUnits: number;
  usedUnits: number;
  status: 'Active' | 'Inactive' | 'Maintenance';
  verified: boolean;
  categories: string[];
  sections: string[];
}

export interface WarehouseStaffAllocation {
  id: string;
  empId: string;
  name: string;
  designation: string;
  role: 'Warehouse Manager' | 'Inventory Executive' | 'Receiving Staff' | 'Inspection Personnel';
  warehouseId: string;
  permissions: string[];
  assignedAt: string;
  history: string[];
}

export interface MwSupplier {
  id: string;
  code: string;
  name: string;
  gstNo: string;
  regNo: string;
  categories: string[];
  oemBrands: string[];
  contactPerson: string;
  phone: string;
  email: string;
  onTimeDeliveryPct: number;
  totalPos: number;
  lastInvoiceRef: string;
  status: 'Active' | 'Inactive' | 'Restricted';
}

export interface PurchaseOrderLine {
  itemCode: string;
  description: string;
  category: string;
  specs: string;
  uom: string;
  orderedQty: number;
  dispatchedQty: number;
  receivedQty: number;
  unitPriceInr: number;
}

export interface MwPurchaseOrder {
  id: string;
  poNumber: string;
  warehouseId: string;
  supplierId: string;
  issueDate: string;
  expectedDate: string;
  status: 'Open' | 'Partially Received' | 'Fully Received' | 'Delayed' | 'Cancelled';
  lines: PurchaseOrderLine[];
  challanRefs: string[];
  grnRefs: string[];
}

export interface DeliveryScheduleItem {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouseId: string;
  category: string;
  expectedQty: number;
  uom: string;
  expectedDate: string;
  expectedTime: string;
  status: 'Scheduled' | 'Arrived' | 'Delayed' | 'Overdue';
}

export interface GateEntryRecord {
  id: string;
  gateEntryNo: string;
  dateTime: string;
  warehouseId: string;
  poNumber: string;
  supplierName: string;
  vehicleNo: string;
  vehicleType: string;
  transporter: string;
  driverName: string;
  driverPhone: string;
  materialDesc: string;
  declaredQty: number;
  vehicleStatus: 'Arrived' | 'Unloading' | 'Exited';
  status: 'Pending Inspection' | 'Inward Processing' | 'Completed';
}

export interface ChallanRecord {
  id: string;
  challanNo: string;
  challanDate: string;
  warehouseId: string;
  poNumber: string;
  supplierName: string;
  itemsSummary: string;
  totalQty: number;
  uom: string;
  docFile: string;
  verified: boolean;
}

export interface MaterialInwardRecord {
  id: string;
  inwardNo: string;
  date: string;
  warehouseId: string;
  poNumber: string;
  gateEntryNo: string;
  challanNo: string;
  supplierName: string;
  itemCode: string;
  description: string;
  category: string;
  uom: string;
  orderedQty: number;
  challanQty: number;
  receivedQty: number;
  condition: 'Good' | 'Partial Damage' | 'Suspect Packaging';
  verifiedBy?: string;
  verifiedAt?: string;
  verificationStatus: 'Pending' | 'Matched' | 'Shortage' | 'Excess';
  remarks: string;
}

export interface GrnRecord {
  id: string;
  grnNo: string;
  date: string;
  warehouseId: string;
  poNumber: string;
  challanNo: string;
  inwardNo: string;
  supplierName: string;
  itemCode: string;
  description: string;
  acceptedQty: number;
  rejectedQty: number;
  pendingQty: number;
  uom: string;
  batchNo: string;
  serialRange?: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';
  inspectorName: string;
  remarks: string;
}

export interface QualityInspectionRecord {
  id: string;
  inspNo: string;
  grnNo: string;
  warehouseId: string;
  itemCode: string;
  description: string;
  inspectorName: string;
  date: string;
  physicalCondition: string;
  specsChecked: string;
  result: 'Pass' | 'Fail' | 'Conditional Acceptance';
  acceptedQty: number;
  rejectedQty: number;
  damagedQty: number;
  remarks: string;
}

export interface ExceptionRecord {
  id: string;
  refNo: string;
  kind: 'Rejected' | 'Damaged' | 'Shortage' | 'Excess';
  warehouseId: string;
  poNumber: string;
  grnNo?: string;
  supplierName: string;
  itemCode: string;
  description: string;
  qty: number;
  uom: string;
  reason: string;
  severity?: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Supplier Notified' | 'Pending Approval' | 'Approved' | 'Returned' | 'Replaced' | 'Disposed' | 'Resolved';
  postedToAvailable: boolean;
  date: string;
  remarks: string;
}

export interface BatchRecord {
  id: string;
  batchNo: string;
  itemCode: string;
  description: string;
  warehouseId: string;
  supplierName: string;
  poNumber: string;
  grnNo: string;
  mfgDate: string;
  expiryDate?: string;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  availableQty: number;
  locationCode: string;
}

export interface SerialRecord {
  id: string;
  serialNo: string;
  itemCode: string;
  description: string;
  oem: string;
  model: string;
  warrantyYears: number;
  warehouseId: string;
  poNumber: string;
  grnNo: string;
  batchNo: string;
  locationCode: string;
  assignedProject?: string;
  assignedSchool?: string;
  status: 'In Stock' | 'Allocated' | 'Dispatched' | 'Installed' | 'Rejected' | 'Quarantined';
}

export interface StorageBin {
  id: string;
  warehouseId: string;
  section: string;
  rackNo: string;
  level: string;
  binCode: string;
  category: string;
  capacityUnits: number;
  occupiedUnits: number;
  itemCode?: string;
  itemName?: string;
  batchNo?: string;
}

export interface OpeningStockEntry {
  id: string;
  refNo: string;
  warehouseId: string;
  itemCode: string;
  description: string;
  category: string;
  qty: number;
  uom: string;
  batchNo: string;
  locationCode: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  createdBy: string;
  approvedBy?: string;
  date: string;
}

export type StockTxType =
  | 'Opening Stock'
  | 'Purchase Inward'
  | 'GRN Acceptance'
  | 'Material Issue'
  | 'Material Return'
  | 'Warehouse Transfer'
  | 'Stock Adjustment'
  | 'Damaged Material'
  | 'Rejected Material'
  | 'Approved Excess';

export interface StockLedgerEntry {
  id: string;
  txRef: string;
  timestamp: string;
  warehouseId: string;
  itemCode: string;
  description: string;
  category: string;
  uom: string;
  batchOrSerial?: string;
  txType: StockTxType;
  inQty: number;
  outQty: number;
  docRef: string;
  actor: string;
  remarks?: string;
}

export interface StockBucketItem {
  itemCode: string;
  description: string;
  category: string;
  uom: string;
  warehouseId: string;
  available: number;
  reserved: number;
  allocated: number;
  issued: number;
  rejected: number;
  damaged: number;
  quarantined: number;
  minStock: number;
  reorderLevel: number;
  locationCode: string;
}

export interface WarehouseTransfer {
  id: string;
  transferNo: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  itemCode: string;
  description: string;
  qty: number;
  uom: string;
  status: 'Requested' | 'In Transit' | 'Received' | 'Cancelled';
  requestedBy: string;
  date: string;
}

export interface ScanLogEntry {
  id: string;
  time: string;
  code: string;
  kind: 'Barcode' | 'QR';
  result: 'Found' | 'Invalid' | 'Duplicate';
  itemSummary: string;
  action: 'Lookup' | 'Inward Verify' | 'Put-Away';
}

export interface MultiWarehouseState {
  selectedWarehouseScope: 'ALL' | string;
  warehouses: RegionalWarehouse[];
  staff: WarehouseStaffAllocation[];
  suppliers: MwSupplier[];
  purchaseOrders: MwPurchaseOrder[];
  deliverySchedule: DeliveryScheduleItem[];
  gateEntries: GateEntryRecord[];
  challans: ChallanRecord[];
  inwards: MaterialInwardRecord[];
  grns: GrnRecord[];
  inspections: QualityInspectionRecord[];
  exceptions: ExceptionRecord[];
  batches: BatchRecord[];
  serials: SerialRecord[];
  bins: StorageBin[];
  openingStock: OpeningStockEntry[];
  ledger: StockLedgerEntry[];
  stockBuckets: StockBucketItem[];
  transfers: WarehouseTransfer[];
  scanLogs: ScanLogEntry[];
}
