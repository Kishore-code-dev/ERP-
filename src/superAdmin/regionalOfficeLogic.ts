import {
  Department,
  Designation,
  District,
  EmployeeRecord,
  RegionalOffice,
  RegionalOfficeMappingHistoryEntry,
  RegionalOfficeType,
  RegionalPersonnelHistoryEntry,
  School,
  Zone,
  ZoneProjectRecord,
} from './types';

export const REGIONAL_OFFICE_TYPES: RegionalOfficeType[] = [
  'Main Regional Hub',
  'Sub-Regional Office',
  'Satellite Operations Desk',
  'Zonal Nodal Office',
];

export const DEFAULT_UTILITIES_OPTIONS = [
  'High-Speed Fiber',
  'Backup Diesel Generator',
  'Rooftop Solar Backup',
  'CCTV & Biometric Access',
  'Fire Suppression System',
  'Drinking Water & Pantry',
  'EV Charging Bay',
  'Conference Video System',
] as const;

export const SEED_REGIONAL_OFFICES: RegionalOffice[] = [
  {
    id: 'ro-chn',
    code: 'RO-CHN-01',
    officeNumber: 'ENIL-RO-2022-001',
    name: 'Chennai Metropolitan Regional Office',
    zoneId: 'z-north',
    description:
      'Primary northern regional operations hub coordinating Chennai school rooftop installations, DISCOM approvals, QA audits, and warranty servicing.',
    officeType: 'Main Regional Hub',
    establishedDate: '2022-05-15',
    enabled: true,
    address: 'Plot 24, SIDCO Industrial Estate, Guindy',
    state: 'Tamil Nadu',
    districtName: 'Chennai',
    city: 'Chennai',
    pinCode: '600032',
    latitude: 13.0067,
    longitude: 80.2206,
    email: 'ro.chennai@enilsolar.org',
    primaryPhone: '+91 44 2815 4410',
    altPhone: '+91 98402 33410',
    landline: '044-28154400',
    emergencyContactName: 'Karthik Subramanian',
    emergencyContactPhone: '+91 98402 33499',
    regionalManagerId: 'emp-2',
    regionalManagerName: 'Karthik Subramanian',
    assistantManagerId: 'emp-7',
    assistantManagerName: 'Harini Natarajan',
    departmentId: 'dep-ops',
    designationId: 'dg-rm',
    reportingAuthority: 'Aishvarya S — Platform Governance',
    assignedEmployeeIds: ['emp-2', 'emp-3', 'emp-7', 'emp-8', 'emp-9'],
    districtIds: ['dt-chn'],
    projectIds: ['zp-1'],
    facilities: {
      buildingName: 'ENIL Solar Tower — Block B',
      ownershipStatus: 'Owned',
      areaSqFt: 6800,
      capacitySeats: 52,
      workstations: 44,
      meetingRooms: 4,
      utilities: [
        'High-Speed Fiber',
        'Backup Diesel Generator',
        'Rooftop Solar Backup',
        'CCTV & Biometric Access',
        'Fire Suppression System',
        'Conference Video System',
      ],
      landlordOrOwner: 'ENIL Solar Infrastructure Pvt. Ltd.',
      equipment: [
        { id: 'eq-1', name: 'Dell Precision Workstations', category: 'IT Equipment', quantity: 28, condition: 'Operational', serialOrTag: 'IT-CHN-WS' },
        { id: 'eq-2', name: 'SCADA Telemetry Wall Screens (65")', category: 'IT Equipment', quantity: 3, condition: 'Operational', serialOrTag: 'IT-CHN-TV' },
        { id: 'eq-3', name: 'Thermal Inspection Drone Kits', category: 'Office Asset', quantity: 2, condition: 'Operational', serialOrTag: 'AS-CHN-DRN' },
        { id: 'eq-4', name: 'APC Smart-UPS 10kVA', category: 'Office Asset', quantity: 2, condition: 'Under Maintenance', serialOrTag: 'AS-CHN-UPS' },
      ],
      photos: [
        { id: 'ph-1', caption: 'Guindy Hub Main Reception & Operations Floor', addedAt: '2026-10-12' },
        { id: 'ph-2', caption: 'Rooftop Solar Monitoring Command Wall', addedAt: '2026-11-04' },
      ],
      documents: [
        { id: 'od-1', name: 'RO_CHN_Ownership_Deed_2022.pdf', docType: 'Ownership Deed', uploadedAt: '2022-05-15', sizeLabel: '2.4 MB' },
        { id: 'od-2', name: 'RO_CHN_Fire_Safety_NOC_2026.pdf', docType: 'Compliance Certificate', uploadedAt: '2026-04-02', sizeLabel: '840 KB' },
        { id: 'od-3', name: 'RO_CHN_Floor_Plan_Rev3.pdf', docType: 'Floor Plan', uploadedAt: '2025-11-18', sizeLabel: '1.3 MB' },
      ],
      maintenanceRecords: [
        {
          id: 'fm-1',
          date: '2026-12-10',
          category: 'HVAC',
          description: 'Quarterly VRF chiller filter service across floors 2 & 3',
          vendor: 'CoolTech Facilities Pvt Ltd',
          costInr: 18500,
          status: 'Completed',
        },
        {
          id: 'fm-2',
          date: '2027-01-08',
          category: 'Electrical',
          description: 'UPS battery bank load test & earthing audit',
          vendor: 'Sri Sai Electrical Works',
          costInr: 12000,
          status: 'Scheduled',
        },
      ],
    },
    finance: {
      budgetInr: 4800000,
      invoicedInr: 4120000,
      pendingVerificationInr: 340000,
      paidInr: 3780000,
      pendingApprovals: 2,
    },
    createdAt: '2022-05-15',
    updatedAt: '2026-12-28',
    activityLog: [
      { id: 'roa-1', time: '2026-12-28 10:30', actor: 'Aishvarya S', action: 'Verified facility safety NOC and Q4 expense summary' },
      { id: 'roa-2', time: '2026-08-14 11:30', actor: 'Aishvarya S', action: 'Mapped Karthik Subramanian as Regional Manager' },
    ],
  },
  {
    id: 'ro-vlr',
    code: 'RO-VLR-02',
    officeNumber: 'ENIL-RO-2024-002',
    name: 'Vellore Sub-Regional Operations Office',
    zoneId: 'z-north',
    description:
      'Dedicated secondary office inside Chennai & North Zone covering Vellore, Ranipet, and inland educational districts for faster field response.',
    officeType: 'Sub-Regional Office',
    establishedDate: '2024-02-01',
    enabled: true,
    address: '12, Katpadi Main Road, Gandhi Nagar',
    state: 'Tamil Nadu',
    districtName: 'Vellore',
    city: 'Vellore',
    pinCode: '632006',
    latitude: 12.9165,
    longitude: 79.1325,
    email: 'ro.vellore@enilsolar.org',
    primaryPhone: '+91 416 224 7810',
    altPhone: '+91 98407 22114',
    landline: '0416-2247811',
    emergencyContactName: 'Senthil Kumar',
    emergencyContactPhone: '+91 98407 22199',
    regionalManagerId: 'emp-7',
    regionalManagerName: 'Harini Natarajan',
    departmentId: 'dep-ops',
    designationId: 'dg-dm',
    reportingAuthority: 'Karthik Subramanian — RO-CHN-01',
    assignedEmployeeIds: ['emp-7', 'emp-9'],
    districtIds: ['dt-vlr'],
    projectIds: ['zp-2'],
    facilities: {
      buildingName: 'Sri Lakshmi Arcade — 2nd Floor',
      ownershipStatus: 'Rented',
      areaSqFt: 2200,
      capacitySeats: 18,
      workstations: 14,
      meetingRooms: 1,
      utilities: ['High-Speed Fiber', 'CCTV & Biometric Access', 'Drinking Water & Pantry'],
      leaseExpiryDate: '2028-01-31',
      landlordOrOwner: 'R. Muruganandam Estates',
      equipment: [
        { id: 'eq-5', name: 'HP ProBook Field Laptops', category: 'IT Equipment', quantity: 8, condition: 'Operational', serialOrTag: 'IT-VLR-LP' },
        { id: 'eq-6', name: 'Solar I-V Curve Tracer Kit', category: 'Office Asset', quantity: 1, condition: 'Operational', serialOrTag: 'AS-VLR-IV' },
      ],
      photos: [{ id: 'ph-3', caption: 'Vellore Field Dispatch Desk', addedAt: '2026-06-15' }],
      documents: [
        { id: 'od-4', name: 'RO_VLR_Lease_Agreement_2024.pdf', docType: 'Lease Agreement', uploadedAt: '2024-02-01', sizeLabel: '1.8 MB' },
      ],
      maintenanceRecords: [
        {
          id: 'fm-3',
          date: '2026-12-02',
          category: 'Networking',
          description: 'Dual-WAN failover router installation for field uploads',
          vendor: 'NetCore Telecom',
          costInr: 9200,
          status: 'Completed',
        },
      ],
    },
    finance: {
      budgetInr: 1850000,
      invoicedInr: 1420000,
      pendingVerificationInr: 210000,
      paidInr: 1210000,
      pendingApprovals: 1,
    },
    createdAt: '2024-02-01',
    updatedAt: '2026-12-26',
    activityLog: [
      { id: 'roa-3', time: '2026-12-26 15:10', actor: 'Aishvarya S', action: 'Assigned Vellore district expansion oversight (ENIL-TN-P1B)' },
    ],
  },
  {
    id: 'ro-mdu',
    code: 'RO-MDU-01',
    officeNumber: 'ENIL-RO-2022-003',
    name: 'Madurai & Southern Regional Office',
    zoneId: 'z-south',
    description:
      'Southern regional command office managing Madurai school clusters, preventive O&M schedules, steel fabrication liaison, and spare dispatch.',
    officeType: 'Main Regional Hub',
    establishedDate: '2022-06-05',
    enabled: true,
    address: '18, Lake View Road, KK Nagar',
    state: 'Tamil Nadu',
    districtName: 'Madurai',
    city: 'Madurai',
    pinCode: '625020',
    latitude: 9.9252,
    longitude: 78.1198,
    email: 'ro.madurai@enilsolar.org',
    primaryPhone: '+91 452 258 9910',
    altPhone: '+91 98405 66712',
    landline: '0452-2589900',
    emergencyContactName: 'Meenakshi Sundaram',
    emergencyContactPhone: '+91 98405 66799',
    regionalManagerName: 'Meenakshi Sundaram',
    assistantManagerId: 'emp-5',
    assistantManagerName: 'Praveen Kumar',
    departmentId: 'dep-ops',
    designationId: 'dg-rm',
    reportingAuthority: 'Aishvarya S — Platform Governance',
    assignedEmployeeIds: ['emp-3', 'emp-5', 'emp-8', 'emp-10'],
    districtIds: ['dt-mdu'],
    projectIds: ['zp-3'],
    facilities: {
      buildingName: 'Pandian Tech Park — Wing A',
      ownershipStatus: 'Rented',
      areaSqFt: 4500,
      capacitySeats: 34,
      workstations: 28,
      meetingRooms: 2,
      utilities: [
        'High-Speed Fiber',
        'Backup Diesel Generator',
        'Rooftop Solar Backup',
        'CCTV & Biometric Access',
        'Drinking Water & Pantry',
      ],
      leaseExpiryDate: '2029-05-31',
      landlordOrOwner: 'Pandian Infra Holdings',
      equipment: [
        { id: 'eq-7', name: 'Lenovo ThinkCentre Desktops', category: 'IT Equipment', quantity: 18, condition: 'Operational', serialOrTag: 'IT-MDU-DT' },
        { id: 'eq-8', name: 'Fluke Clamp Meters & Earth Testers', category: 'Office Asset', quantity: 6, condition: 'Operational', serialOrTag: 'AS-MDU-MT' },
      ],
      photos: [{ id: 'ph-4', caption: 'Madurai KK Nagar Regional Office Exterior', addedAt: '2026-08-22' }],
      documents: [
        { id: 'od-5', name: 'RO_MDU_Lease_Renewal_2025.pdf', docType: 'Lease Agreement', uploadedAt: '2025-05-20', sizeLabel: '2.1 MB' },
        { id: 'od-6', name: 'RO_MDU_Asset_Insurance_2026.pdf', docType: 'Insurance', uploadedAt: '2026-03-10', sizeLabel: '640 KB' },
      ],
      maintenanceRecords: [
        {
          id: 'fm-4',
          date: '2026-12-18',
          category: 'Security',
          description: 'Biometric attendance terminal replacement at side gate',
          vendor: 'SafeGrid Systems',
          costInr: 14500,
          status: 'In Progress',
        },
      ],
    },
    finance: {
      budgetInr: 3200000,
      invoicedInr: 2790000,
      pendingVerificationInr: 410000,
      paidInr: 2380000,
      pendingApprovals: 3,
    },
    createdAt: '2022-06-05',
    updatedAt: '2026-12-27',
    activityLog: [
      { id: 'roa-4', time: '2026-12-27 09:50', actor: 'Aishvarya S', action: 'Reviewed Tallakulam maintenance escalations with Madurai hub' },
    ],
  },
  {
    id: 'ro-vzg',
    code: 'RO-VZG-01',
    officeNumber: 'ENIL-RO-2022-004',
    name: 'Visakhapatnam Coastal Andhra Office',
    zoneId: 'z-ap',
    description:
      'State nodal office for Andhra Pradesh overseeing ZPHS rooftop installations, APEPDCL net metering liaison, and coastal maintenance teams.',
    officeType: 'Zonal Nodal Office',
    establishedDate: '2022-09-20',
    enabled: true,
    address: '41, Sector 4, MVP Colony',
    state: 'Andhra Pradesh',
    districtName: 'Visakhapatnam',
    city: 'Visakhapatnam',
    pinCode: '530017',
    latitude: 17.7418,
    longitude: 83.3324,
    email: 'ro.vizag@enilsolar.org',
    primaryPhone: '+91 891 274 6620',
    altPhone: '+91 98480 44120',
    landline: '0891-2746600',
    emergencyContactName: 'Venkata Rao',
    emergencyContactPhone: '+91 98480 44199',
    regionalManagerName: 'Venkata Rao',
    assistantManagerId: 'emp-6',
    assistantManagerName: 'Raghavendra M',
    departmentId: 'dep-ops',
    designationId: 'dg-rm',
    reportingAuthority: 'Aishvarya S — Platform Governance',
    assignedEmployeeIds: ['emp-6'],
    districtIds: ['dt-vzg'],
    projectIds: ['zp-4'],
    facilities: {
      buildingName: 'Bayview Commercial Complex — 3rd Floor',
      ownershipStatus: 'Owned',
      areaSqFt: 3900,
      capacitySeats: 26,
      workstations: 22,
      meetingRooms: 2,
      utilities: [
        'High-Speed Fiber',
        'Backup Diesel Generator',
        'CCTV & Biometric Access',
        'Fire Suppression System',
        'EV Charging Bay',
      ],
      landlordOrOwner: 'ENIL Solar Infrastructure Pvt. Ltd.',
      equipment: [
        { id: 'eq-9', name: 'Rugged Field Tablets (IP67)', category: 'IT Equipment', quantity: 10, condition: 'Operational', serialOrTag: 'IT-VZG-TB' },
        { id: 'eq-10', name: 'Safety Harness & PPE Kits', category: 'Office Asset', quantity: 16, condition: 'Operational', serialOrTag: 'AS-VZG-PPE' },
      ],
      photos: [{ id: 'ph-5', caption: 'Visakhapatnam MVP Colony Conference Suite', addedAt: '2026-09-14' }],
      documents: [
        { id: 'od-7', name: 'RO_VZG_Ownership_Deed_2022.pdf', docType: 'Ownership Deed', uploadedAt: '2022-09-20', sizeLabel: '2.9 MB' },
      ],
      maintenanceRecords: [
        {
          id: 'fm-5',
          date: '2026-11-28',
          category: 'Civil',
          description: 'Anti-corrosion window seal & terrace waterproofing',
          vendor: 'Coastal BuildCare',
          costInr: 26000,
          status: 'Completed',
        },
      ],
    },
    finance: {
      budgetInr: 2950000,
      invoicedInr: 2510000,
      pendingVerificationInr: 190000,
      paidInr: 2320000,
      pendingApprovals: 1,
    },
    createdAt: '2022-09-20',
    updatedAt: '2026-12-25',
    activityLog: [
      { id: 'roa-5', time: '2026-12-25 13:05', actor: 'Aishvarya S', action: 'Confirmed Phase 2 Coastal Andhra commissioning progress' },
    ],
  },
  {
    id: 'ro-cbe',
    code: 'RO-CBE-01',
    officeNumber: 'ENIL-RO-2026-005',
    name: 'Coimbatore Western Operations Desk',
    zoneId: 'z-west',
    description:
      'Newly established satellite desk supporting Phase 3 western Tamil Nadu site surveys and feasibility audits prior to district allocation.',
    officeType: 'Satellite Operations Desk',
    establishedDate: '2026-12-12',
    enabled: true,
    address: '102, Avinashi Road, Peelamedu',
    state: 'Tamil Nadu',
    districtName: 'Coimbatore',
    city: 'Coimbatore',
    pinCode: '641004',
    latitude: 11.0168,
    longitude: 76.9558,
    email: 'ro.coimbatore@enilsolar.org',
    primaryPhone: '+91 422 257 3310',
    landline: '0422-2573300',
    emergencyContactName: 'Facilities Desk',
    emergencyContactPhone: '+91 422 257 3399',
    regionalManagerName: '',
    departmentId: 'dep-eng',
    designationId: 'dg-pm',
    reportingAuthority: 'Aishvarya S — Platform Governance',
    assignedEmployeeIds: [],
    districtIds: [],
    projectIds: ['zp-5'],
    facilities: {
      buildingName: 'Avinashi Business Suites — Unit 402',
      ownershipStatus: 'Rented',
      areaSqFt: 1400,
      capacitySeats: 12,
      workstations: 8,
      meetingRooms: 1,
      utilities: ['High-Speed Fiber', 'Drinking Water & Pantry'],
      leaseExpiryDate: '2027-12-11',
      landlordOrOwner: 'Kovai Workspace LLP',
      equipment: [
        { id: 'eq-11', name: 'Laser Rooftop Measure Kit', category: 'Office Asset', quantity: 2, condition: 'Operational', serialOrTag: 'AS-CBE-LM' },
      ],
      photos: [{ id: 'ph-6', caption: 'Peelamedu Survey Team Desk', addedAt: '2026-12-15' }],
      documents: [
        { id: 'od-8', name: 'RO_CBE_Temp_Lease_2026.pdf', docType: 'Lease Agreement', uploadedAt: '2026-12-12', sizeLabel: '980 KB' },
      ],
      maintenanceRecords: [],
    },
    finance: {
      budgetInr: 950000,
      invoicedInr: 180000,
      pendingVerificationInr: 45000,
      paidInr: 135000,
      pendingApprovals: 1,
    },
    createdAt: '2026-12-12',
    updatedAt: '2026-12-27',
    activityLog: [
      { id: 'roa-6', time: '2026-12-12 11:00', actor: 'Aishvarya S', action: 'Provisioned satellite desk RO-CBE-01 (Regional Manager pending)' },
    ],
  },
];

