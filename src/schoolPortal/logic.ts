import { SmPermissionConfig, SmState } from './types';

export const SM_PERM_STORAGE_KEY = 'enil_sm_perms_v1';
export const SM_STATE_STORAGE_KEY = 'enil_sm_state_v1';

/**
 * Intentionally empty initial state — zero default/fake/simulated school or solar data.
 */
export const EMPTY_SM_STATE: SmState = {
  school: {
    schoolName: '',
    schoolId: '',
    regInfo: '',
    address: '',
    district: '',
    region: '',
    adminName: '',
    contactPhone: '',
    contactEmail: '',
    buildings: '',
    projectCode: '',
  },
  plant: {
    plantName: '',
    capacityKw: '',
    installDate: '',
    commissioningDate: '',
    panelDetails: '',
    inverterDetails: '',
    equipmentInfo: '',
    warrantyInfo: '',
    operationalStatus: '',
    iotConnected: false,
  },
  installationStage: {
    sitePrep: 0,
    structure: 0,
    panels: 0,
    inverter: 0,
    wiring: 0,
    testing: 0,
  },
  deliveries: [],
  complaints: [],
  maintenance: [],
  inspections: [],
  handovers: [],
  documents: [],
  notifications: [],
  accountSettings: {
    language: 'en',
    alertsEnabled: true,
  },
  auditTrail: [],
};

export const DEFAULT_SM_PERMISSIONS: SmPermissionConfig = {
  roleCode: 'SCHOOL_ADMIN',
  assignmentType: 'permanent',
  expiryDate: '',
  assignedSchool: '',
  assignedBuildings: [],
  assignedPlants: [],
  actions: {
    view: true,
    create: true,
    edit: false,
    submit: true,
    acknowledge: true,
    approve: false,
    reject: false,
    export: true,
  },
  additional: {
    manageMultipleBuildings: false,
    accessAdditionalPlants: false,
    modifySchoolInfo: false,
    manageAdditionalAdmins: false,
    accessDetailedConsumption: false,
    viewAdditionalTechMonitoring: false,
    approveDeliveryRecords: false,
    approveServiceCompletion: false,
    accessAdditionalDocs: false,
    exportAdditionalReports: false,
    accessAdditionalFinancialInfo: false,
  },
  changeHistory: [],
};

export function loadSmPermissions(): SmPermissionConfig {
  try {
    const raw = localStorage.getItem(SM_PERM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_SM_PERMISSIONS;
}

export function saveSmPermissions(cfg: SmPermissionConfig): void {
  try {
    localStorage.setItem(SM_PERM_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function canModifyTechnicalReading(): { allowed: boolean; error: string } {
  return {
    allowed: false,
    error: 'School Administrators cannot modify original technical readings.',
  };
}

export function acknowledgeHandoverSafely(
  currentGovtStatus: 'Pending Government Acceptance' | 'Accepted' | 'Rejected'
): {
  schoolStatus: 'Acknowledged';
  govtAcceptanceStatus: 'Pending Government Acceptance' | 'Accepted' | 'Rejected';
} {
  // School acknowledgement MUST NEVER automatically represent government acceptance.
  return {
    schoolStatus: 'Acknowledged',
    govtAcceptanceStatus: currentGovtStatus,
  };
}

export function buildSmReportCsv(state: SmState): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['Section', 'Field', 'Value'].join(','),
    ['School', 'School Name', state.school.schoolName].map(esc).join(','),
    ['School', 'School ID', state.school.schoolId].map(esc).join(','),
    ['Plant', 'Plant Name', state.plant.plantName].map(esc).join(','),
    ['Plant', 'Installed Capacity kW', state.plant.capacityKw].map(esc).join(','),
    ['Plant', 'IoT Telemetry Status', state.plant.iotConnected ? 'Connected' : 'No IoT Device Connected'].map(esc).join(','),
    ['Summary', 'Deliveries Recorded', state.deliveries.length].map(esc).join(','),
    ['Summary', 'Complaints Recorded', state.complaints.length].map(esc).join(','),
    ['Summary', 'Maintenance Recorded', state.maintenance.length].map(esc).join(','),
    ['Summary', 'Inspections Recorded', state.inspections.length].map(esc).join(','),
  ];
  return lines.join('\n');
}
