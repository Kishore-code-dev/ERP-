export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending';
export type SupportedLanguage = 'en' | 'ta' | 'te';
export type EnilTheme = 'enil-midnight' | 'enil-slate' | 'enil-emerald';

export type SuperAdminSection =
  | 'dashboard'
  | 'users-all'
  | 'users-create'
  | 'users-bulk'
  | 'users-lifecycle'
  | 'users-pending'
  | 'users-active'
  | 'users-suspended'
  | 'roles-manage'
  | 'roles-matrix'
  | 'roles-assignments'
  | 'privacy-matrix'
  | 'org-details'
  | 'org-zones'
  | 'org-regional-offices'
  | 'org-districts'
  | 'org-schools'
  | 'org-udise-mapping'
  | 'org-school-gps'
  | 'org-departments'
  | 'org-designations'
  | 'org-employees'
  | 'master-dashboard'
  | 'master-equipment'
  | 'master-materials'
  | 'master-boq-bom'
  | 'master-uom'
  | 'master-suppliers'
  | 'master-contractors'
  | 'master-subcontractors'
  | 'master-oems'
  | 'master-faults'
  | 'access-pending'
  | 'access-role-changes'
  | 'access-perm-changes'
  | 'access-history'
  | 'config-general'
  | 'config-financial-year'
  | 'config-workflow'
  | 'config-notifications'
  | 'config-doc-templates'
  | 'config-lang-theme'
  | 'admin-central'
  | 'admin-profile'
  | 'admin-search'
  | 'admin-bulk-io'
  | 'monitor-activity'
  | 'monitor-login'
  | 'monitor-usage'
  | 'monitor-integrations'
  | 'audit-logs'
  | 'audit-permissions'
  | 'audit-admin'
  | 'maintenance-shared'
  | 'survey-dashboard'
  | 'survey-planning'
  | 'survey-scheduling'
  | 'survey-teams'
  | 'survey-targets'
  | 'survey-field'
  | 'survey-offline'
  | 'survey-forms'
  | 'survey-bom'
  | 'survey-versions'
  | 'survey-submissions'
  | 'survey-verification'
  | 'survey-approvals'
  | 'survey-corrections'
  | 'survey-resurveys'
  | 'survey-delays'
  | 'survey-reports'
  | 'survey-certificates'
  | 'survey-productivity'
  | 'survey-mis'
  | 'mw-dashboard'
  | 'mw-warehouses'
  | 'mw-locations'
  | 'mw-staff'
  | 'mw-suppliers'
  | 'mw-pos'
  | 'mw-delivery'
  | 'mw-gate'
  | 'mw-challans'
  | 'mw-inward'
  | 'mw-grn'
  | 'mw-quality'
  | 'mw-accepted'
  | 'mw-rejected'
  | 'mw-damaged'
  | 'mw-shortages'
  | 'mw-excess'
  | 'mw-batches'
  | 'mw-serials'
  | 'mw-barcodes'
  | 'mw-qrcodes'
  | 'mw-scanner'
  | 'mw-racks'
  | 'mw-opening'
  | 'mw-ledger'
  | 'mw-available'
  | 'mw-reserved'
  | 'mw-min-alerts'
  | 'mw-aging'
  | 'mw-issue-approvals'
  | 'mw-gatepass'
  | 'mw-returns'
  | 'mw-reconciliation'
  | 'mw-mis'
  | 'inst-dashboard'
  | 'inst-schedule'
  | 'inst-planning'
  | 'inst-workforce'
  | 'inst-readiness'
  | 'inst-execution'
  | 'inst-electrical-iot'
  | 'inst-assets-qr'
  | 'inst-materials'
  | 'inst-evidence'
  | 'inst-daily-reports'
  | 'inst-stoppages'
  | 'inst-inspections'
  | 'inst-rework'
  | 'inst-approvals'
  | 'inst-mis'
  | 'log-dashboard'
  | 'log-pending'
  | 'log-schedule'
  | 'log-fleet'
  | 'log-routes'
  | 'log-gps'
  | 'log-epod'
  | 'log-exceptions'
  | 'log-reverse'
  | 'log-expenses'
  | 'log-closure'
  | 'log-mis'
  | 'comm-dashboard'
  | 'comm-pending-handover'
  | 'comm-schedule'
  | 'comm-precomm'
  | 'comm-mechanical'
  | 'comm-dc-ac'
  | 'comm-ir-earth'
  | 'comm-protection'
  | 'comm-grid-meter'
  | 'comm-iot'
  | 'comm-field-dash'
  | 'comm-capa'
  | 'comm-alarms'
  | 'comm-trials'
  | 'comm-punch'
  | 'comm-joint-insp'
  | 'comm-certs'
  | 'comm-asbuilt'
  | 'comm-recon'
  | 'comm-training'
  | 'comm-dossier'
  | 'comm-acceptance'
  | 'comm-mis'
  | 'iot-dashboard'
  | 'iot-offline'
  | 'iot-ticket-dash'
  | 'iot-devices'
  | 'iot-connectivity'
  | 'iot-data'
  | 'iot-alerts'
  | 'iot-tickets'
  | 'iot-assign'
  | 'iot-ack'
  | 'iot-escalation'
  | 'iot-sla'
  | 'iot-recovery'
  | 'iot-recurring'
  | 'iot-mis'
  | 'iot-settings'
  | 'cmms-dashboard'
  | 'cmms-assets'
  | 'cmms-pm'
  | 'cmms-wos'
  | 'cmms-visits'
  | 'cmms-spares'
  | 'cmms-returns'
  | 'cmms-warranty-amc'
  | 'cmms-reliability'
  | 'cmms-costs'
  | 'cmms-closure'
  | 'cmms-mis'
  | 'wfc-dashboard'
  | 'wfc-employees'
  | 'wfc-teams'
  | 'wfc-productivity'
  | 'wfc-attendance'
  | 'wfc-expenses'
  | 'wfc-advances'
  | 'wfc-budgets'
  | 'wfc-contracts'
  | 'wfc-billing'
  | 'wfc-invoices'
  | 'wfc-retention'
  | 'wfc-cashflow'
  // State-Level Executive Dashboard & Centralized MIS
  | 'mis-exec-state'
  | 'mis-exec-central'
  | 'mis-exec-zone'
  | 'mis-exec-district'
  | 'mis-exec-school'
  | 'mis-perf-lifecycle'
  | 'mis-perf-survey'
  | 'mis-perf-warehouse'
  | 'mis-perf-installation'
  | 'mis-perf-commissioning'
  | 'mis-perf-handover'
  | 'mis-perf-milestones'
  | 'mis-perf-gantt'
  | 'mis-perf-scurve'
  | 'mis-solar-live'
  | 'mis-solar-devices'
  | 'mis-solar-tickets'
  | 'mis-solar-maintenance'
  | 'mis-fin-manpower'
  | 'mis-fin-expenses'
  | 'mis-fin-billing'
  | 'mis-gis-projects'
  | 'mis-gis-schools'
  | 'mis-gis-status'
  | 'mis-rep-daily'
  | 'mis-rep-weekly'
  | 'mis-rep-monthly'
  | 'mis-rep-annual'
  | 'mis-rep-school'
  | 'mis-rep-district'
  | 'mis-rep-zone'
  | 'mis-rep-builder'
  | 'mis-rep-templates'
  | 'mis-rep-scheduled'
  | 'mis-rep-history'
  | 'mis-alert-center'
  | 'mis-alert-critical'
  | 'mis-alert-delays'
  | 'mis-alert-approvals'
  | 'mis-alert-escalations'
  | 'mis-control-room'
  // Project Completion Forecasting (Executive MIS)
  | 'mis-fc-dashboard'
  | 'mis-fc-all'
  | 'mis-fc-create'
  | 'mis-fc-drafts'
  | 'mis-fc-submitted'
  | 'mis-fc-approved'
  | 'mis-fc-history'
  | 'mis-fc-geo-state'
  | 'mis-fc-geo-zone'
  | 'mis-fc-geo-district'
  | 'mis-fc-geo-school'
  | 'mis-fc-cmp-actual'
  | 'mis-fc-cmp-forecast'
  | 'mis-fc-cmp-milestones'
  | 'mis-fc-cmp-gantt'
  | 'mis-fc-risk-delayed'
  | 'mis-fc-risk-pending'
  | 'mis-fc-risk-reasons'
  | 'mis-fc-risk-overview'
  | 'mis-fc-rep-forecast'
  | 'mis-fc-rep-deviation'
  | 'mis-fc-rep-accuracy'
  | 'mis-fc-rep-history'
  // Advanced Analytics (Executive MIS)
  | 'mis-adv-solar-energy'
  | 'mis-adv-iot-analytics'
  | 'mis-adv-maint-analytics'
  | 'mis-adv-commercial'
  // Centralized API & Third-Party Integration Management
  | 'int-dash-overview'
  | 'int-dash-health'
  | 'int-dash-activity'
  | 'int-api-registry'
  | 'int-api-rest-config'
  | 'int-api-gateway'
  | 'int-api-auth'
  | 'int-api-authz'
  | 'int-api-versions'
  | 'int-api-ratelimit'
  | 'int-api-validation'
  | 'int-api-response-std'
  | 'int-wh-registry'
  | 'int-wh-events'
  | 'int-wh-history'
  | 'int-wh-failed'
  | 'int-app-web'
  | 'int-app-android'
  | 'int-app-ios'
  | 'int-app-iot'
  | 'int-app-school-master'
  | 'int-ext-gov'
  | 'int-ext-erp'
  | 'int-loc-gis'
  | 'int-loc-routing'
  | 'int-loc-gps'
  | 'int-comm-sms'
  | 'int-comm-otp'
  | 'int-comm-email'
  | 'int-comm-whatsapp'
  | 'int-comm-push'
  | 'int-dx-export'
  | 'int-dx-import'
  | 'int-dx-mapping'
  | 'int-dx-sync-history'
  | 'int-mon-errors'
  | 'int-mon-retry'
  | 'int-mon-perf'
  | 'int-mon-health'
  | 'int-mon-requests'
  | 'int-doc-openapi'
  | 'int-doc-endpoints'
  | 'int-doc-third-party'
  | 'int-test-scenarios'
  | 'int-test-execution'
  | 'int-test-results'
  | 'int-test-failures';