export const SEED_RO_MAPPING_HISTORY: RegionalOfficeMappingHistoryEntry[] = [
  {
    id: 'romh-1',
    time: '2024-02-01 10:15',
    actor: 'Aishvarya S',
    action: 'District Transferred',
    entityName: 'Vellore (DT-VLR)',
    fromValue: 'Chennai Metropolitan Regional Office (RO-CHN-01)',
    toValue: 'Vellore Sub-Regional Operations Office (RO-VLR-02)',
    reason: 'Enabled closer inland district supervision within ZN-01',
  },
  {
    id: 'romh-2',
    time: '2026-12-12 11:05',
    actor: 'Aishvarya S',
    action: 'Zone Change',
    entityName: 'Coimbatore Western Operations Desk (RO-CBE-01)',
    fromValue: 'Unassigned',
    toValue: 'Coimbatore & West Zone (ZN-04)',
    reason: 'Initial regional office mapping for Western Belt Phase 3',
  },
];

export const SEED_RO_PERSONNEL_HISTORY: RegionalPersonnelHistoryEntry[] = [
  {
    id: 'roph-1',
    time: '2026-08-14 11:30',
    actor: 'Aishvarya S',
    officeId: 'ro-chn',
    officeName: 'Chennai Metropolitan Regional Office',
    personName: 'Karthik Subramanian',
    roleType: 'Regional Manager',
    summary: 'Appointed Regional Manager of RO-CHN-01',
    reason: 'Consolidated northern Tamil Nadu hub leadership',
  },
  {
    id: 'roph-2',
    time: '2026-10-06 09:45',
    actor: 'Aishvarya S',
    officeId: 'ro-vzg',
    officeName: 'Visakhapatnam Coastal Andhra Office',
    personName: 'Raghavendra M',
    roleType: 'Assistant Regional Manager',
    summary: 'Assigned Assistant Regional Manager for Coastal AP site operations',
    reason: 'Supports ZPHS Phase 2 commissioning and O&M response',
  },
];

