import {
  LogisticsMgmtState,
  LogisticsTrip,
  LogRolePerspective,
  TripExpenseRecord,
} from './types';

export const LOG_STORAGE_KEY = 'enil_logistics_mgmt_v1';

export function validateVehicleCapacity(
  shipmentWeightKg: number,
  maxLoadKg: number
): { allowed: boolean; utilizationPct: number; reason: string } {
  if (maxLoadKg <= 0) return { allowed: false, utilizationPct: 0, reason: 'Invalid vehicle capacity.' };
  const pct = Math.round((shipmentWeightKg / maxLoadKg) * 100);
  if (shipmentWeightKg > maxLoadKg) {
    return {
      allowed: false,
      utilizationPct: pct,
      reason: `Over-capacity blocked: shipment (${shipmentWeightKg} kg) exceeds vehicle limit (${maxLoadKg} kg).`,
    };
  }
  return { allowed: true, utilizationPct: pct, reason: `Capacity OK (${pct}% utilized).` };
}

export function detectTripResourceConflict(
  trips: LogisticsTrip[],
  vehicleId: string,
  driverId: string,
  excludeTripId?: string
): { hasConflict: boolean; reason: string } {
  const activeStatuses = new Set(['Trip Approved', 'Awaiting Loading', 'Loading Completed', 'Dispatched', 'In Transit', 'Reached Delivery Location', 'Delayed']);
  const conflict = trips.find(
    (t) =>
      t.id !== excludeTripId &&
      activeStatuses.has(t.status) &&
      (t.vehicleId === vehicleId || t.driverId === driverId)
  );
  if (conflict) {
    return {
      hasConflict: true,
      reason: `Conflict blocked: vehicle or driver is already assigned to active trip ${conflict.tripRef}.`,
    };
  }
  return { hasConflict: false, reason: 'Vehicle and driver available.' };
}

export function canApproveTripOrExpense(
  role: LogRolePerspective,
  submittedBy: string,
  approverName: string
): { allowed: boolean; reason: string } {
  if (role === 'Super Administrator') {
    return { allowed: false, reason: 'Policy guard: Super Administrator cannot approve trips or expenses.' };
  }
  if (submittedBy.trim().toLowerCase() === approverName.trim().toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: creator cannot approve their own trip or expense.' };
  }
  if (role === 'Driver') {
    return { allowed: false, reason: 'Driver role cannot approve trips or expenses.' };
  }
  return { allowed: true, reason: 'Authorized for approval.' };
}

export function canCloseTrip(
  trip: LogisticsTrip,
  openExceptionsForTrip: number,
  pendingExpensesForTrip: number
): { allowed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (trip.status === 'Closed') blockers.push('Trip is already closed and immutable.');
  const unverifiedStops = trip.stops.filter((s) => s.status === 'Pending' || !s.ePodSigned);
  if (unverifiedStops.length > 0) {
    blockers.push(`${unverifiedStops.length} stop(s) lack verified delivery quantities or signed ePOD.`);
  }
  if (openExceptionsForTrip > 0) {
    blockers.push(`${openExceptionsForTrip} unresolved damage/shortage/failed-delivery exception(s).`);
  }
  if (pendingExpensesForTrip > 0) {
    blockers.push(`${pendingExpensesForTrip} pending trip expense approval(s).`);
  }
  return { allowed: blockers.length === 0, blockers };
}

export function computeDeliveryGpsMismatch(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  thresholdM = 150
): { distanceM: number; isMismatch: boolean } {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const distanceM = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  return { distanceM, isMismatch: distanceM > thresholdM };
}

export function computeExpenseBreakdown(expenses: TripExpenseRecord[]) {
  return expenses.reduce(
    (acc, e) => {
      acc.claimed += e.claimedAmount;
      acc.approved += e.approvedAmount;
      if (e.category === 'Fuel') acc.fuel += e.claimedAmount;
      if (e.category === 'Toll & Parking') acc.toll += e.claimedAmount;
      if (e.category === 'Vehicle Rental') acc.rental += e.claimedAmount;
      return acc;
    },
    { claimed: 0, approved: 0, fuel: 0, toll: 0, rental: 0 }
  );
}