export interface UserDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface StatusHistoryEntry {
  id: string;
  fromStatus: UserStatus;
  toStatus: UserStatus;
  reason: string;
  changedBy: string;
  changedAt: string;
}

export interface UserPermissionOverride {
  id: string;
  module: string;
  subModule?: string;
  page?: string;
  action: PermissionAction;
  grantType: 'additional' | 'restricted' | 'temporary';
  recordScope?: 'ALL' | 'OWN' | 'TEAM' | 'UNIT';
  geoScope?: string;
  projectScope?: string;
  expiresAt?: string;
  reason: string;
  grantedBy: string;
  grantedAt: string;
}

export interface SAUser {
  id: string;
  empId: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  departmentId: string;
  designationId: string;
  zoneIds: string[];
  districtIds: string[];
  schoolIds: string[];
  buildingIds?: string[];
  plantIds?: string[];
  projects: string[];
  status: UserStatus;
  accessExpiry: string;
  validFrom?: string;
  validTo?: string;
  lastLogin: string;
  isCurrentAdmin?: boolean;
  avatarDataUrl?: string;
  documents?: UserDocument[];
  statusReason?: string;
  statusHistory?: StatusHistoryEntry[];
  registrationNote?: string;
  registeredAt?: string;
  registeredBy?: string;
  permissionOverrides?: UserPermissionOverride[];
  orgHistory?: { id: string; time: string; fromScope: string; toScope: string; reason: string; actor: string }[];
  activityLog: { id: string; time: string; action: string }[];
}

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'assign'
  | 'submit'
  | 'verify'
  | 'approve'
  | 'reject'
  | 'export'
  | 'download'
  | 'configure';

