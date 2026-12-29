import {
  Department,
  Designation,
  District,
  DistrictMappingHistoryEntry,
  EmployeeRecord,
  School,
  Zone,
  ZonePersonnelHistoryEntry,
  ZoneProjectRecord,
} from './types';

export const INITIAL_FOUR_ZONES: Zone[] = [
  {
    id: 'z-north',
    code: 'ZN-01',
    zoneNumber: 'ENIL-ZID-01',
    name: 'Chennai & North Zone',
    state: 'Tamil Nadu',
    description: 'Covers metropolitan Chennai schools, Tiruvallur, Kancheepuram and Vellore educational clusters.',
    coverage: 'Chennai, Vellore, Tiruvallur, Kancheepuram, Ranipet',
    headquarters: 'Guindy Regional Hub, Chennai',
    address: 'Plot 24, SIDCO Industrial Estate, Guindy, Chennai 600032',
    contactEmail: 'north.zone@enilsolar.org',
    contactPhone: '+91 44 2815 4410',
    regionalManager: 'Karthik Subramanian',
    regionalManagerId: 'emp-2',
    createdAt: '2022-05-10',
    updatedAt: '2026-12-28',
    enabled: true,
    activityLog: [
      { id: 'za-1', time: '2026-12-28 11:00', actor: 'Aishvarya S', action: 'Verified district mapping and contact directory for ZN-01' },
      { id: 'za-2', time: '2026-08-14 11:25', actor: 'Aishvarya S', action: 'Assigned Karthik Subramanian as Regional Manager' },
    ],
  },
  {
    id: 'z-south',
    code: 'ZN-02',
    zoneNumber: 'ENIL-ZID-02',
    name: 'Madurai & South Zone',
    state: 'Tamil Nadu',
    description: 'Manages southern Tamil Nadu school solar deployments, O&M dispatch and grid liaison.',
    coverage: 'Madurai, Tirunelveli, Thoothukudi, Ramanathapuram, Dindigul',
    headquarters: 'KK Nagar Regional Office, Madurai',
    address: '18, Lake View Road, KK Nagar, Madurai 625020',
    contactEmail: 'south.zone@enilsolar.org',
    contactPhone: '+91 452 258 9910',
    regionalManager: 'Meenakshi Sundaram',
    createdAt: '2022-06-01',
    updatedAt: '2026-12-24',
    enabled: true,
    activityLog: [
      { id: 'za-3', time: '2026-12-24 14:10', actor: 'Aishvarya S', action: 'Confirmed Tallakulam maintenance coordination with Apex Solar EPC' },
    ],
  },
  {
    id: 'z-ap',
    code: 'ZN-03',
    zoneNumber: 'ENIL-ZID-03',
    name: 'Coastal Andhra Zone',
    state: 'Andhra Pradesh',
    description: 'Oversees coastal Andhra Pradesh ZPHS rooftop solar installations and DISCOM net metering.',
    coverage: 'Visakhapatnam, Vizianagaram, Srikakulam, Kakinada, East Godavari',
    headquarters: 'MVP Colony Regional Hub, Visakhapatnam',
    address: '41, Sector 4, MVP Colony, Visakhapatnam 530017',
    contactEmail: 'coastal.ap@enilsolar.org',
    contactPhone: '+91 891 274 6620',
    regionalManager: 'Venkata Rao',
    createdAt: '2022-09-15',
    updatedAt: '2026-12-20',
    enabled: true,
    activityLog: [
      { id: 'za-4', time: '2026-12-20 09:40', actor: 'Aishvarya S', action: 'Mapped Visakhapatnam cluster under Phase 2 rollout' },
    ],
  },
  {
    id: 'z-west',
    code: 'ZN-04',
    zoneNumber: 'ENIL-ZID-04',
    name: 'Coimbatore & West Zone',
    state: 'Tamil Nadu',
    description: 'Newly provisioned western region covering Coimbatore, Salem, Erode and Tiruppur school clusters.',
    coverage: 'Coimbatore, Salem, Erode, Tiruppur, Nilgiris',
    headquarters: 'Peelamedu Operations Desk, Coimbatore',
    address: '102, Avinashi Road, Peelamedu, Coimbatore 641004',
    contactEmail: 'west.zone@enilsolar.org',
    contactPhone: '+91 422 257 3310',
    regionalManager: '',
    createdAt: '2026-12-10',
    updatedAt: '2026-12-27',
    enabled: true,
    activityLog: [
      { id: 'za-5', time: '2026-12-10 10:00', actor: 'Aishvarya S', action: 'Provisioned 4th ENIL Zone (Regional Manager assignment pending)' },
    ],
  },
];

