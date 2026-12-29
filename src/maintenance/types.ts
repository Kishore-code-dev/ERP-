export type MaintRoleId =
  | 'gov-authority'
  | 'regional-manager'
  | 'district-manager'
  | 'school-portal'
  | 'field-engineer'
  | 'warehouse-portal'
  | 'main-contractor'
  | 'subcontractor'
  | 'super-admin';

export type VelvetTheme = 'emerald-velvet' | 'copper-velvet' | 'royal-velvet';

export type MaintTab =
  | 'dashboard'
  | 'tickets'
  | 'pm'
  | 'work-orders'
  | 'equipment'
  | 'spares'
  | 'iot'
  | 'verify'
  | 'warranty'
  | 'expenses'
  | 'calendar'
  | 'reports';

export type TicketPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type TicketStatus =
  | 'New'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Waiting for Spare Parts'
  | 'Resolved'
  | 'Verification Pending'
  | 'Closed';

export type MaintAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'assign'
  | 'verify'
  | 'approve'
  | 'close'
  | 'viewFinancials'
  | 'configureCategories';

export interface MaintRolePolicy {
  view: boolean;
  create: boolean;
  edit: boolean;
  assign: boolean;
  verify: boolean;
  approve: boolean;
  close: boolean;
  viewFinancials: boolean;
  configureCategories: boolean;
  visibleTabs: MaintTab[];
}

export interface MaintPermissionConfig {
  categories: string[];
  roles: Record<MaintRoleId, MaintRolePolicy>;
  changeHistory: { id: string; timestamp: string; changedBy: string; detail: string }[];
}

export interface MaintActivity {
  timestamp: string;
  actor: string;
  role: string;
  note: string;
}

export interface MaintTicket {
  id: string;
  ticketNo: string;
  kind: 'Corrective' | 'Preventive' | 'Service Request' | 'IoT Alert';
  schoolName: string;
  district: string;
  projectCode: string;
  plantCode: string;
  equipmentName: string;
  category: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string;
  assignedRole: string;
  attachmentRef: string;
  beforePhotoRef: string;
  afterPhotoRef: string;
  downtimeHours: number;
  createdBy: string;
  completedBy: string;
  verifiedBy: string;
  createdAt: string;
  updatedAt: string;
  remarks: MaintActivity[];
}

export interface MaintPmSchedule {
  id: string;
  title: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual';
  equipmentType: string;
  schoolName: string;
  district: string;
  projectCode: string;
  assignedTo: string;
  nextDueDate: string;
  lastDoneDate: string;
  status: 'Upcoming' | 'Overdue' | 'Completed';
}

export interface MaintWorkOrder {
  id: string;
  woNumber: string;
  ticketNo: string;
  schoolName: string;
  district: string;
  projectCode: string;
  scope: string;
  assignedTo: string;
  priority: TicketPriority;
  deadline: string;
  requiredSpares: string;
  progressPct: number;
  status: 'Open' | 'In Progress' | 'Submitted' | 'Verified' | 'Closed';
  createdBy: string;
  verifiedBy: string;
  createdAt: string;
}

export interface MaintEquipment {
  id: string;
  assetCode: string;
  equipmentType:
    | 'Solar Panels'
    | 'Inverter'
    | 'Battery'
    | 'Monitoring Gateway'
    | 'Distribution Board'
    | 'Cables & Connectors'
    | 'Protection Equipment'
    | 'Mounting Structure';
  serialNumber: string;
  schoolName: string;
  district: string;
  installDate: string;
  warrantyUntil: string;
  condition: 'Healthy' | 'Degraded' | 'Faulty' | 'Replaced';
  activeFaults: number;
  previousRepairs: number;
  replacementHistory: string;
}

export interface MaintSpareRequest {
  id: string;
  reqNo: string;
  ticketNo: string;
  sku: string;
  partName: string;
  qty: number;
  availableStock: number;
  unitCost: number;
  projectCode: string;
  status: 'Requested' | 'Allocated' | 'Issued' | 'Returned' | 'Damaged';
  requestedBy: string;
  createdAt: string;
}

export interface MaintIotAlert {
  id: string;
  plantCode: string;
  schoolName: string;
  district: string;
  faultKind: 'Equipment Failure' | 'Communication Loss' | 'Performance Abnormality';
  severity: 'Critical' | 'Warning';
  metric: string;
  message: string;
  detectedAt: string;
  isDemoData: true;
  convertedTicketNo?: string;
}

export interface MaintWarrantyAmc {
  id: string;
  type: 'Warranty' | 'AMC';
  assetOrContract: string;
  oemOrVendor: string;
  schoolName: string;
  district: string;
  validUntil: string;
  coverage: 'Covered' | 'Non-Covered';
  claimStatus: 'Active' | 'Claim Open' | 'Renewal Due' | 'Expired';
  nextServiceDate: string;
}

export interface MaintExpense {
  id: string;
  billNo: string;
  ticketNo: string;
  schoolName: string;
  district: string;
  projectCode: string;
  category:
    | 'Labour'
    | 'Technician'
    | 'Spare Parts'
    | 'Equipment Replacement'
    | 'Transport'
    | 'External Service'
    | 'Contractor Bill';
  vendor: string;
  budgetAmount: number;
  actualAmount: number;
  invoiceRef: string;
  verificationStatus: 'Pending' | 'Verified' | 'Rejected';
  govtApprovalStatus: 'Pending' | 'Approved' | 'Rejected';
  financePaymentStatus: 'Unpaid' | 'Scheduled' | 'Paid';
  submittedBy: string;
  createdAt: string;
}

export interface MaintAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}

export interface MaintState {
  tickets: MaintTicket[];
  pmSchedules: MaintPmSchedule[];
  workOrders: MaintWorkOrder[];
  equipment: MaintEquipment[];
  spareRequests: MaintSpareRequest[];
  iotAlerts: MaintIotAlert[];
  warrantyAmc: MaintWarrantyAmc[];
  expenses: MaintExpense[];
  auditTrail: MaintAuditEntry[];
}
