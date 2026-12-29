import {
  ExceptionRecord,
  MultiWarehouseState,
  RegionalWarehouse,
  SerialRecord,
  StockLedgerEntry,
} from './types';

export const MW_STORAGE_KEY = 'enil_multi_warehouse_v1';

/** Auto-detects quantity verification result across ordered, challan, and physically received counts. */
export function verifyInwardQuantity(
  orderedQty: number,
  challanQty: number,
  receivedQty: number
): { status: 'Matched' | 'Shortage' | 'Excess'; diffVsOrder: number; diffVsChallan: number } {
  const diffVsOrder = receivedQty - orderedQty;
  const diffVsChallan = receivedQty - challanQty;
  if (receivedQty < orderedQty) return { status: 'Shortage', diffVsOrder, diffVsChallan };
  if (receivedQty > orderedQty) return { status: 'Excess', diffVsOrder, diffVsChallan };
  return { status: 'Matched', diffVsOrder: 0, diffVsChallan };
}

/** Prevents duplicate serial number registration for serialised solar equipment. */
export function validateUniqueSerial(
  candidate: string,
  existingSerials: Pick<SerialRecord, 'serialNo'>[]
): { valid: boolean; error?: string } {
  const norm = candidate.trim().toUpperCase();
  if (!norm) return { valid: false, error: 'Serial number is required.' };
  if (existingSerials.some((s) => s.serialNo.trim().toUpperCase() === norm)) {
    return { valid: false, error: `Duplicate serial number blocked: ${norm} is already registered.` };
  }
  return { valid: true };
}

/** Enforces no self-approval on stock adjustments and controlled excess approvals. */
export function canApproveStockControl(
  actorName: string,
  createdByName: string
): { allowed: boolean; error?: string } {
  if (actorName.trim().toLowerCase() === createdByName.trim().toLowerCase()) {
    return { allowed: false, error: 'No self-approval enforced: creator cannot approve their own stock control record.' };
  }
  return { allowed: true };
}

/** Ensures unapproved excess material NEVER posts into available stock. */
export function canPostExcessToAvailable(record: ExceptionRecord): boolean {
  return record.kind === 'Excess' && record.status === 'Approved' && !record.postedToAvailable;
}

/** Builds chronological running balance per item+warehouse. */
export function buildStockLedgerWithBalance(entries: StockLedgerEntry[]): Array<StockLedgerEntry & { runningBalance: number }> {
  const balances = new Map<string, number>();
  const chronological = [...entries].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const withBal = chronological.map((entry) => {
    const key = `${entry.warehouseId}::${entry.itemCode}`;
    const prev = balances.get(key) || 0;
    const next = prev + entry.inQty - entry.outQty;
    balances.set(key, next);
    return { ...entry, runningBalance: next };
  });
  return withBal.reverse();
}

/** Deterministic SVG barcode bar widths derived from code string (for printable UI labels). */
export function generateBarcodeBars(code: string): Array<{ x: number; width: number }> {
  const bars: Array<{ x: number; width: number }> = [];
  let x = 2;
  const src = code.trim() || 'ENIL-000';
  for (let i = 0; i < src.length * 4; i++) {
    const ch = src.charCodeAt(i % src.length);
    const val = ((ch * 17 + i * 31) % 7) + 1;
    const w = (val % 3) + 1;
    const gap = ((val + 1) % 2) + 1;
    bars.push({ x, width: w });
    x += w + gap;
    if (x > 170) break;
  }
  return bars;
}

/** Deterministic 21x21 QR-like visual matrix (with 3 finder squares) for printable UI labels. */
export function generateQrMatrix(code: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const border = x === 0 || x === 6 || y === 0 || y === 6;
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = border || center;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);
  let seed = 0;
  for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 8 && y < 8;
      const inTR = x >= size - 8 && y < 8;
      const inBL = x < 8 && y >= size - 8;
      if (inTL || inTR || inBL) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      grid[y][x] = (seed & 1) === 1;
    }
  }
  return grid;
}

