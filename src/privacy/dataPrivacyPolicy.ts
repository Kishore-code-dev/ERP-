export type PortalRoleBadge =
  | 'SA-00'
  | 'GA-01'
  | 'MC-01'
  | 'SC-01'
  | 'RM-01'
  | 'DM-01'
  | 'SM-01'
  | 'WM-01'
  | 'FE-01'
  | 'FL-01';

export type PrivacyDomainId =
  | 'contract_margins'
  | 'supplier_pricing'
  | 'employee_pii'
  | 'expense_claims'
  | 'cross_geo_schools'
  | 'peer_contractors'
  | 'tech_readings_edit'
  | 'solar_iot_live'
  | 'warehouse_ledger'
  | 'fleet_gps_live'
  | 'gov_handover_signoff'
  | 'security_audit_dpdp';

export type PrivacyAccessLevel = 'FULL' | 'SCOPED' | 'REDACTED' | 'DENIED';

export interface PrivacyDomainMeta {
  id: PrivacyDomainId;
  label: string;
  annexureRef: string;
  sensitivity: 'Critical' | 'High' | 'Operational';
  description: string;
}

export interface PrivacyControlConfig {
  maskPersonalPii: boolean;
  hideInternalCostsFromGov: boolean;
  hidePrimaryContractFromSub: boolean;
  hideSupplierRatesFromWarehouse: boolean;
  requireDriverGpsConsent: boolean;
  enforceStrictGeoIsolation: boolean;
  blockSuperAdminBusinessApproval: boolean;
  retentionYears: 3 | 5 | 7;
  lastUpdated: string;
  updatedBy: string;
}

export interface DomainAccessDecision {
  level: PrivacyAccessLevel;
  reason: string;
}

export interface RolePrivacyProfile {
  badge: PortalRoleBadge;
  portalId: string;
  roleTitle: string;
  annexureRef: string;
  scopeSummary: string;
  canSee: string[];
  cannotSee: string[];
  hardLocks: string[];
  matrix: Record<PrivacyDomainId, DomainAccessDecision>;
}

export const PRIVACY_CONFIG_STORAGE_KEY = 'enil_data_privacy_config_v1';
export const PRIVACY_CONFIG_EVENT = 'enil-privacy-config-updated';

export const DEFAULT_PRIVACY_CONFIG: PrivacyControlConfig = {
  maskPersonalPii: true,
  hideInternalCostsFromGov: true,
  hidePrimaryContractFromSub: true,
  hideSupplierRatesFromWarehouse: true,
  requireDriverGpsConsent: true,
  enforceStrictGeoIsolation: true,
  blockSuperAdminBusinessApproval: true,
  retentionYears: 5,
  lastUpdated: '2026-12-29',
  updatedBy: 'Aishvarya S (SA-00)',
};