export function enrichRegionalOffices(existing?: RegionalOffice[]): RegionalOffice[] {
  if (!existing || existing.length === 0) return SEED_REGIONAL_OFFICES;
  return existing.map((ro) => ({
    ...ro,
    enabled: ro.enabled ?? true,
    assignedEmployeeIds: ro.assignedEmployeeIds || [],
    districtIds: ro.districtIds || [],
    projectIds: ro.projectIds || [],
    facilities: {
      buildingName: ro.facilities?.buildingName || 'Regional Office Building',
      ownershipStatus: ro.facilities?.ownershipStatus || 'Rented',
      areaSqFt: ro.facilities?.areaSqFt || 0,
      capacitySeats: ro.facilities?.capacitySeats || 0,
      workstations: ro.facilities?.workstations || 0,
      meetingRooms: ro.facilities?.meetingRooms || 0,
      utilities: ro.facilities?.utilities || [],
      leaseExpiryDate: ro.facilities?.leaseExpiryDate,
      landlordOrOwner: ro.facilities?.landlordOrOwner,
      equipment: ro.facilities?.equipment || [],
      photos: ro.facilities?.photos || [],
      documents: ro.facilities?.documents || [],
      maintenanceRecords: ro.facilities?.maintenanceRecords || [],
    },
    finance: {
      budgetInr: ro.finance?.budgetInr || 0,
      invoicedInr: ro.finance?.invoicedInr || 0,
      pendingVerificationInr: ro.finance?.pendingVerificationInr || 0,
      paidInr: ro.finance?.paidInr || 0,
      pendingApprovals: ro.finance?.pendingApprovals || 0,
    },
    activityLog: ro.activityLog || [],
  }));
}

