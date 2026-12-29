export type LogisticsSectionView =
  | 'dashboard'
  | 'pending-deliveries'
  | 'planning-schedule'
  | 'fleet-masters'
  | 'routes-trips'
  | 'dispatch-tracking'
  | 'delivery-epod'
  | 'exceptions'
  | 'reverse-logistics'
  | 'expenses'
  | 'trip-closure'
  | 'reports-mis';

export type LogRolePerspective =
  | 'Super Administrator'
  | 'Logistics Manager'
  | 'Warehouse Manager'
  | 'Finance Manager'
  | 'District Manager'
  | 'Driver';

export type DispatchPriority = 'Critical' | 'High' | 'Medium' | 'Normal';

export type TripStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Trip Approved'
  | 'Awaiting Loading'
  | 'Loading Completed'
  | 'Dispatched'
  | 'In Transit'
  | 'Reached Delivery Location'
  | 'Partially Delivered'
  | 'Delivered'
  | 'Delayed'
  | 'Trip Completed'
  | 'Closed';

export interface Transporter {
  id: string;
  code: string;
  name: string;
  gstNo: string;
  contact: string;
  coverage: string;
  agreementValidTill: string;
  onTimePct: number;
  status: 'Active' | 'Inactive';
}

export interface VehicleRecord {
  id: string;
  regNo: string;
  type: string;
  makeModel: string;
  transporterId: string;
  maxLoadKg: number;
  rcValidTill: string;
  insuranceValidTill: string;
  permitValidTill: string;
  status: 'Available' | 'Assigned' | 'Maintenance';
  gpsDeviceId: string;
  gpsStatus: 'Simulated Online' | 'API Not Configured' | 'Offline';
  lastPing: string;
}

export interface DriverRecord {
  id: string;
  empId: string;
  name: string;
  phone: string;
  licenceNo: string;
  licenceValidTill: string;
  transporterId: string;
  status: 'Available' | 'On Trip' | 'Leave';
  tripsCompleted: number;
}

export interface TripStop {
  id: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  lat: number;
  lng: number;
  plannedQty: number;
  deliveredQty: number;
  uom: string;
  eta: string;
  actualArrival?: string;
  status: 'Pending' | 'Partially Delivered' | 'Delivered' | 'Failed';
  gpsVerified?: boolean;
  ePodSigned: boolean;
  repName?: string;
}

export interface LogisticsTrip {
  id: string;
  tripRef: string;
  warehouseCode: string;
  issueRef: string;
  challanNo: string;
  priority: DispatchPriority;
  transporterId: string;
  vehicleId: string;
  driverId: string;
  shipmentWeightKg: number;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  distanceKm: number;
  status: TripStatus;
  createdBy: string;
  approvedBy?: string;
  loadingChecked: boolean;
  unloadingChecked: boolean;
  stops: TripStop[];
}

export interface FailedDeliveryRecord {
  id: string;
  refNo: string;
  tripRef: string;
  schoolName: string;
  warehouseCode: string;
  failedAt: string;
  reason:
    | 'School unavailable'
    | 'School access restricted'
    | 'Incorrect delivery location'
    | 'Vehicle breakdown'
    | 'Material damage'
    | 'Delivery quantity mismatch'
    | 'Weather conditions'
    | 'Other reasons';
  remarks: string;
  rescheduledDate?: string;
  revisionCount: number;
  status: 'Failed' | 'Under Investigation' | 'Rescheduled' | 'Resolved';
}

export interface DamageShortageRecord {
  id: string;
  refNo: string;
  tripRef: string;
  challanNo: string;
  schoolName: string;
  kind: 'Damage' | 'Shortage';
  itemCode: string;
  itemName: string;
  dispatchedQty: number;
  receivedQty: number;
  diffQty: number;
  severity: 'Critical' | 'High' | 'Medium';
  status: 'Pending' | 'Verified' | 'Disputed' | 'Resolved';
  remarks: string;
}

export interface ReverseLogisticsRecord {
  id: string;
  refNo: string;
  originalTripRef: string;
  category:
    | 'Undelivered materials'
    | 'Unused materials'
    | 'Damaged materials'
    | 'Defective equipment'
    | 'Excess materials'
    | 'Incorrectly delivered materials';
  sourceSchool: string;
  destinationWarehouse: string;
  itemSummary: string;
  vehicleReg: string;
  qty: number;
  status: 'Return Pending' | 'In Transit' | 'Received' | 'Inspected' | 'Closed';
}

export interface TripExpenseRecord {
  id: string;
  refNo: string;
  tripRef: string;
  category: 'Fuel' | 'Toll & Parking' | 'Vehicle Rental';
  date: string;
  claimedAmount: number;
  approvedAmount: number;
  details: string;
  receiptUploaded: boolean;
  submittedBy: string;
  approvedBy?: string;
  status: 'Pending Approval' | 'Approved' | 'Partially Approved' | 'Rejected';
}

export interface LogisticsMgmtState {
  rolePerspective: LogRolePerspective;
  transporters: Transporter[];
  vehicles: VehicleRecord[];
  drivers: DriverRecord[];
  trips: LogisticsTrip[];
  failedDeliveries: FailedDeliveryRecord[];
  discrepancies: DamageShortageRecord[];
  reverseLogistics: ReverseLogisticsRecord[];
  expenses: TripExpenseRecord[];
  auditLog: { id: string; ts: string; actor: string; action: string; target: string }[];
}