export const PRIVACY_DOMAINS: PrivacyDomainMeta[] = [
  {
    id: 'contract_margins',
    label: 'Contract Values & Margins',
    annexureRef: 'Pkg K (K.35, K.48)',
    sensitivity: 'Critical',
    description: 'Primary government EPC contract amounts, contractor margins, and internal project budgets.',
  },
  {
    id: 'supplier_pricing',
    label: 'Vendor / Supplier Pricing',
    annexureRef: 'Pkg B & D (B.28, D.05)',
    sensitivity: 'Critical',
    description: 'Confidential OEM purchase order unit prices, negotiated vendor rates, and warehouse financial valuation.',
  },
  {
    id: 'employee_pii',
    label: 'Employee PII & Salaries',
    annexureRef: 'Pkg B & O (B.19, O.33, O.43)',
    sensitivity: 'Critical',
    description: 'Personal mobile numbers, driver licence IDs, payroll/salary details protected under India DPDP Act.',
  },
  {
    id: 'expense_claims',
    label: 'Field Expense Claims',
    annexureRef: 'Pkg K (K.17–K.28)',
    sensitivity: 'High',
    description: 'Employee travel, food, accommodation, fuel, toll claims, receipts, and settlement approvals.',
  },
  {
    id: 'cross_geo_schools',
    label: 'Cross-Zone / District Schools',
    annexureRef: 'Pkg B (B.20–B.26)',
    sensitivity: 'High',
    description: 'Access to schools across all 4 zones & 26 districts (9,500 schools) vs. assigned territory isolation.',
  },
  {
    id: 'peer_contractors',
    label: 'Other Contractors & Quotes',
    annexureRef: 'Pkg B (B.27)',
    sensitivity: 'Critical',
    description: 'Commercial isolation between competing contractors and subcontractors.',
  },
  {
    id: 'tech_readings_edit',
    label: 'Technical Survey / Test Edits',
    annexureRef: 'Pkg C, F, G',
    sensitivity: 'High',
    description: 'Ability to enter/modify rooftop survey dimensions, DC/AC electrical tests, and commissioning readings.',
  },
  {
    id: 'solar_iot_live',
    label: 'Live Solar IoT Telemetry',
    annexureRef: 'Pkg H & I (H.01–I.45)',
    sensitivity: 'Operational',
    description: 'Real-time inverter kW generation, alarm alerts, offline gateway detection, and auto-ticketing.',
  },
  {
    id: 'warehouse_ledger',
    label: 'Warehouse Stock & Serials',
    annexureRef: 'Pkg D (D.01–D.60)',
    sensitivity: 'Operational',
    description: '4 regional warehouse GRNs, BOM reservations, rack/bin locations, and barcode/QR serial ledgers.',
  },
  {
    id: 'fleet_gps_live',
    label: 'Fleet GPS & Driver Routes',
    annexureRef: 'Pkg E (E.01–E.45)',
    sensitivity: 'High',
    description: 'Live Google Maps vehicle coordinates, optimal school delivery routes, driver rosters, and ePODs.',
  },
  {
    id: 'gov_handover_signoff',
    label: 'Gov Handover & Acceptance',
    annexureRef: 'Pkg G (G.45–G.46)',
    sensitivity: 'Critical',
    description: 'Formal statutory authority to approve school handover dossiers and final government acceptance.',
  },
  {
    id: 'security_audit_dpdp',
    label: 'Audit Logs & DPDP Controls',
    annexureRef: 'Pkg O (O.26–O.44)',
    sensitivity: 'Critical',
    description: 'Immutable user activity logs, RBAC permission history, CERT-In incident readiness, and retention policy.',
  },
];

export const ROLE_BADGE_ORDER: PortalRoleBadge[] = [
  'SA-00',
  'GA-01',
  'MC-01',
  'SC-01',
  'RM-01',
  'DM-01',
  'SM-01',
  'WM-01',
  'FE-01',
  'FL-01',
];

export const loadPrivacyConfig = (): PrivacyControlConfig => {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(PRIVACY_CONFIG_STORAGE_KEY);
      if (raw) {
        return {
          ...DEFAULT_PRIVACY_CONFIG,
          ...JSON.parse(raw),
          // Governance invariant: Super Admin can never self-grant business approval authority
          blockSuperAdminBusinessApproval: true,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRIVACY_CONFIG;
};

export const savePrivacyConfig = (config: PrivacyControlConfig): void => {
  const safeConfig: PrivacyControlConfig = {
    ...config,
    blockSuperAdminBusinessApproval: true,
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PRIVACY_CONFIG_STORAGE_KEY, JSON.stringify(safeConfig));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PRIVACY_CONFIG_EVENT, { detail: safeConfig }));
    }
  } catch {
    // ignore storage errors
  }
};

