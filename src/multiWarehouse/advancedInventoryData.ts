export interface ReservedStockItem {
  id: string;
  refNo: string;
  schoolCode: string;
  schoolName: string;
  warehouseCode: string;
  itemCode: string;
  itemName: string;
  bomQty: number;
  reservedQty: number;
  uom: string;
  reservedDate: string;
  expiryDate: string;
  status: 'Fully Reserved' | 'Partially Reserved' | 'Released' | 'Expired';
  reservedBy: string;
}

export interface MinStockConfig {
  id: string;
  warehouseCode: string;
  itemCode: string;
  itemName: string;
  category: string;
  onHand: number;
  reserved: number;
  minLevel: number;
  reorderLevel: number;
  maxLevel: number;
  safetyStock: number;
  unitValueInr: number;
}

export interface MaterialAgingItem {
  id: string;
  warehouseCode: string;
  itemCode: string;
  itemName: string;
  batchNo: string;
  receiptDate: string;
  ageDays: number;
  qty: number;
  uom: string;
  valueInr: number;
  movementClass: 'Fast Moving' | 'Slow Moving' | 'Non-Moving' | 'Near Expiry';
}

export interface MaterialIssueRequest {
  id: string;
  refNo: string;
  schoolName: string;
  boqRef: string;
  warehouseCode: string;
  itemCode: string;
  itemName: string;
  requestedQty: number;
  approvedQty: number;
  uom: string;
  priority: 'Critical' | 'High' | 'Normal';
  requestedBy: string;
  approvedBy?: string;
  segregationBin: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Partially Approved' | 'Rejected';
}

export interface DispatchDocRecord {
  id: string;
  issueRef: string;
  packingListNo: string;
  gatePassNo: string;
  challanNo: string;
  vehicleReg: string;
  driverName: string;
  destination: string;
  packageCount: number;
  gateOutTime: string;
  status: 'Pending Loading' | 'Gate Pass Issued' | 'Dispatched';
}

export interface ReturnReplacementItem {
  id: string;
  refNo: string;
  issueRef: string;
  schoolName: string;
  itemCode: string;
  itemName: string;
  serialOrBatch: string;
  type: 'Unused Return' | 'Defective Return';
  qty: number;
  status: 'Pending Inspection' | 'Accepted to Available' | 'Quarantined' | 'Supplier Replacement Ordered' | 'Replacement Received';
  replacementSerial?: string;
}

export interface StockAdjustmentReq {
  id: string;
  refNo: string;
  warehouseCode: string;
  itemCode: string;
  itemName: string;
  systemQty: number;
  physicalQty: number;
  reason: 'Shortage' | 'Excess' | 'Damage' | 'Loss' | 'Correction';
  requestedBy: string;
  approvedBy?: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
}

export function computeNetAvailableStock(onHand: number, reserved: number, quarantined = 0): number {
  return Math.max(0, onHand - reserved - quarantined);
}

export function classifyStockAlert(
  netAvailable: number,
  minLevel: number,
  reorderLevel: number
): 'Out of Stock' | 'Critical Low' | 'Reorder Alert' | 'Healthy' {
  if (netAvailable <= 0) return 'Out of Stock';
  if (netAvailable < minLevel) return 'Critical Low';
  if (netAvailable <= reorderLevel) return 'Reorder Alert';
  return 'Healthy';
}

export function canReserveWithoutDoubleCount(
  onHand: number,
  alreadyReserved: number,
  requestQty: number
): { allowed: boolean; maxReservable: number; reason: string } {
  const maxReservable = Math.max(0, onHand - alreadyReserved);
  if (requestQty <= 0) return { allowed: false, maxReservable, reason: 'Reservation quantity must be greater than zero.' };
  if (requestQty > maxReservable) {
    return {
      allowed: false,
      maxReservable,
      reason: `Double-reservation blocked: only ${maxReservable} unreserved unit(s) available.`,
    };
  }
  return { allowed: true, maxReservable, reason: 'Reservation validated.' };
}

export function canApproveMaterialOrAdjustment(
  role: string,
  requesterName: string,
  approverName: string
): { allowed: boolean; reason: string } {
  if (role === 'Super Administrator') {
    return { allowed: false, reason: 'Policy guard: Super Administrator cannot approve material issues or stock adjustments.' };
  }
  if (requesterName.trim().toLowerCase() === approverName.trim().toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: requester cannot approve their own transaction.' };
  }
  return { allowed: true, reason: 'Authorized to approve.' };
}

export function bucketAgingDays(ageDays: number): '0–30 Days' | '31–90 Days' | '91–180 Days' | '180+ Days' {
  if (ageDays <= 30) return '0–30 Days';
  if (ageDays <= 90) return '31–90 Days';
  if (ageDays <= 180) return '91–180 Days';
  return '180+ Days';
}

