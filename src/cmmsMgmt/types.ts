export type CmmsRolePerspective =
  | 'Super Administrator'
  | 'Maintenance Manager'
  | 'Field Engineer'
  | 'Warehouse Manager'
  | 'School Administrator'
  | 'Finance Manager'
  | 'Regional Manager';

export type CmmsSectionView =
  | 'dashboard'
  | 'assets-lifecycle'
  | 'pm-schedules'
  | 'work-orders-complaints'
  | 'visits-gps-diagnosis'
  | 'spare-parts'
  | 'replacements-returns'
  | 'warranty-amc'
  | 'reliability-mttr-mtbf'
  | 'maintenance-costs'
  | 'closure-approval'
  | 'reports-mis';

export type PmFrequency = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Annual';

export type ReturnStage =
  | 'Return Requested'
  | 'Approved'
  | 'Collected'
  | 'In Transit'
  | 'Received at Warehouse'
  | 'Under Inspection'
  | 'Sent to OEM'
  | 'Repaired'
  | 'Replaced'
  | 'Scrapped'
  | 'Closed';

export interface CmmsAssetRecord {
  id: string;
  assetId: string;
  name: string;
  category: 'Solar Panels' | 'Inverter' | 'Electrical Panel' | 'Earthing System' | 'IoT Gateway';
  oem: string;
  model: string;
  serialNo: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  commissionedDate: string;
  nextPmDate: string;
  coverageType: 'Warranty' | 'Paid AMC' | 'Both' | 'None';
  status: 'Operational' | 'Under Repair' | 'Replaced';
  operatingHours: number | null;
  failureCount: number;
  lifecycle: { date: string; event: string; actor: string }[];
}

export interface PmScheduleRecord {
  id: string;
  refNo: string;
  assetId: string;
  schoolName: string;
  category: CmmsAssetRecord['category'];
  frequency: PmFrequency;
  nextDueDate: string;
  assignedTo: string;
  checklistDonePct: number;
  mandatoryIncomplete: number;
  status: 'Scheduled' | 'Due Today' | 'Overdue' | 'Completed';
}

export interface MaintenanceWorkOrder {
  id: string;
  woNumber: string;
  type: 'Preventive' | 'Breakdown' | 'Manual Ticket';
  assetId: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  assignedEngineer: string;
  submittedBy: string;
  linkedIotAlert?: string;
  status: 'Assigned' | 'In Progress' | 'Pending Spare Parts' | 'Pending Verification' | 'Closed';
  gpsDistanceMeters?: number;
  checklistCompletePct: number;
  mandatoryItemsPending: number;
  evidenceUploaded: boolean;
  customerAcknowledged: boolean;
  failureDetectedAt?: string;
  repairCompletedAt?: string;
}

export interface SparePartRequest {
  id: string;
  refNo: string;
  woNumber: string;
  assetId: string;
  partCode: string;
  partName: string;
  requestedQty: number;
  warehouseStockQty: number;
  approvedQty: number;
  issuedQty: number;
  consumedQty: number;
  returnedUnusedQty: number;
  estimatedCostInr: number;
  requestedBy: string;
  approvalStatus: 'Submitted' | 'Approved' | 'Partially Approved' | 'Rejected';
  warehouseStage: 'Pending Approval' | 'Reserved' | 'Issued' | 'Delivered';
}

export interface ReplacementMapping {
  id: string;
  woNumber: string;
  originalAssetId: string;
  originalSerial: string;
  replacementSerial: string;
  category: string;
  reason: string;
  replacedDate: string;
  technician: string;
  warrantyTransferStatus: 'Transferred' | 'Pending OEM';
}

export interface DefectiveReturnRecord {
  id: string;
  refNo: string;
  assetId: string;
  serialNo: string;
  ticketRef: string;
  warehouseCode: string;
  defect: string;
  stage: ReturnStage;
  oemClaimRef?: string;
}

export interface WarrantyRecord {
  id: string;
  assetId: string;
  serialNo: string;
  oem: string;
  certNo: string;
  startDate: string;
  endDate: string;
  daysToExpiry: number;
  status: 'Active' | 'Expiring Soon' | 'Expired' | 'Claim Under Review';
}

export interface AmcContractRecord {
  id: string;
  contractId: string;
  provider: string;
  zone: string;
  coveredAssetsCount: number;
  startDate: string;
  endDate: string;
  valueInr: number;
  pmFrequency: string;
  status: 'Active' | 'Renewal Pending' | 'Expired';
}

export interface RcaRecord {
  id: string;
  woNumber: string;
  assetId: string;
  faultCategory: string;
  rootCause: string;
  correctiveAction: string;
  preventiveAction: string;
  status: 'Under Review' | 'Approved';
}

export interface MaintCostRecord {
  id: string;
  woNumber: string;
  schoolName: string;
  category: 'Labour' | 'Spare Parts' | 'Equipment Replacement' | 'Transportation' | 'OEM Repair';
  submittedInr: number;
  approvedInr: number;
  financeStatus: 'Pending Finance' | 'Approved' | 'Paid';
}

export interface CmmsState {
  rolePerspective: CmmsRolePerspective;
  reminderDays: number[];
  assets: CmmsAssetRecord[];
  pmSchedules: PmScheduleRecord[];
  workOrders: MaintenanceWorkOrder[];
  spareParts: SparePartRequest[];
  replacements: ReplacementMapping[];
  defectiveReturns: DefectiveReturnRecord[];
  warranties: WarrantyRecord[];
  amcContracts: AmcContractRecord[];
  rcaRecords: RcaRecord[];
  costs: MaintCostRecord[];
}