export const getRolePrivacyProfile = (
  badge: PortalRoleBadge,
  config: PrivacyControlConfig = DEFAULT_PRIVACY_CONFIG
): RolePrivacyProfile => {
  const geoLevel: PrivacyAccessLevel = config.enforceStrictGeoIsolation ? 'SCOPED' : 'FULL';

  switch (badge) {
    case 'SA-00':
      return {
        badge: 'SA-00',
        portalId: 'super-admin',
        roleTitle: 'Super Administrator',
        annexureRef: 'B.02 / O.01–O.44',
        scopeSummary: 'Platform governance, RBAC, master data (4 zones, 26 districts, 9,500 schools) & DPDP privacy controls',
        canSee: [
          'All 10 portals, user accounts, RBAC matrix & master data',
          'Immutable audit trails, login security & DPDP retention settings',
          'Cross-zone operational progress & system integration health',
        ],
        cannotSee: [
          'Cannot approve commercial invoices, expense claims, or contractor bills',
          'Cannot sign off Government handover or final project acceptance',
          'Cannot self-approve privilege escalations',
        ],
        hardLocks: [
          'Zero Business/Financial Approval Authority (Segregation of Duties)',
          'Immutable Audit Log (Read-only, tamper-proof)',
        ],
        matrix: {
          contract_margins: { level: 'REDACTED', reason: 'Admin sees summary budget metrics only; no invoice approval rights' },
          supplier_pricing: { level: 'REDACTED', reason: 'Master vendor directory visible; commercial negotiation locked' },
          employee_pii: {
            level: config.maskPersonalPii ? 'REDACTED' : 'FULL',
            reason: config.maskPersonalPii ? 'DPDP PII masking active on personal IDs/phones' : 'Full HR master access',
          },
          expense_claims: { level: 'REDACTED', reason: 'Audit view only; Super Admin blocked from approving expense payouts' },
          cross_geo_schools: { level: 'FULL', reason: 'Manages 4 zones, 26 districts, and 9,500 school master records' },
          peer_contractors: { level: 'FULL', reason: 'Onboards contractors & subcontractors in Master Registry' },
          tech_readings_edit: { level: 'DENIED', reason: 'Technical field readings must come from certified Field Engineers' },
          solar_iot_live: { level: 'FULL', reason: 'Monitors platform-wide IoT gateway health & SLA escalations' },
          warehouse_ledger: { level: 'FULL', reason: 'Monitors all 4 regional warehouses for system integrity' },
          fleet_gps_live: { level: 'FULL', reason: 'Platform oversight of fleet & route integrations' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Reserved strictly for Government Authority (GA-01)' },
          security_audit_dpdp: { level: 'FULL', reason: 'Primary owner of Package O security, RBAC & DPDP controls' },
        },
      };

    case 'GA-01':
      return {
        badge: 'GA-01',
        portalId: 'gov-authority',
        roleTitle: 'Government Authority',
        annexureRef: 'B.03 / G.45–G.46',
        scopeSummary: 'Assigned Zone/District inspection proof, progress verification, handover & final acceptance',
        canSee: [
          'Zone → District → School survey, installation, commissioning & proof dossier',
          'Assigned nodal/field officer names & roles for accountability',
          'Live solar generation KPIs, inspection reports & acceptance certificates',
        ],
        cannotSee: [
          'Internal contractor costs, profit margins & vendor unit rates',
          'Employee salaries, personal mobile numbers & internal expense claims',
          'Unassigned districts outside official government jurisdiction',
        ],
        hardLocks: [
          'Read-only on technical readings & procurement (no field tampering)',
          'Approved handovers & acceptances permanently locked in audit history',
        ],
        matrix: {
          contract_margins: {
            level: config.hideInternalCostsFromGov ? 'DENIED' : 'REDACTED',
            reason: config.hideInternalCostsFromGov
              ? 'Internal EPC costs & margins strictly hidden from Government view'
              : 'Summary cost view granted by Super Admin override',
          },
          supplier_pricing: { level: 'DENIED', reason: 'Private contractor-to-vendor commercial pricing is confidential' },
          employee_pii: {
            level: 'REDACTED',
            reason: 'Officer name & designation shown for accountability; phone/salary masked (DPDP O.43)',
          },
          expense_claims: { level: 'DENIED', reason: 'Internal EPC staff travel/food/fuel claims are private' },
          cross_geo_schools: { level: geoLevel, reason: 'Scoped to assigned Government Authority zones & districts only' },
          peer_contractors: { level: 'SCOPED', reason: 'Sees assigned contractor delivery performance only, never private rates' },
          tech_readings_edit: { level: 'DENIED', reason: 'View-only technical verification; cannot alter field meter/test readings' },
          solar_iot_live: { level: geoLevel, reason: 'Live generation & plant uptime for assigned government schools' },
          warehouse_ledger: { level: 'DENIED', reason: 'Private contractor warehouse stock ledger not exposed to Gov portal' },
          fleet_gps_live: { level: 'REDACTED', reason: 'Sees school delivery ePOD proof only; raw driver GPS is private' },
          gov_handover_signoff: { level: 'FULL', reason: 'Primary statutory authority for Handover & Final Acceptance' },
          security_audit_dpdp: { level: 'SCOPED', reason: 'Own inspection & approval audit trail only' },
        },
      };

    case 'MC-01':
      return {
        badge: 'MC-01',
        portalId: 'main-contractor',
        roleTitle: 'Main Contractor (EPC)',
        annexureRef: 'B.04 / Pkg C–K',
        scopeSummary: 'Assigned EPC contract execution, subcontractor allocation, QA, procurement & milestone billing',
        canSee: [
          'Assigned schools across awarded zones/districts & subcontractor work orders',
          'Own BOM material requests, installation progress, QA & milestone invoices',
          'Own team attendance, productivity & commercial billing eligibility',
        ],
        cannotSee: [
          'Other competing Main Contractors’ contracts, rates, or districts',
          'Government Authority internal approval overrides or Super Admin RBAC',
          'Unassigned schools outside awarded EPC work order',
        ],
        hardLocks: [
          'Cannot approve own government handover or final acceptance',
          'Duplicate invoice & billing milestone guard active',
        ],
        matrix: {
          contract_margins: { level: 'SCOPED', reason: 'Own EPC work order contract value & milestone billing only' },
          supplier_pricing: { level: 'SCOPED', reason: 'Own procurement POs & vendor quotes only' },
          employee_pii: {
            level: config.maskPersonalPii ? 'REDACTED' : 'SCOPED',
            reason: 'Own EPC staff profiles; personal IDs masked per DPDP policy',
          },
          expense_claims: { level: 'SCOPED', reason: 'Own EPC crew expense review & submission' },
          cross_geo_schools: { level: geoLevel, reason: 'Restricted to schools awarded under Main Contractor WO' },
          peer_contractors: { level: 'DENIED', reason: 'Cannot view rival Main Contractors’ sites or pricing' },
          tech_readings_edit: { level: 'SCOPED', reason: 'Can review & submit QA; raw readings verified by Field Engineers' },
          solar_iot_live: { level: geoLevel, reason: 'Commissioned plant telemetry for own EPC schools' },
          warehouse_ledger: { level: 'SCOPED', reason: 'Material requisitions & dispatch status for assigned projects' },
          fleet_gps_live: { level: 'SCOPED', reason: 'In-transit delivery tracking for own school sites' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Can submit handover dossier; only GA-01 can sign off' },
          security_audit_dpdp: { level: 'SCOPED', reason: 'Own portal submission & QA activity logs only' },
        },
      };

    case 'SC-01':
      return {
        badge: 'SC-01',
        portalId: 'subcontractor',
        roleTitle: 'Subcontractor',
        annexureRef: 'B.05 / Pkg F',
        scopeSummary: 'Assigned site installation tasks, own workforce crew, photo evidence & sub-work-order bills',
        canSee: [
          'Assigned school installation checklists, rework tickets & site material requests',
          'Own crew roster (fitters, electricians, helpers) & own sub-work-order invoices',
          'Supervisor QA feedback on own submitted tasks',
        ],
        cannotSee: [
          'Main Contractor’s primary government contract value & profit margins',
          'Other subcontractors’ pricing, teams, or assigned schools',
          'Warehouse financial valuation, employee salaries, or state-wide MIS',
        ],
        hardLocks: [
          'Cannot approve own work submissions or release own invoices',
          'Commercial firewall hides primary EPC tender rates',
        ],
        matrix: {
          contract_margins: {
            level: config.hidePrimaryContractFromSub ? 'DENIED' : 'REDACTED',
            reason: config.hidePrimaryContractFromSub
              ? 'Primary government EPC contract value & margins strictly hidden from Subcontractors'
              : 'Sub-contract summary only',
          },
          supplier_pricing: { level: 'DENIED', reason: 'OEM & vendor procurement prices hidden from Subcontractors' },
          employee_pii: { level: 'SCOPED', reason: 'Own subcontractor crew roster only; zero access to EPC/Gov staff' },
          expense_claims: { level: 'SCOPED', reason: 'Own site work bills & sub-work-order claims only' },
          cross_geo_schools: { level: 'SCOPED', reason: 'Strictly assigned sub-work-order schools only' },
          peer_contractors: { level: 'DENIED', reason: 'Strict commercial isolation from other subcontractors' },
          tech_readings_edit: { level: 'SCOPED', reason: 'Installation checklists & evidence upload on assigned sites only' },
          solar_iot_live: { level: 'DENIED', reason: 'Post-handover state solar telemetry not exposed to Subcontractors' },
          warehouse_ledger: { level: 'DENIED', reason: 'Can submit material requests only; cannot browse warehouse stock' },
          fleet_gps_live: { level: 'DENIED', reason: 'Sees site delivery ETA only; cannot track entire fleet' },
          gov_handover_signoff: { level: 'DENIED', reason: 'No government handover or acceptance authority' },
          security_audit_dpdp: { level: 'DENIED', reason: 'System-wide audit logs restricted to Super Admin' },
        },
      };

    case 'RM-01':
      return {
        badge: 'RM-01',
        portalId: 'regional-manager',
        roleTitle: 'Regional Manager',
        annexureRef: 'B.06 / Pkg K & L',
        scopeSummary: 'Assigned Zone(s) operations, district oversight, cost verification & duplicate-bill screening',
        canSee: [
          'All districts, schools & contractors inside assigned Zone(s)',
          'Regional labour, spare-parts & project expense verification vs budget',
          'Duplicate-bill detection & zone-level SLA/commissioning progress',
        ],
        cannotSee: [
          'Other Zones’ financial budgets, contractor bills, or school pipelines',
          'Super Admin security controls & platform-wide RBAC edits',
          'Unscoped state treasury overrides',
        ],
        hardLocks: [
          'Zone-boundary isolation (cannot view unassigned Zones)',
          'No self-approval on regional expense verifications',
        ],
        matrix: {
          contract_margins: { level: 'SCOPED', reason: 'Assigned Zone budget vs actuals & bill verification only' },
          supplier_pricing: { level: 'SCOPED', reason: 'Zone-level spare parts & material cost verification' },
          employee_pii: {
            level: config.maskPersonalPii ? 'REDACTED' : 'SCOPED',
            reason: 'Zone workforce directory with DPDP PII masking on sensitive IDs',
          },
          expense_claims: { level: 'SCOPED', reason: 'Verifies and approves assigned Zone field expense claims (no self-approval)' },
          cross_geo_schools: { level: geoLevel, reason: 'Strictly locked to assigned Zone(s) out of 4 zones' },
          peer_contractors: { level: 'SCOPED', reason: 'Contractors operating inside assigned Zone(s) only' },
          tech_readings_edit: { level: 'DENIED', reason: 'Verifies progress; cannot alter raw field engineer electrical readings' },
          solar_iot_live: { level: geoLevel, reason: 'Zone-level solar generation & offline device summary' },
          warehouse_ledger: { level: 'SCOPED', reason: 'Regional hub stock availability for assigned Zone' },
          fleet_gps_live: { level: 'SCOPED', reason: 'Zone delivery status & route delays' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Tracks handover readiness; formal approval rests with GA-01' },
          security_audit_dpdp: { level: 'SCOPED', reason: 'Regional financial verification & approval trail only' },
        },
      };

    case 'DM-01':
      return {
        badge: 'DM-01',
        portalId: 'district-manager',
        roleTitle: 'District Manager',
        annexureRef: 'B.07 / Pkg C, F, J',
        scopeSummary: 'Assigned District(s) execution across 26 districts: schools, surveys, field teams & escalation',
        canSee: [
          'Assigned district schools, survey schedules, installation stages & tickets',
          'Field engineers & local subcontractors assigned to their district',
          'District delivery timelines & pending site issues',
        ],
        cannotSee: [
          'Other districts’ school records, teams, or progress data',
          'Primary state EPC contract margins, corporate finance, or payroll',
          'Warehouse supplier purchase prices & commercial invoices',
        ],
        hardLocks: [
          'District-level geographic isolation (1 of 26 districts)',
          'Zero access to state contract pricing or salaries',
        ],
        matrix: {
          contract_margins: { level: 'DENIED', reason: 'District operations role has zero access to contract margins' },
          supplier_pricing: { level: 'DENIED', reason: 'Vendor pricing hidden from District execution teams' },
          employee_pii: { level: 'REDACTED', reason: 'District team roster only; personal IDs & salaries strictly masked' },
          expense_claims: { level: 'SCOPED', reason: 'District team field claim first-level verification only' },
          cross_geo_schools: { level: geoLevel, reason: 'Strictly locked to assigned District(s) out of 26 districts' },
          peer_contractors: { level: 'SCOPED', reason: 'Execution status of district contractors only; zero commercial pricing' },
          tech_readings_edit: { level: 'DENIED', reason: 'Reviews site completion; raw meter readings stay Field Engineer owned' },
          solar_iot_live: { level: geoLevel, reason: 'District-level live solar monitoring & fault tickets' },
          warehouse_ledger: { level: 'REDACTED', reason: 'Sees material allocation status for district schools only' },
          fleet_gps_live: { level: 'SCOPED', reason: 'Delivery ETA for schools in assigned district' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Prepares district readiness; GA-01 performs legal sign-off' },
          security_audit_dpdp: { level: 'DENIED', reason: 'Platform security logs restricted to Super Admin' },
        },
      };

    case 'SM-01':
      return {
        badge: 'SM-01',
        portalId: 'school-management',
        roleTitle: 'School Administrator',
        annexureRef: 'B.08 / G.44 / H.63',
        scopeSummary: 'Single-school portal for Headmaster / School Admin: own rooftop solar plant, ePOD & maintenance',
        canSee: [
          'Own school solar plant status, daily generation & electricity savings',
          'Own school delivery acknowledgment, training record & handover docs',
          'Ability to log breakdown/cleaning requests for own school',
        ],
        cannotSee: [
          'Any other school’s records, district dashboards, or state rankings',
          'Contractor costs, vendor rates, employee salaries, or expense claims',
          'Warehouse inventory, fleet GPS tracking, or other contractors',
        ],
        hardLocks: [
          'Strict Single-School Isolation (1 of 9,500 schools)',
          'Cannot edit technical readings; school acknowledgment never auto-grants Gov acceptance',
        ],
        matrix: {
          contract_margins: { level: 'DENIED', reason: 'Zero commercial or contract cost visibility for School Admins' },
          supplier_pricing: { level: 'DENIED', reason: 'Equipment purchase prices strictly confidential' },
          employee_pii: { level: 'DENIED', reason: 'No access to contractor/government employee directories or PII' },
          expense_claims: { level: 'DENIED', reason: 'Internal EPC field expenses completely blocked' },
          cross_geo_schools: { level: 'SCOPED', reason: 'Hard-locked to own single school UDISE record only' },
          peer_contractors: { level: 'DENIED', reason: 'Sees assigned service engineer name only during scheduled visit' },
          tech_readings_edit: { level: 'DENIED', reason: 'School Admins cannot modify inverter/commissioning technical readings' },
          solar_iot_live: { level: 'SCOPED', reason: 'Own school solar generation & uptime dashboard only' },
          warehouse_ledger: { level: 'DENIED', reason: 'Zero access to regional warehouse stock' },
          fleet_gps_live: { level: 'DENIED', reason: 'Sees own school delivery window only; zero fleet tracking access' },
          gov_handover_signoff: { level: 'REDACTED', reason: 'School acknowledgment recorded separately; never auto-grants GA-01 acceptance' },
          security_audit_dpdp: { level: 'DENIED', reason: 'No platform audit log access' },
        },
      };

    case 'WM-01':
      return {
        badge: 'WM-01',
        portalId: 'warehouse-management',
        roleTitle: 'Warehouse Manager',
        annexureRef: 'B.09 / Pkg D (D.01–D.60)',
        scopeSummary: 'Assigned Regional Warehouse(s): GRN inward, QR/serial stock ledger, BOM reservation & dispatch',
        canSee: [
          'Assigned regional warehouse stock, racks/bins, GRNs & serial/QR scans',
          'Approved school BOM material issue requests, gate passes & returns',
          'Stock shortage alerts, quarantine/damaged stock & physical reconciliation',
        ],
        cannotSee: [
          'Confidential supplier unit pricing & financial stock valuation (unless granted)',
          'Government contract values, contractor invoices, or employee payroll',
          'Other regional warehouses (unless multi-warehouse permission is enabled)',
        ],
        hardLocks: [
          'No self-approval on stock adjustments',
          'Cannot issue materials without linked approved request or above available stock',
        ],
        matrix: {
          contract_margins: { level: 'DENIED', reason: 'Zero access to EPC project contract values or billing' },
          supplier_pricing: {
            level: config.hideSupplierRatesFromWarehouse ? 'DENIED' : 'SCOPED',
            reason: config.hideSupplierRatesFromWarehouse
              ? 'Confidential supplier unit rates & financial valuation masked from Warehouse ops'
              : 'Warehouse stock valuation enabled by Super Admin',
          },
          employee_pii: { level: 'DENIED', reason: 'No access to HR records or field staff salaries' },
          expense_claims: { level: 'DENIED', reason: 'Commercial travel/expense claims blocked' },
          cross_geo_schools: { level: 'REDACTED', reason: 'Sees school delivery codes & BOM quantities only' },
          peer_contractors: { level: 'DENIED', reason: 'Contractor commercial details hidden' },
          tech_readings_edit: { level: 'DENIED', reason: 'Warehouse staff cannot alter site survey/commissioning data' },
          solar_iot_live: { level: 'DENIED', reason: 'IoT generation monitoring outside warehouse scope' },
          warehouse_ledger: { level: geoLevel, reason: 'Assigned regional warehouse GRN, bin, serial & dispatch control' },
          fleet_gps_live: { level: 'SCOPED', reason: 'Outbound gate pass & vehicle loading dispatch coordination' },
          gov_handover_signoff: { level: 'DENIED', reason: 'No government handover approval authority' },
          security_audit_dpdp: { level: 'SCOPED', reason: 'Own warehouse stock movement & adjustment audit trail' },
        },
      };

    case 'FE-01':
      return {
        badge: 'FE-01',
        portalId: 'field-engineer',
        roleTitle: 'Field Engineer',
        annexureRef: 'B.10 / Pkg C, F, G, K',
        scopeSummary: 'Assigned school surveys, GPS check-in, installation checklists, commissioning tests & own claims',
        canSee: [
          'Assigned schools, daily survey/installation targets & geo-tagged checklists',
          'Own GPS attendance, timesheets & personal field expense claim status',
          'Assigned breakdown/PM service tickets & spare part requests',
        ],
        cannotSee: [
          'Unassigned schools, other engineers’ salaries, or other staff expense claims',
          'Project budgets, EPC contract values, vendor pricing, or billing invoices',
          'Platform RBAC settings, warehouse stock valuation, or state-wide finance',
        ],
        hardLocks: [
          'Task-Locked Scope (assigned schools & tickets only)',
          'Own expense claims only; cannot self-approve claims or QA checklists',
        ],
        matrix: {
          contract_margins: { level: 'DENIED', reason: 'Field Engineers have zero access to project contract values or finance' },
          supplier_pricing: { level: 'DENIED', reason: 'Vendor pricing completely hidden from field personnel' },
          employee_pii: { level: 'SCOPED', reason: 'Own profile & GPS attendance only; zero access to peer PII' },
          expense_claims: { level: 'SCOPED', reason: 'Can submit & track own travel/food/fuel claims only (no self-approval)' },
          cross_geo_schools: { level: 'SCOPED', reason: 'Strictly assigned schools & work orders only' },
          peer_contractors: { level: 'DENIED', reason: 'Zero commercial contractor visibility' },
          tech_readings_edit: { level: 'SCOPED', reason: 'Authorized to capture survey, installation & commissioning test records on assigned sites' },
          solar_iot_live: { level: 'SCOPED', reason: 'Live verification telemetry for assigned commissioning/service schools' },
          warehouse_ledger: { level: 'DENIED', reason: 'Can request spares only; cannot inspect warehouse ledger' },
          fleet_gps_live: { level: 'DENIED', reason: 'No fleet-wide vehicle tracking access' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Uploads commissioning evidence; GA-01 performs legal sign-off' },
          security_audit_dpdp: { level: 'DENIED', reason: 'Security & admin logs restricted to Super Admin' },
        },
      };

    case 'FL-01':
      return {
        badge: 'FL-01',
        portalId: 'fleet-portal',
        roleTitle: 'Fleet & Route Controller',
        annexureRef: 'Pkg E & K (E.01–E.45, K.07–K.28)',
        scopeSummary: 'Driver registry, vehicle fleet compliance, live Google Maps route optimization, ePOD & field attendance',
        canSee: [
          'Driver roster, licence/RC/insurance expiry alerts & vehicle payload capacity',
          'Live Google Maps multi-stop school routing, traffic ETA & delivery ePODs',
          'Trip fuel/toll expenses, driver GPS consent status & assigned field officer roster',
        ],
        cannotSee: [
          'Government EPC contract values, profit margins, or contractor billing invoices',
          'Vendor equipment purchase prices or school academic/financial records',
          'Government handover approvals, IoT inverter telemetry, or Super Admin RBAC',
        ],
        hardLocks: [
          'Driver Live GPS Consent gate (revocable consent required before tracking)',
          'Trip closure blocked until ePOD & exception checks clear; no commercial margin access',
        ],
        matrix: {
          contract_margins: { level: 'DENIED', reason: 'Fleet & Route Controller cannot view EPC contract values or billing' },
          supplier_pricing: { level: 'DENIED', reason: 'Equipment supplier pricing hidden; only trip fuel/toll costs visible' },
          employee_pii: {
            level: config.maskPersonalPii ? 'REDACTED' : 'SCOPED',
            reason: config.maskPersonalPii
              ? 'Driver licences & phones masked per DPDP Act (O.43); full roster for dispatch only'
              : 'Driver & field officer dispatch contact roster',
          },
          expense_claims: { level: 'SCOPED', reason: 'Trip fuel, toll, parking & driver field claims only (no self-approval)' },
          cross_geo_schools: { level: 'REDACTED', reason: 'School GPS coordinates & delivery POCs only; zero academic/cost data' },
          peer_contractors: { level: 'DENIED', reason: 'Transporter master only; no EPC contractor commercial pricing' },
          tech_readings_edit: { level: 'DENIED', reason: 'Zero edit access to solar survey or electrical commissioning readings' },
          solar_iot_live: { level: 'DENIED', reason: 'Solar generation telemetry outside fleet logistics scope' },
          warehouse_ledger: { level: 'REDACTED', reason: 'Sees outbound dispatch challans & load weight only; no stock valuation' },
          fleet_gps_live: { level: 'FULL', reason: 'Primary owner of Google Maps routing, vehicle telemetry & driver dispatch' },
          gov_handover_signoff: { level: 'DENIED', reason: 'Captures delivery ePOD only; no government handover approval authority' },
          security_audit_dpdp: { level: 'SCOPED', reason: 'Driver GPS consent log & trip dispatch audit history only' },
        },
      };
  }
};

export const getEffectiveAccess = (
  badge: PortalRoleBadge,
  domainId: PrivacyDomainId,
  config: PrivacyControlConfig = DEFAULT_PRIVACY_CONFIG
): DomainAccessDecision => {
  return getRolePrivacyProfile(badge, config).matrix[domainId];
};

export const maskPhoneNumber = (phone: string, shouldMask: boolean): string => {
  if (!shouldMask) return phone;
  const trimmed = phone.trim();
  if (trimmed.length < 7) return '••••••';
  const prefix = trimmed.slice(0, Math.min(6, trimmed.length - 3));
  const suffix = trimmed.slice(-3);
  return `${prefix}••• ••${suffix}`;
};

export const maskLicenseNumber = (licence: string, shouldMask: boolean): string => {
  if (!shouldMask) return licence;
  const trimmed = licence.trim();
  if (trimmed.length < 6) return '••••••';
  return `${trimmed.slice(0, 4)}-••••-${trimmed.slice(-4)}`;
};

export const maskCurrencyINR = (amount: number, allowed: boolean): string => {
  if (!allowed) return '₹ •••••• (Restricted)';
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const buildPrivacyMatrixCsv = (config: PrivacyControlConfig = DEFAULT_PRIVACY_CONFIG): string => {
  const header = [
    'Data Privacy Domain',
    'Annexure Ref',
    'Sensitivity',
    ...ROLE_BADGE_ORDER.map((b) => `${b} (${getRolePrivacyProfile(b, config).roleTitle})`),
  ];

  const rows = PRIVACY_DOMAINS.map((domain) => {
    const cells = ROLE_BADGE_ORDER.map((badge) => {
      const decision = getEffectiveAccess(badge, domain.id, config);
      return `"${decision.level} — ${decision.reason.replace(/"/g, '""')}"`;
    });
    return [
      `"${domain.label}"`,
      `"${domain.annexureRef}"`,
      domain.sensitivity,
      ...cells,
    ].join(',');
  });

  return [header.map((h) => `"${h}"`).join(','), ...rows].join('\n');
};