export interface FieldRestriction {
  module: string;
  field: string;
  access: 'visible' | 'masked' | 'hidden';
}

export interface RoleHistoryEntry {
  id: string;
  time: string;
  actor: string;
  change: string;
}

export interface SARole {
  id: string;
  name: string;
  code: string;
  description: string;
  responsibilities?: string;
  isSystem?: boolean;
  isCustom?: boolean;
  isFutureRole?: boolean;
  enabled?: boolean;
  isBusinessApprover?: boolean;
  createdFromRoleId?: string;
  modificationHistory?: RoleHistoryEntry[];
  permissions: Record<string, Partial<Record<PermissionAction, boolean>>>;
  fieldRestrictions: FieldRestriction[];
  conflictsChecked: boolean;
}

export interface OrgDetails {
  name: string;
  code: string;
  registrationNo: string;
  email: string;
  phone: string;
  headquarters: string;
  programName: string;
  establishedYear: string;
}

export interface SolarPlant {
  id: string;
  name: string;
  capacityKw: number;
  inverterModel: string;
  commissionedDate: string;
  status: 'Operational' | 'Commissioning' | 'Maintenance';
  enabled?: boolean;
}

export interface Building {
  id: string;
  name: string;
  floors: number;
  roofAreaSqFt: number;
  solarPlants: SolarPlant[];
  enabled?: boolean;
}

export interface School {
  id: string;
  code: string;
  name: string;
  districtId: string;
  zoneId: string;
  principal: string;
  totalCapacityKw: number;
  buildings: Building[];
  enabled?: boolean;
  projects?: string[];
}

export interface District {
  id: string;
  code: string;
  districtNumber?: string;
  name: string;
  zoneId: string;
  regionalOfficeId?: string;
  headquarters?: string;
  state?: string;
  address?: string;
  pinCode?: string;
  contactPhone?: string;
  contactEmail?: string;
  districtManager: string;
  latitude?: number;
  longitude?: number;
  surveyProgressPct?: number;
  installProgressPct?: number;
  commissionedPlants?: number;
  activeProjects?: number;
  maintenanceRequests?: number;
  assignedContractors?: string[];
  employeeCount?: number;
  historicalTransactions?: number;
  enabled?: boolean;
  reportsTo?: string;
  createdAt?: string;
  updatedAt?: string;
  activityLog?: { id: string; time: string; actor: string; action: string }[];
}

export type UdiseStatus =
  | 'Mapped'
  | 'Unmapped'
  | 'Pending Verification'
  | 'Duplicate'
  | 'Invalid'
  | 'Verified';

export type GpsVerificationStatus =
  | 'Verified'
  | 'Pending Verification'
  | 'Missing'
  | 'Duplicate'
  | 'Suspicious';

export interface SchoolBuildingRecord {
  id: string;
  name: string;
  floors: number;
  roofAreaSqFt: number;
  roofCondition: 'Good' | 'Fair' | 'Needs Repair';
  electricalCapacityKw: number;
  solarPlantCount: number;
  totalPlantKw: number;
  status: 'Active' | 'Survey Pending' | 'Under Installation' | 'Operational';
}

export interface SchoolDocumentRef {
  id: string;
  name: string;
  docType: 'UDISE Certificate' | 'Site Survey' | 'Rooftop Layout' | 'NOC' | 'Photo' | 'Commissioning Report';
  uploadedAt: string;
  sizeLabel: string;
}

export interface SchoolHistoryEntry {
  id: string;
  time: string;
  actor: string;
  category: 'Registration' | 'Edit' | 'UDISE' | 'GPS' | 'Mapping' | 'Status';
  summary: string;
  reason?: string;
}

export interface SchoolRecord {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  udiseCode: string;
  udiseStatus: UdiseStatus;
  udiseExceptionApproved?: boolean;
  udiseVerifiedBy?: string;
  udiseVerifiedAt?: string;
  registrationNo: string;
  category: 'Government HSS' | 'Government HS' | 'Primary School' | 'Model School' | 'Aided / Private' | 'ZPHS';
  schoolType: 'Government' | 'Private' | 'Aided';
  managementType: 'State Dept of Education' | 'Municipal / Corporation' | 'Tribal Welfare' | 'Private Trust' | 'Central Govt';
  educationLevel: 'Primary' | 'Upper Primary' | 'Secondary' | 'Higher Secondary';
  enabled: boolean;
  // Geography
  zoneId: string;
  regionalOfficeId: string;
  districtId: string;
  blockOrMandal: string;
  villageOrTown: string;
  address: string;
  pinCode: string;
  latitude: number | null;
  longitude: number | null;
  gpsStatus: GpsVerificationStatus;
  gpsVerifiedBy?: string;
  gpsVerifiedAt?: string;
  // Contacts
  phone: string;
  email: string;
  principalName: string;
  principalPhone: string;
  adminOfficer: string;
  emergencyContact: string;
  // Infrastructure
  buildingCount: number;
  floorCount: number;
  roofAreaSqFt: number;
  electricalPhase: 'Single Phase' | 'Three Phase';
  sanctionedLoadKw: number;
  solarCapacityKw: number;
  plantCount: number;
  plantStatus: 'Operational' | 'Commissioning' | 'Under Installation' | 'Survey Pending' | 'Maintenance';
  // Assignments
  projectCode: string;
  contractorId: string;
  subcontractorId: string;
  buildings: SchoolBuildingRecord[];
  documents: SchoolDocumentRef[];
  photosCount: number;
  // Audit
  updatedAt: string;
  history: SchoolHistoryEntry[];
}

