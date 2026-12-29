import {
  PermissionAction,
  SARole,
  SAUser,
  SuperAdminState,
  UserPermissionOverride,
  UserStatus,
} from './types';
import { PERMISSION_MODULES } from './security';
import { enrichDepartmentsList } from './departmentLogic';
import { enrichDesignationsList } from './designationLogic';
import { SEED_EMPLOYEES } from './employeeLogic';
import {
  SEED_DISTRICT_MAPPING_HISTORY,
  SEED_ZONE_PERSONNEL_HISTORY,
  SEED_ZONE_PROJECTS,
  enrichZonesList,
} from './zoneLogic';
import {
  SEED_RO_MAPPING_HISTORY,
  SEED_RO_PERSONNEL_HISTORY,
  attachDistrictOfficeDefaults,
  enrichRegionalOffices,
} from './regionalOfficeLogic';
import { SEED_UDISE_HISTORY, enrichDistrictsTo26 } from './masterDistrictSchoolLogic';
import {
  SEED_CONTRACTORS,
  SEED_OEMS,
  SEED_SUBCONTRACTORS,
  SEED_VENDORS,
} from './businessMasterLogic';
import {
  DEFAULT_EXTENDED_APP_SETTINGS,
  SEED_APPROVAL_WORKFLOWS,
  SEED_BOM_RECORDS,
  SEED_BOQ_RECORDS,
  SEED_BULK_JOBS,
  SEED_DOCUMENT_TEMPLATES,
  SEED_EQUIPMENT_CATALOG,
  SEED_FINANCIAL_YEARS,
  SEED_MATERIAL_CATALOG,
  SEED_NOTIFICATION_CHANNELS,
  SEED_NOTIFICATION_HISTORY,
  SEED_NOTIFICATION_RULES,
  SEED_UOMS,
} from './masterConfigLogic';

export const SA_STORAGE_KEY = 'enil_super_admin_state_v1';

export const ALL_12_PERMISSION_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'delete',
  'assign',
  'submit',
  'verify',
  'approve',
  'reject',
  'export',
  'download',
  'configure',
];

export interface ModuleHierarchyItem {
  id: string;
  label: string;
  subModules: { id: string; label: string; pages: string[] }[];
}

export const UAM_MODULE_HIERARCHY: ModuleHierarchyItem[] = [
  {
    id: 'users',
    label: 'User Management',
    subModules: [
      { id: 'registration', label: 'Registration', pages: ['Create User', 'Bulk CSV Upload', 'Registration History'] },
      { id: 'lifecycle', label: 'Lifecycle Control', pages: ['Active Users', 'Inactive / Suspended', 'Validity Periods'] },
    ],
  },
  {
    id: 'roles',
    label: 'Roles & Permissions',
    subModules: [
      { id: 'rbac', label: 'RBAC Directory', pages: ['System Roles', 'Custom Roles', 'Role Assignments'] },
      { id: 'matrix', label: 'Permission Matrix', pages: ['Role Defaults', 'User Overrides', 'Effective Preview'] },
    ],
  },
  {
    id: 'organisation',
    label: 'Organisation Hierarchy',
    subModules: [
      { id: 'geo', label: 'Regions & Units', pages: ['Zones', 'Districts', 'Schools & Plants'] },
      { id: 'corp', label: 'Corporate Structure', pages: ['Departments', 'Designations', 'Reporting Tree'] },
    ],
  },
  {
    id: 'master_data',
    label: 'Master Data',
    subModules: [
      { id: 'catalog', label: 'Technical Catalogs', pages: ['Equipment', 'Materials', 'Fault Codes'] },
      { id: 'vendors', label: 'Partner Registry', pages: ['Suppliers', 'Contractors', 'Subcontractors'] },
    ],
  },
  {
    id: 'access_requests',
    label: 'Access Requests',
    subModules: [
      { id: 'approvals', label: 'Request Queue', pages: ['Pending Queue', 'Role Changes', 'Expiry Extensions'] },
    ],
  },
  {
    id: 'installation_records',
    label: 'Installation Records',
    subModules: [
      { id: 'field', label: 'Field Execution', pages: ['Site Survey', 'Structure & Panels', 'Progress Log'] },
    ],
  },
  {
    id: 'payments',
    label: 'Payments & Finance',
    subModules: [
      { id: 'billing', label: 'Billing Pipeline', pages: ['Expense Verification', 'Govt Approval', 'Payment Release'] },
    ],
  },
  {
    id: 'technical_designs',
    label: 'Technical Designs',
    subModules: [{ id: 'drawings', label: 'SLD & Layout', pages: ['Design Submissions', 'Review & Sign-off'] }],
  },
  {
    id: 'quality_clearance',
    label: 'Quality Clearance',
    subModules: [{ id: 'qa', label: 'QA Audits', pages: ['Checklists', 'NCR & Clearance'] }],
  },
  {
    id: 'commissioning',
    label: 'Commissioning',
    subModules: [{ id: 'comm', label: 'Grid & Testing', pages: ['Test Reports', 'Commissioning Certificates'] }],
  },
  {
    id: 'govt_acceptance',
    label: 'Government Acceptance',
    subModules: [{ id: 'gov', label: 'Nodal Handover', pages: ['Handover Dossiers', 'Final Acceptance'] }],
  },
  {
    id: 'maintenance_closure',
    label: 'Maintenance Closure',
    subModules: [{ id: 'om', label: 'O&M Tickets', pages: ['PM Schedules', 'Service Closure', 'Warranty & AMC'] }],
  },
  {
    id: 'audit_logs',
    label: 'Audit & Security Logs',
    subModules: [{ id: 'trail', label: 'Immutable Trail', pages: ['Audit Logs', 'Permission History', 'Login Activity'] }],
  },
];