export function attachDistrictOfficeDefaults(
  districts: District[],
  offices: RegionalOffice[]
): District[] {
  const byDistrict = new Map<string, string>();
  for (const ro of offices) {
    for (const dId of ro.districtIds) {
      byDistrict.set(dId, ro.id);
    }
  }
  return districts.map((d) => ({
    ...d,
    regionalOfficeId: d.regionalOfficeId || byDistrict.get(d.id),
  }));
}

export interface RegionalOfficeMetrics {
  officeId: string;
  districtCount: number;
  schoolCount: number;
  solarPlantCount: number;
  employeeCount: number;
  projectCount: number;
  activeProjectCount: number;
  avgCompletionPct: number;
  maintenanceRequests: number;
  pendingInspections: number;
  hasManager: boolean;
}

export function computeRegionalOfficeMetrics(
  office: RegionalOffice,
  districts: District[],
  schools: School[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[]
): RegionalOfficeMetrics {
  const mappedDistrictIds = new Set(office.districtIds);
  const managedDistricts = districts.filter(
    (d) => mappedDistrictIds.has(d.id) || d.regionalOfficeId === office.id
  );
  const managedDistSet = new Set(managedDistricts.map((d) => d.id));
  const managedSchools = schools.filter((s) => managedDistSet.has(s.districtId));
  const solarPlantCount = managedSchools.reduce(
    (sum, s) => sum + s.buildings.reduce((bSum, b) => bSum + b.solarPlants.length, 0),
    0
  );
  const empSet = new Set(office.assignedEmployeeIds);
  const activeEmps = employees.filter(
    (e) => empSet.has(e.id) && e.status !== 'Resigned' && e.status !== 'Terminated'
  );
  const projSet = new Set(office.projectIds);
  const officeProjects = projects.filter((p) => projSet.has(p.id));
  const activeProjects = officeProjects.filter((p) => p.status !== 'Operational');
  const avgCompletionPct =
    officeProjects.length === 0
      ? 0
      : Math.round(officeProjects.reduce((s, p) => s + p.completionPct, 0) / officeProjects.length);

  return {
    officeId: office.id,
    districtCount: managedDistricts.length,
    schoolCount: managedSchools.length,
    solarPlantCount,
    employeeCount: activeEmps.length,
    projectCount: officeProjects.length,
    activeProjectCount: activeProjects.length,
    avgCompletionPct,
    maintenanceRequests: officeProjects.reduce((s, p) => s + p.maintenanceRequests, 0),
    pendingInspections: officeProjects.reduce((s, p) => s + p.pendingInspections, 0),
    hasManager: Boolean(office.regionalManagerName && office.regionalManagerName.trim().length > 0),
  };
}

export function computeRegionalOfficeDashboard(
  offices: RegionalOffice[],
  districts: District[],
  employees: EmployeeRecord[]
) {
  const activeOffices = offices.filter((o) => o.enabled !== false).length;
  const inactiveOffices = offices.length - activeOffices;
  const zonesCovered = new Set(offices.filter((o) => o.zoneId).map((o) => o.zoneId)).size;
  const uniqueEmpIds = new Set<string>();
  const activeEmpIds = new Set(
    employees.filter((e) => e.status !== 'Resigned' && e.status !== 'Terminated').map((e) => e.id)
  );
  for (const o of offices) {
    for (const id of o.assignedEmployeeIds) {
      if (activeEmpIds.has(id) || employees.length === 0) uniqueEmpIds.add(id);
    }
  }
  const regionalManagersAssigned = offices.filter(
    (o) => o.regionalManagerName && o.regionalManagerName.trim().length > 0
  ).length;
  const officesWithoutManager = offices.length - regionalManagersAssigned;
  const managedDistrictIds = new Set<string>();
  for (const o of offices) {
    for (const dId of o.districtIds) managedDistrictIds.add(dId);
  }
  for (const d of districts) {
    if (d.regionalOfficeId) managedDistrictIds.add(d.id);
  }

  return {
    totalOffices: offices.length,
    activeOffices,
    inactiveOffices,
    zonesCovered,
    totalEmployeesAssigned: uniqueEmpIds.size,
    regionalManagersAssigned,
    officesWithoutManager,
    districtsManaged: managedDistrictIds.size,
  };
}

export function validateRegionalOfficeInput(
  input: {
    name: string;
    code: string;
    officeNumber: string;
    zoneId: string;
    address: string;
    state: string;
    city: string;
    pinCode: string;
    email: string;
    primaryPhone: string;
    latitude?: string;
    longitude?: string;
  },
  existing: RegionalOffice[],
  editingId?: string
): { valid: boolean; error?: string } {
  if (!input.name.trim()) return { valid: false, error: 'Regional office name is required.' };
  if (!input.code.trim()) return { valid: false, error: 'Unique office code is required.' };
  if (!input.officeNumber.trim()) return { valid: false, error: 'Office identification number is required.' };
  if (!input.zoneId.trim()) return { valid: false, error: 'Associated zone is required.' };
  if (!input.address.trim()) return { valid: false, error: 'Office address is required.' };
  if (!input.state.trim()) return { valid: false, error: 'State is required.' };
  if (!input.city.trim()) return { valid: false, error: 'City or town is required.' };
  if (!/^\d{6}$/.test(input.pinCode.trim())) {
    return { valid: false, error: 'Please enter a valid 6-digit PIN code.' };
  }
  if (!input.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return { valid: false, error: 'Please enter a valid official email address.' };
  }
  if (!input.primaryPhone.trim()) return { valid: false, error: 'Primary contact number is required.' };

  if (input.latitude && input.latitude.trim()) {
    const lat = Number(input.latitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      return { valid: false, error: 'Latitude must be between -90 and 90.' };
    }
  }
  if (input.longitude && input.longitude.trim()) {
    const lng = Number(input.longitude);
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      return { valid: false, error: 'Longitude must be between -180 and 180.' };
    }
  }

  const dupCode = existing.find(
    (o) => o.code.toUpperCase() === input.code.trim().toUpperCase() && o.id !== editingId
  );
  if (dupCode) {
    return { valid: false, error: `Office code "${input.code.trim().toUpperCase()}" is already assigned to ${dupCode.name}.` };
  }

  const dupNum = existing.find(
    (o) => o.officeNumber.toUpperCase() === input.officeNumber.trim().toUpperCase() && o.id !== editingId
  );
  if (dupNum) {
    return { valid: false, error: `Office ID "${input.officeNumber.trim().toUpperCase()}" is already assigned to ${dupNum.name}.` };
  }

  return { valid: true };
}