export interface SchoolDelta {
  name?: string;
  udiseCode?: string;
  udiseStatus?: UdiseStatus;
  udiseExceptionApproved?: boolean;
  udiseVerifiedBy?: string;
  udiseVerifiedAt?: string;
  enabled?: boolean;
  principalName?: string;
  principalPhone?: string;
  phone?: string;
  email?: string;
  address?: string;
  pinCode?: string;
  latitude?: number | null;
  longitude?: number | null;
  gpsStatus?: GpsVerificationStatus;
  gpsVerifiedBy?: string;
  gpsVerifiedAt?: string;
  solarCapacityKw?: number;
  roofAreaSqFt?: number;
  buildingCount?: number;
  floorCount?: number;
  contractorId?: string;
  subcontractorId?: string;
  projectCode?: string;
  districtId?: string;
  zoneId?: string;
  regionalOfficeId?: string;
  buildings?: SchoolBuildingRecord[];
  documents?: SchoolDocumentRef[];
  updatedAt?: string;
  extraHistory?: SchoolHistoryEntry[];
}

export interface UdiseMappingHistoryEntry {
  id: string;
  time: string;
  actor: string;
  schoolId: string;
  schoolCode: string;
  schoolName: string;
  previousCode: string;
  newCode: string;
  newStatus: UdiseStatus;
  exceptionOverride?: boolean;
  reason: string;
}

export type ApprovalStatus = 'Approved' | 'Pending Review' | 'Suspended' | 'Rejected';

export interface BusinessBillingRecord {
  id: string;
  invoiceNo: string;
  date: string;
  projectCode: string;
  amountInr: number;
  status: 'Paid' | 'Verified' | 'Pending';
}