export function exportLogisticsCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  if (typeof window === 'undefined') return;
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const INITIAL_LOGISTICS_STATE: LogisticsMgmtState = {
  rolePerspective: 'Logistics Manager',
  transporters: [
    { id: 'trp-1', code: 'TRP-TN-01', name: 'Kaveri Freight Carriers', gstNo: '33AAACK1234F1Z2', contact: '98401-22110', coverage: 'TN North & West', agreementValidTill: '2027-06-30', onTimePct: 92, status: 'Active' },
    { id: 'trp-2', code: 'TRP-TN-02', name: 'Pandian Solar Logistics', gstNo: '33AABCP9876K1Z8', contact: '94430-77412', coverage: 'TN South', agreementValidTill: '2027-03-31', onTimePct: 86, status: 'Active' },
    { id: 'trp-3', code: 'TRP-AP-01', name: 'Vizag Coastal Transport', gstNo: '37AACCV4455M1Z1', contact: '98660-31120', coverage: 'Coastal AP', agreementValidTill: '2027-09-30', onTimePct: 89, status: 'Active' },
  ],
  vehicles: [
    { id: 'veh-1', regNo: 'TN-01-BZ-4421', type: '14ft Closed Container', makeModel: 'Tata LPT 912', transporterId: 'trp-1', maxLoadKg: 5500, rcValidTill: '2029-05-12', insuranceValidTill: '2027-02-15', permitValidTill: '2027-11-30', status: 'Assigned', gpsDeviceId: 'GPS-IND-4421', gpsStatus: 'Simulated Online', lastPing: '2026-12-29 10:42' },
    { id: 'veh-2', regNo: 'TN-58-AX-9012', type: '17ft Open Flatbed', makeModel: 'Ashok Leyland Ecomet', transporterId: 'trp-2', maxLoadKg: 7000, rcValidTill: '2028-08-20', insuranceValidTill: '2027-01-08', permitValidTill: '2027-06-15', status: 'Assigned', gpsDeviceId: 'GPS-IND-9012', gpsStatus: 'API Not Configured', lastPing: '—' },
    { id: 'veh-3', regNo: 'AP-39-TR-2204', type: '12ft Pickup Truck', makeModel: 'Eicher Pro 2049', transporterId: 'trp-3', maxLoadKg: 3500, rcValidTill: '2030-01-10', insuranceValidTill: '2027-08-01', permitValidTill: '2028-01-10', status: 'Available', gpsDeviceId: 'GPS-IND-2204', gpsStatus: 'Simulated Online', lastPing: '2026-12-29 10:25' },
  ],
  drivers: [
    { id: 'drv-1', empId: 'DRV-101', name: 'Murugan P', phone: '98409-11220', licenceNo: 'TN01-20160044112', licenceValidTill: '2028-04-30', transporterId: 'trp-1', status: 'On Trip', tripsCompleted: 64 },
    { id: 'drv-2', empId: 'DRV-102', name: 'Velu S', phone: '94421-88330', licenceNo: 'TN58-20150091234', licenceValidTill: '2027-01-12', transporterId: 'trp-2', status: 'On Trip', tripsCompleted: 48 },
    { id: 'drv-3', empId: 'DRV-103', name: 'Raju Naidu', phone: '99490-55412', licenceNo: 'AP39-20190011223', licenceValidTill: '2029-11-20', transporterId: 'trp-3', status: 'Available', tripsCompleted: 31 },
  ],
  trips: [
    {
      id: 'trp-run-1',
      tripRef: 'TRP-2026-0101',
      warehouseCode: 'RW-CHN-01',
      issueRef: 'MIR-2026-0084',
      challanNo: 'DC-CHN-2026-119',
      priority: 'Critical',
      transporterId: 'trp-1',
      vehicleId: 'veh-1',
      driverId: 'drv-1',
      shipmentWeightKg: 3820,
      plannedStart: '2026-12-27 08:30',
      plannedEnd: '2026-12-27 16:00',
      actualStart: '2026-12-27 08:40',
      distanceKm: 64,
      status: 'Reached Delivery Location',
      createdBy: 'Logistics Desk',
      approvedBy: 'Logistics Manager',
      loadingChecked: true,
      unloadingChecked: true,
      stops: [
        { id: 'stp-1', schoolCode: 'SCH-CHN-001', schoolName: 'GHSS Saidapet', zone: 'Chennai & North Zone', district: 'Chennai', lat: 13.0213, lng: 80.2231, plannedQty: 92, deliveredQty: 92, uom: 'NOS', eta: '2026-12-27 11:30', actualArrival: '2026-12-27 11:42', status: 'Delivered', gpsVerified: true, ePodSigned: true, repName: 'Headmaster, Saidapet' },
        { id: 'stp-2', schoolCode: 'SCH-CHN-004', schoolName: 'GHSS Velachery', zone: 'Chennai & North Zone', district: 'Chennai', lat: 12.9756, lng: 80.2207, plannedQty: 30, deliveredQty: 0, uom: 'NOS', eta: '2026-12-27 15:00', status: 'Pending', gpsVerified: false, ePodSigned: false },
      ],
    },
    {
      id: 'trp-run-2',
      tripRef: 'TRP-2026-0102',
      warehouseCode: 'RW-MDU-02',
      issueRef: 'MIR-2026-0088',
      challanNo: 'DC-MDU-2026-072',
      priority: 'High',
      transporterId: 'trp-2',
      vehicleId: 'veh-2',
      driverId: 'drv-2',
      shipmentWeightKg: 2150,
      plannedStart: '2026-12-28 07:00',
      plannedEnd: '2026-12-28 17:00',
      actualStart: '2026-12-28 07:35',
      distanceKm: 112,
      status: 'Delayed',
      createdBy: 'Logistics Desk',
      approvedBy: 'Logistics Manager',
      loadingChecked: true,
      unloadingChecked: false,
      stops: [
        { id: 'stp-3', schoolCode: 'SCH-MDU-002', schoolName: 'GGHSS Tallakulam', zone: 'Madurai & South Zone', district: 'Madurai', lat: 9.9355, lng: 78.1332, plannedQty: 46, deliveredQty: 32, uom: 'NOS', eta: '2026-12-28 14:00', status: 'Partially Delivered', gpsVerified: false, ePodSigned: false },
      ],
    },
    {
      id: 'trp-run-3',
      tripRef: 'TRP-2026-0094',
      warehouseCode: 'RW-CBE-03',
      issueRef: 'MIR-2026-0061',
      challanNo: 'DC-CBE-2026-051',
      priority: 'Normal',
      transporterId: 'trp-1',
      vehicleId: 'veh-3',
      driverId: 'drv-3',
      shipmentWeightKg: 1980,
      plannedStart: '2026-12-12 08:00',
      plannedEnd: '2026-12-12 16:00',
      actualStart: '2026-12-12 08:05',
      actualEnd: '2026-12-12 15:40',
      distanceKm: 58,
      status: 'Closed',
      createdBy: 'Logistics Desk',
      approvedBy: 'Regional Manager',
      loadingChecked: true,
      unloadingChecked: true,
      stops: [
        { id: 'stp-4', schoolCode: 'SCH-CBE-003', schoolName: 'GMHSS Peelamedu', zone: 'Coimbatore & West Zone', district: 'Coimbatore', lat: 11.0283, lng: 77.0028, plannedQty: 74, deliveredQty: 74, uom: 'NOS', eta: '2026-12-12 11:00', actualArrival: '2026-12-12 10:50', status: 'Delivered', gpsVerified: true, ePodSigned: true, repName: 'Principal, Peelamedu' },
      ],
    },
  ],
  failedDeliveries: [
    { id: 'fd-1', refNo: 'FDL-2026-009', tripRef: 'TRP-2026-0102', schoolName: 'GHSS Melur Annex', warehouseCode: 'RW-MDU-02', failedAt: '2026-12-28 16:20', reason: 'School access restricted', remarks: 'School gate closed due to district exam duty; awaiting reschedule.', rescheduledDate: '2026-12-30', revisionCount: 1, status: 'Rescheduled' },
  ],
  discrepancies: [
    { id: 'dsc-1', refNo: 'DMG-2026-004', tripRef: 'TRP-2026-0102', challanNo: 'DC-MDU-2026-072', schoolName: 'GGHSS Tallakulam', kind: 'Damage', itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC Solar Module', dispatchedQty: 46, receivedQty: 44, diffQty: 2, severity: 'High', status: 'Verified', remarks: 'Corner glass cracked on 2 pallets during transit.' },
    { id: 'dsc-2', refNo: 'SHR-2026-011', tripRef: 'TRP-2026-0102', challanNo: 'DC-MDU-2026-072', schoolName: 'GGHSS Tallakulam', kind: 'Shortage', itemCode: 'MAT-MC4-CON', itemName: 'MC4 Connector Pairs', dispatchedQty: 40, receivedQty: 36, diffQty: 4, severity: 'Medium', status: 'Pending', remarks: 'Transporter clarification awaited.' },
  ],
  reverseLogistics: [
    { id: 'rvl-1', refNo: 'RVL-2026-003', originalTripRef: 'TRP-2026-0102', category: 'Damaged materials', sourceSchool: 'GGHSS Tallakulam', destinationWarehouse: 'RW-MDU-02', itemSummary: '545Wp Modules (cracked glass)', vehicleReg: 'TN-58-AX-9012', qty: 2, status: 'In Transit' },
    { id: 'rvl-2', refNo: 'RVL-2026-004', originalTripRef: 'TRP-2026-0101', category: 'Unused materials', sourceSchool: 'GHSS Saidapet', destinationWarehouse: 'RW-CHN-01', itemSummary: 'DC Solar Cable 4 sq.mm (balance)', vehicleReg: 'TN-01-BZ-4421', qty: 15, status: 'Received' },
  ],
  expenses: [
    { id: 'exp-1', refNo: 'EXP-2026-0211', tripRef: 'TRP-2026-0101', category: 'Fuel', date: '2026-12-27', claimedAmount: 4250, approvedAmount: 4250, details: '48L Diesel @ ₹88.54 • Odo 42110–42174', receiptUploaded: true, submittedBy: 'Murugan P', approvedBy: 'Finance Manager', status: 'Approved' },
    { id: 'exp-2', refNo: 'EXP-2026-0212', tripRef: 'TRP-2026-0102', category: 'Toll & Parking', date: '2026-12-28', claimedAmount: 680, approvedAmount: 0, details: 'NH-44 Toll Plaza + Staging Parking', receiptUploaded: true, submittedBy: 'Velu S', status: 'Pending Approval' },
    { id: 'exp-3', refNo: 'EXP-2026-0213', tripRef: 'TRP-2026-0102', category: 'Vehicle Rental', date: '2026-12-28', claimedAmount: 6500, approvedAmount: 0, details: '1-day flatbed backup rental invoice', receiptUploaded: true, submittedBy: 'Pandian Ops', status: 'Pending Approval' },
  ],
  auditLog: [
    { id: 'laud-1', ts: '2026-12-28 16:20', actor: 'Velu S', action: 'Logged Failed Delivery', target: 'FDL-2026-009 (TRP-2026-0102)' },
    { id: 'laud-2', ts: '2026-12-12 16:15', actor: 'Regional Manager', action: 'Closed Trip', target: 'TRP-2026-0094 (Immutable)' },
  ],
};

export function loadLogisticsState(): LogisticsMgmtState {
  if (typeof window === 'undefined') return INITIAL_LOGISTICS_STATE;
  try {
    const raw = window.localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return INITIAL_LOGISTICS_STATE;
    return { ...INITIAL_LOGISTICS_STATE, ...JSON.parse(raw) };
  } catch {
    return INITIAL_LOGISTICS_STATE;
  }
}

export function saveLogisticsState(state: LogisticsMgmtState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