export const INITIAL_ADV_INVENTORY = {
  reservations: [
    { id: 'res-1', refNo: 'RSV-CHN-2026-011', schoolCode: 'SCH-CHN-001', schoolName: 'GHSS Saidapet', warehouseCode: 'RW-CHN-01', itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC Solar Module', bomQty: 92, reservedQty: 92, uom: 'NOS', reservedDate: '2026-12-20', expiryDate: '2027-01-10', status: 'Fully Reserved', reservedBy: 'Rajeshwari V' },
    { id: 'res-2', refNo: 'RSV-MDU-2026-019', schoolCode: 'SCH-MDU-002', schoolName: 'GGHSS Tallakulam', warehouseCode: 'RW-MDU-02', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', bomQty: 2, reservedQty: 1, uom: 'UNIT', reservedDate: '2026-12-22', expiryDate: '2027-01-05', status: 'Partially Reserved', reservedBy: 'Senthil Nathan' },
    { id: 'res-3', refNo: 'RSV-CBE-2026-004', schoolCode: 'SCH-CBE-003', schoolName: 'GMHSS Peelamedu', warehouseCode: 'RW-CBE-03', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', bomQty: 400, reservedQty: 400, uom: 'MTR', reservedDate: '2026-11-28', expiryDate: '2026-12-20', status: 'Expired', reservedBy: 'Pradeep Kumar' },
  ] as ReservedStockItem[],
  minConfigs: [
    { id: 'mc-1', warehouseCode: 'RW-CHN-01', itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC Solar Module', category: 'Solar Panels', onHand: 1592, reserved: 420, minLevel: 500, reorderLevel: 1200, maxLevel: 4000, safetyStock: 250, unitValueInr: 14500 },
    { id: 'mc-2', warehouseCode: 'RW-MDU-02', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', category: 'Inverters', onHand: 20, reserved: 12, minLevel: 10, reorderLevel: 18, maxLevel: 60, safetyStock: 5, unitValueInr: 118000 },
    { id: 'mc-3', warehouseCode: 'RW-VZG-04', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', category: 'Cables', onHand: 5000, reserved: 1600, minLevel: 2000, reorderLevel: 3800, maxLevel: 12000, safetyStock: 1000, unitValueInr: 82 },
    { id: 'mc-4', warehouseCode: 'RW-CBE-03', itemCode: 'MAT-ACDB-50', itemName: 'ACDB/DCDB Distribution Set', category: 'Protection', onHand: 6, reserved: 6, minLevel: 8, reorderLevel: 15, maxLevel: 40, safetyStock: 4, unitValueInr: 22500 },
  ] as MinStockConfig[],
  aging: [
    { id: 'ag-1', warehouseCode: 'RW-CHN-01', itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC Solar Module', batchNo: 'BT-WAA-2612-A', receiptDate: '2026-12-10', ageDays: 19, qty: 484, uom: 'NOS', valueInr: 7018000, movementClass: 'Fast Moving' },
    { id: 'ag-2', warehouseCode: 'RW-MDU-02', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', batchNo: 'BT-GRW-2609-K', receiptDate: '2026-09-12', ageDays: 108, qty: 6, uom: 'UNIT', valueInr: 708000, movementClass: 'Slow Moving' },
    { id: 'ag-3', warehouseCode: 'RW-CBE-03', itemCode: 'MAT-MNT-RFT', itemName: 'GI Mounting Rafter Kit', batchNo: 'BT-OLD-2605-Z', receiptDate: '2026-05-15', ageDays: 228, qty: 14, uom: 'SET', valueInr: 364000, movementClass: 'Non-Moving' },
  ] as MaterialAgingItem[],
  issues: [
    { id: 'mi-1', refNo: 'MIR-2026-0088', schoolName: 'GGHSS Tallakulam', boqRef: 'BOQ-TN-25KW-04', warehouseCode: 'RW-MDU-02', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', requestedQty: 2, approvedQty: 0, uom: 'UNIT', priority: 'Critical', requestedBy: 'Meenakshi Sundaram', segregationBin: 'B-MDU-R2-L1', status: 'Pending Approval' },
    { id: 'mi-2', refNo: 'MIR-2026-0084', schoolName: 'GHSS Saidapet', boqRef: 'BOQ-TN-50KW-01', warehouseCode: 'RW-CHN-01', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', requestedQty: 350, approvedQty: 350, uom: 'MTR', priority: 'High', requestedBy: 'Karthik Rajan', approvedBy: 'Rajeshwari V', segregationBin: 'A-CHN-R4-L2', status: 'Approved' },
  ] as MaterialIssueRequest[],
  dispatchDocs: [
    { id: 'dd-1', issueRef: 'MIR-2026-0084', packingListNo: 'PKL-CHN-2026-041', gatePassNo: 'DGP-CHN-2026-041', challanNo: 'DC-CHN-2026-119', vehicleReg: 'TN-01-BZ-4421', driverName: 'Murugan P', destination: 'GHSS Saidapet, Chennai', packageCount: 12, gateOutTime: '2026-12-27 08:40', status: 'Dispatched' },
    { id: 'dd-2', issueRef: 'MIR-2026-0088', packingListNo: 'PKL-MDU-2026-019', gatePassNo: 'DGP-MDU-2026-019', challanNo: 'DC-MDU-2026-072', vehicleReg: 'TN-58-AX-9012', driverName: 'Velu S', destination: 'GGHSS Tallakulam, Madurai', packageCount: 2, gateOutTime: 'Pending', status: 'Gate Pass Issued' },
  ] as DispatchDocRecord[],
  returns: [
    { id: 'rt-1', refNo: 'RET-CHN-2026-007', issueRef: 'MIR-2026-0084', schoolName: 'GHSS Saidapet', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', serialOrBatch: 'BT-DEC-2612-C', type: 'Unused Return', qty: 15, status: 'Accepted to Available' },
    { id: 'rt-2', refNo: 'RET-MDU-2026-003', issueRef: 'MIR-2026-0071', schoolName: 'GHSS Melur', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', serialOrBatch: 'GRW25K-26-0041', type: 'Defective Return', qty: 1, status: 'Supplier Replacement Ordered', replacementSerial: 'GRW25K-26-0309' },
  ] as ReturnReplacementItem[],
  adjustments: [
    { id: 'adj-1', refNo: 'ADJ-CHN-2026-002', warehouseCode: 'RW-CHN-01', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', systemQty: 1620, physicalQty: 1605, reason: 'Shortage', requestedBy: 'Manikandan S', status: 'Pending Approval' },
  ] as StockAdjustmentReq[],
};