export interface BusinessDocRef {
  id: string;
  name: string;
  docType: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface ContractorProfile {
  id: string;
  code: string;
  name: string;
  registrationNo: string;
  gstNumber: string;
  panNumber: string;
  cinOrLlpin: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  representativeName: string;
  representativePhone: string;
  coordinatorName: string;
  staffCount: number;
  category: 'EPC Turnkey' | 'Rooftop Solar' | 'Electrical & Grid' | 'O&M Partner';
  assignedZoneIds: string[];
  assignedDistrictIds: string[];
  assignedProjectCodes: string[];
  assignedSchoolCount: number;
  contractNumber: string;
  contractType: 'Turnkey EPC' | 'Supply & Install' | 'Annual Rate Contract' | 'O&M SLA';
  contractStartDate: string;
  contractEndDate: string;
  contractValueInr: number;
  scopeSummary: string;
  agreementStatus: 'Signed' | 'Under Renewal' | 'Draft' | 'Expired';
  performanceRating: number;
  approvalStatus: ApprovalStatus;
  enabled: boolean;
  historicalTransactions: number;
  documents: BusinessDocRef[];
  billingHistory: BusinessBillingRecord[];
  updatedAt: string;
  activityLog: { id: string; time: string; actor: string; action: string }[];
}

export interface SubcontractorProfile {
  id: string;
  code: string;
  name: string;
  parentContractorId: string;
  gstNumber: string;
  panNumber: string;
  email: string;
  phone: string;
  representativeName: string;
  workforceSize: number;
  specialisation: 'Mounting Structures' | 'DC/AC Cabling' | 'Module Installation' | 'Earthing & Lightning' | 'Civil Works' | 'Testing & Commissioning';
  assignedProjectCodes: string[];
  assignedDistrictIds: string[];
  assignedSchoolCodes: string[];
  assignedSchoolCount: number;
  workOrderNo: string;
  validityStart: string;
  validityEnd: string;
  workOrderValueInr: number;
  approvalStatus: ApprovalStatus;
  enabled: boolean;
  historicalTransactions: number;
  documents: BusinessDocRef[];
  updatedAt: string;
  activityLog: { id: string; time: string; actor: string; action: string }[];
}

export type VendorCategory =
  | 'Solar Panel'
  | 'Inverter'
  | 'Battery'
  | 'Electrical Component'
  | 'Cable & Connector'
  | 'Mounting Structure'
  | 'Monitoring Equipment'
  | 'Spare Parts'
  | 'Logistics'
  | 'Service'
  | 'Other Approved';

export interface VendorPurchaseOrder {
  id: string;
  poNumber: string;
  date: string;
  itemSummary: string;
  valueInr: number;
  deliveryStatus: 'Delivered' | 'In Transit' | 'Open';
}

export interface VendorProfile {
  id: string;
  code: string;
  name: string;
  category: VendorCategory;
  gstNumber: string;
  panNumber: string;
  email: string;
  phone: string;
  contactPerson: string;
  city: string;
  state: string;
  // Restricted bank details (masked in UI by default)
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  suppliedMaterials: string[];
  mappedOemIds: string[];
  quotationsCount: number;
  openPoCount: number;
  completedPoCount: number;
  onTimeDeliveryPct: number;
  invoicesTotalInr: number;
  rating: number;
  validUntil: string;
  approvalStatus: ApprovalStatus;
  enabled: boolean;
  historicalTransactions: number;
  recentPos: VendorPurchaseOrder[];
  documents: BusinessDocRef[];
  updatedAt: string;
  activityLog: { id: string; time: string; actor: string; action: string }[];
}

export interface OemEquipmentModel {
  id: string;
  modelCode: string;
  modelName: string;
  category: 'Solar Panel' | 'Inverter' | 'Battery' | 'Gateway / SCADA' | 'Electrical' | 'Mounting' | 'Protection' | 'Other';
  capacityRating: string;
  specs: string;
  serialFormat: string;
  certifications: string[];
  warrantyYears: number;
  status: 'Active' | 'End of Life' | 'Under Review';
}

export interface OemReplacementRecord {
  id: string;
  date: string;
  modelCode: string;
  serialNumber: string;
  schoolCode: string;
  issue: string;
  resolution: 'Replaced' | 'Repaired' | 'Claim Pending';
}

export interface OemProfile {
  id: string;
  oemId: string;
  name: string;
  brandName: string;
  category: 'Solar Panel' | 'Inverter' | 'Battery' | 'Gateway / SCADA' | 'Electrical' | 'Mounting' | 'Protection' | 'Other';
  country: string;
  manufacturingLocation: string;
  website: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  certifications: string[];
  mappedVendorIds: string[];
  equipmentCatalog: OemEquipmentModel[];
  warrantyClaimsHistory: OemReplacementRecord[];
  approvalStatus: ApprovalStatus;
  enabled: boolean;
  historicalTransactions: number;
  documents: BusinessDocRef[];
  updatedAt: string;
  activityLog: { id: string; time: string; actor: string; action: string }[];
}

export type RegionalOfficeType =
  | 'Main Regional Hub'
  | 'Sub-Regional Office'
  | 'Satellite Operations Desk'
  | 'Zonal Nodal Office';

export interface OfficeAssetItem {
  id: string;
  name: string;
  category: 'IT Equipment' | 'Office Asset';
  quantity: number;
  condition: 'Operational' | 'Under Maintenance' | 'Reserve';
  serialOrTag?: string;
}

export interface OfficeDocument {
  id: string;
  name: string;
  docType: 'Lease Agreement' | 'Ownership Deed' | 'Compliance Certificate' | 'Floor Plan' | 'Insurance';
  uploadedAt: string;
  sizeLabel: string;
}

export interface OfficePhoto {
  id: string;
  caption: string;
  addedAt: string;
  previewUrl?: string;
}

export interface FacilityMaintenanceRecord {
  id: string;
  date: string;
  category: 'Electrical' | 'HVAC' | 'Civil' | 'Networking' | 'Security' | 'Housekeeping';
  description: string;
  vendor: string;
  costInr: number;
  status: 'Scheduled' | 'In Progress' | 'Completed';
}

export interface RegionalOfficeFacilities {
  buildingName: string;
  ownershipStatus: 'Owned' | 'Rented';
  areaSqFt: number;
  capacitySeats: number;
  workstations: number;
  meetingRooms: number;
  utilities: string[];
  leaseExpiryDate?: string;
  landlordOrOwner?: string;
  equipment: OfficeAssetItem[];
  photos: OfficePhoto[];
  documents: OfficeDocument[];
  maintenanceRecords: FacilityMaintenanceRecord[];
}

export interface RegionalOfficeOpsFinance {
  budgetInr: number;
  invoicedInr: number;
  pendingVerificationInr: number;
  paidInr: number;
  pendingApprovals: number;
}

export interface RegionalOffice {
  id: string;
  code: string;
  officeNumber: string;
  name: string;
  zoneId: string;
  description: string;
  officeType: RegionalOfficeType;
  establishedDate: string;
  enabled: boolean;
  // Location
  address: string;
  state: string;
  districtName: string;
  city: string;
  pinCode: string;
  latitude?: number;
  longitude?: number;
  // Contact
  email: string;
  primaryPhone: string;
  altPhone?: string;
  landline?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  // Management
  regionalManagerId?: string;
  regionalManagerName: string;
  assistantManagerId?: string;
  assistantManagerName?: string;
  departmentId?: string;
  designationId?: string;
  reportingAuthority: string;
  assignedEmployeeIds: string[];
  // Operational links
  districtIds: string[];
  projectIds: string[];
  // Infrastructure & Operations
  facilities: RegionalOfficeFacilities;
  finance: RegionalOfficeOpsFinance;
  // Audit
  createdAt: string;
  updatedAt: string;
  activityLog: { id: string; time: string; actor: string; action: string }[];
}

export interface RegionalOfficeMappingHistoryEntry {
  id: string;
  time: string;
  actor: string;
  action: 'Zone Change' | 'District Mapped' | 'District Transferred';
  entityName: string;
  fromValue: string;
  toValue: string;
  reason: string;
}

export interface RegionalPersonnelHistoryEntry {
  id: string;
  time: string;
  actor: string;
  officeId: string;
  officeName: string;
  personName: string;
  roleType: 'Regional Manager' | 'Assistant Regional Manager' | 'Employee Assigned' | 'Employee Transfer';
  summary: string;
  reason: string;
}

export interface Zone {
  id: string;
  code: string;
  zoneNumber?: string;
  name: string;
  state: string;
  description?: string;
  coverage?: string;
  headquarters?: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  regionalManager: string;
  regionalManagerId?: string;
  createdAt?: string;
  updatedAt?: string;
  enabled?: boolean;
  reportsTo?: string;
  activityLog?: { id: string; time: string; actor: string; action: string }[];
}

export interface ZoneProjectRecord {
  id: string;
  code: string;
  name: string;
  zoneId: string;
  districtIds: string[];
  schoolIds: string[];
  capacityKw: number;
  status: 'Survey' | 'Installation' | 'Commissioning' | 'Operational' | 'Maintenance';
  surveyCompletionPct: number;
  installationProgressPct: number;
  commissioningProgressPct: number;
  completionPct: number;
  operationalPlants: number;
  pendingInstallations: number;
  maintenanceRequests: number;
  pendingInspections: number;
  contractor: string;
  subcontractor: string;
  targetDate: string;
  updatedAt: string;
}

export interface DistrictMappingHistoryEntry {
  id: string;
  time: string;
  actor: string;
  districtId: string;
  districtName: string;
  action: 'Zone Transfer' | 'Manager Assigned' | 'District Mapped';
  fromValue: string;
  toValue: string;
  reason: string;
}

export interface ZonePersonnelHistoryEntry {
  id: string;
  time: string;
  actor: string;
  zoneId: string;
  zoneName: string;
  personName: string;
  roleType: 'Regional Manager' | 'District Manager' | 'Employee Transfer';
  summary: string;
  reason: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  head: string;
  headUserId?: string;
  description?: string;
  category?: string;
  parentDepartmentId?: string;
  responsibleManager?: string;
  zoneIds?: string[];
  districtIds?: string[];
  contactEmail?: string;
  contactPhone?: string;
  location?: string;
  createdAt?: string;
  updatedAt?: string;
  roleIds?: string[];
  roleResponsibilities?: Record<string, string>;
  accessScope?: string;
  operationalRecordsCount?: number;
  enabled?: boolean;
  reportsTo?: string;
  activityLog?: { id: string; time: string; actor: string; action: string }[];
}

export interface DepartmentTransferEntry {
  id: string;
  userId: string;
  userName: string;
  empId: string;
  fromDepartmentId: string;
  toDepartmentId: string;
  reason: string;
  actor: string;
  time: string;
}

export interface Designation {
  id: string;
  code: string;
  name: string;
  level: string;
  departmentId: string;
  description?: string;
  category?: string;
  reportingDesignationId?: string;
  reportingAuthority?: string;
  employmentCategory?: 'Full-Time' | 'Contract' | 'Consultant' | 'Government Liaison' | 'Third-Party Vendor';
  responsibilityDescription?: string;
  createdAt?: string;
  updatedAt?: string;
  suggestedRoleIds?: string[];
  accessRecommendations?: string;
  roleResponsibilities?: Record<string, string>;
  historicalRecordsCount?: number;
  enabled?: boolean;
  reportsTo?: string;
  activityLog?: { id: string; time: string; actor: string; action: string }[];
}

export interface DesignationHistoryEntry {
  id: string;
  userId: string;
  userName: string;
  empId: string;
  fromDesignationId: string;
  toDesignationId: string;
  changeType: 'Promotion' | 'Lateral Move' | 'Re-designation' | 'Initial Assignment';
  reason: string;
  actor: string;
  time: string;
}

export type EmploymentStatus =
  | 'Active'
  | 'Inactive'
  | 'On Leave'
  | 'Suspended'
  | 'Resigned'
  | 'Terminated';

export interface EmployeeDocument {
  id: string;
  category:
    | 'Identity Document'
    | 'Employment Document'
    | 'Qualification Certificate'
    | 'Experience Certificate'
    | 'Appointment Letter'
    | 'Supporting Document';
  name: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface EmployeeHistoryEntry {
  id: string;
  category:
    | 'Registration'
    | 'Profile Edit'
    | 'Department Transfer'
    | 'Designation Change'
    | 'Promotion'
    | 'Manager Change'
    | 'Status Change'
    | 'Assignment Change'
    | 'Account Link';
  summary: string;
  effectiveDate?: string;
  reason?: string;
  actor: string;
  time: string;
}

export interface EmployeeRecord {
  id: string;
  empId: string;
  fullName: string;
  avatarDataUrl?: string;
  dob?: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup?: string;
  phone: string;
  altPhone?: string;
  email: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  employeeType: 'Permanent' | 'Contract' | 'Trainee' | 'Consultant' | 'Deputation';
  employmentCategory: 'Full-Time' | 'Contract' | 'Consultant' | 'Government Liaison' | 'Third-Party Vendor';
  joiningDate: string;
  status: EmploymentStatus;
  statusReason?: string;
  statusEffectiveDate?: string;
  departmentId: string;
  designationId: string;
  reportingManagerId?: string;
  workLocation: string;
  zoneIds: string[];
  districtIds: string[];
  projectIds: string[];
  schoolIds: string[];
  teamName?: string;
  responsibilities?: string;
  documents: EmployeeDocument[];
  linkedUserId?: string;
  accountAssociationHistory: {
    id: string;
    time: string;
    action: string;
    actor: string;
    userEmail?: string;
  }[];
  historicalRecordsCount?: number;
  createdAt: string;
  updatedAt: string;
  history: EmployeeHistoryEntry[];
}

export interface MasterItem {
  id: string;
  code: string;
  name: string;
  category: string;
  specOrDetail: string;
  uomOrTag: string;
  status: 'Active' | 'Deprecated' | 'Under Review';
  extra?: string;
}

export type AccessRequestType =
  | 'new_user'
  | 'role_assignment'
  | 'permission_change'
  | 'account_activation'
  | 'account_reactivation'
  | 'access_extension'
  | 'access_expiry';

export interface AccessRequest {
  id: string;
  type: AccessRequestType;
  requesterId: string;
  requesterName: string;
  targetUserName: string;
  targetUserEmail: string;
  requestedRoleOrChange: string;
  reason: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  locked?: boolean;
  decisionBy?: string;
  decisionAt?: string;
  decisionNote?: string;
  reopenReason?: string;
}

export interface AuditEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly actor: string;
  readonly actorRole: string;
  readonly category:
    | 'user_activity'
    | 'user_registration'
    | 'login_logout'
    | 'record_create'
    | 'record_modify'
    | 'role_assignment'
    | 'permission_change'
    | 'org_assignment'
    | 'account_status'
    | 'access_approval'
    | 'admin_activity'
    | 'reopen';
  readonly module: string;
  readonly action: string;
  readonly target: string;
  readonly reason?: string;
  readonly severity: 'info' | 'warning' | 'critical';
}

export interface SystemConfigState {
  appName: string;
  brandingTagline: string;
  orgName: string;
  language: SupportedLanguage;
  theme: EnilTheme;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
  currency: 'INR' | 'USD' | 'EUR';
  documentNumberPrefix: string;
  notifications: {
    emailAlerts: boolean;
    smsAlerts: boolean;
    accessRequestAlerts: boolean;
    failedLoginAlerts: boolean;
    expiryReminders: boolean;
  };
  workflows: {
    requireDualApprovalForRoles: boolean;
    lockApprovedRecords: boolean;
    requireReasonToReopen: boolean;
    autoExpireInactiveDays: number;
    maxFailedLoginAttempts: number;
  };
  approvalMatrix: {
    id: string;
    process: string;
    level1: string;
    level2: string;
    superAdminAllowed: boolean;
  }[];
  documentTemplates: { id: string; name: string; code: string; updatedAt: string }[];
}

export interface LoginLog {
  id: string;
  user: string;
  role: string;
  ip: string;
  device: string;
  time: string;
  status: 'success' | 'failed' | 'active_session' | 'logout';
  reason?: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  endpoint: string;
  status: 'healthy' | 'degraded' | 'offline';
  latencyMs: number;
  lastSync: string;
}

export interface SuperAdminState {
  users: SAUser[];
  roles: SARole[];
  org: OrgDetails;
  zones: Zone[];
  zoneProjects?: ZoneProjectRecord[];
  districtMappingHistory?: DistrictMappingHistoryEntry[];
  zonePersonnelHistory?: ZonePersonnelHistoryEntry[];
  regionalOffices?: RegionalOffice[];
  regionalOfficeMappingHistory?: RegionalOfficeMappingHistoryEntry[];
  regionalPersonnelHistory?: RegionalPersonnelHistoryEntry[];
  districts: District[];
  schools: School[];
  schoolDeltas?: Record<string, SchoolDelta>;
  customSchools?: SchoolRecord[];
  udiseHistory?: UdiseMappingHistoryEntry[];
  udiseAllowDuplicates?: boolean;
  contractorProfiles?: ContractorProfile[];
  subcontractorProfiles?: SubcontractorProfile[];
  vendorProfiles?: VendorProfile[];
  oemProfiles?: OemProfile[];
  departments: Department[];
  departmentTransfers?: DepartmentTransferEntry[];
  designations: Designation[];
  designationHistory?: DesignationHistoryEntry[];
  employees?: EmployeeRecord[];
  equipment: MasterItem[];
  materials: MasterItem[];
  suppliers: MasterItem[];
  contractors: MasterItem[];
  subcontractors: MasterItem[];
  oems: MasterItem[];
  faultCodes: MasterItem[];
  checklists: MasterItem[];
  uoms: MasterItem[];
  accessRequests: AccessRequest[];
  auditLogs: AuditEntry[];
  config: SystemConfigState;
  loginLogs: LoginLog[];
  integrations: IntegrationItem[];
  // Master Data & System Configuration slices
  equipmentCatalog?: EquipmentRecord[];
  materialCatalog?: MaterialRecord[];
  boqRecords?: BoqRecord[];
  bomRecords?: BomRecord[];
  uomCatalog?: UomRecord[];
  financialYears?: FinancialYearRecord[];
  notificationChannels?: NotificationChannelConfig[];
  notificationRules?: NotificationRule[];
  notificationHistory?: NotificationLogEntry[];
  approvalWorkflows?: ApprovalWorkflow[];
  documentTemplatesFull?: DocumentTemplateRecord[];
  appSettings?: ExtendedAppSettings;
  bulkJobs?: BulkDataJobRecord[];
  recentSearches?: string[];
}

// --- Master Data & System Configuration Models ---

export type EquipmentCategory =
  | 'Solar Panels'
  | 'Inverters'
  | 'Batteries'
  | 'Mounting Structures'
  | 'Electrical Distribution Boards'
  | 'Cables and Connectors'
  | 'Protection Equipment'
  | 'Monitoring Gateways'
  | 'IoT Devices'
  | 'Earthing Equipment'
  | 'Electrical Accessories'
  | 'Safety Equipment'
  | 'Tools and Accessories'
  | 'Spare Parts';

export type MaterialCategory =
  | 'Solar Panels'
  | 'Inverters'
  | 'Electrical Cables'
  | 'Mounting Structures'
  | 'Batteries'
  | 'Connectors'
  | 'Distribution Boards'
  | 'Circuit Breakers'
  | 'Earthing Materials'
  | 'Monitoring Equipment'
  | 'Spare Parts'
  | 'Installation Accessories'
  | 'Safety Materials';

export interface RecordHistoryItem {
  id: string;
  time: string;
  actor: string;
  summary: string;
}

export interface EquipmentRecord {
  id: string;
  code: string;
  name: string;
  category: EquipmentCategory;
  subcategory: string;
  oemId: string;
  oemName: string;
  brand: string;
  modelNumber: string;
  ratedCapacity: string;
  serialFormat: string;
  uomCode: string;
  warrantyMonths: number;
  specs: string;
  description: string;
  supplierIds: string[];
  availableUnits: number;
  deployedUnits: number;
  projectsUsedIn: string[];
  status: 'Active' | 'Inactive' | 'Under Review' | 'Deprecated';
  updatedAt: string;
  history: RecordHistoryItem[];
}

export interface MaterialRecord {
  id: string;
  sku: string;
  name: string;
  category: MaterialCategory;
  description: string;
  specs: string;
  manufacturer: string;
  preferredSupplierId: string;
  preferredSupplierName: string;
  mappedEquipmentIds: string[];
  uomCode: string;
  standardQty: number;
  minStockLevel: number;
  reorderLevel: number;
  warehouseStockQty: number;
  warehouseRef: string;
  estimatedUnitCostInr: number;
  usageCount: number;
  status: 'Active' | 'Inactive' | 'Low Stock' | 'Discontinued';
  updatedAt: string;
  history: RecordHistoryItem[];
}

export interface BoqLineItem {
  id: string;
  itemType: 'Equipment' | 'Material';
  refCode: string;
  description: string;
  uomCode: string;
  estimatedQty: number;
  actualQty: number;
  unitRateInr: number;
}

export interface BoqRecord {
  id: string;
  boqNumber: string;
  title: string;
  isTemplate: boolean;
  projectCategory: 'Government HSS' | 'Primary School' | 'Model School' | 'Cluster Rooftop';
  plantCapacityKw: number;
  projectCode?: string;
  taxRatePct: number;
  additionalChargesInr: number;
  version: string;
  approvalStatus: 'Draft' | 'Pending Review' | 'Approved' | 'Revised';
  items: BoqLineItem[];
  updatedAt: string;
  history: RecordHistoryItem[];
}

export interface BomComponent {
  id: string;
  parentAssembly: string;
  materialSku: string;
  materialName: string;
  specs: string;
  plannedQty: number;
  actualQty: number;
  uomCode: string;
  level: number;
}

export interface BomRecord {
  id: string;
  bomNumber: string;
  name: string;
  equipmentCode: string;
  equipmentName: string;
  assemblyInfo: string;
  version: string;
  effectiveDate: string;
  status: 'Active' | 'Draft' | 'Archived';
  components: BomComponent[];
  updatedAt: string;
  history: RecordHistoryItem[];
}

export type UomCategory = 'Quantity' | 'Length' | 'Weight' | 'Electrical' | 'Area';

export interface UomRecord {
  id: string;
  code: string;
  symbol: string;
  name: string;
  category: UomCategory;
  baseUnitCode: string;
  conversionFactorToBase: number;
  isDefault: boolean;
  isCustom?: boolean;
  enabled: boolean;
  mappedCount: number;
}

export interface FinancialPeriod {
  id: string;
  label: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  startDate: string;
  endDate: string;
  status: 'Open' | 'Closed' | 'Upcoming';
  reportingLocked: boolean;
}

export interface FinancialYearRecord {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  calendarPattern: 'Indian FY (Apr–Mar)' | 'Custom Period';
  isCurrent: boolean;
  status: 'Active' | 'Closed' | 'Upcoming';
  periods: FinancialPeriod[];
  history: RecordHistoryItem[];
}

export interface NotificationChannelConfig {
  id: 'in_app' | 'email' | 'sms' | 'whatsapp';
  label: string;
  enabled: boolean;
  integrationStatus: 'Simulated (Local UI)' | 'Not Connected' | 'Sandbox Ready';
  providerNote: string;
}

export interface NotificationRule {
  id: string;
  category: string;
  eventTrigger: string;
  channels: ('in_app' | 'email' | 'sms' | 'whatsapp')[];
  recipientRoles: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  reminderIntervalHrs: number;
  escalationRule: string;
  templateSubject: string;
  templateBody: string;
  enabled: boolean;
}

export interface NotificationLogEntry {
  id: string;
  time: string;
  category: string;
  channel: 'In-App' | 'Email' | 'SMS' | 'WhatsApp';
  recipient: string;
  subject: string;
  status: 'Queued (Demo)' | 'Previewed' | 'Disabled Channel';
}

export interface ApprovalStage {
  id: string;
  order: number;
  stageName: string;
  roleCode: string;
  roleLabel: string;
  minThresholdInr: number;
  maxThresholdInr: number | null;
  escalationHours: number;
  geoScope: 'School' | 'District' | 'Regional' | 'State / HQ';
  allowDelegation: boolean;
  allowSelfApproval: boolean;
}

export interface ApprovalWorkflow {
  id: string;
  code: string;
  name: string;
  module: string;
  category: string;
  version: string;
  active: boolean;
  rejectionRule: string;
  resubmissionRule: string;
  projectSpecificOnly: boolean;
  stages: ApprovalStage[];
  updatedAt: string;
  history: RecordHistoryItem[];
}

export interface DocumentTemplateRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  numberPattern: string;
  headerText: string;
  footerText: string;
  bodyContent: string;
  placeholders: string[];
  signatureLabels: string[];
  approvalSectionEnabled: boolean;
  includeLogo: boolean;
  version: string;
  active: boolean;
  updatedAt: string;
  history: RecordHistoryItem[];
}

export interface ExtendedAppSettings {
  description: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  website: string;
  logoLabel: string;
  sidebarCompact: boolean;
  density: 'Comfortable' | 'Compact';
  timeZone: string;
  numberFormat: 'Indian (1,23,456.00)' | 'International (123,456.00)';
  projectNumberFormat: string;
  schoolIdFormat: string;
  equipmentIdFormat: string;
  workflowStrictMode: boolean;
  defaultNotificationPriority: 'Low' | 'Medium' | 'High';
  passwordMinLength: number;
  passwordRequireSpecial: boolean;
  passwordExpiryDays: number;
  sessionTimeoutMins: number;
  mfaRecommended: boolean;
  ipAllowlistEnabled: boolean;
}

export interface BulkDataJobRecord {
  id: string;
  time: string;
  actor: string;
  direction: 'Import' | 'Export';
  entity: string;
  format: 'CSV' | 'Excel' | 'PDF';
  totalRows: number;
  successRows: number;
  failedRows: number;
  status: 'Completed' | 'Partial' | 'Failed';
  notes: string;
}
