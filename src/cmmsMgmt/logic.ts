import { CmmsRolePerspective, CmmsState, MaintenanceWorkOrder } from './types';

export function canApproveCmmsAction(
  actorRole: CmmsRolePerspective,
  actorName: string,
  submittedBy: string
): { allowed: boolean; reason: string } {
  if (actorRole === 'Super Administrator') {
    return { allowed: false, reason: 'Super Administrator cannot approve maintenance closures or spare part issues.' };
  }
  if (actorName.toLowerCase() === submittedBy.toLowerCase()) {
    return { allowed: false, reason: 'Separation of duties: submitter cannot approve their own work.' };
  }
  if (!['Maintenance Manager', 'Regional Manager', 'Warehouse Manager', 'Finance Manager'].includes(actorRole)) {
    return { allowed: false, reason: `Role ${actorRole} is not authorised to approve this action.` };
  }
  return { allowed: true, reason: 'Authorised.' };
}

export function canCloseServiceWorkOrder(
  wo: MaintenanceWorkOrder,
  actorRole: CmmsRolePerspective,
  actorName: string
): { allowed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  const auth = canApproveCmmsAction(actorRole, actorName, wo.submittedBy);
  if (!auth.allowed) blockers.push(auth.reason);
  if (wo.mandatoryItemsPending > 0) {
    blockers.push(`${wo.mandatoryItemsPending} mandatory checklist item(s) remain incomplete.`);
  }
  if (!wo.evidenceUploaded) blockers.push('Before/after service evidence photographs required.');
  if (!wo.customerAcknowledged) {
    blockers.push('School/customer acknowledgment is pending (distinct from technical approval).');
  }
  return { allowed: blockers.length === 0, blockers };
}

export function computeMttrHours(
  failureDetectedAt?: string,
  repairCompletedAt?: string
): { valid: boolean; hours: number | null; note: string } {
  if (!failureDetectedAt || !repairCompletedAt) {
    return { valid: false, hours: null, note: 'Missing source timestamp — MTTR not estimated.' };
  }
  const diff = (Date.parse(repairCompletedAt) - Date.parse(failureDetectedAt)) / 3600000;
  if (!Number.isFinite(diff) || diff < 0) {
    return { valid: false, hours: null, note: 'Invalid timestamp sequence.' };
  }
  return { valid: true, hours: Number(diff.toFixed(1)), note: 'Computed from recorded failure & repair timestamps.' };
}

export function computeMtbfHours(
  operatingHours: number | null,
  failureCount: number
): { valid: boolean; hours: number | null; status: 'Calculated' | 'No Recorded Failures' | 'Insufficient History' } {
  if (operatingHours === null || operatingHours < 100) {
    return { valid: false, hours: null, status: 'Insufficient History' };
  }
  if (failureCount <= 0) {
    return { valid: false, hours: null, status: 'No Recorded Failures' };
  }
  return { valid: true, hours: Math.round(operatingHours / failureCount), status: 'Calculated' };
}

export function classifyWarrantyExpiry(daysToExpiry: number, reminderDays: number[]): string {
  if (daysToExpiry < 0) return 'Expired';
  const sorted = [...reminderDays].sort((a, b) => a - b);
  for (const d of sorted) {
    if (daysToExpiry <= d) return `Expiring in ≤${d}d`;
  }
  return 'Active';
}

