import {
  CustomReportTemplate,
  DistrictRollup,
  ExecMisState,
  ExecutiveAlert,
  ExpenseBreakdownRow,
  GanttMilestone,
  InvoiceSummaryRow,
  MisGlobalFilters,
  MisRolePerspective,
  SCurvePoint,
  SchoolSiteRecord,
  SiteLifecycleStatus,
  StandardReportDef,
  ZoneRollup,
} from './types';

export const ALL_SITE_STATUSES: SiteLifecycleStatus[] = [
  'Survey Pending',
  'Survey Completed',
  'Installation Pending',
  'Installation Ongoing',
  'Installation Completed',
  'Commissioning Pending',
  'Commissioned',
  'Handover Pending',
  'Handed Over',
  'Maintenance Required',
];

export const SITE_STATUS_STYLE: Record<SiteLifecycleStatus, { dot: string; badge: string; hex: string }> = {
  'Survey Pending': { dot: 'bg-slate-400', badge: 'bg-slate-500/20 text-slate-300 border-slate-500/40', hex: '#94a3b8' },
  'Survey Completed': { dot: 'bg-sky-400', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40', hex: '#38bdf8' },
  'Installation Pending': { dot: 'bg-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', hex: '#fbbf24' },
  'Installation Ongoing': { dot: 'bg-blue-400', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40', hex: '#60a5fa' },
  'Installation Completed': { dot: 'bg-indigo-400', badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', hex: '#818cf8' },
  'Commissioning Pending': { dot: 'bg-orange-400', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40', hex: '#fb923c' },
  Commissioned: { dot: 'bg-teal-400', badge: 'bg-teal-500/20 text-teal-300 border-teal-500/40', hex: '#2dd4bf' },
  'Handover Pending': { dot: 'bg-purple-400', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40', hex: '#c084fc' },
  'Handed Over': { dot: 'bg-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', hex: '#34d399' },
  'Maintenance Required': { dot: 'bg-rose-400', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40', hex: '#fb7185' },
};

export const FINANCIAL_AUTHORIZED_ROLES: MisRolePerspective[] = [
  'CEO / Director',
  'Finance Manager',
  'Government Authority',
];

export const ROLE_ZONE_SCOPE: Partial<Record<MisRolePerspective, string>> = {
  'Regional Manager': 'z-chennai',
  'District Manager': 'z-madurai',
};

export function canViewFinancials(role: MisRolePerspective): boolean {
  return FINANCIAL_AUTHORIZED_ROLES.includes(role);
}

export function canAcknowledgeAlert(role: MisRolePerspective): boolean {
  return role !== 'School Administrator';
}

export function filterVisibleAlerts(alerts: ExecutiveAlert[], role: MisRolePerspective): ExecutiveAlert[] {
  const showFin = canViewFinancials(role);
  const zoneScope = ROLE_ZONE_SCOPE[role];
  return alerts.filter((a) => {
    if (a.requiresFinancialAccess && !showFin) return false;
    if (zoneScope && a.zoneId !== 'ALL' && a.zoneId !== zoneScope) return false;
    return true;
  });
}

export const ZONE_ROLLUPS: ZoneRollup[] = [
  {
    id: 'z-chennai',
    code: 'ZN-01',
    name: 'Chennai & North Zone',
    state: 'Tamil Nadu',
    regionalManager: 'R. Karthikeyan',
    districtsCount: 7,
    schoolsCount: 2850,
    plantsCount: 2140,
    capacityKw: 26750,
    surveyPct: 91,
    deliveryPct: 79,
    installPct: 72,
    commPct: 58,
    handoverPct: 49,
    delayedSchools: 118,
    onlineDevices: 1905,
    offlineDevices: 96,
    commFailures: 74,
    equipFailures: 22,
    employeesCount: 248,
    engineersCount: 62,
    techniciansCount: 154,
    deployedTeams: 34,
    budgetCr: 118.4,
    actualCr: 91.2,
    energyMwhMonth: 2840,
  },
  {
    id: 'z-madurai',
    code: 'ZN-02',
    name: 'Madurai & South Zone',
    state: 'Tamil Nadu',
    regionalManager: 'P. Meenakshi',
    districtsCount: 7,
    schoolsCount: 2420,
    plantsCount: 1710,
    capacityKw: 21380,
    surveyPct: 86,
    deliveryPct: 72,
    installPct: 64,
    commPct: 51,
    handoverPct: 41,
    delayedSchools: 146,
    onlineDevices: 1492,
    offlineDevices: 112,
    commFailures: 81,
    equipFailures: 31,
    employeesCount: 214,
    engineersCount: 54,
    techniciansCount: 132,
    deployedTeams: 29,
    budgetCr: 96.8,
    actualCr: 74.6,
    energyMwhMonth: 2295,
  },
  {
    id: 'z-coimbatore',
    code: 'ZN-03',
    name: 'Coimbatore & West Zone',
    state: 'Tamil Nadu',
    regionalManager: 'S. Natarajan',
    districtsCount: 6,
    schoolsCount: 2280,
    plantsCount: 1840,
    capacityKw: 23000,
    surveyPct: 95,
    deliveryPct: 84,
    installPct: 78,
    commPct: 66,
    handoverPct: 57,
    delayedSchools: 64,
    onlineDevices: 1698,
    offlineDevices: 58,
    commFailures: 42,
    equipFailures: 16,
    employeesCount: 196,
    engineersCount: 49,
    techniciansCount: 121,
    deployedTeams: 27,
    budgetCr: 102.5,
    actualCr: 82.9,
    energyMwhMonth: 2510,
  },
  {
    id: 'z-vizag',
    code: 'ZN-04',
    name: 'Coastal Andhra Zone',
    state: 'Andhra Pradesh',
    regionalManager: 'K. Venkatesh',
    districtsCount: 6,
    schoolsCount: 1950,
    plantsCount: 1260,
    capacityKw: 15750,
    surveyPct: 78,
    deliveryPct: 65,
    installPct: 54,
    commPct: 40,
    handoverPct: 31,
    delayedSchools: 168,
    onlineDevices: 1084,
    offlineDevices: 94,
    commFailures: 69,
    equipFailures: 25,
    employeesCount: 172,
    engineersCount: 42,
    techniciansCount: 108,
    deployedTeams: 24,
    budgetCr: 88.3,
    actualCr: 61.8,
    energyMwhMonth: 1690,
  },
];

export const DISTRICT_ROLLUPS: DistrictRollup[] = [
  { id: 'd-chn', code: 'TN-CHN', name: 'Chennai', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtManager: 'V. Aravind', schoolsCount: 520, plantsCount: 430, capacityKw: 5375, surveyPct: 97, installPct: 83, commPct: 71, handoverPct: 62, delayedSchools: 14, employeesCount: 52, budgetCr: 24.2, actualCr: 20.1, lat: 13.08, lng: 80.27 },
  { id: 'd-trl', code: 'TN-TRL', name: 'Thiruvallur', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtManager: 'M. Deepa', schoolsCount: 410, plantsCount: 310, capacityKw: 3875, surveyPct: 90, installPct: 70, commPct: 55, handoverPct: 45, delayedSchools: 21, employeesCount: 36, budgetCr: 17.5, actualCr: 13.4, lat: 13.14, lng: 79.91 },
  { id: 'd-kpm', code: 'TN-KPM', name: 'Kancheepuram', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtManager: 'S. Balaji', schoolsCount: 380, plantsCount: 280, capacityKw: 3500, surveyPct: 89, installPct: 68, commPct: 54, handoverPct: 46, delayedSchools: 19, employeesCount: 33, budgetCr: 15.8, actualCr: 12.1, lat: 12.83, lng: 79.7 },
  { id: 'd-vlr', code: 'TN-VLR', name: 'Vellore', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtManager: 'G. Prakash', schoolsCount: 460, plantsCount: 330, capacityKw: 4125, surveyPct: 88, installPct: 66, commPct: 50, handoverPct: 42, delayedSchools: 28, employeesCount: 38, budgetCr: 18.6, actualCr: 13.8, lat: 12.92, lng: 79.13 },
  { id: 'd-mdu', code: 'TN-MDU', name: 'Madurai', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtManager: 'T. Kavitha', schoolsCount: 490, plantsCount: 380, capacityKw: 4750, surveyPct: 92, installPct: 72, commPct: 60, handoverPct: 50, delayedSchools: 22, employeesCount: 44, budgetCr: 20.4, actualCr: 16.5, lat: 9.93, lng: 78.12 },
  { id: 'd-tnv', code: 'TN-TNV', name: 'Tirunelveli', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtManager: 'A. Rajendran', schoolsCount: 430, plantsCount: 290, capacityKw: 3625, surveyPct: 83, installPct: 58, commPct: 46, handoverPct: 35, delayedSchools: 34, employeesCount: 37, budgetCr: 16.9, actualCr: 12.2, lat: 8.71, lng: 77.76 },
  { id: 'd-rmd', code: 'TN-RMD', name: 'Ramanathapuram', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtManager: 'N. Selvam', schoolsCount: 360, plantsCount: 230, capacityKw: 2875, surveyPct: 79, installPct: 52, commPct: 39, handoverPct: 29, delayedSchools: 38, employeesCount: 31, budgetCr: 14.2, actualCr: 9.8, lat: 9.37, lng: 78.83 },
  { id: 'd-cbe', code: 'TN-CBE', name: 'Coimbatore', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtManager: 'R. Priya', schoolsCount: 510, plantsCount: 440, capacityKw: 5500, surveyPct: 98, installPct: 85, commPct: 74, handoverPct: 65, delayedSchools: 9, employeesCount: 48, budgetCr: 23.6, actualCr: 19.8, lat: 11.02, lng: 76.96 },
  { id: 'd-slm', code: 'TN-SLM', name: 'Salem', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtManager: 'D. Kumar', schoolsCount: 440, plantsCount: 350, capacityKw: 4375, surveyPct: 93, installPct: 74, commPct: 62, handoverPct: 52, delayedSchools: 15, employeesCount: 38, budgetCr: 19.1, actualCr: 15.2, lat: 11.66, lng: 78.15 },
  { id: 'd-erd', code: 'TN-ERD', name: 'Erode', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtManager: 'L. Mohan', schoolsCount: 390, plantsCount: 310, capacityKw: 3875, surveyPct: 94, installPct: 76, commPct: 63, handoverPct: 55, delayedSchools: 12, employeesCount: 33, budgetCr: 16.8, actualCr: 13.7, lat: 11.34, lng: 77.72 },
  { id: 'd-vzg', code: 'AP-VZG', name: 'Visakhapatnam', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtManager: 'P. Srinivas', schoolsCount: 420, plantsCount: 295, capacityKw: 3687, surveyPct: 84, installPct: 61, commPct: 48, handoverPct: 38, delayedSchools: 31, employeesCount: 39, budgetCr: 19.2, actualCr: 14.1, lat: 17.69, lng: 83.22 },
  { id: 'd-gnt', code: 'AP-GNT', name: 'Guntur', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtManager: 'Y. Padma', schoolsCount: 370, plantsCount: 240, capacityKw: 3000, surveyPct: 77, installPct: 52, commPct: 38, handoverPct: 29, delayedSchools: 36, employeesCount: 32, budgetCr: 16.4, actualCr: 11.3, lat: 16.31, lng: 80.44 },
  { id: 'd-nlr', code: 'AP-NLR', name: 'Nellore', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtManager: 'B. Harish', schoolsCount: 310, plantsCount: 195, capacityKw: 2437, surveyPct: 74, installPct: 49, commPct: 34, handoverPct: 25, delayedSchools: 41, employeesCount: 27, budgetCr: 14.1, actualCr: 9.2, lat: 14.44, lng: 79.99 },
];

export const SCHOOL_SITES: SchoolSiteRecord[] = [
  { id: 'ss-1', schoolCode: 'SCH-CHN-001', udiseCode: '33020101401', schoolName: 'GHSS Saidapet', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtId: 'd-chn', districtName: 'Chennai', plantId: 'PLT-CHN-001', capacityKw: 25, status: 'Handover Pending', progressPct: 92, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: false, delayedDays: 4, delayReason: 'Govt Authority final acceptance pending', deviceStatus: 'Online', dailyKwhSim: 108.4, lastUpdated: '2026-12-29 10:05', lat: 13.021, lng: 80.223, mapX: 62, mapY: 50, contractor: 'SuryaGrid EPC Pvt Ltd', sourceModule: 'Commissioning & Handover' },
  { id: 'ss-2', schoolCode: 'SCH-CHN-014', udiseCode: '33020102804', schoolName: 'GHSS Velachery', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtId: 'd-chn', districtName: 'Chennai', plantId: 'PLT-CHN-014', capacityKw: 15, status: 'Maintenance Required', progressPct: 100, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: true, delayedDays: 0, deviceStatus: 'Comm Failure', dailyKwhSim: 0, lastUpdated: '2026-12-29 09:42', lat: 12.979, lng: 80.221, mapX: 61, mapY: 53, contractor: 'SuryaGrid EPC Pvt Ltd', sourceModule: 'IoT Monitoring & CMMS' },
  { id: 'ss-3', schoolCode: 'SCH-TRL-008', udiseCode: '33010201902', schoolName: 'GBHSS Tiruvallur', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtId: 'd-trl', districtName: 'Thiruvallur', plantId: 'PLT-TRL-008', capacityKw: 20, status: 'Installation Ongoing', progressPct: 64, surveyDone: true, materialDelivered: true, installDone: false, commissioned: false, handedOver: false, delayedDays: 7, delayReason: 'Roof waterproofing clearance delay', deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-29 08:30', lat: 13.143, lng: 79.908, mapX: 54, mapY: 46, contractor: 'HelioTech Infra LLP', sourceModule: 'Installation Mgmt' },
  { id: 'ss-4', schoolCode: 'SCH-VLR-022', udiseCode: '33040103112', schoolName: 'GMHSS Katpadi', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', districtId: 'd-vlr', districtName: 'Vellore', plantId: 'PLT-VLR-022', capacityKw: 15, status: 'Survey Completed', progressPct: 24, surveyDone: true, materialDelivered: false, installDone: false, commissioned: false, handedOver: false, delayedDays: 0, deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-28 17:15', lat: 12.969, lng: 79.133, mapX: 46, mapY: 48, contractor: 'Unassigned', sourceModule: 'Survey Management' },
  { id: 'ss-5', schoolCode: 'SCH-MDU-005', udiseCode: '33240100908', schoolName: 'GGHSS Tallakulam', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtId: 'd-mdu', districtName: 'Madurai', plantId: 'PLT-MDU-005', capacityKw: 20, status: 'Maintenance Required', progressPct: 100, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: true, delayedDays: 0, deviceStatus: 'Equipment Fault', dailyKwhSim: 18.2, lastUpdated: '2026-12-29 10:01', lat: 9.939, lng: 78.133, mapX: 40, mapY: 74, contractor: 'Kaveri Solar Works', sourceModule: 'IoT Monitoring & CMMS' },
  { id: 'ss-6', schoolCode: 'SCH-TNV-019', udiseCode: '33290204407', schoolName: 'GHSS Palayamkottai', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtId: 'd-tnv', districtName: 'Tirunelveli', plantId: 'PLT-TNV-019', capacityKw: 12, status: 'Commissioning Pending', progressPct: 81, surveyDone: true, materialDelivered: true, installDone: true, commissioned: false, handedOver: false, delayedDays: 12, delayReason: 'DISCOM net-meter seal pending', deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-28 18:40', lat: 8.719, lng: 77.737, mapX: 34, mapY: 88, contractor: 'Kaveri Solar Works', sourceModule: 'Testing & Commissioning' },
  { id: 'ss-7', schoolCode: 'SCH-RMD-011', udiseCode: '33270105503', schoolName: 'PUMS Paramakudi', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', districtId: 'd-rmd', districtName: 'Ramanathapuram', plantId: 'PLT-RMD-011', capacityKw: 10, status: 'Installation Pending', progressPct: 36, surveyDone: true, materialDelivered: false, installDone: false, commissioned: false, handedOver: false, delayedDays: 15, delayReason: 'Shortage of mounting rails at hub', deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-28 15:20', lat: 9.545, lng: 78.591, mapX: 48, mapY: 80, contractor: 'Southern Renewables', sourceModule: 'Multi-Warehouse & Logistics' },
  { id: 'ss-8', schoolCode: 'SCH-CBE-009', udiseCode: '33120101705', schoolName: 'GMHSS Peelamedu', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtId: 'd-cbe', districtName: 'Coimbatore', plantId: 'PLT-CBE-009', capacityKw: 15, status: 'Handed Over', progressPct: 100, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: true, delayedDays: 0, deviceStatus: 'Online', dailyKwhSim: 69.8, lastUpdated: '2026-12-29 10:12', lat: 11.028, lng: 77.002, mapX: 25, mapY: 63, contractor: 'Kongu Sun Energy', sourceModule: 'Commissioning & Handover' },
  { id: 'ss-9', schoolCode: 'SCH-SLM-003', udiseCode: '33080100802', schoolName: 'GHSS Fairlands', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtId: 'd-slm', districtName: 'Salem', plantId: 'PLT-SLM-003', capacityKw: 18, status: 'Commissioned', progressPct: 95, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: false, delayedDays: 2, delayReason: 'School representative ack queued', deviceStatus: 'Online', dailyKwhSim: 82.1, lastUpdated: '2026-12-29 10:08', lat: 11.674, lng: 78.144, mapX: 37, mapY: 57, contractor: 'Kongu Sun Energy', sourceModule: 'Testing & Commissioning' },
  { id: 'ss-10', schoolCode: 'SCH-ERD-016', udiseCode: '33100102209', schoolName: 'GHSS Perundurai', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', districtId: 'd-erd', districtName: 'Erode', plantId: 'PLT-ERD-016', capacityKw: 15, status: 'Installation Completed', progressPct: 86, surveyDone: true, materialDelivered: true, installDone: true, commissioned: false, handedOver: false, delayedDays: 0, deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-28 19:00', lat: 11.275, lng: 77.587, mapX: 31, mapY: 61, contractor: 'Kongu Sun Energy', sourceModule: 'Installation Mgmt' },
  { id: 'ss-11', schoolCode: 'SCH-VZG-004', udiseCode: '28130101204', schoolName: 'ZPHS Anakapalle', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtId: 'd-vzg', districtName: 'Visakhapatnam', plantId: 'PLT-VZG-004', capacityKw: 15, status: 'Handed Over', progressPct: 100, surveyDone: true, materialDelivered: true, installDone: true, commissioned: true, handedOver: true, delayedDays: 0, deviceStatus: 'Comm Failure', dailyKwhSim: 0, lastUpdated: '2026-12-29 07:10', lat: 17.691, lng: 83.004, mapX: 81, mapY: 16, contractor: 'Vizag Volt Systems', sourceModule: 'IoT Monitoring & CMMS' },
  { id: 'ss-12', schoolCode: 'SCH-GNT-012', udiseCode: '28170203106', schoolName: 'ZPHS Tenali', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtId: 'd-gnt', districtName: 'Guntur', plantId: 'PLT-GNT-012', capacityKw: 12, status: 'Survey Pending', progressPct: 8, surveyDone: false, materialDelivered: false, installDone: false, commissioned: false, handedOver: false, delayedDays: 9, delayReason: 'Access blocked due to exam schedule', deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-27 16:00', lat: 16.243, lng: 80.641, mapX: 69, mapY: 28, contractor: 'Unassigned', sourceModule: 'Survey Management' },
  { id: 'ss-13', schoolCode: 'SCH-NLR-007', udiseCode: '28190101809', schoolName: 'ZPHS Kavali', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', districtId: 'd-nlr', districtName: 'Nellore', plantId: 'PLT-NLR-007', capacityKw: 10, status: 'Installation Ongoing', progressPct: 51, surveyDone: true, materialDelivered: true, installDone: false, commissioned: false, handedOver: false, delayedDays: 11, delayReason: 'Inverter delivery rescheduled', deviceStatus: 'Not Installed', dailyKwhSim: 0, lastUpdated: '2026-12-28 14:45', lat: 14.913, lng: 79.993, mapX: 63, mapY: 38, contractor: 'Vizag Volt Systems', sourceModule: 'Installation Mgmt' },
];

export const GANTT_MILESTONES: GanttMilestone[] = [
  { id: 'gm-1', phase: 'Site Survey & UDISE Verification', zoneName: 'All 4 Zones', baselineStart: 1, baselineEnd: 14, actualStart: 1, actualEnd: 16, completionPct: 88, status: 'Completed', owner: 'Survey Lead', sourceRef: 'Survey Management' },
  { id: 'gm-2', phase: 'Warehouse Inward & GRN QC', zoneName: '4 Regional Hubs', baselineStart: 8, baselineEnd: 26, actualStart: 9, actualEnd: 29, completionPct: 79, status: 'On Track', owner: 'Warehouse Mgr', sourceRef: 'Multi-Warehouse Mgmt' },
  { id: 'gm-3', phase: 'School Material Dispatch & ePOD', zoneName: 'All 4 Zones', baselineStart: 12, baselineEnd: 32, actualStart: 14, actualEnd: 36, completionPct: 75, status: 'At Risk', owner: 'Logistics Mgr', sourceRef: 'Logistics & Delivery' },
  { id: 'gm-4', phase: 'Civil, Mounting & DC/AC Install', zoneName: 'Chennai & West', baselineStart: 15, baselineEnd: 38, actualStart: 16, actualEnd: 40, completionPct: 75, status: 'On Track', owner: 'Project Mgr', sourceRef: 'Installation Mgmt' },
  { id: 'gm-5', phase: 'Civil, Mounting & DC/AC Install', zoneName: 'South & Andhra', baselineStart: 16, baselineEnd: 39, actualStart: 19, actualEnd: 45, completionPct: 59, status: 'Delayed', owner: 'Regional Mgr', sourceRef: 'Installation Mgmt' },
  { id: 'gm-6', phase: 'Pre-Comm Testing & Grid Sync', zoneName: 'All 4 Zones', baselineStart: 22, baselineEnd: 44, actualStart: 24, actualEnd: 48, completionPct: 54, status: 'At Risk', owner: 'Comm Engineer', sourceRef: 'Testing & Commissioning' },
  { id: 'gm-7', phase: 'Handover Dossier & Govt Acceptance', zoneName: 'All 4 Zones', baselineStart: 28, baselineEnd: 50, actualStart: 31, actualEnd: 52, completionPct: 45, status: 'Delayed', owner: 'Govt Authority', sourceRef: 'Commissioning & Handover' },
];

export const SCURVE_SERIES: SCurvePoint[] = [
  { period: 'Apr 26', plannedPct: 8, actualPct: 6 },
  { period: 'May 26', plannedPct: 18, actualPct: 14 },
  { period: 'Jun 26', plannedPct: 30, actualPct: 24 },
  { period: 'Jul 26', plannedPct: 44, actualPct: 36 },
  { period: 'Aug 26', plannedPct: 57, actualPct: 48 },
  { period: 'Sep 26', plannedPct: 69, actualPct: 58 },
  { period: 'Oct 26', plannedPct: 79, actualPct: 66 },
  { period: 'Nov 26', plannedPct: 88, actualPct: 72 },
  { period: 'Dec 26', plannedPct: 94, actualPct: 76 },
  { period: 'Jan 27', plannedPct: 98, actualPct: 76, forecastPct: 83 },
  { period: 'Feb 27', plannedPct: 100, actualPct: 76, forecastPct: 91 },
  { period: 'Mar 27', plannedPct: 100, actualPct: 76, forecastPct: 97 },
];

export const EXPENSE_BREAKDOWN: ExpenseBreakdownRow[] = [
  { category: 'Material', budgetLakh: 21450, actualLakh: 16820, committedLakh: 2940, sourceModule: 'Multi-Warehouse & POs' },
  { category: 'Labour', budgetLakh: 8620, actualLakh: 6410, committedLakh: 1180, sourceModule: 'Workforce & Commercial' },
  { category: 'Transportation', budgetLakh: 4180, actualLakh: 3290, committedLakh: 420, sourceModule: 'Logistics & Delivery' },
  { category: 'Maintenance', budgetLakh: 2950, actualLakh: 1870, committedLakh: 310, sourceModule: 'CMMS & Maintenance' },
  { category: 'Other Project', budgetLakh: 3400, actualLakh: 2660, committedLakh: 390, sourceModule: 'Admin & Misc Claims' },
];

export const INVOICE_SUMMARY: InvoiceSummaryRow[] = [
  { id: 'inv-1', party: 'SuryaGrid EPC Pvt Ltd', partyType: 'Main Contractor', invoiceNo: 'SG-INV-2026-084', stage: 'Approved', amountLakh: 142.5, outstandingLakh: 128.25, dueDate: '2027-01-10', zoneName: 'Chennai & North Zone' },
  { id: 'inv-2', party: 'Kongu Sun Energy', partyType: 'Main Contractor', invoiceNo: 'KSE-INV-2026-041', stage: 'Paid', amountLakh: 118.0, outstandingLakh: 0, dueDate: '2026-12-18', zoneName: 'Coimbatore & West Zone' },
  { id: 'inv-3', party: 'Kaveri Solar Works', partyType: 'Subcontractor', invoiceNo: 'KSW-INV-2026-119', stage: 'Verified', amountLakh: 54.8, outstandingLakh: 54.8, dueDate: '2027-01-14', zoneName: 'Madurai & South Zone' },
  { id: 'inv-4', party: 'Vizag Volt Systems', partyType: 'Main Contractor', invoiceNo: 'VVS-INV-2026-032', stage: 'Submitted', amountLakh: 76.2, outstandingLakh: 76.2, dueDate: '2027-01-22', zoneName: 'Coastal Andhra Zone' },
  { id: 'inv-5', party: 'HelioTech Infra LLP', partyType: 'Subcontractor', invoiceNo: 'HTI-INV-2026-067', stage: 'Rejected', amountLakh: 28.4, outstandingLakh: 0, dueDate: '2026-12-30', zoneName: 'Chennai & North Zone' },
  { id: 'inv-6', party: 'Prime Solar Modules Ltd', partyType: 'Vendor', invoiceNo: 'PSM-INV-2026-205', stage: 'Pending Payment', amountLakh: 210.0, outstandingLakh: 189.0, dueDate: '2027-01-05', zoneName: 'All 4 Zones' },
];

export const STANDARD_REPORTS: StandardReportDef[] = [
  { id: 'r-daily', code: 'MIS-DLY', title: 'Daily Activity Report', category: 'Daily', description: 'Day-wise surveys, dispatches, installations, tests, and tickets closed.', sourceModules: ['Survey', 'Logistics', 'Installation', 'IoT'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 08:00', rowCount: 412 },
  { id: 'r-weekly', code: 'MIS-WKL', title: 'Weekly Progress Report', category: 'Weekly', description: 'Planned vs actual weekly completions across all 4 zones and 26 districts.', sourceModules: ['Installation', 'Commissioning'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 09:00', rowCount: 164 },
  { id: 'r-monthly', code: 'MIS-MTH', title: 'Monthly Progress Report', category: 'Monthly', description: 'Monthly S-curve variance, milestone status, and overdue escalation digest.', sourceModules: ['All Operational Modules'], requiresFinancialAccess: false, lastGenerated: '2026-12-01 10:00', rowCount: 520 },
  { id: 'r-annual', code: 'MIS-ANN', title: 'Annual Performance Report', category: 'Annual', description: 'FY performance, capacity added, energy yield, and handover completion.', sourceModules: ['Executive MIS', 'IoT', 'Finance'], requiresFinancialAccess: true, lastGenerated: '2026-04-05 11:30', rowCount: 9500 },
  { id: 'r-school', code: 'MIS-SCH', title: 'School-wise Detailed Report', category: 'School', description: 'School UDISE, capacity, lifecycle stage, contractor, and device health.', sourceModules: ['School Master', 'Commissioning', 'IoT'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 06:30', rowCount: 9500 },
  { id: 'r-district', code: 'MIS-DST', title: 'District-wise Consolidated Report', category: 'District', description: '26-district progress, delayed sites, workforce, and readiness index.', sourceModules: ['District Master', 'Installation'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 07:00', rowCount: 26 },
  { id: 'r-zone', code: 'MIS-ZON', title: 'Zone-wise Consolidated Report', category: 'Zone', description: '4-zone comparative performance, plants online, and team deployment.', sourceModules: ['Zone Master', 'IoT', 'Workforce'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 07:15', rowCount: 4 },
  { id: 'r-state', code: 'MIS-STT', title: 'State-level Executive Performance Report', category: 'State', description: 'Board-ready portfolio summary with lifecycle funnel and risk snapshot.', sourceModules: ['All Modules'], requiresFinancialAccess: true, lastGenerated: '2026-12-29 07:30', rowCount: 4 },
  { id: 'r-survey', code: 'MIS-SRV', title: 'Survey Progress Report', category: 'Module', description: 'Survey approvals, pending GPS verification, and resurvey queues.', sourceModules: ['Survey Management'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 18:00', rowCount: 9500 },
  { id: 'r-material', code: 'MIS-MAT', title: 'Material and Warehouse Report', category: 'Module', description: 'Stock balances, shortages, GRN QC, aging, and reserved BOM quantities.', sourceModules: ['Multi-Warehouse Mgmt'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 19:00', rowCount: 384 },
  { id: 'r-install', code: 'MIS-INS', title: 'Installation Progress Report', category: 'Module', description: '19-stage execution tracker, stoppages, QA inspections, and rework.', sourceModules: ['Installation Mgmt'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 20:00', rowCount: 6950 },
  { id: 'r-comm', code: 'MIS-CMM', title: 'Commissioning and Handover Report', category: 'Module', description: 'Test results, punch lists, dossiers A–H, and govt acceptance status.', sourceModules: ['Testing & Commissioning'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 20:15', rowCount: 6950 },
  { id: 'r-iot', code: 'MIS-IOT', title: 'IoT Monitoring Report', category: 'Module', description: 'Heartbeat availability vs stale telemetry and simulated generation logs.', sourceModules: ['IoT Monitoring'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 09:00', rowCount: 6950 },
  { id: 'r-tkt', code: 'MIS-TKT', title: 'Ticketing and Maintenance Report', category: 'Module', description: 'Open/escalated tickets, SLA breaches, PM/CM schedules, and MTTR/MTBF.', sourceModules: ['IoT Tickets', 'CMMS'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 09:10', rowCount: 842 },
  { id: 'r-wf', code: 'MIS-WKF', title: 'Workforce Report', category: 'Module', description: 'Employees, engineers, technicians, teams, attendance vs productive hrs.', sourceModules: ['Workforce & Commercial'], requiresFinancialAccess: false, lastGenerated: '2026-12-28 21:00', rowCount: 830 },
  { id: 'r-fin', code: 'MIS-FIN', title: 'Expense and Billing Report', category: 'Module', description: 'Budget vs actual expenses, invoices, retention, and outstanding payables.', sourceModules: ['Workforce & Commercial'], requiresFinancialAccess: true, lastGenerated: '2026-12-28 22:00', rowCount: 245 },
  { id: 'r-delay', code: 'MIS-DLY2', title: 'Project Delay and Milestone Report', category: 'Module', description: 'Critical path slippages, delayed schools, root causes, and owners.', sourceModules: ['Installation', 'Logistics', 'Commissioning'], requiresFinancialAccess: false, lastGenerated: '2026-12-29 08:30', rowCount: 496 },
];

export const INITIAL_EXEC_MIS_STATE: ExecMisState = {
  role: 'CEO / Director',
  lastUpdated: '2026-12-29 10:15 IST',
  refreshIntervalSec: 30,
  autoRefreshSim: false,
  kpiOrder: ['schools', 'plants', 'capacity', 'progress', 'online', 'alerts'],
  visibleKpis: ['schools', 'plants', 'capacity', 'progress', 'online', 'alerts'],
  templates: [
    {
      id: 'tpl-1',
      name: 'Weekly Zone Delay & Handover Digest',
      modules: ['Installation', 'Commissioning', 'Logistics'],
      fields: ['Zone', 'District', 'School', 'Status', 'Delay Days', 'Reason'],
      kpis: ['Completion %', 'Delayed Schools', 'Handover %'],
      groupBy: 'Zone',
      sortBy: 'Delay Desc',
      layout: 'Table + Chart',
      dateRange: 'Last 7 Days',
      zoneFilter: 'ALL',
      emailScheduleEnabled: false,
      emailRecipients: 'exec-board@enil-solar.example',
      scheduleFreq: 'Weekly',
      createdBy: 'R. Karthikeyan',
      createdAt: '2026-12-12',
    },
    {
      id: 'tpl-2',
      name: 'Monthly Solar Availability & Fault Split',
      modules: ['IoT Monitoring', 'CMMS'],
      fields: ['School', 'Plant ID', 'Heartbeat', 'Comm vs Equipment Fault'],
      kpis: ['Online Devices', 'Comm Failures', 'Equipment Faults'],
      groupBy: 'District',
      sortBy: 'Name Asc',
      layout: 'Chart Summary',
      dateRange: 'Last 30 Days',
      zoneFilter: 'ALL',
      emailScheduleEnabled: false,
      emailRecipients: 'ops-head@enil-solar.example',
      scheduleFreq: 'Monthly',
      createdBy: 'M. Elangovan',
      createdAt: '2026-12-18',
    },
  ],
  reportHistory: [
    { id: 'rh-1', reportName: 'State-level Executive Performance Report', format: 'PDF', generatedBy: 'CEO / Director', generatedAt: '2026-12-29 07:30', scope: 'All 4 Zones • FY 2026-27', status: 'Download Ready', rows: 4 },
    { id: 'rh-2', reportName: 'District-wise Consolidated Report', format: 'Excel', generatedBy: 'Project Manager', generatedAt: '2026-12-28 18:10', scope: '26 Districts', status: 'Generated (Demo)', rows: 26 },
    { id: 'rh-3', reportName: 'Weekly Zone Delay & Handover Digest', format: 'CSV', generatedBy: 'Regional Manager', generatedAt: '2026-12-27 09:00', scope: 'All Zones', status: 'Email Not Connected', rows: 496 },
  ],
  alerts: [
    { id: 'al-1', title: '496 schools behind baseline schedule (>7 days)', category: 'Project Delay', severity: 'Critical', department: 'Project Operations', location: 'South & Coastal Andhra Zones', zoneId: 'ALL', timestamp: '2026-12-29 09:50', sourceRef: 'MIS-DLY2', acknowledged: false, detail: 'Primary drivers: inverter dispatch backlog (168 schools) and DISCOM net-meter seals.' },
    { id: 'al-2', title: 'Critical inverter IGBT fault — GGHSS Tallakulam', category: 'IoT Critical Fault', severity: 'Critical', department: 'O&M / CMMS', location: 'Madurai District', zoneId: 'z-madurai', timestamp: '2026-12-29 09:22', sourceRef: 'INV-MDU-005', acknowledged: false, detail: 'Actual equipment fault confirmed (separate from telemetry/heartbeat loss).' },
    { id: 'al-3', title: 'Mounting rail shortage below min level (Hub-3)', category: 'Warehouse Alert', severity: 'High', department: 'Multi-Warehouse', location: 'Madurai Regional Hub', zoneId: 'z-madurai', timestamp: '2026-12-29 08:40', sourceRef: 'RW-MDU-03', acknowledged: false, detail: 'Impacts 38 schools in Ramanathapuram awaiting Installation Pending.' },
    { id: 'al-4', title: '3 High-priority tickets escalated past 24h SLA', category: 'Ticket Escalation', severity: 'High', department: 'IoT Support', location: 'Chennai & North Zone', zoneId: 'z-chennai', timestamp: '2026-12-29 08:15', sourceRef: 'ENIL-2026-CHN-0103', acknowledged: true, acknowledgedBy: 'R. Karthikeyan', acknowledgedAt: '2026-12-29 08:55', detail: 'Communication gateway restoration verification required.' },
    { id: 'al-5', title: '₹189.0 L vendor invoice approaching due date', category: 'Financial Approval', severity: 'High', department: 'Finance & Accounts', location: 'All 4 Zones', zoneId: 'ALL', timestamp: '2026-12-29 07:45', sourceRef: 'PSM-INV-2026-205', acknowledged: false, requiresFinancialAccess: true, detail: 'Approved invoice awaiting payment release workflow (not visible to non-finance roles).' },
    { id: 'al-6', title: 'Handover dossier delayed at Govt Acceptance gate', category: 'Handover Delay', severity: 'Medium', department: 'Commissioning', location: 'GHSS Saidapet (Chennai)', zoneId: 'z-chennai', timestamp: '2026-12-28 19:30', sourceRef: 'SCH-CHN-001', acknowledged: false, detail: 'School ack completed; Government Authority sign-off pending.' },
    { id: 'al-7', title: '12 Preventive Maintenance schedules overdue', category: 'Overdue Maintenance', severity: 'Medium', department: 'CMMS & Maintenance', location: 'Coimbatore & West Zone', zoneId: 'z-coimbatore', timestamp: '2026-12-28 16:00', sourceRef: 'PM-Q4-2026', acknowledged: false, detail: 'Module cleaning and earthing resistance check overdue by 6+ days.' },
    { id: 'al-8', title: 'Survey access backlog in Guntur District (24 schools)', category: 'Survey Backlog', severity: 'Medium', department: 'Survey Management', location: 'Coastal Andhra Zone', zoneId: 'z-vizag', timestamp: '2026-12-28 13:10', sourceRef: 'SRV-GNT-2026', acknowledged: false, detail: 'Scheduled around exam calendar; rescheduled window opens Jan 04.' },
  ],
  auditTrail: [
    { id: 'au-1', time: '2026-12-29 09:55', actor: 'System Snapshot', action: 'Consolidated demonstration rollups refreshed across 4 zones / 26 districts / 9,500 schools.' },
    { id: 'au-2', time: '2026-12-29 08:55', actor: 'R. Karthikeyan', action: 'Acknowledged alert al-4 (Ticket Escalation • Chennai & North Zone).' },
  ],
};

export function applyMisFiltersToZones(zones: ZoneRollup[], filters: MisGlobalFilters): ZoneRollup[] {
  return zones.filter((z) => (filters.zoneId === 'ALL' ? true : z.id === filters.zoneId));
}

export function applyMisFiltersToDistricts(districts: DistrictRollup[], filters: MisGlobalFilters): DistrictRollup[] {
  return districts.filter((d) => {
    if (filters.zoneId !== 'ALL' && d.zoneId !== filters.zoneId) return false;
    if (filters.districtId !== 'ALL' && d.id !== filters.districtId) return false;
    return true;
  });
}

export function applyMisFiltersToSchools(schools: SchoolSiteRecord[], filters: MisGlobalFilters): SchoolSiteRecord[] {
  return schools.filter((s) => {
    if (filters.zoneId !== 'ALL' && s.zoneId !== filters.zoneId) return false;
    if (filters.districtId !== 'ALL' && s.districtId !== filters.districtId) return false;
    if (filters.schoolCode !== 'ALL' && s.schoolCode !== filters.schoolCode) return false;
    if (filters.status !== 'ALL' && s.status !== filters.status) return false;
    return true;
  });
}

export function computeStateTotals(zones: ZoneRollup[]) {
  const schools = zones.reduce((s, z) => s + z.schoolsCount, 0);
  const plants = zones.reduce((s, z) => s + z.plantsCount, 0);
  const capacityKw = zones.reduce((s, z) => s + z.capacityKw, 0);
  const districts = zones.reduce((s, z) => s + z.districtsCount, 0);
  const online = zones.reduce((s, z) => s + z.onlineDevices, 0);
  const offline = zones.reduce((s, z) => s + z.offlineDevices, 0);
  const commFailures = zones.reduce((s, z) => s + z.commFailures, 0);
  const equipFailures = zones.reduce((s, z) => s + z.equipFailures, 0);
  const delayed = zones.reduce((s, z) => s + z.delayedSchools, 0);
  const employees = zones.reduce((s, z) => s + z.employeesCount, 0);
  const engineers = zones.reduce((s, z) => s + z.engineersCount, 0);
  const technicians = zones.reduce((s, z) => s + z.techniciansCount, 0);
  const teams = zones.reduce((s, z) => s + z.deployedTeams, 0);
  const budgetCr = zones.reduce((s, z) => s + z.budgetCr, 0);
  const actualCr = zones.reduce((s, z) => s + z.actualCr, 0);
  const energyMwhMonth = zones.reduce((s, z) => s + z.energyMwhMonth, 0);
  const avgPct = (fn: (z: ZoneRollup) => number) =>
    zones.length ? Math.round(zones.reduce((s, z) => s + fn(z), 0) / zones.length) : 0;

  return {
    zonesCount: zones.length,
    districts,
    schools,
    plants,
    capacityKw,
    capacityMw: capacityKw / 1000,
    surveyPct: avgPct((z) => z.surveyPct),
    deliveryPct: avgPct((z) => z.deliveryPct),
    installPct: avgPct((z) => z.installPct),
    commPct: avgPct((z) => z.commPct),
    handoverPct: avgPct((z) => z.handoverPct),
    overallPct: avgPct((z) => Math.round((z.surveyPct + z.deliveryPct + z.installPct + z.commPct + z.handoverPct) / 5)),
    online,
    offline,
    commFailures,
    equipFailures,
    delayed,
    employees,
    engineers,
    technicians,
    teams,
    budgetCr,
    actualCr,
    energyMwhMonth,
  };
}

export function isSCurveMonotonic(points: SCurvePoint[]): boolean {
  for (let i = 1; i < points.length; i++) {
    if (points[i].plannedPct < points[i - 1].plannedPct) return false;
    if (points[i].actualPct < points[i - 1].actualPct) return false;
  }
  return true;
}

export function exportMisCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