export const SEED_ZONE_PROJECTS: ZoneProjectRecord[] = [
  {
    id: 'zp-1',
    code: 'ENIL-TN-P1A',
    name: 'North TN Phase 1 Rooftop Rollout',
    zoneId: 'z-north',
    districtIds: ['dt-chn'],
    schoolIds: ['sch-101'],
    capacityKw: 45,
    status: 'Operational',
    surveyCompletionPct: 100,
    installationProgressPct: 100,
    commissioningProgressPct: 100,
    completionPct: 96,
    operationalPlants: 2,
    pendingInstallations: 0,
    maintenanceRequests: 1,
    pendingInspections: 0,
    contractor: 'Apex Solar EPC Pvt Ltd',
    subcontractor: 'Madurai Steel Fabricators',
    targetDate: '2026-03-31',
    updatedAt: '2026-12-28',
  },
  {
    id: 'zp-2',
    code: 'ENIL-TN-P1B',
    name: 'Vellore Girls HSS Solar Expansion',
    zoneId: 'z-north',
    districtIds: ['dt-vlr'],
    schoolIds: ['sch-102'],
    capacityKw: 30,
    status: 'Commissioning',
    surveyCompletionPct: 100,
    installationProgressPct: 92,
    commissioningProgressPct: 68,
    completionPct: 79,
    operationalPlants: 0,
    pendingInstallations: 1,
    maintenanceRequests: 0,
    pendingInspections: 2,
    contractor: 'Apex Solar EPC Pvt Ltd',
    subcontractor: 'Sri Sai Electrical Works',
    targetDate: '2027-01-31',
    updatedAt: '2026-12-26',
  },
  {
    id: 'zp-3',
    code: 'ENIL-TN-P1C',
    name: 'Madurai Cluster Commissioning & O&M',
    zoneId: 'z-south',
    districtIds: ['dt-mdu'],
    schoolIds: ['sch-201'],
    capacityKw: 40,
    status: 'Maintenance',
    surveyCompletionPct: 100,
    installationProgressPct: 100,
    commissioningProgressPct: 85,
    completionPct: 88,
    operationalPlants: 0,
    pendingInstallations: 0,
    maintenanceRequests: 3,
    pendingInspections: 1,
    contractor: 'Apex Solar EPC Pvt Ltd',
    subcontractor: 'Madurai Steel Fabricators',
    targetDate: '2027-02-15',
    updatedAt: '2026-12-27',
  },
  {
    id: 'zp-4',
    code: 'ENIL-AP-P2',
    name: 'Coastal Andhra ZPHS Solar Mission',
    zoneId: 'z-ap',
    districtIds: ['dt-vzg'],
    schoolIds: ['sch-301'],
    capacityKw: 50,
    status: 'Operational',
    surveyCompletionPct: 100,
    installationProgressPct: 95,
    commissioningProgressPct: 90,
    completionPct: 93,
    operationalPlants: 1,
    pendingInstallations: 0,
    maintenanceRequests: 1,
    pendingInspections: 1,
    contractor: 'Coastal Renewables LLP',
    subcontractor: 'Sri Sai Electrical Works',
    targetDate: '2027-01-20',
    updatedAt: '2026-12-25',
  },
  {
    id: 'zp-5',
    code: 'ENIL-TN-P3W',
    name: 'Western Belt Feasibility & Site Survey',
    zoneId: 'z-west',
    districtIds: [],
    schoolIds: [],
    capacityKw: 60,
    status: 'Survey',
    surveyCompletionPct: 45,
    installationProgressPct: 10,
    commissioningProgressPct: 0,
    completionPct: 22,
    operationalPlants: 0,
    pendingInstallations: 4,
    maintenanceRequests: 0,
    pendingInspections: 3,
    contractor: 'Apex Solar EPC Pvt Ltd',
    subcontractor: 'Unassigned',
    targetDate: '2027-06-30',
    updatedAt: '2026-12-22',
  },
];