export function exportMwCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined)[][]) {
  const esc = (v: string | number | boolean | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const WAREHOUSES: RegionalWarehouse[] = [
  {
    id: 'wh-chn',
    code: 'RW-CHN-01',
    name: 'Chennai North Regional Hub',
    zone: 'Chennai & North Zone',
    region: 'Tamil Nadu North',
    district: 'Chennai',
    address: 'Plot 42, Guindy Industrial Estate, Chennai - 600032',
    lat: 13.0067,
    lng: 80.2206,
    phone: '+91 44 2250 1100',
    email: 'wh.chennai@enilsolar.in',
    managerName: 'Rajeshwari V',
    capacityUnits: 24000,
    usedUnits: 16850,
    status: 'Active',
    verified: true,
    categories: ['Solar Panels', 'Inverters', 'Cables', 'ACDB/DCDB', 'IoT Gateways'],
    sections: ['SEC-A (Modules)', 'SEC-B (Inverters)', 'SEC-C (Cables)', 'SEC-Q (Quarantine)'],
  },
  {
    id: 'wh-mdu',
    code: 'RW-MDU-02',
    name: 'Madurai South Regional Hub',
    zone: 'Madurai & South Zone',
    region: 'Tamil Nadu South',
    district: 'Madurai',
    address: 'SIPCOT Kappalur, Madurai - 625008',
    lat: 9.8398,
    lng: 78.0273,
    phone: '+91 452 248 2200',
    email: 'wh.madurai@enilsolar.in',
    managerName: 'Senthil Nathan',
    capacityUnits: 18000,
    usedUnits: 11200,
    status: 'Active',
    verified: true,
    categories: ['Solar Panels', 'Mounting Structures', 'Earthing Kits', 'Spares'],
    sections: ['SEC-A (Modules)', 'SEC-B (Structures)', 'SEC-C (Spares)', 'SEC-Q (Quarantine)'],
  },
  {
    id: 'wh-cbe',
    code: 'RW-CBE-03',
    name: 'Coimbatore West Regional Hub',
    zone: 'Coimbatore & West Zone',
    region: 'Tamil Nadu West',
    district: 'Coimbatore',
    address: 'SIDCO Kurichi Estate, Coimbatore - 641021',
    lat: 10.9422,
    lng: 76.9685,
    phone: '+91 422 267 3300',
    email: 'wh.coimbatore@enilsolar.in',
    managerName: 'Pradeep Kumar',
    capacityUnits: 16000,
    usedUnits: 9640,
    status: 'Active',
    verified: true,
    categories: ['Solar Panels', 'Inverters', 'Protection', 'Safety PPE'],
    sections: ['SEC-A (Modules)', 'SEC-B (Electrical)', 'SEC-Q (Quarantine)'],
  },
  {
    id: 'wh-vzg',
    code: 'RW-VZG-04',
    name: 'Visakhapatnam Coastal Hub',
    zone: 'Coastal Andhra Zone',
    region: 'Andhra Pradesh Coastal',
    district: 'Visakhapatnam',
    address: 'Auto Nagar Block D, Gajuwaka, Visakhapatnam - 530012',
    lat: 17.6868,
    lng: 83.2185,
    phone: '+91 891 251 4400',
    email: 'wh.vizag@enilsolar.in',
    managerName: 'Srinivasa Rao',
    capacityUnits: 20000,
    usedUnits: 13100,
    status: 'Active',
    verified: true,
    categories: ['Solar Panels', 'Coastal HDG Structures', 'Batteries', 'Cables'],
    sections: ['SEC-A (Modules)', 'SEC-B (Coastal MMS)', 'SEC-C (Batteries)', 'SEC-Q (Quarantine)'],
  },
];

export const INITIAL_MW_STATE: MultiWarehouseState = {
  selectedWarehouseScope: 'ALL',
  warehouses: WAREHOUSES,
  staff: [
    { id: 'ws-1', empId: 'ENIL-WH-201', name: 'Rajeshwari V', designation: 'Regional Warehouse Manager', role: 'Warehouse Manager', warehouseId: 'wh-chn', permissions: ['GRN Approve', 'Transfer', 'Stock Adjust Verify'], assignedAt: '2026-04-01', history: ['Assigned Chennai Hub Apr 2026'] },
    { id: 'ws-2', empId: 'ENIL-WH-204', name: 'Senthil Nathan', designation: 'Regional Warehouse Manager', role: 'Warehouse Manager', warehouseId: 'wh-mdu', permissions: ['GRN Approve', 'Transfer'], assignedAt: '2026-04-01', history: ['Assigned Madurai Hub Apr 2026'] },
    { id: 'ws-3', empId: 'ENIL-WH-211', name: 'Manikandan S', designation: 'Quality & Receiving Officer', role: 'Inspection Personnel', warehouseId: 'wh-chn', permissions: ['Gate Entry', 'Inward', 'Quality Inspect'], assignedAt: '2026-06-15', history: ['Transferred from Coimbatore Hub'] },
    { id: 'ws-4', empId: 'ENIL-WH-219', name: 'Kavya Nair', designation: 'Inventory Executive', role: 'Inventory Executive', warehouseId: 'wh-cbe', permissions: ['Rack Allocation', 'Opening Stock'], assignedAt: '2026-05-10', history: ['Assigned Coimbatore Hub'] },
    { id: 'ws-5', empId: 'ENIL-WH-225', name: 'Harish Varma', designation: 'Receiving Staff', role: 'Receiving Staff', warehouseId: 'wh-vzg', permissions: ['Gate Entry', 'Challan Record'], assignedAt: '2026-07-01', history: ['Assigned Visakhapatnam Hub'] },
  ],
  suppliers: [
    { id: 'sup-1', code: 'SUP-WAA-01', name: 'Waaree Energies Ltd', gstNo: '27AAACW1234F1Z5', regNo: 'U29248MH1990PLC058', categories: ['Solar Panels'], oemBrands: ['Waaree'], contactPerson: 'Amit Shah', phone: '+91 98201 11022', email: 'dispatch@waaree.com', onTimeDeliveryPct: 96, totalPos: 18, lastInvoiceRef: 'INV-WAA-9042', status: 'Active' },
    { id: 'sup-2', code: 'SUP-GRW-02', name: 'Growatt India Distribution', gstNo: '33AAACG4512D1Z2', regNo: 'U31900TN2016FTC112', categories: ['Inverters', 'Monitoring'], oemBrands: ['Growatt', 'Sungrow'], contactPerson: 'Neha Verma', phone: '+91 98402 33044', email: 'orders@growatt.in', onTimeDeliveryPct: 92, totalPos: 11, lastInvoiceRef: 'INV-GRW-4421', status: 'Active' },
    { id: 'sup-3', code: 'SUP-DEC-03', name: 'Deccan Electricals & Cables', gstNo: '33AAACD8821K1Z8', regNo: 'U31300TN2009PTC071', categories: ['Cables', 'Connectors', 'ACDB/DCDB'], oemBrands: ['Polycab', 'Finolex', 'Schneider'], contactPerson: 'Ramesh Iyer', phone: '+91 94440 55066', email: 'sales@deccancables.in', onTimeDeliveryPct: 87, totalPos: 24, lastInvoiceRef: 'INV-DEC-7710', status: 'Active' },
    { id: 'sup-4', code: 'SUP-PEN-04', name: 'Pennar Solar Structures', gstNo: '37AAACP7711M1Z1', regNo: 'L27109AP1975PLC001', categories: ['Mounting Structures'], oemBrands: ['Pennar'], contactPerson: 'Sudhir Reddy', phone: '+91 98490 77088', email: 'solar@pennar.in', onTimeDeliveryPct: 81, totalPos: 14, lastInvoiceRef: 'INV-PEN-2180', status: 'Active' },
  ],
  purchaseOrders: [
    {
      id: 'po-1',
      poNumber: 'PO-ENIL-2026-0412',
      warehouseId: 'wh-chn',
      supplierId: 'sup-1',
      issueDate: '2026-12-10',
      expectedDate: '2026-12-28',
      status: 'Partially Received',
      lines: [
        { itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', specs: 'Half-Cut 545Wp', uom: 'NOS', orderedQty: 500, dispatchedQty: 500, receivedQty: 488, unitPriceInr: 14200 },
      ],
      challanRefs: ['DC-WAA-8821'],
      grnRefs: ['GRN-CHN-2026-019'],
    },
    {
      id: 'po-2',
      poNumber: 'PO-ENIL-2026-0419',
      warehouseId: 'wh-mdu',
      supplierId: 'sup-2',
      issueDate: '2026-12-14',
      expectedDate: '2026-12-29',
      status: 'Fully Received',
      lines: [
        { itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', category: 'Inverters', specs: 'IP65 MPPT', uom: 'UNIT', orderedQty: 20, dispatchedQty: 20, receivedQty: 20, unitPriceInr: 90000 },
      ],
      challanRefs: ['DC-GRW-3310'],
      grnRefs: ['GRN-MDU-2026-008'],
    },
    {
      id: 'po-3',
      poNumber: 'PO-ENIL-2026-0425',
      warehouseId: 'wh-vzg',
      supplierId: 'sup-3',
      issueDate: '2026-12-15',
      expectedDate: '2026-12-26',
      status: 'Delayed',
      lines: [
        { itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', category: 'Cables', specs: 'UV EN50618', uom: 'MTR', orderedQty: 5000, dispatchedQty: 5200, receivedQty: 5200, unitPriceInr: 46 },
      ],
      challanRefs: ['DC-DEC-1109'],
      grnRefs: ['GRN-VZG-2026-011'],
    },
  ],
  deliverySchedule: [
    { id: 'ds-1', poNumber: 'PO-ENIL-2026-0412', supplierName: 'Waaree Energies Ltd', warehouseId: 'wh-chn', category: 'Solar Panels', expectedQty: 500, uom: 'NOS', expectedDate: '2026-12-28', expectedTime: '10:30', status: 'Arrived' },
    { id: 'ds-2', poNumber: 'PO-ENIL-2026-0425', supplierName: 'Deccan Electricals & Cables', warehouseId: 'wh-vzg', category: 'Cables', expectedQty: 5000, uom: 'MTR', expectedDate: '2026-12-26', expectedTime: '14:00', status: 'Delayed' },
    { id: 'ds-3', poNumber: 'PO-ENIL-2026-0431', supplierName: 'Pennar Solar Structures', warehouseId: 'wh-cbe', category: 'Mounting Structures', expectedQty: 45, uom: 'SET', expectedDate: '2026-12-30', expectedTime: '09:00', status: 'Scheduled' },
    { id: 'ds-4', poNumber: 'PO-ENIL-2026-0433', supplierName: 'Growatt India Distribution', warehouseId: 'wh-chn', category: 'Inverters', expectedQty: 15, uom: 'UNIT', expectedDate: '2026-12-25', expectedTime: '11:00', status: 'Overdue' },
  ],
  gateEntries: [
    { id: 'ge-1', gateEntryNo: 'GE-CHN-2026-0142', dateTime: '2026-12-28 09:48', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', supplierName: 'Waaree Energies Ltd', vehicleNo: 'TN-09-CR-4418', vehicleType: '24ft Container Truck', transporter: 'Southern Freight Corp', driverName: 'Murugan K', driverPhone: '+91 98405 11223', materialDesc: '545Wp Mono PERC Panels (Palletised)', declaredQty: 500, vehicleStatus: 'Exited', status: 'Completed' },
    { id: 'ge-2', gateEntryNo: 'GE-VZG-2026-0088', dateTime: '2026-12-28 14:15', warehouseId: 'wh-vzg', poNumber: 'PO-ENIL-2026-0425', supplierName: 'Deccan Electricals & Cables', vehicleNo: 'AP-31-TX-8890', vehicleType: '14ft LCV', transporter: 'Coastal Express Logistics', driverName: 'Raju N', driverPhone: '+91 98482 44120', materialDesc: 'DC Solar Cable Drums 4 sq.mm', declaredQty: 5200, vehicleStatus: 'Unloading', status: 'Inward Processing' },
  ],
  challans: [
    { id: 'ch-1', challanNo: 'DC-WAA-8821', challanDate: '2026-12-27', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', supplierName: 'Waaree Energies Ltd', itemsSummary: '545Wp Mono PERC Panels × 500', totalQty: 500, uom: 'NOS', docFile: 'DC_WAA_8821.pdf', verified: true },
    { id: 'ch-2', challanNo: 'DC-DEC-1109', challanDate: '2026-12-27', warehouseId: 'wh-vzg', poNumber: 'PO-ENIL-2026-0425', supplierName: 'Deccan Electricals & Cables', itemsSummary: '4 sq.mm DC Cable × 5,200 m', totalQty: 5200, uom: 'MTR', docFile: 'DC_DEC_1109.pdf', verified: true },
  ],
  inwards: [
    { id: 'inw-1', inwardNo: 'INW-CHN-2026-051', date: '2026-12-28', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', gateEntryNo: 'GE-CHN-2026-0142', challanNo: 'DC-WAA-8821', supplierName: 'Waaree Energies Ltd', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', uom: 'NOS', orderedQty: 500, challanQty: 500, receivedQty: 488, condition: 'Partial Damage', verifiedBy: 'Manikandan S', verifiedAt: '2026-12-28 11:30', verificationStatus: 'Shortage', remarks: '12 modules short in pallet #14; 4 glass-cracked units quarantined.' },
    { id: 'inw-2', inwardNo: 'INW-VZG-2026-029', date: '2026-12-28', warehouseId: 'wh-vzg', poNumber: 'PO-ENIL-2026-0425', gateEntryNo: 'GE-VZG-2026-0088', challanNo: 'DC-DEC-1109', supplierName: 'Deccan Electricals & Cables', itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', category: 'Cables', uom: 'MTR', orderedQty: 5000, challanQty: 5200, receivedQty: 5200, condition: 'Good', verifiedBy: 'Harish Varma', verifiedAt: '2026-12-28 15:40', verificationStatus: 'Excess', remarks: '200m excess over PO — held pending commercial approval.' },
  ],
  grns: [
    { id: 'grn-1', grnNo: 'GRN-CHN-2026-019', date: '2026-12-28', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', challanNo: 'DC-WAA-8821', inwardNo: 'INW-CHN-2026-051', supplierName: 'Waaree Energies Ltd', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', acceptedQty: 484, rejectedQty: 4, pendingQty: 12, uom: 'NOS', batchNo: 'BT-WAA-2612-A', serialRange: 'WAA545-26-0001..0488', status: 'Approved', inspectorName: 'Manikandan S', remarks: '484 passed to rack; 4 quarantined; 12 short.' },
    { id: 'grn-2', grnNo: 'GRN-MDU-2026-008', date: '2026-12-28', warehouseId: 'wh-mdu', poNumber: 'PO-ENIL-2026-0419', challanNo: 'DC-GRW-3310', inwardNo: 'INW-MDU-2026-019', supplierName: 'Growatt India Distribution', itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', acceptedQty: 20, rejectedQty: 0, pendingQty: 0, uom: 'UNIT', batchNo: 'BT-GRW-2612-B', serialRange: 'GRW25-26-0101..0120', status: 'Approved', inspectorName: 'Senthil Nathan', remarks: 'Full batch verified.' },
  ],
  inspections: [
    { id: 'qi-1', inspNo: 'QI-CHN-2026-031', grnNo: 'GRN-CHN-2026-019', warehouseId: 'wh-chn', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', inspectorName: 'Manikandan S', date: '2026-12-28', physicalCondition: '484 intact, 4 corner glass cracks', specsChecked: 'EL flash test cert & Voc rating OK', result: 'Conditional Acceptance', acceptedQty: 484, rejectedQty: 0, damagedQty: 4, remarks: 'Damaged units segregated into SEC-Q.' },
    { id: 'qi-2', inspNo: 'QI-MDU-2026-012', grnNo: 'GRN-MDU-2026-008', warehouseId: 'wh-mdu', itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', inspectorName: 'Senthil Nathan', date: '2026-12-28', physicalCondition: 'Sealed OEM crates, intact', specsChecked: 'IP65 tag, serials matched packing list', result: 'Pass', acceptedQty: 20, rejectedQty: 0, damagedQty: 0, remarks: 'Cleared for put-away.' },
  ],
  exceptions: [
    { id: 'ex-1', refNo: 'DMG-CHN-004', kind: 'Damaged', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', supplierName: 'Waaree Energies Ltd', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', qty: 4, uom: 'NOS', reason: 'Transit glass crack on corner frame', severity: 'High', status: 'Supplier Notified', postedToAvailable: false, date: '2026-12-28', remarks: 'Moved to SEC-Q Quarantine Bin Q1.' },
    { id: 'ex-2', refNo: 'SHT-CHN-009', kind: 'Shortage', warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', supplierName: 'Waaree Energies Ltd', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', qty: 12, uom: 'NOS', reason: 'Missing 12 units from pallet #14', severity: 'Medium', status: 'Open', postedToAvailable: false, date: '2026-12-28', remarks: 'Replacement dispatch requested.' },
    { id: 'ex-3', refNo: 'EXC-VZG-003', kind: 'Excess', warehouseId: 'wh-vzg', poNumber: 'PO-ENIL-2026-0425', grnNo: 'GRN-VZG-2026-011', supplierName: 'Deccan Electricals & Cables', itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', qty: 200, uom: 'MTR', reason: 'Extra drum end length shipped', status: 'Pending Approval', postedToAvailable: false, date: '2026-12-28', remarks: 'Blocked from available stock until approved.' },
    { id: 'ex-4', refNo: 'REJ-CBE-002', kind: 'Rejected', warehouseId: 'wh-cbe', poNumber: 'PO-ENIL-2026-0398', supplierName: 'Deccan Electricals & Cables', itemCode: 'EQ-PRT-SPD2', description: 'DC Surge Protection Device 1000V', qty: 6, uom: 'NOS', reason: 'Wrong voltage spec (600V received instead of 1000V)', status: 'Returned', postedToAvailable: false, date: '2026-12-22', remarks: 'Credit note awaited.' },
  ],
  batches: [
    { id: 'bt-1', batchNo: 'BT-WAA-2612-A', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', warehouseId: 'wh-chn', supplierName: 'Waaree Energies Ltd', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', mfgDate: '2026-11-18', receivedQty: 488, acceptedQty: 484, rejectedQty: 4, availableQty: 392, locationCode: 'RW-CHN-01/SEC-A/R1/B1' },
    { id: 'bt-2', batchNo: 'BT-GRW-2612-B', itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', warehouseId: 'wh-mdu', supplierName: 'Growatt India Distribution', poNumber: 'PO-ENIL-2026-0419', grnNo: 'GRN-MDU-2026-008', mfgDate: '2026-10-22', receivedQty: 20, acceptedQty: 20, rejectedQty: 0, availableQty: 18, locationCode: 'RW-MDU-02/SEC-B/R2/B1' },
    { id: 'bt-3', batchNo: 'BT-DEC-2612-C', itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', warehouseId: 'wh-vzg', supplierName: 'Deccan Electricals & Cables', poNumber: 'PO-ENIL-2026-0425', grnNo: 'GRN-VZG-2026-011', mfgDate: '2026-11-05', expiryDate: '2051-11-05', receivedQty: 5000, acceptedQty: 5000, rejectedQty: 0, availableQty: 4400, locationCode: 'RW-VZG-04/SEC-C/R1/B2' },
  ],
  serials: [
    { id: 'sr-1', serialNo: 'WAA545-26-0001', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Module', oem: 'Waaree', model: 'WS-545-HC', warrantyYears: 25, warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', batchNo: 'BT-WAA-2612-A', locationCode: 'RW-CHN-01/SEC-A/R1/B1', assignedProject: 'ENIL-TN-P1', assignedSchool: 'SCH-CHN-001', status: 'Allocated' },
    { id: 'sr-2', serialNo: 'WAA545-26-0002', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Module', oem: 'Waaree', model: 'WS-545-HC', warrantyYears: 25, warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', batchNo: 'BT-WAA-2612-A', locationCode: 'RW-CHN-01/SEC-A/R1/B1', status: 'In Stock' },
    { id: 'sr-3', serialNo: 'WAA545-26-0485', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Module', oem: 'Waaree', model: 'WS-545-HC', warrantyYears: 25, warehouseId: 'wh-chn', poNumber: 'PO-ENIL-2026-0412', grnNo: 'GRN-CHN-2026-019', batchNo: 'BT-WAA-2612-A', locationCode: 'RW-CHN-01/SEC-Q/RQ/Q1', status: 'Quarantined' },
    { id: 'sr-4', serialNo: 'GRW25-26-0101', itemCode: 'EQ-INV-25', description: '25kW String Inverter', oem: 'Growatt', model: 'MID-25KTL3-X', warrantyYears: 10, warehouseId: 'wh-mdu', poNumber: 'PO-ENIL-2026-0419', grnNo: 'GRN-MDU-2026-008', batchNo: 'BT-GRW-2612-B', locationCode: 'RW-MDU-02/SEC-B/R2/B1', assignedProject: 'ENIL-TN-P1', assignedSchool: 'SCH-MDU-004', status: 'Allocated' },
    { id: 'sr-5', serialNo: 'GRW25-26-0102', itemCode: 'EQ-INV-25', description: '25kW String Inverter', oem: 'Growatt', model: 'MID-25KTL3-X', warrantyYears: 10, warehouseId: 'wh-mdu', poNumber: 'PO-ENIL-2026-0419', grnNo: 'GRN-MDU-2026-008', batchNo: 'BT-GRW-2612-B', locationCode: 'RW-MDU-02/SEC-B/R2/B1', status: 'In Stock' },
  ],
  bins: [
    { id: 'bin-1', warehouseId: 'wh-chn', section: 'SEC-A (Modules)', rackNo: 'R1', level: 'L1', binCode: 'RW-CHN-01/SEC-A/R1/B1', category: 'Solar Panels', capacityUnits: 600, occupiedUnits: 484, itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC', batchNo: 'BT-WAA-2612-A' },
    { id: 'bin-2', warehouseId: 'wh-chn', section: 'SEC-B (Inverters)', rackNo: 'R2', level: 'L1', binCode: 'RW-CHN-01/SEC-B/R2/B1', category: 'Inverters', capacityUnits: 60, occupiedUnits: 28, itemCode: 'EQ-INV-50', itemName: '50kW String Inverter' },
    { id: 'bin-3', warehouseId: 'wh-chn', section: 'SEC-Q (Quarantine)', rackNo: 'RQ', level: 'L1', binCode: 'RW-CHN-01/SEC-Q/RQ/Q1', category: 'Quarantine', capacityUnits: 50, occupiedUnits: 4, itemCode: 'EQ-PNL-545', itemName: 'Damaged Panels' },
    { id: 'bin-4', warehouseId: 'wh-mdu', section: 'SEC-B (Structures)', rackNo: 'R2', level: 'L1', binCode: 'RW-MDU-02/SEC-B/R2/B1', category: 'Inverters', capacityUnits: 40, occupiedUnits: 20, itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', batchNo: 'BT-GRW-2612-B' },
    { id: 'bin-5', warehouseId: 'wh-cbe', section: 'SEC-A (Modules)', rackNo: 'R1', level: 'L2', binCode: 'RW-CBE-03/SEC-A/R1/B2', category: 'Solar Panels', capacityUnits: 500, occupiedUnits: 240, itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC' },
    { id: 'bin-6', warehouseId: 'wh-vzg', section: 'SEC-C (Batteries)', rackNo: 'R1', level: 'L2', binCode: 'RW-VZG-04/SEC-C/R1/B2', category: 'Cables', capacityUnits: 8000, occupiedUnits: 5000, itemCode: 'MAT-CAB-DC4', itemName: 'DC Cable 4 sq.mm', batchNo: 'BT-DEC-2612-C' },
  ],
  openingStock: [
    { id: 'os-1', refNo: 'OS-CHN-2026-001', warehouseId: 'wh-chn', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', qty: 1200, uom: 'NOS', batchNo: 'BT-OP-2604', locationCode: 'RW-CHN-01/SEC-A/R1/B1', status: 'Approved', createdBy: 'Manikandan S', approvedBy: 'Rajeshwari V', date: '2026-04-01' },
    { id: 'os-2', refNo: 'OS-CBE-2026-003', warehouseId: 'wh-cbe', itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', category: 'Inverters', qty: 14, uom: 'UNIT', batchNo: 'BT-OP-2604-C', locationCode: 'RW-CBE-03/SEC-B/R1/B1', status: 'Pending Approval', createdBy: 'Kavya Nair', date: '2026-12-27' },
  ],
  ledger: [
    { id: 'lg-1', txRef: 'TX-2026-0001', timestamp: '2026-04-01 09:00', warehouseId: 'wh-chn', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', uom: 'NOS', batchOrSerial: 'BT-OP-2604', txType: 'Opening Stock', inQty: 1200, outQty: 0, docRef: 'OS-CHN-2026-001', actor: 'Rajeshwari V' },
    { id: 'lg-2', txRef: 'TX-2026-0142', timestamp: '2026-12-28 12:15', warehouseId: 'wh-chn', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', uom: 'NOS', batchOrSerial: 'BT-WAA-2612-A', txType: 'GRN Acceptance', inQty: 484, outQty: 0, docRef: 'GRN-CHN-2026-019', actor: 'Manikandan S' },
    { id: 'lg-3', txRef: 'TX-2026-0143', timestamp: '2026-12-28 14:30', warehouseId: 'wh-chn', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', uom: 'NOS', batchOrSerial: 'BT-WAA-2612-A', txType: 'Material Issue', inQty: 0, outQty: 92, docRef: 'MIN-TN-0081', actor: 'Rajeshwari V', remarks: 'Issued for SCH-CHN-001' },
    { id: 'lg-4', txRef: 'TX-2026-0150', timestamp: '2026-12-28 16:00', warehouseId: 'wh-mdu', itemCode: 'EQ-INV-25', description: '25kW String Inverter', category: 'Inverters', uom: 'UNIT', batchOrSerial: 'BT-GRW-2612-B', txType: 'GRN Acceptance', inQty: 20, outQty: 0, docRef: 'GRN-MDU-2026-008', actor: 'Senthil Nathan' },
    { id: 'lg-5', txRef: 'TX-2026-0155', timestamp: '2026-12-28 17:10', warehouseId: 'wh-vzg', itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', category: 'Cables', uom: 'MTR', batchOrSerial: 'BT-DEC-2612-C', txType: 'GRN Acceptance', inQty: 5000, outQty: 0, docRef: 'GRN-VZG-2026-011', actor: 'Harish Varma' },
  ],
  stockBuckets: [
    { itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', uom: 'NOS', warehouseId: 'wh-chn', available: 1500, reserved: 92, allocated: 92, issued: 340, rejected: 0, damaged: 4, quarantined: 4, minStock: 400, reorderLevel: 800, locationCode: 'RW-CHN-01/SEC-A/R1/B1' },
    { itemCode: 'EQ-INV-50', description: '50kW 3-Phase String Inverter', category: 'Inverters', uom: 'UNIT', warehouseId: 'wh-chn', available: 28, reserved: 2, allocated: 1, issued: 14, rejected: 0, damaged: 0, quarantined: 0, minStock: 10, reorderLevel: 18, locationCode: 'RW-CHN-01/SEC-B/R2/B1' },
    { itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', category: 'Inverters', uom: 'UNIT', warehouseId: 'wh-mdu', available: 18, reserved: 2, allocated: 1, issued: 12, rejected: 0, damaged: 0, quarantined: 0, minStock: 8, reorderLevel: 15, locationCode: 'RW-MDU-02/SEC-B/R2/B1' },
    { itemCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm', category: 'Cables', uom: 'MTR', warehouseId: 'wh-vzg', available: 4400, reserved: 600, allocated: 400, issued: 1200, rejected: 0, damaged: 0, quarantined: 200, minStock: 2000, reorderLevel: 5000, locationCode: 'RW-VZG-04/SEC-C/R1/B2' },
    { itemCode: 'EQ-PRT-SPD2', description: 'DC Surge Protection Device 1000V', category: 'Protection', uom: 'NOS', warehouseId: 'wh-cbe', available: 38, reserved: 10, allocated: 8, issued: 95, rejected: 6, damaged: 0, quarantined: 6, minStock: 60, reorderLevel: 120, locationCode: 'RW-CBE-03/SEC-B/R1/B2' },
  ],
  transfers: [
    { id: 'tr-1', transferNo: 'TRF-2026-0041', fromWarehouseId: 'wh-chn', toWarehouseId: 'wh-cbe', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', qty: 120, uom: 'NOS', status: 'In Transit', requestedBy: 'Pradeep Kumar', date: '2026-12-28' },
    { id: 'tr-2', transferNo: 'TRF-2026-0039', fromWarehouseId: 'wh-mdu', toWarehouseId: 'wh-chn', itemCode: 'EQ-INV-25', description: '25kW String Inverter', qty: 2, uom: 'UNIT', status: 'Received', requestedBy: 'Rajeshwari V', date: '2026-12-23' },
  ],
  scanLogs: [
    { id: 'sc-1', time: '2026-12-28 11:42', code: 'WAA545-26-0001', kind: 'Barcode', result: 'Found', itemSummary: '545Wp Mono PERC Module (Allocated → SCH-CHN-001)', action: 'Inward Verify' },
    { id: 'sc-2', time: '2026-12-28 12:04', code: 'RW-CHN-01/SEC-A/R1/B1', kind: 'QR', result: 'Found', itemSummary: 'Bin Location — Solar Panels (484/600)', action: 'Put-Away' },
    { id: 'sc-3', time: '2026-12-28 15:18', code: 'UNKNOWN-9910', kind: 'Barcode', result: 'Invalid', itemSummary: 'Code not linked to active warehouse inventory', action: 'Lookup' },
  ],
};

export function loadMwState(): MultiWarehouseState {
  try {
    const raw = localStorage.getItem(MW_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MultiWarehouseState;
      if (parsed && Array.isArray(parsed.warehouses)) return parsed;
    }
  } catch {
    // ignore errors
  }
  return INITIAL_MW_STATE;
}

export function saveMwState(state: MultiWarehouseState) {
  try {
    localStorage.setItem(MW_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
