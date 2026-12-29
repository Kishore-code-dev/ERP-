import {
  District,
  GpsVerificationStatus,
  RegionalOffice,
  SchoolBuildingRecord,
  SchoolDelta,
  SchoolRecord,
  UdiseMappingHistoryEntry,
  UdiseStatus,
  Zone,
} from './types';

// 26 real project districts across TN & AP mapped cleanly to 4 zones & 5 regional offices
// Preserves legacy IDs: dt-chn, dt-vlr, dt-mdu, dt-vzg
export const INITIAL_26_DISTRICTS: District[] = [
  // ZN-01 North TN (Chennai HQ & Vellore Sub-Regional) — 7 districts
  { id: 'dt-chn', code: 'DT-CHN', districtNumber: 'DIST-01', name: 'Chennai', zoneId: 'z-north', regionalOfficeId: 'ro-chn', headquarters: 'Chennai', state: 'Tamil Nadu', address: 'Collectorate Complex, Rajaji Salai, Chennai', pinCode: '600001', contactPhone: '+91 44 2522 1100', contactEmail: 'dt.chennai@enilsolar.org', districtManager: 'Priya Nair', latitude: 13.0827, longitude: 80.2707, surveyProgressPct: 96, installProgressPct: 84, commissionedPlants: 320, activeProjects: 4, maintenanceRequests: 14, assignedContractors: ['CTR-001', 'CTR-002'], employeeCount: 28, historicalTransactions: 412, enabled: true, createdAt: '2024-04-01', updatedAt: '2026-12-20' },
  { id: 'dt-tvr', code: 'DT-TVR', districtNumber: 'DIST-02', name: 'Thiruvallur', zoneId: 'z-north', regionalOfficeId: 'ro-chn', headquarters: 'Thiruvallur', state: 'Tamil Nadu', address: 'Jawaharlal Nehru Road, Thiruvallur', pinCode: '602001', contactPhone: '+91 44 2766 2210', contactEmail: 'dt.thiruvallur@enilsolar.org', districtManager: 'M. Vigneshwaran', latitude: 13.1439, longitude: 79.9089, surveyProgressPct: 91, installProgressPct: 76, commissionedPlants: 268, activeProjects: 3, maintenanceRequests: 11, assignedContractors: ['CTR-001'], employeeCount: 19, historicalTransactions: 295, enabled: true, createdAt: '2024-04-05', updatedAt: '2026-12-18' },
  { id: 'dt-kpm', code: 'DT-KPM', districtNumber: 'DIST-03', name: 'Kancheepuram', zoneId: 'z-north', regionalOfficeId: 'ro-chn', headquarters: 'Kancheepuram', state: 'Tamil Nadu', address: 'Vandavasi Road, Kancheepuram', pinCode: '631501', contactPhone: '+91 44 2723 7711', contactEmail: 'dt.kancheepuram@enilsolar.org', districtManager: 'Lakshmi Narayanan', latitude: 12.8342, longitude: 79.7036, surveyProgressPct: 89, installProgressPct: 72, commissionedPlants: 245, activeProjects: 3, maintenanceRequests: 9, assignedContractors: ['CTR-001', 'CTR-003'], employeeCount: 17, historicalTransactions: 260, enabled: true, createdAt: '2024-04-06', updatedAt: '2026-12-17' },
  { id: 'dt-cgl', code: 'DT-CGL', districtNumber: 'DIST-04', name: 'Chengalpattu', zoneId: 'z-north', regionalOfficeId: 'ro-chn', headquarters: 'Chengalpattu', state: 'Tamil Nadu', address: 'GST Road, Chengalpattu', pinCode: '603001', contactPhone: '+91 44 2742 3300', contactEmail: 'dt.chengalpattu@enilsolar.org', districtManager: 'Arvind Krishnan', latitude: 12.6921, longitude: 79.9765, surveyProgressPct: 92, installProgressPct: 79, commissionedPlants: 254, activeProjects: 3, maintenanceRequests: 10, assignedContractors: ['CTR-002'], employeeCount: 18, historicalTransactions: 274, enabled: true, createdAt: '2024-04-08', updatedAt: '2026-12-19' },
  { id: 'dt-vlr', code: 'DT-VLR', districtNumber: 'DIST-05', name: 'Vellore', zoneId: 'z-north', regionalOfficeId: 'ro-vlr', headquarters: 'Vellore', state: 'Tamil Nadu', address: 'Sathuvachari Collectorate, Vellore', pinCode: '632009', contactPhone: '+91 416 225 2201', contactEmail: 'dt.vellore@enilsolar.org', districtManager: 'Senthil Kumar', latitude: 12.9165, longitude: 79.1325, surveyProgressPct: 88, installProgressPct: 68, commissionedPlants: 210, activeProjects: 3, maintenanceRequests: 12, assignedContractors: ['CTR-001', 'CTR-002'], employeeCount: 20, historicalTransactions: 230, enabled: true, createdAt: '2024-04-10', updatedAt: '2026-12-21' },
  { id: 'dt-rpt', code: 'DT-RPT', districtNumber: 'DIST-06', name: 'Ranipet', zoneId: 'z-north', regionalOfficeId: 'ro-vlr', headquarters: 'Ranipet', state: 'Tamil Nadu', address: 'Bharathi Nagar, Ranipet', pinCode: '632401', contactPhone: '+91 4172 272 190', contactEmail: 'dt.ranipet@enilsolar.org', districtManager: 'Kavitha R', latitude: 12.9277, longitude: 79.3330, surveyProgressPct: 85, installProgressPct: 64, commissionedPlants: 185, activeProjects: 2, maintenanceRequests: 7, assignedContractors: ['CTR-002'], employeeCount: 14, historicalTransactions: 182, enabled: true, createdAt: '2024-04-12', updatedAt: '2026-12-15' },
  { id: 'dt-tvm', code: 'DT-TVM', districtNumber: 'DIST-07', name: 'Tiruvannamalai', zoneId: 'z-north', regionalOfficeId: 'ro-vlr', headquarters: 'Tiruvannamalai', state: 'Tamil Nadu', address: 'Vengikkal Main Road, Tiruvannamalai', pinCode: '606604', contactPhone: '+91 4175 233 012', contactEmail: 'dt.tvmalai@enilsolar.org', districtManager: 'Suresh Babu', latitude: 12.2253, longitude: 79.0747, surveyProgressPct: 83, installProgressPct: 61, commissionedPlants: 220, activeProjects: 3, maintenanceRequests: 13, assignedContractors: ['CTR-003'], employeeCount: 16, historicalTransactions: 210, enabled: true, createdAt: '2024-04-14', updatedAt: '2026-12-14' },

  // ZN-02 South TN (Madurai Hub) — 7 districts
  { id: 'dt-mdu', code: 'DT-MDU', districtNumber: 'DIST-08', name: 'Madurai', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Madurai', state: 'Tamil Nadu', address: 'Tallakulam Collectorate, Madurai', pinCode: '625020', contactPhone: '+91 452 253 1110', contactEmail: 'dt.madurai@enilsolar.org', districtManager: 'Anitha Raj', latitude: 9.9252, longitude: 78.1198, surveyProgressPct: 94, installProgressPct: 81, commissionedPlants: 305, activeProjects: 4, maintenanceRequests: 16, assignedContractors: ['CTR-002', 'CTR-003'], employeeCount: 25, historicalTransactions: 380, enabled: true, createdAt: '2024-04-15', updatedAt: '2026-12-22' },
  { id: 'dt-dgl', code: 'DT-DGL', districtNumber: 'DIST-09', name: 'Dindigul', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Dindigul', state: 'Tamil Nadu', address: 'Velu Nachiyar Complex, Dindigul', pinCode: '624004', contactPhone: '+91 451 246 0088', contactEmail: 'dt.dindigul@enilsolar.org', districtManager: 'Prabhu Deva S', latitude: 10.3673, longitude: 77.9803, surveyProgressPct: 87, installProgressPct: 69, commissionedPlants: 198, activeProjects: 2, maintenanceRequests: 8, assignedContractors: ['CTR-003'], employeeCount: 15, historicalTransactions: 192, enabled: true, createdAt: '2024-04-18', updatedAt: '2026-12-13' },
  { id: 'dt-thn', code: 'DT-THN', districtNumber: 'DIST-10', name: 'Theni', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Theni', state: 'Tamil Nadu', address: 'Madurai Main Road, Theni', pinCode: '625531', contactPhone: '+91 4546 250 120', contactEmail: 'dt.theni@enilsolar.org', districtManager: 'Saravanan K', latitude: 10.0104, longitude: 77.4768, surveyProgressPct: 84, installProgressPct: 62, commissionedPlants: 156, activeProjects: 2, maintenanceRequests: 6, assignedContractors: ['CTR-003'], employeeCount: 12, historicalTransactions: 148, enabled: true, createdAt: '2024-04-20', updatedAt: '2026-12-12' },
  { id: 'dt-tvl', code: 'DT-TVL', districtNumber: 'DIST-11', name: 'Tirunelveli', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Tirunelveli', state: 'Tamil Nadu', address: 'Kokkirakulam, Tirunelveli', pinCode: '627009', contactPhone: '+91 462 250 0980', contactEmail: 'dt.tirunelveli@enilsolar.org', districtManager: 'Meenakshi Sundaram', latitude: 8.7139, longitude: 77.7567, surveyProgressPct: 90, installProgressPct: 74, commissionedPlants: 234, activeProjects: 3, maintenanceRequests: 11, assignedContractors: ['CTR-002', 'CTR-004'], employeeCount: 18, historicalTransactions: 245, enabled: true, createdAt: '2024-04-22', updatedAt: '2026-12-19' },
  { id: 'dt-tuk', code: 'DT-TUK', districtNumber: 'DIST-12', name: 'Thoothukudi', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Thoothukudi', state: 'Tamil Nadu', address: 'Korampallam Road, Thoothukudi', pinCode: '628101', contactPhone: '+91 461 234 0400', contactEmail: 'dt.thoothukudi@enilsolar.org', districtManager: 'R. Balasubramanian', latitude: 8.7642, longitude: 78.1348, surveyProgressPct: 86, installProgressPct: 66, commissionedPlants: 188, activeProjects: 2, maintenanceRequests: 9, assignedContractors: ['CTR-004'], employeeCount: 14, historicalTransactions: 175, enabled: true, createdAt: '2024-04-24', updatedAt: '2026-12-11' },
  { id: 'dt-rmd', code: 'DT-RMD', districtNumber: 'DIST-13', name: 'Ramanathapuram', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Ramanathapuram', state: 'Tamil Nadu', address: 'Madurai Rameswaram Rd, Ramanathapuram', pinCode: '623503', contactPhone: '+91 4567 230 144', contactEmail: 'dt.ramanathapuram@enilsolar.org', districtManager: 'Unassigned', latitude: 9.3639, longitude: 78.8395, surveyProgressPct: 79, installProgressPct: 54, commissionedPlants: 142, activeProjects: 2, maintenanceRequests: 7, assignedContractors: ['CTR-004'], employeeCount: 11, historicalTransactions: 120, enabled: true, createdAt: '2024-04-25', updatedAt: '2026-12-10' },
  { id: 'dt-kny', code: 'DT-KNY', districtNumber: 'DIST-14', name: 'Kanniyakumari', zoneId: 'z-south', regionalOfficeId: 'ro-mdu', headquarters: 'Nagercoil', state: 'Tamil Nadu', address: 'KP Road, Nagercoil', pinCode: '629001', contactPhone: '+91 4652 279 022', contactEmail: 'dt.kanniyakumari@enilsolar.org', districtManager: 'Jeba Selvi', latitude: 8.1833, longitude: 77.4119, surveyProgressPct: 93, installProgressPct: 80, commissionedPlants: 176, activeProjects: 2, maintenanceRequests: 5, assignedContractors: ['CTR-004'], employeeCount: 13, historicalTransactions: 168, enabled: true, createdAt: '2024-04-28', updatedAt: '2026-12-20' },

  // ZN-04 West TN (Coimbatore Regional Office) — 6 districts
  { id: 'dt-cbe', code: 'DT-CBE', districtNumber: 'DIST-15', name: 'Coimbatore', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Coimbatore', state: 'Tamil Nadu', address: 'State Bank Road, Coimbatore', pinCode: '641018', contactPhone: '+91 422 230 1122', contactEmail: 'dt.coimbatore@enilsolar.org', districtManager: 'Naveen Prasad', latitude: 11.0168, longitude: 76.9558, surveyProgressPct: 95, installProgressPct: 82, commissionedPlants: 294, activeProjects: 4, maintenanceRequests: 12, assignedContractors: ['CTR-001', 'CTR-005'], employeeCount: 24, historicalTransactions: 340, enabled: true, createdAt: '2024-05-01', updatedAt: '2026-12-22' },
  { id: 'dt-tpr', code: 'DT-TPR', districtNumber: 'DIST-16', name: 'Tiruppur', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Tiruppur', state: 'Tamil Nadu', address: 'Palladam Road, Tiruppur', pinCode: '641604', contactPhone: '+91 421 297 1104', contactEmail: 'dt.tiruppur@enilsolar.org', districtManager: 'Divya Bharathi', latitude: 11.1085, longitude: 77.3411, surveyProgressPct: 89, installProgressPct: 71, commissionedPlants: 205, activeProjects: 3, maintenanceRequests: 8, assignedContractors: ['CTR-005'], employeeCount: 16, historicalTransactions: 208, enabled: true, createdAt: '2024-05-02', updatedAt: '2026-12-16' },
  { id: 'dt-erd', code: 'DT-ERD', districtNumber: 'DIST-17', name: 'Erode', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Erode', state: 'Tamil Nadu', address: 'Perundurai Road, Erode', pinCode: '638011', contactPhone: '+91 424 226 0305', contactEmail: 'dt.erode@enilsolar.org', districtManager: 'Gopinath M', latitude: 11.3410, longitude: 77.7172, surveyProgressPct: 88, installProgressPct: 67, commissionedPlants: 192, activeProjects: 2, maintenanceRequests: 9, assignedContractors: ['CTR-005'], employeeCount: 15, historicalTransactions: 186, enabled: true, createdAt: '2024-05-04', updatedAt: '2026-12-15' },
  { id: 'dt-slm', code: 'DT-SLM', districtNumber: 'DIST-18', name: 'Salem', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Salem', state: 'Tamil Nadu', address: 'Fort Main Road, Salem', pinCode: '636001', contactPhone: '+91 427 245 2208', contactEmail: 'dt.salem@enilsolar.org', districtManager: 'Vinothini S', latitude: 11.6643, longitude: 78.1460, surveyProgressPct: 90, installProgressPct: 73, commissionedPlants: 256, activeProjects: 3, maintenanceRequests: 11, assignedContractors: ['CTR-001', 'CTR-005'], employeeCount: 19, historicalTransactions: 264, enabled: true, createdAt: '2024-05-06', updatedAt: '2026-12-18' },
  { id: 'dt-nmk', code: 'DT-NMK', districtNumber: 'DIST-19', name: 'Namakkal', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Namakkal', state: 'Tamil Nadu', address: 'Tiruchengode Road, Namakkal', pinCode: '637003', contactPhone: '+91 4286 281 100', contactEmail: 'dt.namakkal@enilsolar.org', districtManager: 'Harish Kumar', latitude: 11.2189, longitude: 78.1674, surveyProgressPct: 84, installProgressPct: 63, commissionedPlants: 164, activeProjects: 2, maintenanceRequests: 6, assignedContractors: ['CTR-005'], employeeCount: 13, historicalTransactions: 152, enabled: true, createdAt: '2024-05-08', updatedAt: '2026-12-11' },
  { id: 'dt-nlg', code: 'DT-NLG', districtNumber: 'DIST-20', name: 'The Nilgiris', zoneId: 'z-west', regionalOfficeId: 'ro-cbe', headquarters: 'Udhagamandalam', state: 'Tamil Nadu', address: 'Charing Cross, Ooty', pinCode: '643001', contactPhone: '+91 423 244 2120', contactEmail: 'dt.nilgiris@enilsolar.org', districtManager: 'Ranjith P', latitude: 11.4102, longitude: 76.6950, surveyProgressPct: 76, installProgressPct: 51, commissionedPlants: 94, activeProjects: 1, maintenanceRequests: 4, assignedContractors: ['CTR-005'], employeeCount: 9, historicalTransactions: 84, enabled: true, createdAt: '2024-05-10', updatedAt: '2026-12-09' },

  // ZN-03 Coastal Andhra Pradesh (Visakhapatnam Hub) — 6 districts
  { id: 'dt-vzg', code: 'DT-VZG', districtNumber: 'DIST-21', name: 'Visakhapatnam', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Visakhapatnam', state: 'Andhra Pradesh', address: 'Maharanipeta Collectorate, Vizag', pinCode: '530002', contactPhone: '+91 891 256 4410', contactEmail: 'dt.vizag@enilsolar.org', districtManager: 'Srinivas Reddy', latitude: 17.6868, longitude: 83.2185, surveyProgressPct: 93, installProgressPct: 78, commissionedPlants: 312, activeProjects: 4, maintenanceRequests: 15, assignedContractors: ['CTR-001', 'CTR-004'], employeeCount: 26, historicalTransactions: 365, enabled: true, createdAt: '2024-05-12', updatedAt: '2026-12-23' },
  { id: 'dt-vzm', code: 'DT-VZM', districtNumber: 'DIST-22', name: 'Vizianagaram', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Vizianagaram', state: 'Andhra Pradesh', address: 'Cantonment Area, Vizianagaram', pinCode: '535003', contactPhone: '+91 8922 225 110', contactEmail: 'dt.vizianagaram@enilsolar.org', districtManager: 'Padma Rao K', latitude: 18.1067, longitude: 83.3956, surveyProgressPct: 86, installProgressPct: 65, commissionedPlants: 182, activeProjects: 2, maintenanceRequests: 8, assignedContractors: ['CTR-004'], employeeCount: 14, historicalTransactions: 168, enabled: true, createdAt: '2024-05-14', updatedAt: '2026-12-14' },
  { id: 'dt-skm', code: 'DT-SKM', districtNumber: 'DIST-23', name: 'Srikakulam', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Srikakulam', state: 'Andhra Pradesh', address: 'Collectorate Road, Srikakulam', pinCode: '532001', contactPhone: '+91 8942 222 180', contactEmail: 'dt.srikakulam@enilsolar.org', districtManager: 'Venkata Raju', latitude: 18.2949, longitude: 83.8938, surveyProgressPct: 81, installProgressPct: 58, commissionedPlants: 168, activeProjects: 2, maintenanceRequests: 9, assignedContractors: ['CTR-004'], employeeCount: 13, historicalTransactions: 142, enabled: true, createdAt: '2024-05-16', updatedAt: '2026-12-13' },
  { id: 'dt-egd', code: 'DT-EGD', districtNumber: 'DIST-24', name: 'East Godavari', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Kakinada', state: 'Andhra Pradesh', address: 'Bhanugudi Junction, Kakinada', pinCode: '533003', contactPhone: '+91 884 236 8010', contactEmail: 'dt.eastgodavari@enilsolar.org', districtManager: 'Lakshmi Devi', latitude: 16.9891, longitude: 82.2475, surveyProgressPct: 91, installProgressPct: 75, commissionedPlants: 248, activeProjects: 3, maintenanceRequests: 11, assignedContractors: ['CTR-002', 'CTR-004'], employeeCount: 19, historicalTransactions: 256, enabled: true, createdAt: '2024-05-18', updatedAt: '2026-12-19' },
  { id: 'dt-gnt', code: 'DT-GNT', districtNumber: 'DIST-25', name: 'Guntur', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Guntur', state: 'Andhra Pradesh', address: 'Nagarampalem, Guntur', pinCode: '522004', contactPhone: '+91 863 223 4100', contactEmail: 'dt.guntur@enilsolar.org', districtManager: 'Ramesh Babu M', latitude: 16.3067, longitude: 80.4365, surveyProgressPct: 88, installProgressPct: 70, commissionedPlants: 236, activeProjects: 3, maintenanceRequests: 10, assignedContractors: ['CTR-001', 'CTR-002'], employeeCount: 18, historicalTransactions: 238, enabled: true, createdAt: '2024-05-20', updatedAt: '2026-12-17' },
  { id: 'dt-nlr', code: 'DT-NLR', districtNumber: 'DIST-26', name: 'Nellore', zoneId: 'z-ap', regionalOfficeId: 'ro-vzg', headquarters: 'Nellore', state: 'Andhra Pradesh', address: 'Achari Street, Nellore', pinCode: '524001', contactPhone: '+91 861 233 1440', contactEmail: 'dt.nellore@enilsolar.org', districtManager: 'Anusha Reddy', latitude: 14.4426, longitude: 79.9865, surveyProgressPct: 82, installProgressPct: 59, commissionedPlants: 174, activeProjects: 2, maintenanceRequests: 7, assignedContractors: ['CTR-002'], employeeCount: 13, historicalTransactions: 158, enabled: false, createdAt: '2024-05-22', updatedAt: '2026-12-08' },
];

export const TOTAL_SEEDED_SCHOOLS = 9500;

const DISTRICT_SCHOOL_WEIGHTS: Record<string, number> = {
  'dt-chn': 440, 'dt-tvr': 410, 'dt-kpm': 380, 'dt-cgl': 375, 'dt-vlr': 390, 'dt-rpt': 310, 'dt-tvm': 420,
  'dt-mdu': 430, 'dt-dgl': 365, 'dt-thn': 295, 'dt-tvl': 385, 'dt-tuk': 330, 'dt-rmd': 320, 'dt-kny': 305,
  'dt-cbe': 415, 'dt-tpr': 345, 'dt-erd': 360, 'dt-slm': 430, 'dt-nmk': 310, 'dt-nlg': 195,
  'dt-vzg': 450, 'dt-vzm': 360, 'dt-skm': 345, 'dt-egd': 420, 'dt-gnt': 405, 'dt-nlr': 310,
};

const TOWN_NAMES = [
  'Central', 'North', 'South', 'East', 'West', 'Gandhi Nagar', 'Anna Nagar', 'Nehru Street',
  'Bharathi Nagar', 'Station Road', 'Lake View', 'Market Yard', 'Temple Town', 'Industrial Estate',
  'Green Park', 'Hill View', 'River Bank', 'New Colony', 'Main Road', 'Bus Stand',
];

const FIRST_NAMES = [
  'Revathi', 'Murugesan', 'Kalaivani', 'Narayana', 'Senthil', 'Anitha', 'Subramanian', 'Padma',
  'Kavitha', 'Ramesh', 'Lakshmi', 'Vignesh', 'Priya', 'Suresh', 'Deepa', 'Karthik', 'Meena', 'Prakash',
  'Shanthi', 'Govind',
];

const INITIAL_SURNAMES = ['S', 'R', 'K', 'M', 'P', 'V', 'N', 'B', 'Balan', 'Rao', 'Nair', 'Reddy', 'Krishnan'];

const CONTRACTOR_IDS = ['ctr-1', 'ctr-2', 'ctr-3', 'ctr-4', 'ctr-5'];
const SUBCONTRACTOR_IDS = ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5', 'sub-6', 'sub-7', 'sub-8', 'sub-9', 'sub-10'];
const PROJECT_CODES = ['ENIL-TN-P1', 'ENIL-TN-P2', 'ENIL-TN-P3', 'ENIL-AP-P1', 'ENIL-AP-P2'];

const CATEGORIES: SchoolRecord['category'][] = [
  'Government HSS',
  'Government HS',
  'Primary School',
  'Model School',
  'ZPHS',
  'Aided / Private',
];

export function isValidUdiseFormat(code: string): boolean {
  return /^\d{11}$/.test((code || '').trim());
}

export function isWithinProjectBounds(lat: number, lng: number): boolean {
  return lat >= 7.8 && lat <= 19.5 && lng >= 75.5 && lng <= 85.5;
}

export function enrichDistrictsTo26(existing: District[] | undefined, offices: RegionalOffice[]): District[] {
  const byId = new Map((existing || []).map((d) => [d.id, d]));
  const base = INITIAL_26_DISTRICTS.map((seed) => {
    const prev = byId.get(seed.id);
    if (!prev) return seed;
    return {
      ...seed,
      ...prev,
      districtNumber: prev.districtNumber || seed.districtNumber,
      headquarters: prev.headquarters || seed.headquarters,
      state: prev.state || seed.state,
      address: prev.address || seed.address,
      pinCode: prev.pinCode || seed.pinCode,
      contactPhone: prev.contactPhone || seed.contactPhone,
      contactEmail: prev.contactEmail || seed.contactEmail,
      latitude: prev.latitude ?? seed.latitude,
      longitude: prev.longitude ?? seed.longitude,
      regionalOfficeId: prev.regionalOfficeId || seed.regionalOfficeId || offices.find((o) => o.zoneId === (prev.zoneId || seed.zoneId))?.id,
      surveyProgressPct: prev.surveyProgressPct ?? seed.surveyProgressPct,
      installProgressPct: prev.installProgressPct ?? seed.installProgressPct,
      commissionedPlants: prev.commissionedPlants ?? seed.commissionedPlants,
      activeProjects: prev.activeProjects ?? seed.activeProjects,
      maintenanceRequests: prev.maintenanceRequests ?? seed.maintenanceRequests,
      assignedContractors: prev.assignedContractors || seed.assignedContractors,
      employeeCount: prev.employeeCount ?? seed.employeeCount,
      historicalTransactions: prev.historicalTransactions ?? seed.historicalTransactions,
      enabled: prev.enabled ?? seed.enabled ?? true,
      createdAt: prev.createdAt || seed.createdAt,
      updatedAt: prev.updatedAt || seed.updatedAt,
    };
  });
  // Preserve any custom districts added beyond the 26
  const seedIds = new Set(INITIAL_26_DISTRICTS.map((d) => d.id));
  const extras = (existing || []).filter((d) => !seedIds.has(d.id));
  return [...base, ...extras];
}

// Fast deterministic PRNG (Mulberry32-style hash)
function hashInt(n: number): number {
  let x = (n + 0x6d2b79f5) | 0;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

function buildBuildingsForSchool(seedIdx: number, id: string, totalKw: number, buildingCount: number, status: SchoolRecord['plantStatus']): SchoolBuildingRecord[] {
  const blds: SchoolBuildingRecord[] = [];
  const names = ['Academic Block A', 'Science Wing', 'Main Auditorium', 'East Classroom Block', 'Library Block', 'Admin Block'];
  for (let b = 0; b < buildingCount; b++) {
    const share = b === 0 ? Math.ceil(totalKw / buildingCount) : Math.max(5, Math.floor(totalKw / buildingCount));
    blds.push({
      id: `${id}-b${b + 1}`,
      name: names[b % names.length],
      floors: 1 + ((seedIdx + b) % 3),
      roofAreaSqFt: 1600 + ((seedIdx * 137 + b * 410) % 3200),
      roofCondition: (seedIdx + b) % 7 === 0 ? 'Fair' : (seedIdx + b) % 19 === 0 ? 'Needs Repair' : 'Good',
      electricalCapacityKw: Math.max(15, share + 10),
      solarPlantCount: share >= 25 ? 2 : 1,
      totalPlantKw: share,
      status: status === 'Operational' ? 'Operational' : status === 'Survey Pending' ? 'Survey Pending' : 'Under Installation',
    });
  }
  return blds;
}

/**
 * Deterministically builds 9,500 realistic schools across the 26 districts
 * and applies compact persisted delta overrides + custom schools.
 */
export function generateSchoolDataset(
  districts: District[],
  offices: RegionalOffice[],
  _zones: Zone[],
  deltas: Record<string, SchoolDelta> = {},
  customSchools: SchoolRecord[] = []
): SchoolRecord[] {
  const districtList = districts.length > 0 ? districts : INITIAL_26_DISTRICTS;
  const distById = new Map(districtList.map((d) => [d.id, d]));

  // Normalize weights to total exactly 9,500
  const weightSum = districtList.reduce((acc, d) => acc + (DISTRICT_SCHOOL_WEIGHTS[d.id] || 300), 0);
  const counts = districtList.map((d) => Math.max(1, Math.round(((DISTRICT_SCHOOL_WEIGHTS[d.id] || 300) / weightSum) * TOTAL_SEEDED_SCHOOLS)));
  const diff = TOTAL_SEEDED_SCHOOLS - counts.reduce((a, b) => a + b, 0);
  counts[0] = Math.max(4, counts[0] + diff);

  // Reserved 4 detailed legacy records so Zone/Regional Office links remain intact
  const legacyOverrides: Record<number, Partial<SchoolRecord>> = {
    0: {
      id: 'sch-101',
      schoolId: 'ENIL-SCH-00001',
      code: 'SCH-CHN-001',
      name: 'Govt. Higher Secondary School, Saidapet',
      districtId: 'dt-chn',
      zoneId: 'z-north',
      regionalOfficeId: 'ro-chn',
      udiseCode: '33020100101',
      udiseStatus: 'Verified',
      principalName: 'Dr. Revathi Balan',
      blockOrMandal: 'Saidapet',
      villageOrTown: 'Saidapet',
      address: '14 Anna Salai, Saidapet, Chennai',
      pinCode: '600015',
      latitude: 13.0213,
      longitude: 80.2231,
      gpsStatus: 'Verified',
      solarCapacityKw: 45,
      plantCount: 2,
      plantStatus: 'Operational',
      roofAreaSqFt: 3200,
    },
    1: {
      id: 'sch-102',
      schoolId: 'ENIL-SCH-00002',
      code: 'SCH-VLR-014',
      name: 'Government Girls HSS, Katpadi',
      districtId: 'dt-vlr',
      zoneId: 'z-north',
      regionalOfficeId: 'ro-vlr',
      udiseCode: '33040201402',
      udiseStatus: 'Verified',
      principalName: 'Mrs. Kalaivani M',
      blockOrMandal: 'Katpadi',
      villageOrTown: 'Katpadi',
      address: 'Gandhi Nagar Main Rd, Katpadi, Vellore',
      pinCode: '632006',
      latitude: 12.9698,
      longitude: 79.1452,
      gpsStatus: 'Verified',
      solarCapacityKw: 30,
      plantCount: 1,
      plantStatus: 'Commissioning',
      roofAreaSqFt: 2400,
    },
    2: {
      id: 'sch-201',
      schoolId: 'ENIL-SCH-00003',
      code: 'SCH-MDU-008',
      name: 'Model Govt. HSS, Tallakulam',
      districtId: 'dt-mdu',
      zoneId: 'z-south',
      regionalOfficeId: 'ro-mdu',
      udiseCode: '33240100803',
      udiseStatus: 'Mapped',
      principalName: 'Mr. Murugesan P',
      blockOrMandal: 'Tallakulam',
      villageOrTown: 'Tallakulam',
      address: 'Alagar Kovil Road, Tallakulam, Madurai',
      pinCode: '625002',
      latitude: 9.9391,
      longitude: 78.1331,
      gpsStatus: 'Verified',
      solarCapacityKw: 40,
      plantCount: 1,
      plantStatus: 'Maintenance',
      roofAreaSqFt: 3800,
    },
    3: {
      id: 'sch-301',
      schoolId: 'ENIL-SCH-00004',
      code: 'SCH-VZG-003',
      name: 'ZPHS Seethammadhara',
      districtId: 'dt-vzg',
      zoneId: 'z-ap',
      regionalOfficeId: 'ro-vzg',
      udiseCode: '28130100304',
      udiseStatus: 'Verified',
      principalName: 'Mr. Narayana Rao',
      blockOrMandal: 'Seethammadhara',
      villageOrTown: 'Seethammadhara',
      address: 'HB Colony Main Road, Visakhapatnam',
      pinCode: '530013',
      latitude: 17.7386,
      longitude: 83.3106,
      gpsStatus: 'Verified',
      solarCapacityKw: 50,
      plantCount: 1,
      plantStatus: 'Operational',
      roofAreaSqFt: 4200,
    },
  };

  // Duplicate UDISE targets injected deterministically for QA/testing
  const DUPLICATE_UDISE_POOL = ['33020199911', '33240188822', '28130177733'];
  const SHARED_GPS_LAT = 13.0604;
  const SHARED_GPS_LNG = 80.2496;

  const schools: SchoolRecord[] = new Array(TOTAL_SEEDED_SCHOOLS);
  let idx = 0;

  for (let dIdx = 0; dIdx < districtList.length; dIdx++) {
    const d = districtList[dIdx];
    const distCount = counts[dIdx];
    const statePrefix = d.state === 'Andhra Pradesh' ? '28' : '33';
    const dCodeNum = String(dIdx + 1).padStart(2, '0');
    const baseLat = d.latitude ?? 12.5;
    const baseLng = d.longitude ?? 79.5;
    const defaultOfficeId = d.regionalOfficeId || offices.find((o) => o.zoneId === d.zoneId)?.id || 'ro-chn';

    for (let s = 0; s < distCount && idx < TOTAL_SEEDED_SCHOOLS; s++, idx++) {
      const legacy = legacyOverrides[idx];
      const r1 = hashInt(idx * 17 + 3);
      const r2 = hashInt(idx * 31 + 11);
      const r3 = hashInt(idx * 53 + 29);

      const id = legacy?.id || `sch-${idx + 1}`;
      const codeSuffix = String(s + 1).padStart(3, '0');
      const code = legacy?.code || `${d.code.replace('DT-', 'SCH-')}-${codeSuffix}`;
      const town = legacy?.villageOrTown || TOWN_NAMES[(idx + dIdx) % TOWN_NAMES.length];
      const category = d.state === 'Andhra Pradesh' && r1 < 0.45 ? 'ZPHS' : CATEGORIES[Math.floor(r1 * CATEGORIES.length)];
      const name = legacy?.name || `${category === 'Aided / Private' ? 'St. Joseph Aided HS' : category}, ${town} (${d.name})`;

      // Realistic UDISE distribution (~88% verified/mapped, ~4% pending, ~5% unmapped, ~1.5% invalid, ~1.5% duplicate)
      let udiseCode = `${statePrefix}${dCodeNum}${String(100 + (s % 899)).padStart(3, '0')}${String(1000 + (idx % 8999)).padStart(4, '0')}`;
      let udiseStatus: UdiseStatus = r2 < 0.68 ? 'Verified' : 'Mapped';
      if (!legacy) {
        if (idx === 14 || idx === 28 || idx === 42) {
          udiseCode = DUPLICATE_UDISE_POOL[0];
          udiseStatus = 'Duplicate';
        } else if (idx === 65 || idx === 91) {
          udiseCode = DUPLICATE_UDISE_POOL[1];
          udiseStatus = 'Duplicate';
        } else if (idx === 120 || idx === 155) {
          udiseCode = DUPLICATE_UDISE_POOL[2];
          udiseStatus = 'Duplicate';
        } else if (idx % 97 === 0) {
          udiseCode = '';
          udiseStatus = 'Unmapped';
        } else if (idx % 113 === 0) {
          udiseCode = `${statePrefix}ABC${String(idx).slice(-4)}`;
          udiseStatus = 'Invalid';
        } else if (idx % 23 === 0) {
          udiseStatus = 'Pending Verification';
        } else if (idx % 37 === 0) {
          udiseCode = '';
          udiseStatus = 'Unmapped';
        }
      } else {
        udiseCode = legacy.udiseCode!;
        udiseStatus = legacy.udiseStatus!;
      }

      // Realistic GPS distribution with intentional missing / duplicate / suspicious examples
      let latitude: number | null = Number((baseLat + (r1 - 0.5) * 0.62).toFixed(4));
      let longitude: number | null = Number((baseLng + (r3 - 0.5) * 0.62).toFixed(4));
      let gpsStatus: GpsVerificationStatus = r2 < 0.72 ? 'Verified' : 'Pending Verification';
      if (!legacy) {
        if (idx === 19 || idx === 44 || idx === 78) {
          latitude = SHARED_GPS_LAT;
          longitude = SHARED_GPS_LNG;
          gpsStatus = 'Duplicate';
        } else if (idx === 33 || idx === 142 || idx % 419 === 0) {
          latitude = 21.4521;
          longitude = 89.2211;
          gpsStatus = 'Suspicious';
        } else if (idx % 61 === 0) {
          latitude = null;
          longitude = null;
          gpsStatus = 'Missing';
        }
      } else {
        latitude = legacy.latitude!;
        longitude = legacy.longitude!;
        gpsStatus = legacy.gpsStatus!;
      }

      const buildingCount = 1 + (idx % 3);
      const solarCapacityKw = legacy?.solarCapacityKw ?? (10 + (idx % 9) * 5);
      const plantStatus: SchoolRecord['plantStatus'] =
        legacy?.plantStatus ||
        (r2 < 0.56 ? 'Operational' : r2 < 0.72 ? 'Commissioning' : r2 < 0.85 ? 'Under Installation' : r2 < 0.96 ? 'Survey Pending' : 'Maintenance');

      const ctrIdx = (dIdx + idx) % CONTRACTOR_IDS.length;
      const subIdx = (ctrIdx * 2 + (idx % 2)) % SUBCONTRACTOR_IDS.length;
      const principalFirst = FIRST_NAMES[idx % FIRST_NAMES.length];
      const principalLast = INITIAL_SURNAMES[(idx * 3) % INITIAL_SURNAMES.length];

      const rec: SchoolRecord = {
        id,
        schoolId: legacy?.schoolId || `ENIL-SCH-${String(idx + 1).padStart(5, '0')}`,
        code,
        name,
        udiseCode,
        udiseStatus,
        registrationNo: `EDU-${d.state === 'Andhra Pradesh' ? 'AP' : 'TN'}-${2000 + (idx % 25)}-${String(idx + 100)}`,
        category,
        schoolType: category === 'Aided / Private' ? 'Aided' : 'Government',
        managementType: category === 'Aided / Private' ? 'Private Trust' : r3 < 0.15 ? 'Municipal / Corporation' : 'State Dept of Education',
        educationLevel: category === 'Primary School' ? 'Primary' : category === 'Government HSS' ? 'Higher Secondary' : 'Secondary',
        enabled: idx % 175 !== 0,
        zoneId: legacy?.zoneId || d.zoneId,
        regionalOfficeId: legacy?.regionalOfficeId || defaultOfficeId,
        districtId: legacy?.districtId || d.id,
        blockOrMandal: legacy?.blockOrMandal || `${d.name} Block ${1 + (s % 6)}`,
        villageOrTown: town,
        address: legacy?.address || `${10 + (idx % 120)} ${town} Main Road, ${d.name}`,
        pinCode: legacy?.pinCode || d.pinCode || '600001',
        latitude,
        longitude,
        gpsStatus,
        gpsVerifiedBy: gpsStatus === 'Verified' ? 'Karthik Subramanian' : undefined,
        gpsVerifiedAt: gpsStatus === 'Verified' ? '2026-11-18' : undefined,
        phone: `+91 ${d.state === 'Andhra Pradesh' ? '89' : '44'} ${2000 + (idx % 7999)} ${1000 + (idx % 8999)}`,
        email: `${code.toLowerCase()}@schools.enilsolar.org`,
        principalName: legacy?.principalName || `${principalFirst} ${principalLast}`,
        principalPhone: `+91 9${String(100000000 + ((idx * 7919) % 899999999))}`,
        adminOfficer: `${FIRST_NAMES[(idx + 5) % FIRST_NAMES.length]} ${INITIAL_SURNAMES[(idx + 2) % INITIAL_SURNAMES.length]}`,
        emergencyContact: `+91 98${String(10000000 + ((idx * 6131) % 89999999))}`,
        buildingCount,
        floorCount: 1 + (idx % 3),
        roofAreaSqFt: legacy?.roofAreaSqFt ?? (1800 + (idx % 8) * 450),
        electricalPhase: solarCapacityKw >= 20 ? 'Three Phase' : 'Single Phase',
        sanctionedLoadKw: solarCapacityKw + 10,
        solarCapacityKw,
        plantCount: legacy?.plantCount ?? (solarCapacityKw >= 35 ? 2 : 1),
        plantStatus,
        projectCode: d.state === 'Andhra Pradesh' ? PROJECT_CODES[3 + (idx % 2)] : PROJECT_CODES[idx % 3],
        contractorId: CONTRACTOR_IDS[ctrIdx],
        subcontractorId: SUBCONTRACTOR_IDS[subIdx],
        buildings: buildBuildingsForSchool(idx, id, solarCapacityKw, buildingCount, plantStatus),
        documents: [
          { id: `${id}-doc1`, name: `${code}_Site_Survey.pdf`, docType: 'Site Survey', uploadedAt: '2026-09-12', sizeLabel: '1.4 MB' },
          ...(udiseStatus === 'Verified'
            ? [{ id: `${id}-doc2`, name: `${code}_UDISE_Cert.pdf`, docType: 'UDISE Certificate' as const, uploadedAt: '2026-10-02', sizeLabel: '480 KB' }]
            : []),
        ],
        photosCount: 2 + (idx % 6),
        updatedAt: `2026-12-${String(1 + (idx % 26)).padStart(2, '0')}`,
        history: [
          { id: `${id}-h1`, time: '2026-06-15 10:00', actor: 'System Migration', category: 'Registration', summary: `Registered in ${d.name} (${d.code})` },
        ],
      };

      const delta = deltas[id];
      if (delta) {
        const effectiveDist = delta.districtId ? distById.get(delta.districtId) : undefined;
        schools[idx] = {
          ...rec,
          ...delta,
          zoneId: delta.zoneId || effectiveDist?.zoneId || rec.zoneId,
          regionalOfficeId: delta.regionalOfficeId || effectiveDist?.regionalOfficeId || rec.regionalOfficeId,
          history: delta.extraHistory ? [...delta.extraHistory, ...rec.history] : rec.history,
        };
      } else {
        schools[idx] = rec;
      }
    }
  }

  // Merge user-registered custom schools at the top for immediate visibility
  const mergedCustoms = customSchools.map((cs) => {
    const delta = deltas[cs.id];
    if (!delta) return cs;
    return {
      ...cs,
      ...delta,
      history: delta.extraHistory ? [...delta.extraHistory, ...cs.history] : cs.history,
    };
  });

  return [...mergedCustoms, ...schools.filter(Boolean)];
}

export function detectUdiseDuplicates(schools: SchoolRecord[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const s of schools) {
    const code = s.udiseCode.trim();
    if (!code) continue;
    const arr = map.get(code) || [];
    arr.push(s.id);
    map.set(code, arr);
  }
  const dupes = new Map<string, string[]>();
  for (const [code, ids] of map.entries()) {
    if (ids.length > 1) dupes.set(code, ids);
  }
  return dupes;
}

export function detectGpsAnomalies(schools: SchoolRecord[]): {
  missing: SchoolRecord[];
  duplicateCoords: Map<string, SchoolRecord[]>;
  suspicious: SchoolRecord[];
} {
  const missing: SchoolRecord[] = [];
  const suspicious: SchoolRecord[] = [];
  const coordBuckets = new Map<string, SchoolRecord[]>();

  for (const s of schools) {
    if (s.latitude === null || s.longitude === null || Number.isNaN(s.latitude) || Number.isNaN(s.longitude)) {
      missing.push(s);
      continue;
    }
    if (!isWithinProjectBounds(s.latitude, s.longitude) || s.gpsStatus === 'Suspicious') {
      suspicious.push(s);
    }
    const key = `${s.latitude.toFixed(4)},${s.longitude.toFixed(4)}`;
    const bucket = coordBuckets.get(key) || [];
    bucket.push(s);
    coordBuckets.set(key, bucket);
  }

  const duplicateCoords = new Map<string, SchoolRecord[]>();
  for (const [key, list] of coordBuckets.entries()) {
    if (list.length > 1) duplicateCoords.set(key, list);
  }

  return { missing, duplicateCoords, suspicious };
}

export function computeDistrictStats(districts: District[], schools: SchoolRecord[]) {
  const schoolsByDistrict = new Map<string, number>();
  const plantsByDistrict = new Map<string, number>();
  const kwByDistrict = new Map<string, number>();
  const udiseVerifiedByDistrict = new Map<string, number>();
  const gpsVerifiedByDistrict = new Map<string, number>();

  for (const s of schools) {
    schoolsByDistrict.set(s.districtId, (schoolsByDistrict.get(s.districtId) || 0) + 1);
    plantsByDistrict.set(s.districtId, (plantsByDistrict.get(s.districtId) || 0) + s.plantCount);
    kwByDistrict.set(s.districtId, (kwByDistrict.get(s.districtId) || 0) + s.solarCapacityKw);
    if (s.udiseStatus === 'Verified' || s.udiseStatus === 'Mapped') {
      udiseVerifiedByDistrict.set(s.districtId, (udiseVerifiedByDistrict.get(s.districtId) || 0) + 1);
    }
    if (s.gpsStatus === 'Verified') {
      gpsVerifiedByDistrict.set(s.districtId, (gpsVerifiedByDistrict.get(s.districtId) || 0) + 1);
    }
  }

  const totalDistricts = districts.length;
  const activeDistricts = districts.filter((d) => d.enabled !== false).length;
  const inactiveDistricts = totalDistricts - activeDistricts;
  const totalEmployees = districts.reduce((a, d) => a + (d.employeeCount || 0), 0);
  const unassignedManagers = districts.filter((d) => !d.districtManager || d.districtManager === 'Unassigned').length;
  const avgSurveyPct = totalDistricts > 0 ? Math.round(districts.reduce((a, d) => a + (d.surveyProgressPct || 0), 0) / totalDistricts) : 0;
  const avgInstallPct = totalDistricts > 0 ? Math.round(districts.reduce((a, d) => a + (d.installProgressPct || 0), 0) / totalDistricts) : 0;
  const totalPlants = districts.reduce((a, d) => a + (d.commissionedPlants || 0), 0);

  return {
    totalDistricts,
    activeDistricts,
    inactiveDistricts,
    totalEmployees,
    unassignedManagers,
    avgSurveyPct,
    avgInstallPct,
    totalPlants,
    schoolsByDistrict,
    plantsByDistrict,
    kwByDistrict,
    udiseVerifiedByDistrict,
    gpsVerifiedByDistrict,
  };
}

export function computeSchoolStats(schools: SchoolRecord[]) {
  let active = 0;
  let inactive = 0;
  let udiseMapped = 0;
  let udiseVerified = 0;
  let udisePending = 0;
  let udiseUnmapped = 0;
  let udiseDuplicate = 0;
  let udiseInvalid = 0;
  let gpsVerified = 0;
  let gpsMissing = 0;
  let gpsDuplicate = 0;
  let gpsSuspicious = 0;
  let totalPlants = 0;
  let totalKw = 0;

  for (const s of schools) {
    if (s.enabled) active++;
    else inactive++;
    if (s.udiseStatus === 'Verified') udiseVerified++;
    if (s.udiseStatus === 'Mapped' || s.udiseStatus === 'Verified') udiseMapped++;
    if (s.udiseStatus === 'Pending Verification') udisePending++;
    if (s.udiseStatus === 'Unmapped') udiseUnmapped++;
    if (s.udiseStatus === 'Duplicate') udiseDuplicate++;
    if (s.udiseStatus === 'Invalid') udiseInvalid++;
    if (s.gpsStatus === 'Verified') gpsVerified++;
    if (s.gpsStatus === 'Missing') gpsMissing++;
    if (s.gpsStatus === 'Duplicate') gpsDuplicate++;
    if (s.gpsStatus === 'Suspicious') gpsSuspicious++;
    totalPlants += s.plantCount;
    totalKw += s.solarCapacityKw;
  }

  const total = schools.length;
  return {
    total,
    active,
    inactive,
    udiseMapped,
    udiseVerified,
    udisePending,
    udiseUnmapped,
    udiseDuplicate,
    udiseInvalid,
    udiseCoveragePct: total > 0 ? Math.round((udiseMapped / total) * 1000) / 10 : 0,
    gpsVerified,
    gpsMissing,
    gpsDuplicate,
    gpsSuspicious,
    gpsCoveragePct: total > 0 ? Math.round(((total - gpsMissing) / total) * 1000) / 10 : 0,
    gpsVerifiedPct: total > 0 ? Math.round((gpsVerified / total) * 1000) / 10 : 0,
    totalPlants,
    totalMw: Math.round((totalKw / 1000) * 10) / 10,
  };
}

export function canDeactivateDistrict(district: District, schoolCount: number): {
  allowed: boolean;
  blockers: string[];
  warning: string | null;
} {
  const blockers: string[] = [];
  if ((district.activeProjects || 0) > 0) {
    blockers.push(`${district.activeProjects} active solar project(s) mapped`);
  }
  if (schoolCount > 0 && district.enabled !== false) {
    blockers.push(`${schoolCount.toLocaleString('en-IN')} schools assigned — transfer schools or confirm administrative hold`);
  }
  const warning =
    (district.historicalTransactions || 0) > 0
      ? `Hard deletion is blocked (${district.historicalTransactions} historical records). Controlled deactivation preserves full audit history.`
      : null;
  return { allowed: blockers.length === 0, blockers, warning };
}

export interface UdiseBulkPreviewRow {
  rowNum: number;
  schoolCode: string;
  udiseCode: string;
  valid: boolean;
  errors: string[];
  matchedSchoolId?: string;
  matchedSchoolName?: string;
}

export function parseUdiseBulkCsv(
  csvText: string,
  schools: SchoolRecord[],
  allowDuplicates: boolean
): UdiseBulkPreviewRow[] {
  const byCode = new Map(schools.map((s) => [s.code.toUpperCase(), s]));
  const existingUdise = new Map<string, string>();
  for (const s of schools) {
    if (s.udiseCode) existingUdise.set(s.udiseCode, s.code);
  }
  const seenInFile = new Set<string>();

  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const startIdx = lines[0].toLowerCase().includes('school') ? 1 : 0;

  return lines.slice(startIdx).map((line, i) => {
    const [schoolCodeRaw = '', udiseRaw = ''] = line.split(',').map((c) => c.trim());
    const schoolCode = schoolCodeRaw.toUpperCase();
    const udiseCode = udiseRaw.trim();
    const errors: string[] = [];

    const matched = byCode.get(schoolCode);
    if (!matched) errors.push(`School code "${schoolCode}" not found`);
    if (!isValidUdiseFormat(udiseCode)) {
      errors.push('UDISE must be exactly 11 numeric digits');
    } else {
      const existingOwner = existingUdise.get(udiseCode);
      if (existingOwner && existingOwner !== schoolCode && !allowDuplicates) {
        errors.push(`Duplicate UDISE already mapped to ${existingOwner}`);
      }
      if (seenInFile.has(udiseCode) && !allowDuplicates) {
        errors.push('Duplicate UDISE inside uploaded CSV');
      }
      seenInFile.add(udiseCode);
    }

    return {
      rowNum: i + 1 + startIdx,
      schoolCode,
      udiseCode,
      valid: errors.length === 0,
      errors,
      matchedSchoolId: matched?.id,
      matchedSchoolName: matched?.name,
    };
  });
}

export function validateUdiseMapping(
  schoolId: string,
  newUdiseCode: string,
  schools: SchoolRecord[],
  allowDuplicates: boolean
): { valid: boolean; error?: string; warning?: string; isDuplicate?: boolean } {
  const cleaned = newUdiseCode.trim();
  if (!cleaned) {
    return { valid: true, warning: 'Clearing UDISE will mark this school as Unmapped.' };
  }
  if (!isValidUdiseFormat(cleaned)) {
    return { valid: false, error: 'Invalid UDISE format. Must be exactly 11 numeric digits.' };
  }
  const conflict = schools.find((s) => s.id !== schoolId && s.udiseCode.trim() === cleaned);
  if (conflict) {
    if (!allowDuplicates) {
      return {
        valid: false,
        isDuplicate: true,
        error: `Duplicate UDISE detected: already assigned to ${conflict.name} (${conflict.code}). Enable Authorised Exception to override.`,
      };
    }
    return {
      valid: true,
      isDuplicate: true,
      warning: `Authorised duplicate override enabled — also assigned to ${conflict.code}.`,
    };
  }
  return { valid: true };
}

export const SEED_UDISE_HISTORY: UdiseMappingHistoryEntry[] = [
  {
    id: 'uh-1',
    time: '2026-12-22 14:20',
    actor: 'Aishvarya S',
    schoolId: 'sch-101',
    schoolCode: 'SCH-CHN-001',
    schoolName: 'Govt. Higher Secondary School, Saidapet',
    previousCode: '33020100100',
    newCode: '33020100101',
    newStatus: 'Verified',
    reason: 'Corrected check-digit per TN Education Dept circular',
  },
  {
    id: 'uh-2',
    time: '2026-12-20 11:05',
    actor: 'Karthik Subramanian',
    schoolId: 'sch-301',
    schoolCode: 'SCH-VZG-003',
    schoolName: 'ZPHS Seethammadhara',
    previousCode: '',
    newCode: '28130100304',
    newStatus: 'Verified',
    reason: 'Initial UDISE verification against AP School Education registry',
  },
];

export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