export const SEED_DISTRICT_MAPPING_HISTORY: DistrictMappingHistoryEntry[] = [
  {
    id: 'dmh-1',
    time: '2026-08-15 10:20',
    actor: 'Aishvarya S',
    districtId: 'dt-vlr',
    districtName: 'Vellore',
    action: 'District Mapped',
    fromValue: 'Unassigned',
    toValue: 'Chennai & North Zone (ZN-01)',
    reason: 'Initial four-zone geographical alignment',
  },
  {
    id: 'dmh-2',
    time: '2026-09-02 14:40',
    actor: 'Aishvarya S',
    districtId: 'dt-mdu',
    districtName: 'Madurai',
    action: 'Manager Assigned',
    fromValue: 'Vacant',
    toValue: 'Anitha Raj',
    reason: 'Appointed District Manager for southern cluster oversight',
  },
];

export const SEED_ZONE_PERSONNEL_HISTORY: ZonePersonnelHistoryEntry[] = [
  {
    id: 'zph-1',
    time: '2026-08-14 11:25',
    actor: 'Aishvarya S',
    zoneId: 'z-north',
    zoneName: 'Chennai & North Zone',
    personName: 'Karthik Subramanian',
    roleType: 'Regional Manager',
    summary: 'Assigned as Regional Manager for ZN-01',
    reason: 'Promoted to lead northern Tamil Nadu deployment',
  },
  {
    id: 'zph-2',
    time: '2026-10-05 16:00',
    actor: 'Aishvarya S',
    zoneId: 'z-ap',
    zoneName: 'Coastal Andhra Zone',
    personName: 'Raghavendra M',
    roleType: 'Employee Transfer',
    summary: 'Mapped Field Maintenance Engineer to ZN-03',
    reason: 'Discom inspection & O&M coverage in Visakhapatnam',
  },
];

export function enrichZonesList(existing: Zone[]): Zone[] {
  const defaultsById = new Map(INITIAL_FOUR_ZONES.map((z) => [z.id, z]));
  const enriched: Zone[] = existing.map((z) => {
    const def = defaultsById.get(z.id);
    return {
      ...(def || {}),
      ...z,
      zoneNumber: z.zoneNumber || def?.zoneNumber || `ENIL-ZID-${z.code.replace(/\D/g, '') || '00'}`,
      description: z.description || def?.description || '',
      coverage: z.coverage || def?.coverage || z.state,
      headquarters: z.headquarters || def?.headquarters || '',
      address: z.address || def?.address || '',
      contactEmail: z.contactEmail || def?.contactEmail || '',
      contactPhone: z.contactPhone || def?.contactPhone || '',
      createdAt: z.createdAt || def?.createdAt || '2026-01-01',
      updatedAt: z.updatedAt || def?.updatedAt || '2026-12-28',
      enabled: z.enabled ?? true,
      activityLog: z.activityLog && z.activityLog.length > 0 ? z.activityLog : def?.activityLog || [],
    };
  });

  // Ensure all 4 standard zones exist during migration from legacy 3-zone saves
  if (enriched.length < 4) {
    const seenIds = new Set(enriched.map((z) => z.id));
    const seenCodes = new Set(enriched.map((z) => z.code.toUpperCase()));
    for (const def of INITIAL_FOUR_ZONES) {
      if (!seenIds.has(def.id) && !seenCodes.has(def.code.toUpperCase())) {
        enriched.push(def);
      }
    }
  }
  return enriched;
}

export interface ZoneMetrics {
  zoneId: string;
  districtCount: number;
  schoolCount: number;
  buildingCount: number;
  solarPlantCount: number;
  operationalPlantCount: number;
  employeeCount: number;
  activeProjectCount: number;
  totalProjectCount: number;
  surveyCompletionPct: number;
  installationProgressPct: number;
  commissioningProgressPct: number;
  completionPct: number;
  maintenanceRequests: number;
  pendingInspections: number;
  pendingInstallations: number;
  hasRegionalManager: boolean;
}