export function exportCmmsCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const INITIAL_CMMS_STATE: CmmsState = {
  rolePerspective: 'Maintenance Manager',
  reminderDays: [90, 60, 30, 7],
  assets: [
    {
      id: 'ca-1',
      assetId: 'AST-CHN-INV-001',
      name: 'String Inverter 25kW',
      category: 'Inverter',
      oem: 'Sungrow',
      model: 'SG25CX-P2',
      serialNo: 'INV-SG25-260114',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      commissionedDate: '2026-06-15',
      nextPmDate: '2027-01-15',
      coverageType: 'Both',
      status: 'Operational',
      operatingHours: 2450,
      failureCount: 2,
      lifecycle: [
        { date: '2026-05-20', event: 'Received at RW-CHN-01 & QC Passed', actor: 'Warehouse Team' },
        { date: '2026-06-15', event: 'Commissioned & Energised', actor: 'Dr. Sundar V' },
        { date: '2026-09-18', event: 'Quarterly PM Completed', actor: 'V. Aravind' },
      ],
    },
    {
      id: 'ca-2',
      assetId: 'AST-MDU-GW-012',
      name: 'IoT Gateway EGW-4G',
      category: 'IoT Gateway',
      oem: 'ENIL Tech',
      model: 'EGW-4G-PRO',
      serialNo: 'GW-ENIL-MDU-012',
      schoolCode: 'SCH-MDU-012',
      schoolName: 'GGHSS Tallakulam',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      commissionedDate: '2026-11-28',
      nextPmDate: '2027-01-05',
      coverageType: 'Warranty',
      status: 'Under Repair',
      operatingHours: 48,
      failureCount: 1,
      lifecycle: [
        { date: '2026-11-28', event: 'Commissioned', actor: 'Kavitha Raman' },
        { date: '2026-12-28', event: 'Power supply fault reported', actor: 'IoT Auto Alert' },
      ],
    },
    {
      id: 'ca-3',
      assetId: 'AST-CBE-PNL-009',
      name: 'Solar PV Array 15kWp',
      category: 'Solar Panels',
      oem: 'Waaree',
      model: 'Bi-55 545Wp',
      serialNo: 'ARR-CBE-009',
      schoolCode: 'SCH-CBE-009',
      schoolName: 'GMHSS Peelamedu',
      zone: 'Coimbatore & West Zone',
      district: 'Coimbatore',
      commissionedDate: '2026-08-01',
      nextPmDate: '2027-01-01',
      coverageType: 'Paid AMC',
      status: 'Operational',
      operatingHours: 1840,
      failureCount: 0,
      lifecycle: [{ date: '2026-08-01', event: 'Commissioned', actor: 'Dr. Sundar V' }],
    },
  ],
  pmSchedules: [
    { id: 'pm-1', refNo: 'PM-2026-101', assetId: 'AST-CBE-PNL-009', schoolName: 'GMHSS Peelamedu', category: 'Solar Panels', frequency: 'Monthly', nextDueDate: '2027-01-01', assignedTo: 'P. Karthikeyan', checklistDonePct: 100, mandatoryIncomplete: 0, status: 'Due Today' },
    { id: 'pm-2', refNo: 'PM-2026-102', assetId: 'AST-CHN-INV-001', schoolName: 'GHSS Saidapet', category: 'Inverter', frequency: 'Quarterly', nextDueDate: '2027-01-15', assignedTo: 'V. Aravind', checklistDonePct: 60, mandatoryIncomplete: 2, status: 'Scheduled' },
    { id: 'pm-3', refNo: 'PM-2026-103', assetId: 'AST-MDU-GW-012', schoolName: 'GGHSS Tallakulam', category: 'IoT Gateway', frequency: 'Monthly', nextDueDate: '2026-12-26', assignedTo: 'R. Senthamizh', checklistDonePct: 0, mandatoryIncomplete: 5, status: 'Overdue' },
  ],
  workOrders: [
    {
      id: 'wo-1',
      woNumber: 'WO-CMMS-2026-301',
      type: 'Breakdown',
      assetId: 'AST-MDU-GW-012',
      schoolCode: 'SCH-MDU-012',
      schoolName: 'GGHSS Tallakulam',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      priority: 'Critical',
      title: 'Replace failed 24V SMPS inside IoT Gateway cabinet',
      assignedEngineer: 'R. Senthamizh',
      submittedBy: 'R. Senthamizh',
      linkedIotAlert: 'ALT-2026-8801',
      status: 'Pending Spare Parts',
      gpsDistanceMeters: 28,
      checklistCompletePct: 60,
      mandatoryItemsPending: 2,
      evidenceUploaded: false,
      customerAcknowledged: false,
      failureDetectedAt: '2026-12-28T21:25:00Z',
    },
    {
      id: 'wo-2',
      woNumber: 'WO-CMMS-2026-302',
      type: 'Preventive',
      assetId: 'AST-CHN-INV-001',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      priority: 'Medium',
      title: 'Quarterly Inverter ventilation & fault-code inspection',
      assignedEngineer: 'V. Aravind',
      submittedBy: 'V. Aravind',
      status: 'Pending Verification',
      gpsDistanceMeters: 14,
      checklistCompletePct: 100,
      mandatoryItemsPending: 0,
      evidenceUploaded: true,
      customerAcknowledged: true,
      failureDetectedAt: '2026-12-28T09:00:00Z',
      repairCompletedAt: '2026-12-28T11:30:00Z',
    },
  ],
  spareParts: [
    { id: 'sp-1', refNo: 'SPR-2026-081', woNumber: 'WO-CMMS-2026-301', assetId: 'AST-MDU-GW-012', partCode: 'SMPS-24V-DIN', partName: '24V 2.5A DIN-Rail SMPS', requestedQty: 1, warehouseStockQty: 14, approvedQty: 0, issuedQty: 0, consumedQty: 0, returnedUnusedQty: 0, estimatedCostInr: 1850, requestedBy: 'R. Senthamizh', approvalStatus: 'Submitted', warehouseStage: 'Pending Approval' },
    { id: 'sp-2', refNo: 'SPR-2026-074', woNumber: 'WO-CMMS-2026-302', assetId: 'AST-CHN-INV-001', partCode: 'SPD-AC-TYPE2', partName: 'AC SPD Cartridge Type-2', requestedQty: 2, warehouseStockQty: 26, approvedQty: 2, issuedQty: 2, consumedQty: 1, returnedUnusedQty: 1, estimatedCostInr: 2400, requestedBy: 'V. Aravind', approvalStatus: 'Approved', warehouseStage: 'Issued' },
  ],
  replacements: [
    { id: 'rp-1', woNumber: 'WO-CMMS-2026-288', originalAssetId: 'AST-CHN-INV-001', originalSerial: 'INV-SG25-259001', replacementSerial: 'INV-SG25-260114', category: 'Inverter', reason: 'DC fan controller failure under OEM warranty', replacedDate: '2026-09-18', technician: 'V. Aravind', warrantyTransferStatus: 'Transferred' },
  ],
  defectiveReturns: [
    { id: 'dr-1', refNo: 'RMA-2026-041', assetId: 'AST-CHN-INV-001', serialNo: 'INV-SG25-259001', ticketRef: 'WO-CMMS-2026-288', warehouseCode: 'RW-CHN-01', defect: 'Cooling fan PWM failure', stage: 'Sent to OEM', oemClaimRef: 'OEM-SG-88412' },
  ],
  warranties: [
    { id: 'wr-1', assetId: 'AST-CHN-INV-001', serialNo: 'INV-SG25-260114', oem: 'Sungrow', certNo: 'WRN-SG-260114', startDate: '2026-06-15', endDate: '2031-06-14', daysToExpiry: 1628, status: 'Active' },
    { id: 'wr-2', assetId: 'AST-MDU-GW-012', serialNo: 'GW-ENIL-MDU-012', oem: 'ENIL Tech', certNo: 'WRN-GW-012', startDate: '2026-01-10', endDate: '2027-01-18', daysToExpiry: 20, status: 'Expiring Soon' },
  ],
  amcContracts: [
    { id: 'amc-1', contractId: 'AMC-2026-CBE-01', provider: 'Apex Solar O&M Pvt Ltd', zone: 'Coimbatore & West Zone', coveredAssetsCount: 142, startDate: '2026-04-01', endDate: '2027-03-31', valueInr: 1850000, pmFrequency: 'Quarterly', status: 'Active' },
    { id: 'amc-2', contractId: 'AMC-2025-CHN-04', provider: 'Southern Power Care', zone: 'Chennai & North Zone', coveredAssetsCount: 210, startDate: '2026-01-01', endDate: '2027-01-20', valueInr: 2420000, pmFrequency: 'Monthly', status: 'Renewal Pending' },
  ],
  rcaRecords: [
    { id: 'rca-1', woNumber: 'WO-CMMS-2026-288', assetId: 'AST-CHN-INV-001', faultCategory: 'Inverter Fault', rootCause: 'Dust ingress blocked cooling intake fan bearing', correctiveAction: 'Replaced inverter under OEM warranty', preventiveAction: 'Add quarterly mesh filter cleaning to PM checklist', status: 'Approved' },
  ],
  costs: [
    { id: 'mc-1', woNumber: 'WO-CMMS-2026-301', schoolName: 'GGHSS Tallakulam', category: 'Spare Parts', submittedInr: 1850, approvedInr: 0, financeStatus: 'Pending Finance' },
    { id: 'mc-2', woNumber: 'WO-CMMS-2026-302', schoolName: 'GHSS Saidapet', category: 'Labour', submittedInr: 3200, approvedInr: 3200, financeStatus: 'Approved' },
    { id: 'mc-3', woNumber: 'WO-CMMS-2026-288', schoolName: 'GHSS Saidapet', category: 'Transportation', submittedInr: 1450, approvedInr: 1450, financeStatus: 'Paid' },
  ],
};