function emptyPerms(
  overrides: Partial<Record<string, Partial<Record<PermissionAction, boolean>>>> = {}
): Record<string, Partial<Record<PermissionAction, boolean>>> {
  const out: Record<string, Partial<Record<PermissionAction, boolean>>> = {};
  for (const m of PERMISSION_MODULES) {
    out[m] = {
      view: false,
      create: false,
      edit: false,
      delete: false,
      assign: false,
      submit: false,
      verify: false,
      approve: false,
      reject: false,
      export: false,
      download: false,
      configure: false,
      ...(overrides[m] || {}),
    };
  }
  return out;
}

export const ENIL_22_ROLES_CATALOG: SARole[] = [
  {
    id: 'role-sa',
    name: 'Super Administrator',
    code: 'SUPER_ADMIN',
    description: 'Centralized platform governance, user/role/org administration, system config and read-only audit access. No business approval authority.',
    responsibilities: 'User lifecycle, RBAC governance, org hierarchy, security policies, immutable audit review.',
    isSystem: true,
    isCustom: false,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      users: { view: true, create: true, edit: true, assign: true, export: true, download: true, configure: true },
      roles: { view: true, create: true, edit: true, assign: true, export: true, download: true, configure: true },
      organisation: { view: true, create: true, edit: true, assign: true, export: true, download: true, configure: true },
      master_data: { view: true, create: true, edit: true, export: true, download: true, configure: true },
      access_requests: { view: true, approve: true, reject: true, export: true, download: true },
      installation_records: { view: true, export: true, download: true },
      payments: { view: true },
      technical_designs: { view: true },
      quality_clearance: { view: true },
      commissioning: { view: true },
      govt_acceptance: { view: true },
      maintenance_closure: { view: true },
      audit_logs: { view: true, export: true, download: true },
    }),
    fieldRestrictions: [
      { module: 'users', field: 'passwordHash', access: 'hidden' },
      { module: 'payments', field: 'bankAccountNumber', access: 'masked' },
      { module: 'audit_logs', field: 'allFields', access: 'visible' },
    ],
    conflictsChecked: true,
    modificationHistory: [{ id: 'rh-sa-1', time: '2026-01-10 09:00', actor: 'System', change: 'Initialized core ENIL system role' }],
  },
  {
    id: 'role-ceo',
    name: 'CEO / Director',
    code: 'CEO_DIRECTOR',
    description: 'Executive oversight across all zones, financial dashboards, SLA escalations and strategic KPIs.',
    responsibilities: 'Portfolio governance, high-value approvals, executive analytics review.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: true,
    permissions: emptyPerms({
      users: { view: true, export: true },
      organisation: { view: true, export: true, download: true },
      installation_records: { view: true, export: true, download: true },
      payments: { view: true, approve: true, reject: true, export: true, download: true },
      govt_acceptance: { view: true, export: true },
      audit_logs: { view: true, export: true },
    }),
    fieldRestrictions: [{ module: 'users', field: 'passwordHash', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-gov',
    name: 'Government Authority',
    code: 'GOV_AUTHORITY',
    description: 'State/District Nodal authority for inspections, handover sign-offs and government acceptance approvals.',
    responsibilities: 'Inspection verification, policy compliance, govt acceptance & payment approval stage.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: true,
    permissions: emptyPerms({
      organisation: { view: true },
      installation_records: { view: true, verify: true, export: true, download: true },
      commissioning: { view: true, verify: true },
      govt_acceptance: { view: true, verify: true, approve: true, reject: true, export: true, download: true },
      payments: { view: true, approve: true, reject: true },
      maintenance_closure: { view: true, export: true },
    }),
    fieldRestrictions: [{ module: 'users', field: 'personalPhone', access: 'masked' }],
    conflictsChecked: true,
  },
  {
    id: 'role-school',
    name: 'School Administrator',
    code: 'SCHOOL_ADMIN',
    description: 'Manages assigned school profile, raises maintenance complaints, views plant telemetry and acknowledges services.',
    responsibilities: 'Complaint logging, handover acknowledgement, site access coordination.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      installation_records: { view: true },
      maintenance_closure: { view: true, create: true, submit: true, verify: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-mc',
    name: 'Main Contractor',
    code: 'MAIN_CONTRACTOR',
    description: 'Leads EPC execution, manages subcontractors, material allocations and installation submissions.',
    responsibilities: 'EPC schedule delivery, subcontractor allocation, task submission, warranty servicing.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true },
      installation_records: { view: true, create: true, edit: true, assign: true, submit: true, export: true, download: true },
      maintenance_closure: { view: true, assign: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'internalBudgets', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-sc',
    name: 'Subcontractor',
    code: 'SUBCONTRACTOR',
    description: 'Executes assigned site tasks, submits installation updates and uploads photographic evidence.',
    responsibilities: 'Civil/structure/electrical execution, daily site logs, fault rectification.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      installation_records: { view: true, edit: true, submit: true, download: true },
      maintenance_closure: { view: true, edit: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-rm',
    name: 'Regional Manager',
    code: 'REGIONAL_MGR',
    description: 'Oversees assigned zones, district managers, contractor performance, maintenance expenses and regional escalations.',
    responsibilities: 'Zone supervision, regional reporting, escalation resolution, bill verification.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      users: { view: true },
      organisation: { view: true, export: true, download: true },
      master_data: { view: true },
      installation_records: { view: true, edit: true, assign: true, verify: true, export: true, download: true },
      payments: { view: true, verify: true, export: true },
      maintenance_closure: { view: true, verify: true, export: true },
      audit_logs: { view: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'bankAccountNumber', access: 'masked' }],
    conflictsChecked: true,
  },
  {
    id: 'role-dm',
    name: 'District Manager',
    code: 'DISTRICT_MGR',
    description: 'Monitors assigned district schools, project progress, inspections and verifies district maintenance bills.',
    responsibilities: 'District delivery tracking, inspection scheduling, expense verification.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      users: { view: true },
      organisation: { view: true },
      installation_records: { view: true, verify: true, export: true, download: true },
      payments: { view: true, verify: true },
      maintenance_closure: { view: true, assign: true, verify: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'vendorPayouts', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-pm',
    name: 'Project Manager',
    code: 'PROJECT_MGR',
    description: 'Owns solar project schedule, dependencies, milestone execution and stakeholder reporting.',
    responsibilities: 'WBS tracking, task assignment, milestone review, risk mitigation.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true },
      installation_records: { view: true, create: true, edit: true, assign: true, verify: true, export: true, download: true },
      technical_designs: { view: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'bankAccountNumber', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-survey',
    name: 'Survey Engineer',
    code: 'SURVEY_ENG',
    description: 'Conducts rooftop surveys, shading assessments, GPS tagging and electrical feasibility reports.',
    responsibilities: 'Site measurement, structural suitability checks, survey submission.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      installation_records: { view: true, create: true, edit: true, submit: true, download: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-design',
    name: 'Design Engineer',
    code: 'DESIGN_ENG',
    description: 'Prepares solar layouts, SLDs, BOM quantities and structural design packages.',
    responsibilities: 'PVsyst modeling, drawing revisions, design submissions.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      master_data: { view: true },
      technical_designs: { view: true, create: true, edit: true, submit: true, export: true, download: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-inst-sup',
    name: 'Installation Supervisor',
    code: 'INSTALL_SUP',
    description: 'Supervises on-site mounting, panel wiring, inverter fixing and daily safety briefings.',
    responsibilities: 'Crew supervision, EHS checks, daily progress updates.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      installation_records: { view: true, create: true, edit: true, submit: true },
      maintenance_closure: { view: true, edit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-qa',
    name: 'Quality Engineer',
    code: 'QUALITY_ENG',
    description: 'Performs quality audits, raises NCRs and grants quality clearance prior to commissioning.',
    responsibilities: 'Checklist verification, defect tracking, quality clearance approval.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: true,
    permissions: emptyPerms({
      installation_records: { view: true, verify: true, download: true },
      quality_clearance: { view: true, verify: true, approve: true, reject: true, export: true, download: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-ce',
    name: 'Commissioning Engineer',
    code: 'COMM_ENGINEER',
    description: 'Authorised to perform technical design review, QA verification and commissioning approvals.',
    responsibilities: 'IV curve testing, grid synchronization tests, commissioning certificates.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: true,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true },
      installation_records: { view: true, export: true, download: true },
      technical_designs: { view: true, verify: true, approve: true, reject: true },
      quality_clearance: { view: true, verify: true, approve: true, reject: true },
      commissioning: { view: true, verify: true, approve: true, reject: true, export: true, download: true },
      maintenance_closure: { view: true, verify: true, approve: true, reject: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-proc',
    name: 'Procurement Manager',
    code: 'PROCUREMENT_MGR',
    description: 'Manages vendor onboarding, RFQs, purchase orders and equipment procurement contracts.',
    responsibilities: 'Supplier evaluation, PO release, lead-time tracking.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      master_data: { view: true, create: true, edit: true, export: true, download: true },
      payments: { view: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'users', field: 'passwordHash', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-wm',
    name: 'Warehouse Manager',
    code: 'WAREHOUSE_MGR',
    description: 'Controls GRN, inventory batches, spare parts issuance, transfers and rack/bin stock logs.',
    responsibilities: 'Stock receipts, material issues, damaged/return logs, inventory valuation.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      master_data: { view: true, create: true, edit: true, export: true, download: true },
      installation_records: { view: true },
      maintenance_closure: { view: true, assign: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'bankAccountNumber', access: 'masked' }],
    conflictsChecked: true,
  },
  {
    id: 'role-log',
    name: 'Logistics Manager',
    code: 'LOGISTICS_MGR',
    description: 'Plans dispatch routes, vehicle allocation, e-way bills and inter-warehouse transfers.',
    responsibilities: 'Fleet scheduling, consignment tracking, proof of delivery verification.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      master_data: { view: true, edit: true, assign: true, export: true },
      organisation: { view: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-drv',
    name: 'Driver',
    code: 'DRIVER',
    description: 'Executes assigned dispatches, records trip status and uploads signed delivery challans.',
    responsibilities: 'Safe transit, POD upload, delivery timestamping.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      installation_records: { view: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-iot',
    name: 'IoT Monitoring Engineer',
    code: 'IOT_ENG',
    description: 'Monitors inverter telemetry, SCADA gateways, communication loss alerts and anomaly triage.',
    responsibilities: 'Telemetry health checks, fault vs comm-loss triage, alert conversion.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true },
      maintenance_closure: { view: true, create: true, submit: true, export: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-maint-future',
    name: 'Maintenance Manager (Future Role)',
    code: 'MAINT_MANAGER',
    description: 'Reserved future role placeholder. Currently disabled because maintenance runs inside existing portals.',
    responsibilities: 'Future centralized O&M command, SLA governance, AMC renewal planning.',
    isSystem: false,
    isCustom: true,
    isFutureRole: true,
    enabled: false,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      maintenance_closure: { view: true, assign: true, verify: true, export: true, download: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'bankAccountNumber', access: 'masked' }],
    conflictsChecked: true,
    modificationHistory: [{ id: 'rh-mm-1', time: '2026-12-28 00:00', actor: 'System', change: 'Reserved as future disabled role (no active portal login)' }],
  },
  {
    id: 'role-field',
    name: 'Field Technician',
    code: 'FIELD_TECH',
    description: 'Logs field installation updates, conducts technical inspections and executes preventive maintenance.',
    responsibilities: 'Fault troubleshooting, checklist completion, spare parts request.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: false,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true },
      installation_records: { view: true, create: true, edit: true, submit: true },
      maintenance_closure: { view: true, edit: true, submit: true },
    }),
    fieldRestrictions: [{ module: 'payments', field: 'allFields', access: 'hidden' }],
    conflictsChecked: true,
  },
  {
    id: 'role-fin',
    name: 'Finance Manager',
    code: 'FIN_APPROVER',
    description: 'Manages milestone billing verification, budget tracking and authorized payment processing.',
    responsibilities: 'Invoice checks, budget vs actuals, payment release after government approval.',
    isSystem: true,
    enabled: true,
    isBusinessApprover: true,
    permissions: emptyPerms({
      organisation: { view: true },
      master_data: { view: true, export: true },
      payments: { view: true, verify: true, approve: true, reject: true, export: true, download: true },
      audit_logs: { view: true },
    }),
    fieldRestrictions: [{ module: 'users', field: 'personalPhone', access: 'masked' }],
    conflictsChecked: true,
  },
];

export function migrateSuperAdminState(saved: SuperAdminState): SuperAdminState {
  const existingCodes = new Set(saved.roles.map((r) => r.code));
  const missingRoles = ENIL_22_ROLES_CATALOG.filter((r) => !existingCodes.has(r.code));
  const normalizedRoles = [...saved.roles.map((r) => ({ ...r, enabled: r.enabled ?? true })), ...missingRoles];
  const migratedOffices = enrichRegionalOffices(saved.regionalOffices);
  return {
    ...saved,
    roles: normalizedRoles,
    zones: enrichZonesList(saved.zones),
    zoneProjects: saved.zoneProjects && saved.zoneProjects.length > 0 ? saved.zoneProjects : SEED_ZONE_PROJECTS,
    districtMappingHistory:
      saved.districtMappingHistory && saved.districtMappingHistory.length > 0
        ? saved.districtMappingHistory
        : SEED_DISTRICT_MAPPING_HISTORY,
    zonePersonnelHistory:
      saved.zonePersonnelHistory && saved.zonePersonnelHistory.length > 0
        ? saved.zonePersonnelHistory
        : SEED_ZONE_PERSONNEL_HISTORY,
    regionalOffices: migratedOffices,
    regionalOfficeMappingHistory:
      saved.regionalOfficeMappingHistory && saved.regionalOfficeMappingHistory.length > 0
        ? saved.regionalOfficeMappingHistory
        : SEED_RO_MAPPING_HISTORY,
    regionalPersonnelHistory:
      saved.regionalPersonnelHistory && saved.regionalPersonnelHistory.length > 0
        ? saved.regionalPersonnelHistory
        : SEED_RO_PERSONNEL_HISTORY,
    districts: attachDistrictOfficeDefaults(
      enrichDistrictsTo26(saved.districts, migratedOffices),
      migratedOffices
    ),
    schools: saved.schools.map((s) => ({ ...s, enabled: s.enabled ?? true })),
    schoolDeltas: saved.schoolDeltas || {},
    customSchools: saved.customSchools || [],
    udiseHistory: saved.udiseHistory && saved.udiseHistory.length > 0 ? saved.udiseHistory : SEED_UDISE_HISTORY,
    udiseAllowDuplicates: saved.udiseAllowDuplicates ?? false,
    contractorProfiles:
      saved.contractorProfiles && saved.contractorProfiles.length > 0 ? saved.contractorProfiles : SEED_CONTRACTORS,
    subcontractorProfiles:
      saved.subcontractorProfiles && saved.subcontractorProfiles.length > 0 ? saved.subcontractorProfiles : SEED_SUBCONTRACTORS,
    vendorProfiles:
      saved.vendorProfiles && saved.vendorProfiles.length > 0 ? saved.vendorProfiles : SEED_VENDORS,
    oemProfiles: saved.oemProfiles && saved.oemProfiles.length > 0 ? saved.oemProfiles : SEED_OEMS,
    departments: enrichDepartmentsList(saved.departments),
    departmentTransfers: saved.departmentTransfers || [],
    designations: enrichDesignationsList(saved.designations),
    designationHistory: saved.designationHistory || [],
    employees: saved.employees && saved.employees.length > 0 ? saved.employees : SEED_EMPLOYEES,
    equipmentCatalog: saved.equipmentCatalog && saved.equipmentCatalog.length > 0 ? saved.equipmentCatalog : SEED_EQUIPMENT_CATALOG,
    materialCatalog: saved.materialCatalog && saved.materialCatalog.length > 0 ? saved.materialCatalog : SEED_MATERIAL_CATALOG,
    boqRecords: saved.boqRecords && saved.boqRecords.length > 0 ? saved.boqRecords : SEED_BOQ_RECORDS,
    bomRecords: saved.bomRecords && saved.bomRecords.length > 0 ? saved.bomRecords : SEED_BOM_RECORDS,
    uomCatalog: saved.uomCatalog && saved.uomCatalog.length > 0 ? saved.uomCatalog : SEED_UOMS,
    financialYears: saved.financialYears && saved.financialYears.length > 0 ? saved.financialYears : SEED_FINANCIAL_YEARS,
    notificationChannels: saved.notificationChannels && saved.notificationChannels.length > 0 ? saved.notificationChannels : SEED_NOTIFICATION_CHANNELS,
    notificationRules: saved.notificationRules && saved.notificationRules.length > 0 ? saved.notificationRules : SEED_NOTIFICATION_RULES,
    notificationHistory: saved.notificationHistory && saved.notificationHistory.length > 0 ? saved.notificationHistory : SEED_NOTIFICATION_HISTORY,
    approvalWorkflows: saved.approvalWorkflows && saved.approvalWorkflows.length > 0 ? saved.approvalWorkflows : SEED_APPROVAL_WORKFLOWS,
    documentTemplatesFull: saved.documentTemplatesFull && saved.documentTemplatesFull.length > 0 ? saved.documentTemplatesFull : SEED_DOCUMENT_TEMPLATES,
    appSettings: saved.appSettings ? { ...DEFAULT_EXTENDED_APP_SETTINGS, ...saved.appSettings } : DEFAULT_EXTENDED_APP_SETTINGS,
    bulkJobs: saved.bulkJobs && saved.bulkJobs.length > 0 ? saved.bulkJobs : SEED_BULK_JOBS,
    recentSearches: saved.recentSearches && saved.recentSearches.length > 0 ? saved.recentSearches : ['WAAREE', 'CHENNAI', 'BOQ', 'EQ-INV-25', 'APEX'],
  };
}

export interface BulkCsvRowPreview {
  rowNum: number;
  empId: string;
  name: string;
  email: string;
  phone: string;
  roleCode: string;
  departmentCode: string;
  zoneCode: string;
  districtCode: string;
  accessExpiry: string;
  status: UserStatus;
  valid: boolean;
  errors: string[];
  resolvedRoleId?: string;
  resolvedDeptId?: string;
  resolvedZoneId?: string;
  resolvedDistrictId?: string;
}

export function validateBulkUserCsv(
  rawText: string,
  existingUsers: SAUser[],
  state: Pick<SuperAdminState, 'roles' | 'departments' | 'zones' | 'districts'>
): BulkCsvRowPreview[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const sep = lines[0].includes('\t') ? '\t' : ',';
  const startIdx = /email/i.test(lines[0]) && /name/i.test(lines[0]) ? 1 : 0;
  const existingEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
  const seenEmails = new Set<string>();

  return lines.slice(startIdx).map((line, i) => {
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    const [empId = '', name = '', email = '', phone = '', roleCode = '', deptCode = '', zoneCode = '', distCode = '', expiry = '2027-12-31', statusRaw = 'pending'] = cols;
    const errors: string[] = [];

    if (!name) errors.push('Missing full name');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Invalid email');
    const lowerEmail = email.toLowerCase();
    if (lowerEmail && existingEmails.has(lowerEmail)) errors.push('Duplicate of existing user');
    if (lowerEmail && seenEmails.has(lowerEmail)) errors.push('Duplicate in uploaded file');
    if (lowerEmail) seenEmails.add(lowerEmail);

    const role = state.roles.find((r) => r.code.toLowerCase() === roleCode.toLowerCase() || r.name.toLowerCase() === roleCode.toLowerCase());
    if (!role) errors.push(`Unknown role "${roleCode || 'blank'}"`);
    else if (role.enabled === false) errors.push(`Role "${role.name}" is disabled`);

    const dept = state.departments.find((d) => d.code.toLowerCase() === deptCode.toLowerCase() || d.name.toLowerCase() === deptCode.toLowerCase());
    const zone = state.zones.find((z) => z.code.toLowerCase() === zoneCode.toLowerCase() || z.name.toLowerCase() === zoneCode.toLowerCase());
    const dist = state.districts.find((d) => d.code.toLowerCase() === distCode.toLowerCase() || d.name.toLowerCase() === distCode.toLowerCase());

    if (expiry && !/^\d{4}-\d{2}-\d{2}$/.test(expiry)) errors.push('Invalid expiry date (use YYYY-MM-DD)');
    const normalizedStatus: UserStatus = ['active', 'inactive', 'suspended', 'pending'].includes(statusRaw.toLowerCase())
      ? (statusRaw.toLowerCase() as UserStatus)
      : 'pending';

    return {
      rowNum: i + 1 + startIdx,
      empId: empId || `ENIL-B${String(i + 1).padStart(3, '0')}`,
      name,
      email,
      phone: phone || '+91 90000 00000',
      roleCode,
      departmentCode: deptCode,
      zoneCode,
      districtCode: distCode,
      accessExpiry: expiry || '2027-12-31',
      status: normalizedStatus,
      valid: errors.length === 0,
      errors,
      resolvedRoleId: role?.id,
      resolvedDeptId: dept?.id || state.departments[0]?.id,
      resolvedZoneId: zone?.id || state.zones[0]?.id,
      resolvedDistrictId: dist?.id || state.districts[0]?.id,
    };
  });
}

export function changeUserAccountStatus(
  user: SAUser,
  nextStatus: UserStatus,
  reason: string,
  actor: string
): { allowed: boolean; error?: string; updated?: SAUser } {
  const cleanReason = reason.trim();
  if (user.isCurrentAdmin && nextStatus !== 'active') {
    return { allowed: false, error: 'You cannot deactivate or suspend your own active Super Administrator account.' };
  }
  if (nextStatus !== user.status && cleanReason.length < 4) {
    return { allowed: false, error: 'A brief reason (minimum 4 characters) is mandatory for account status changes.' };
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return {
    allowed: true,
    updated: {
      ...user,
      status: nextStatus,
      statusReason: cleanReason || user.statusReason,
      statusHistory: [
        {
          id: `sh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          fromStatus: user.status,
          toStatus: nextStatus,
          reason: cleanReason || 'Status confirmed',
          changedBy: actor,
          changedAt: now,
        },
        ...(user.statusHistory || []),
      ],
      activityLog: [
        { id: `al-${Date.now()}`, time: now, action: `Account status changed ${user.status.toUpperCase()} → ${nextStatus.toUpperCase()} (${cleanReason})` },
        ...user.activityLog,
      ],
    },
  };
}

export function checkStoredUserAccessBlocked(
  email: string,
  todayIso = new Date().toISOString().slice(0, 10)
): { blocked: boolean; reason?: string } {
  try {
    if (typeof localStorage === 'undefined') return { blocked: false };
    const raw = localStorage.getItem(SA_STORAGE_KEY);
    if (!raw) return { blocked: false };
    const parsed = JSON.parse(raw) as Partial<SuperAdminState>;
    const found = parsed.users?.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) return { blocked: false };
    if (found.status === 'inactive') {
      return { blocked: true, reason: 'Account is deactivated. Contact the Super Administrator to reactivate.' };
    }
    if (found.status === 'suspended') {
      return { blocked: true, reason: 'Account is temporarily suspended. Contact the Super Administrator.' };
    }
    if (found.status === 'pending') {
      return { blocked: true, reason: 'Account registration is pending activation by the Super Administrator.' };
    }
    if (found.accessExpiry && found.accessExpiry < todayIso) {
      return { blocked: true, reason: `Account access expired on ${found.accessExpiry}. Request an extension.` };
    }
    return { blocked: false };
  } catch {
    return { blocked: false };
  }
}

export function duplicateRole(source: SARole, newName: string, newCode: string, actor: string): SARole {
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return {
    ...source,
    id: `role-${Date.now()}`,
    name: newName.trim(),
    code: newCode.trim().toUpperCase(),
    isSystem: false,
    isCustom: true,
    isFutureRole: false,
    enabled: true,
    createdFromRoleId: source.id,
    permissions: JSON.parse(JSON.stringify(source.permissions)),
    fieldRestrictions: [...source.fieldRestrictions],
    modificationHistory: [
      { id: `rh-${Date.now()}`, time: now, actor, change: `Duplicated from ${source.name} (${source.code})` },
    ],
  };
}

export function computeEffectivePermission(
  role: SARole,
  overrides: UserPermissionOverride[] | undefined,
  module: string,
  action: PermissionAction,
  todayIso = new Date().toISOString().slice(0, 10)
): { allowed: boolean; source: 'policy-blocked' | 'restricted' | 'temporary' | 'additional' | 'role-default' } {
  // Hard universal blocks always win
  if (module === 'audit_logs' && ['create', 'edit', 'delete'].includes(action)) {
    return { allowed: false, source: 'policy-blocked' };
  }
  const businessMods = new Set([
    'payments',
    'technical_designs',
    'quality_clearance',
    'commissioning',
    'govt_acceptance',
    'maintenance_closure',
  ]);
  if (role.code === 'SUPER_ADMIN' && action === 'approve' && businessMods.has(module)) {
    return { allowed: false, source: 'policy-blocked' };
  }

  const relevant = (overrides || []).filter((o) => {
    if (o.module !== module || o.action !== action) return false;
    if (o.grantType === 'temporary' && o.expiresAt && o.expiresAt < todayIso) return false;
    return true;
  });

  if (relevant.some((o) => o.grantType === 'restricted')) return { allowed: false, source: 'restricted' };
  if (relevant.some((o) => o.grantType === 'temporary')) return { allowed: true, source: 'temporary' };
  if (relevant.some((o) => o.grantType === 'additional')) return { allowed: true, source: 'additional' };
  return { allowed: !!role.permissions[module]?.[action], source: 'role-default' };
}

export function transferUserOrgUnit(
  user: SAUser,
  next: { zoneIds: string[]; districtIds: string[]; schoolIds: string[]; projects: string[]; departmentId?: string; designationId?: string },
  reason: string,
  actor: string
): { allowed: boolean; error?: string; updated?: SAUser } {
  if (reason.trim().length < 4) {
    return { allowed: false, error: 'Please provide a transfer reason (minimum 4 characters).' };
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const fromScope = `Z:${user.zoneIds.join('/')} D:${user.districtIds.join('/')} S:${user.schoolIds.join('/')}`;
  const toScope = `Z:${next.zoneIds.join('/')} D:${next.districtIds.join('/')} S:${next.schoolIds.join('/')}`;
  return {
    allowed: true,
    updated: {
      ...user,
      zoneIds: next.zoneIds,
      districtIds: next.districtIds,
      schoolIds: next.schoolIds,
      projects: next.projects,
      departmentId: next.departmentId || user.departmentId,
      designationId: next.designationId || user.designationId,
      orgHistory: [
        { id: `oh-${Date.now()}`, time: now, fromScope, toScope, reason: reason.trim(), actor },
        ...(user.orgHistory || []),
      ],
    },
  };
}

export function computeUamDashboardMetrics(state: SuperAdminState) {
  const active = state.users.filter((u) => u.status === 'active').length;
  const inactive = state.users.filter((u) => u.status === 'inactive').length;
  const suspended = state.users.filter((u) => u.status === 'suspended').length;
  const pending = state.users.filter((u) => u.status === 'pending').length;
  const customRoles = state.roles.filter((r) => r.isCustom).length;
  const pendingRequests = state.accessRequests.filter((r) => r.status === 'pending').length;
  const recentPermissionChanges = state.auditLogs.filter((l) => l.category === 'permission_change').slice(0, 5);

  const byRegion = state.zones.map((z) => ({
    id: z.id,
    name: z.name,
    count: state.users.filter((u) => u.zoneIds.includes(z.id) || u.zoneIds.includes('ALL')).length,
  }));

  const byDistrict = state.districts.map((d) => ({
    id: d.id,
    name: d.name,
    count: state.users.filter((u) => u.districtIds.includes(d.id) || u.districtIds.includes('ALL')).length,
  }));

  return {
    totalUsers: state.users.length,
    active,
    inactive,
    suspended,
    pending,
    totalRoles: state.roles.length,
    customRoles,
    pendingRequests,
    recentPermissionChanges,
    byRegion,
    byDistrict,
  };
}

export function sortAndFilterUamUsers(
  users: SAUser[],
  opts: {
    search?: string;
    status?: string;
    roleId?: string;
    zoneId?: string;
    districtId?: string;
    departmentId?: string;
    sortBy?: 'name' | 'empId' | 'status' | 'accessExpiry' | 'lastLogin';
    sortDir?: 'asc' | 'desc';
  }
): SAUser[] {
  const q = (opts.search || '').trim().toLowerCase();
  const filtered = users.filter((u) => {
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.empId.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q);
    const matchStatus = !opts.status || opts.status === 'all' || u.status === opts.status;
    const matchRole = !opts.roleId || opts.roleId === 'all' || u.roleId === opts.roleId;
    const matchZone = !opts.zoneId || opts.zoneId === 'all' || u.zoneIds.includes(opts.zoneId) || u.zoneIds.includes('ALL');
    const matchDist = !opts.districtId || opts.districtId === 'all' || u.districtIds.includes(opts.districtId) || u.districtIds.includes('ALL');
    const matchDept = !opts.departmentId || opts.departmentId === 'all' || u.departmentId === opts.departmentId;
    return matchQ && matchStatus && matchRole && matchZone && matchDist && matchDept;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const key = opts.sortBy || 'name';
  return [...filtered].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? '')) * dir);
}