export function computeZoneMetrics(
  zone: Zone,
  districts: District[],
  schools: School[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[]
): ZoneMetrics {
  const zDistricts = districts.filter((d) => d.zoneId === zone.id);
  const zSchools = schools.filter((s) => s.zoneId === zone.id);
  const buildingCount = zSchools.reduce((sum, s) => sum + s.buildings.length, 0);
  const allPlants = zSchools.flatMap((s) => s.buildings.flatMap((b) => b.solarPlants));
  const zEmployees = employees.filter(
    (e) => e.status !== 'Resigned' && e.status !== 'Terminated' && (e.zoneIds.includes('ALL') || e.zoneIds.includes(zone.id))
  );
  const zProjects = projects.filter((p) => p.zoneId === zone.id);
  const activeProjects = zProjects.filter((p) => p.status !== 'Operational');

  const avg = (fn: (p: ZoneProjectRecord) => number) =>
    zProjects.length === 0 ? 0 : Math.round(zProjects.reduce((sum, p) => sum + fn(p), 0) / zProjects.length);

  return {
    zoneId: zone.id,
    districtCount: zDistricts.length,
    schoolCount: zSchools.length,
    buildingCount,
    solarPlantCount: allPlants.length,
    operationalPlantCount: allPlants.filter((p) => p.status === 'Operational').length,
    employeeCount: zEmployees.length,
    activeProjectCount: activeProjects.length,
    totalProjectCount: zProjects.length,
    surveyCompletionPct: avg((p) => p.surveyCompletionPct),
    installationProgressPct: avg((p) => p.installationProgressPct),
    commissioningProgressPct: avg((p) => p.commissioningProgressPct),
    completionPct: avg((p) => p.completionPct),
    maintenanceRequests: zProjects.reduce((sum, p) => sum + p.maintenanceRequests, 0),
    pendingInspections: zProjects.reduce((sum, p) => sum + p.pendingInspections, 0),
    pendingInstallations: zProjects.reduce((sum, p) => sum + p.pendingInstallations, 0),
    hasRegionalManager: Boolean(zone.regionalManager && zone.regionalManager.trim().length > 0),
  };
}

export function computeZoneDashboard(
  zones: Zone[],
  districts: District[],
  schools: School[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[]
) {
  const activeZones = zones.filter((z) => z.enabled !== false).length;
  const inactiveZones = zones.length - activeZones;
  const totalSolarPlants = schools.reduce(
    (sum, s) => sum + s.buildings.reduce((bSum, b) => bSum + b.solarPlants.length, 0),
    0
  );
  const totalEmployeesAssigned = employees.filter(
    (e) => e.status !== 'Resigned' && e.status !== 'Terminated' && e.zoneIds.length > 0
  ).length;
  const totalOngoingProjects = projects.filter((p) => p.status !== 'Operational').length;
  const zonesWithoutRegionalManager = zones.filter((z) => !z.regionalManager || !z.regionalManager.trim()).length;

  return {
    totalZones: zones.length,
    activeZones,
    inactiveZones,
    totalDistricts: districts.length,
    totalSchools: schools.length,
    totalSolarPlants,
    totalEmployeesAssigned,
    totalOngoingProjects,
    zonesWithoutRegionalManager,
  };
}

export function validateZoneInput(
  input: {
    name: string;
    code: string;
    zoneNumber?: string;
    state: string;
    contactEmail?: string;
  },
  existing: Zone[],
  editingId?: string
): { valid: boolean; error?: string; extraZoneWarning?: boolean } {
  if (!input.name.trim()) return { valid: false, error: 'Zone name is required.' };
  if (!input.code.trim()) return { valid: false, error: 'Unique zone code is required.' };
  if (!input.state.trim()) return { valid: false, error: 'State / primary region is required.' };

  if (input.contactEmail && input.contactEmail.trim() && !input.contactEmail.includes('@')) {
    return { valid: false, error: 'Please enter a valid contact email address.' };
  }

  const dupCode = existing.find((z) => z.code.toUpperCase() === input.code.trim().toUpperCase() && z.id !== editingId);
  if (dupCode) {
    return { valid: false, error: `Zone code "${input.code.trim().toUpperCase()}" is already assigned to ${dupCode.name}.` };
  }

  if (input.zoneNumber && input.zoneNumber.trim()) {
    const dupNum = existing.find(
      (z) => (z.zoneNumber || '').toUpperCase() === input.zoneNumber!.trim().toUpperCase() && z.id !== editingId
    );
    if (dupNum) {
      return { valid: false, error: `Zone ID "${input.zoneNumber.trim().toUpperCase()}" is already used by ${dupNum.name}.` };
    }
  }

  const extraZoneWarning = !editingId && existing.length >= 4;
  return { valid: true, extraZoneWarning };
}

export function canDeactivateZone(
  zone: Zone,
  districts: District[],
  schools: School[],
  employees: EmployeeRecord[],
  projects: ZoneProjectRecord[]
): { allowed: boolean; reason?: string; dependencies: string[] } {
  const deps: string[] = [];
  const dCount = districts.filter((d) => d.zoneId === zone.id && d.enabled !== false).length;
  const sCount = schools.filter((s) => s.zoneId === zone.id && s.enabled !== false).length;
  const eCount = employees.filter(
    (e) => e.status === 'Active' && e.zoneIds.includes(zone.id) && !e.zoneIds.includes('ALL')
  ).length;
  const pCount = projects.filter((p) => p.zoneId === zone.id && p.status !== 'Operational').length;

  if (dCount > 0) deps.push(`${dCount} active district(s)`);
  if (sCount > 0) deps.push(`${sCount} active school(s)`);
  if (eCount > 0) deps.push(`${eCount} directly mapped active employee(s)`);
  if (pCount > 0) deps.push(`${pCount} ongoing project(s)`);

  if (deps.length > 0) {
    return {
      allowed: false,
      dependencies: deps,
      reason: `Cannot deactivate ${zone.name} (${zone.code}) while unresolved dependencies remain: ${deps.join(', ')}. Reassign or resolve them first.`,
    };
  }

  return { allowed: true, dependencies: [] };
}

export function filterSortZones(
  zones: Zone[],
  metricsMap: Map<string, ZoneMetrics>,
  opts: {
    search?: string;
    status?: 'all' | 'active' | 'inactive';
    managerFilter?: 'all' | 'assigned' | 'unassigned';
    sortBy?: 'code' | 'name' | 'districts' | 'schools' | 'plants' | 'employees' | 'projects' | 'completionPct';
    sortDir?: 'asc' | 'desc';
  }
): Zone[] {
  const q = (opts.search || '').trim().toLowerCase();
  const filtered = zones.filter((z) => {
    const matchQ =
      !q ||
      z.name.toLowerCase().includes(q) ||
      z.code.toLowerCase().includes(q) ||
      (z.zoneNumber || '').toLowerCase().includes(q) ||
      z.state.toLowerCase().includes(q) ||
      (z.regionalManager || '').toLowerCase().includes(q) ||
      (z.headquarters || '').toLowerCase().includes(q);
    const isActive = z.enabled !== false;
    const matchStatus =
      !opts.status || opts.status === 'all' || (opts.status === 'active' ? isActive : !isActive);
    const hasMgr = Boolean(z.regionalManager && z.regionalManager.trim());
    const matchMgr =
      !opts.managerFilter ||
      opts.managerFilter === 'all' ||
      (opts.managerFilter === 'assigned' ? hasMgr : !hasMgr);
    return matchQ && matchStatus && matchMgr;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const sortBy = opts.sortBy || 'code';
  return [...filtered].sort((a, b) => {
    const ma = metricsMap.get(a.id);
    const mb = metricsMap.get(b.id);
    if (sortBy === 'districts') return ((ma?.districtCount || 0) - (mb?.districtCount || 0)) * dir;
    if (sortBy === 'schools') return ((ma?.schoolCount || 0) - (mb?.schoolCount || 0)) * dir;
    if (sortBy === 'plants') return ((ma?.solarPlantCount || 0) - (mb?.solarPlantCount || 0)) * dir;
    if (sortBy === 'employees') return ((ma?.employeeCount || 0) - (mb?.employeeCount || 0)) * dir;
    if (sortBy === 'projects') return ((ma?.activeProjectCount || 0) - (mb?.activeProjectCount || 0)) * dir;
    if (sortBy === 'completionPct') return ((ma?.completionPct || 0) - (mb?.completionPct || 0)) * dir;
    return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
  });
}

export type ZoneReportType =
  | 'district_distribution'
  | 'school_distribution'
  | 'employee_distribution'
  | 'project_progress'
  | 'installation_commissioning'
  | 'maintenance_performance'
  | 'contractor_performance'
  | 'zone_comparison';

export function buildZoneReportCsv(
  type: ZoneReportType,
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
  const targetZones = filterZoneId && filterZoneId !== 'all' ? zones.filter((z) => z.id === filterZoneId) : zones;
  const zoneIds = new Set(targetZones.map((z) => z.id));
  const zoneName = (id: string) => zones.find((z) => z.id === id)?.name || id;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name || id;
  const desigName = (id: string) => designations.find((d) => d.id === id)?.name || id;

  if (type === 'district_distribution') {
    const rows = districts
      .filter((d) => zoneIds.has(d.zoneId))
      .map((d) => [
        zoneName(d.zoneId),
        d.code,
        d.name,
        d.districtManager || 'Unassigned',
        schools.filter((s) => s.districtId === d.id).length,
        d.enabled !== false ? 'Active' : 'Inactive',
      ]);
    return [['Zone', 'District Code', 'District Name', 'District Manager', 'Schools', 'Status'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'school_distribution') {
    const rows = schools
      .filter((s) => zoneIds.has(s.zoneId))
      .map((s) => [
        zoneName(s.zoneId),
        districts.find((d) => d.id === s.districtId)?.name || s.districtId,
        s.code,
        s.name,
        s.principal,
        s.buildings.length,
        s.buildings.reduce((sum, b) => sum + b.solarPlants.length, 0),
        s.totalCapacityKw,
      ]);
    return [['Zone', 'District', 'School Code', 'School Name', 'Principal', 'Buildings', 'Solar Plants', 'Capacity (kW)'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'employee_distribution') {
    const rows: unknown[][] = [];
    for (const z of targetZones) {
      const zEmps = employees.filter((e) => e.zoneIds.includes('ALL') || e.zoneIds.includes(z.id));
      for (const e of zEmps) {
        rows.push([z.code, z.name, e.empId, e.fullName, deptName(e.departmentId), desigName(e.designationId), e.status]);
      }
    }
    return [['Zone Code', 'Zone Name', 'Emp ID', 'Employee', 'Department', 'Designation', 'Status'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'project_progress') {
    const rows = projects
      .filter((p) => zoneIds.has(p.zoneId))
      .map((p) => [
        zoneName(p.zoneId),
        p.code,
        p.name,
        p.status,
        p.capacityKw,
        `${p.completionPct}%`,
        p.targetDate,
      ]);
    return [['Zone', 'Project Code', 'Project Name', 'Status', 'Capacity (kW)', 'Completion', 'Target Date'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'installation_commissioning') {
    const rows = projects
      .filter((p) => zoneIds.has(p.zoneId))
      .map((p) => [
        zoneName(p.zoneId),
        p.code,
        `${p.surveyCompletionPct}%`,
        `${p.installationProgressPct}%`,
        `${p.commissioningProgressPct}%`,
        p.operationalPlants,
        p.pendingInstallations,
      ]);
    return [['Zone', 'Project Code', 'Survey %', 'Installation %', 'Commissioning %', 'Operational Plants', 'Pending Installations'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'maintenance_performance') {
    const rows = targetZones.map((z) => {
      const m = computeZoneMetrics(z, districts, schools, employees, projects);
      return [z.code, z.name, m.operationalPlantCount, m.maintenanceRequests, m.pendingInspections, z.regionalManager || 'Unassigned'];
    });
    return [['Zone Code', 'Zone', 'Operational Plants', 'Maintenance Requests', 'Pending Inspections', 'Regional Manager'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  if (type === 'contractor_performance') {
    const rows = projects
      .filter((p) => zoneIds.has(p.zoneId))
      .map((p) => [
        zoneName(p.zoneId),
        p.contractor,
        p.subcontractor,
        p.code,
        `${p.installationProgressPct}%`,
        `${p.completionPct}%`,
        p.pendingInspections,
      ]);
    return [['Zone', 'Main Contractor', 'Subcontractor', 'Project', 'Install Progress', 'Overall Completion', 'Pending Inspections'], ...rows]
      .map((r) => r.map(esc).join(','))
      .join('\n');
  }

  const rows = targetZones.map((z) => {
    const m = computeZoneMetrics(z, districts, schools, employees, projects);
    return [
      z.code,
      z.name,
      z.enabled !== false ? 'Active' : 'Inactive',
      z.regionalManager || 'Unassigned',
      m.districtCount,
      m.schoolCount,
      m.solarPlantCount,
      m.operationalPlantCount,
      m.employeeCount,
      m.activeProjectCount,
      `${m.completionPct}%`,
    ];
  });
  return [['Zone Code', 'Zone Name', 'Status', 'Regional Manager', 'Districts', 'Schools', 'Plants', 'Operational', 'Employees', 'Active Projects', 'Avg Completion'], ...rows]
    .map((r) => r.map(esc).join(','))
    .join('\n');
}