export function canDeactivateRegionalOffice(
  office: RegionalOffice,
  districts: District[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[]
): {
  allowed: boolean;
  dependencies: string[];
  reason?: string;
  districtCount: number;
  employeeCount: number;
  projectCount: number;
} {
  const mappedSet = new Set(office.districtIds);
  const districtCount = districts.filter(
    (d) => d.enabled !== false && (mappedSet.has(d.id) || d.regionalOfficeId === office.id)
  ).length;
  const empSet = new Set(office.assignedEmployeeIds);
  const employeeCount = employees.filter((e) => empSet.has(e.id) && e.status === 'Active').length;
  const projSet = new Set(office.projectIds);
  const projectCount = projects.filter((p) => projSet.has(p.id) && p.status !== 'Operational').length;

  const dependencies: string[] = [];
  if (districtCount > 0) dependencies.push(`${districtCount} active district(s)`);
  if (employeeCount > 0) dependencies.push(`${employeeCount} active assigned employee(s)`);
  if (projectCount > 0) dependencies.push(`${projectCount} ongoing project(s)`);

  if (dependencies.length > 0) {
    return {
      allowed: false,
      dependencies,
      districtCount,
      employeeCount,
      projectCount,
      reason: `Cannot deactivate ${office.name} (${office.code}) while unresolved dependencies exist: ${dependencies.join(', ')}. Reassign them before deactivation.`,
    };
  }

  return {
    allowed: true,
    dependencies: [],
    districtCount: 0,
    employeeCount: 0,
    projectCount: 0,
  };
}

export function filterSortPaginateOffices(
  offices: RegionalOffice[],
  metricsMap: Map<string, RegionalOfficeMetrics>,
  opts: {
    search?: string;
    zoneId?: string;
    status?: 'all' | 'active' | 'inactive';
    managerFilter?: 'all' | 'assigned' | 'unassigned';
    sortBy?: 'code' | 'name' | 'employees' | 'districts' | 'projects' | 'zoneId';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }
) {
  const q = (opts.search || '').trim().toLowerCase();
  const filtered = offices.filter((o) => {
    const matchQ =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.code.toLowerCase().includes(q) ||
      o.officeNumber.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      o.state.toLowerCase().includes(q) ||
      (o.regionalManagerName || '').toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q);
    const matchZone = !opts.zoneId || opts.zoneId === 'all' || o.zoneId === opts.zoneId;
    const isActive = o.enabled !== false;
    const matchStatus =
      !opts.status || opts.status === 'all' || (opts.status === 'active' ? isActive : !isActive);
    const hasMgr = Boolean(o.regionalManagerName && o.regionalManagerName.trim());
    const matchMgr =
      !opts.managerFilter ||
      opts.managerFilter === 'all' ||
      (opts.managerFilter === 'assigned' ? hasMgr : !hasMgr);
    return matchQ && matchZone && matchStatus && matchMgr;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const sortBy = opts.sortBy || 'code';
  const sorted = [...filtered].sort((a, b) => {
    const ma = metricsMap.get(a.id);
    const mb = metricsMap.get(b.id);
    if (sortBy === 'employees') return ((ma?.employeeCount || 0) - (mb?.employeeCount || 0)) * dir;
    if (sortBy === 'districts') return ((ma?.districtCount || 0) - (mb?.districtCount || 0)) * dir;
    if (sortBy === 'projects') return ((ma?.activeProjectCount || 0) - (mb?.activeProjectCount || 0)) * dir;
    return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
  });

  const pageSize = Math.max(1, opts.pageSize || 4);
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(Math.max(1, opts.page || 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    totalItems: sorted.length,
    totalPages,
    currentPage: safePage,
    pageSize,
  };
}

export type RegionalOfficeReportType =
  | 'office_directory'
  | 'zone_distribution'
  | 'employee_distribution'
  | 'district_coverage'
  | 'project_performance'
  | 'office_infrastructure'
  | 'operational_summary';

export function buildRegionalOfficeReportCsv(
  type: RegionalOfficeReportType,
  offices: RegionalOffice[],
  zones: Zone[],
  districts: District[],
  schools: School[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[],
  departments: Department[],
  designations: Designation[],
  filterZoneId?: string
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const targetOffices =
    filterZoneId && filterZoneId !== 'all' ? offices.filter((o) => o.zoneId === filterZoneId) : offices;
  const zoneName = (id: string) => zones.find((z) => z.id === id)?.name || id;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name || id;
  const desigName = (id: string) => designations.find((d) => d.id === id)?.name || id;

  if (type === 'office_directory') {
    const rows = targetOffices.map((o) => {
      const m = computeRegionalOfficeMetrics(o, districts, schools, employees, projects);
      return [
        o.code,
        o.officeNumber,
        o.name,
        zoneName(o.zoneId),
        o.officeType,
        `${o.city}, ${o.state}`,
        o.regionalManagerName || 'Unassigned',
        m.employeeCount,
        m.districtCount,
        o.email,
        o.primaryPhone,
        o.enabled !== false ? 'Active' : 'Inactive',
      ];
    });
    return [
      ['Code', 'Office ID', 'Name', 'Zone', 'Type', 'Location', 'Regional Manager', 'Employees', 'Districts', 'Email', 'Phone', 'Status'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'zone_distribution') {
    const targetZones =
      filterZoneId && filterZoneId !== 'all' ? zones.filter((z) => z.id === filterZoneId) : zones;
    const rows = targetZones.map((z) => {
      const zOffs = targetOffices.filter((o) => o.zoneId === z.id);
      return [
        z.code,
        z.name,
        zOffs.length,
        zOffs.filter((o) => o.enabled !== false).length,
        zOffs.filter((o) => o.regionalManagerName.trim()).length,
        zOffs.reduce((s, o) => s + o.districtIds.length, 0),
        zOffs.reduce((s, o) => s + o.assignedEmployeeIds.length, 0),
      ];
    });
    return [
      ['Zone Code', 'Zone Name', 'Total Offices', 'Active Offices', 'With Manager', 'Districts Mapped', 'Employee Slots'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'employee_distribution') {
    const rows: unknown[][] = [];
    for (const o of targetOffices) {
      for (const eId of o.assignedEmployeeIds) {
        const emp = employees.find((e) => e.id === eId);
        if (emp) {
          rows.push([o.code, o.name, zoneName(o.zoneId), emp.empId, emp.fullName, deptName(emp.departmentId), desigName(emp.designationId), emp.status]);
        }
      }
    }
    return [
      ['Office Code', 'Office Name', 'Zone', 'Emp ID', 'Employee', 'Department', 'Designation', 'Status'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'district_coverage') {
    const rows: unknown[][] = [];
    for (const o of targetOffices) {
      const mapped = districts.filter((d) => o.districtIds.includes(d.id) || d.regionalOfficeId === o.id);
      if (mapped.length === 0) {
        rows.push([o.code, o.name, zoneName(o.zoneId), '—', 'No Districts Mapped', '—', 0]);
      } else {
        for (const d of mapped) {
          rows.push([
            o.code,
            o.name,
            zoneName(o.zoneId),
            d.code,
            d.name,
            d.districtManager || 'Unassigned',
            schools.filter((s) => s.districtId === d.id).length,
          ]);
        }
      }
    }
    return [
      ['Office Code', 'Office Name', 'Zone', 'District Code', 'District Name', 'District Manager', 'Schools'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'project_performance') {
    const rows: unknown[][] = [];
    for (const o of targetOffices) {
      for (const pId of o.projectIds) {
        const p = projects.find((pr) => pr.id === pId);
        if (p) {
          rows.push([
            o.code,
            o.name,
            p.code,
            p.name,
            p.status,
            p.capacityKw,
            `${p.installationProgressPct}%`,
            `${p.completionPct}%`,
            p.contractor,
          ]);
        }
      }
    }
    return [
      ['Office Code', 'Office Name', 'Project Code', 'Project Name', 'Status', 'Capacity (kW)', 'Installation %', 'Completion %', 'Contractor'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'office_infrastructure') {
    const rows = targetOffices.map((o) => [
      o.code,
      o.name,
      o.facilities.buildingName,
      o.facilities.ownershipStatus,
      o.facilities.areaSqFt,
      o.facilities.capacitySeats,
      o.facilities.workstations,
      o.facilities.meetingRooms,
      o.facilities.equipment.length,
      o.facilities.documents.length,
      o.facilities.maintenanceRecords.length,
    ]);
    return [
      ['Code', 'Office', 'Building', 'Ownership', 'Area SqFt', 'Capacity', 'Workstations', 'Meeting Rooms', 'Assets/IT', 'Documents', 'Maintenance Logs'],
      ...rows,
    ]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  const rows = targetOffices.map((o) => {
    const m = computeRegionalOfficeMetrics(o, districts, schools, employees, projects);
    return [
      o.code,
      o.name,
      zoneName(o.zoneId),
      m.districtCount,
      m.schoolCount,
      m.employeeCount,
      m.activeProjectCount,
      `${m.avgCompletionPct}%`,
      m.maintenanceRequests,
      o.finance.pendingApprovals,
      o.finance.budgetInr,
      o.finance.invoicedInr,
      o.finance.paidInr,
    ];
  });
  return [
    ['Code', 'Office', 'Zone', 'Districts', 'Schools', 'Employees', 'Active Projects', 'Avg Progress', 'Maint Tickets', 'Pending Approvals', 'Budget (INR)', 'Invoiced (INR)', 'Paid (INR)'],
    ...rows,
  ]
    .map((r) => r.map(esc).join(','))
    .join('\n');
}
