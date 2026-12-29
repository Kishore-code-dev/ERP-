import {
  ContractorProfile,
  District,
  OemProfile,
  SchoolRecord,
  SubcontractorProfile,
  VendorCategory,
  VendorProfile,
  Zone,
} from './types';

export const ALL_VENDOR_CATEGORIES: VendorCategory[] = [
  'Solar Panel',
  'Inverter',
  'Battery',
  'Electrical Component',
  'Cable & Connector',
  'Mounting Structure',
  'Monitoring Equipment',
  'Spare Parts',
  'Logistics',
  'Service',
  'Other Approved',
];

export const SEED_CONTRACTORS: ContractorProfile[] = [
  {
    id: 'ctr-1',
    code: 'CTR-001',
    name: 'SunGrid Infrastructure Pvt. Ltd.',
    registrationNo: 'ENIL-EPC-2024-001',
    gstNumber: '33AAECS4912Q1Z5',
    panNumber: 'AAECS4912Q',
    cinOrLlpin: 'U40106TN2016PTC109842',
    email: 'contracts@sungridinfra.in',
    phone: '+91 44 4210 8820',
    website: 'https://sungridinfra.in',
    address: '42 Industrial Estate, Guindy, Chennai - 600032',
    representativeName: 'V. Natarajan',
    representativePhone: '+91 98400 22119',
    coordinatorName: 'Shyamala K',
    staffCount: 148,
    category: 'EPC Turnkey',
    assignedZoneIds: ['z-north', 'z-west', 'z-ap'],
    assignedDistrictIds: ['dt-chn', 'dt-tvr', 'dt-kpm', 'dt-vlr', 'dt-cbe', 'dt-slm', 'dt-vzg', 'dt-gnt'],
    assignedProjectCodes: ['ENIL-TN-P1', 'ENIL-AP-P1'],
    assignedSchoolCount: 2450,
    contractNumber: 'WO/ENIL/EPC/2025/014',
    contractType: 'Turnkey EPC',
    contractStartDate: '2025-04-01',
    contractEndDate: '2027-03-31',
    contractValueInr: 425000000,
    scopeSummary: 'End-to-end survey, structure, solar PV, AC/DC BOS, testing & commissioning across 8 districts.',
    agreementStatus: 'Signed',
    performanceRating: 4.7,
    approvalStatus: 'Approved',
    enabled: true,
    historicalTransactions: 84,
    documents: [
      { id: 'cd-1', name: 'SunGrid_Master_EPC_Agreement.pdf', docType: 'Contract Agreement', uploadedAt: '2025-04-02', sizeLabel: '3.8 MB' },
      { id: 'cd-2', name: 'GST_Certificate_SunGrid.pdf', docType: 'Tax Compliance', uploadedAt: '2025-03-25', sizeLabel: '620 KB' },
    ],
    billingHistory: [
      { id: 'cb-1', invoiceNo: 'SG/INV/2026/114', date: '2026-11-30', projectCode: 'ENIL-TN-P1', amountInr: 18500000, status: 'Paid' },
      { id: 'cb-2', invoiceNo: 'SG/INV/2026/129', date: '2026-12-18', projectCode: 'ENIL-AP-P1', amountInr: 11200000, status: 'Verified' },
    ],
    updatedAt: '2026-12-21',
    activityLog: [{ id: 'ca-1', time: '2026-12-21 10:15', actor: 'Aishvarya S', action: 'Verified annual contract compliance' }],
  },
  {
    id: 'ctr-2',
    code: 'CTR-002',
    name: 'Cauvery Solar Systems LLP',
    registrationNo: 'ENIL-EPC-2024-002',
    gstNumber: '33AAFCC7781M1Z2',
    panNumber: 'AAFCC7781M',
    cinOrLlpin: 'AAN-8841',
    email: 'projects@cauverysolar.co.in',
    phone: '+91 452 258 4410',
    website: 'https://cauverysolar.co.in',
    address: '19 SIDCO Park, Kappalur, Madurai - 625008',
    representativeName: 'S. Rajendran',
    representativePhone: '+91 94430 66210',
    coordinatorName: 'Bharath M',
    staffCount: 112,
    category: 'Rooftop Solar',
    assignedZoneIds: ['z-north', 'z-south', 'z-ap'],
    assignedDistrictIds: ['dt-chn', 'dt-cgl', 'dt-vlr', 'dt-rpt', 'dt-mdu', 'dt-tvl', 'dt-egd', 'dt-gnt', 'dt-nlr'],
    assignedProjectCodes: ['ENIL-TN-P1', 'ENIL-TN-P2', 'ENIL-AP-P2'],
    assignedSchoolCount: 2120,
    contractNumber: 'WO/ENIL/EPC/2025/019',
    contractType: 'Supply & Install',
    contractStartDate: '2025-05-01',
    contractEndDate: '2027-04-30',
    contractValueInr: 318000000,
    scopeSummary: 'Rooftop solar deployment and net-metering coordination for secondary & higher secondary schools.',
    agreementStatus: 'Signed',
    performanceRating: 4.5,
    approvalStatus: 'Approved',
    enabled: true,
    historicalTransactions: 62,
    documents: [
      { id: 'cd-3', name: 'Cauvery_LLP_Agreement_2025.pdf', docType: 'Contract Agreement', uploadedAt: '2025-05-04', sizeLabel: '2.9 MB' },
    ],
    billingHistory: [
      { id: 'cb-3', invoiceNo: 'CS/2026/088', date: '2026-12-05', projectCode: 'ENIL-TN-P2', amountInr: 9400000, status: 'Paid' },
    ],
    updatedAt: '2026-12-19',
    activityLog: [{ id: 'ca-2', time: '2026-12-19 15:40', actor: 'Aishvarya S', action: 'Updated district mapping for AP-P2' }],
  },
  {
    id: 'ctr-3',
    code: 'CTR-003',
    name: 'Deccan Renewables Engineering',
    registrationNo: 'ENIL-EPC-2024-003',
    gstNumber: '33AABCD5120L1Z8',
    panNumber: 'AABCD5120L',
    cinOrLlpin: 'U40300TN2019PTC131024',
    email: 'ops@deccanrenewables.in',
    phone: '+91 452 241 7722',
    website: 'https://deccanrenewables.in',
    address: '88 Bypass Road, Ponmeni, Madurai - 625016',
    representativeName: 'G. Arumugam',
    representativePhone: '+91 98421 55102',
    coordinatorName: 'Janani P',
    staffCount: 84,
    category: 'Electrical & Grid',
    assignedZoneIds: ['z-north', 'z-south'],
    assignedDistrictIds: ['dt-kpm', 'dt-tvm', 'dt-mdu', 'dt-dgl', 'dt-thn'],
    assignedProjectCodes: ['ENIL-TN-P2'],
    assignedSchoolCount: 1640,
    contractNumber: 'WO/ENIL/EPC/2025/028',
    contractType: 'Turnkey EPC',
    contractStartDate: '2025-07-01',
    contractEndDate: '2026-12-31',
    contractValueInr: 192000000,
    scopeSummary: 'Grid synchronization, HT/LT panel upgrades & school rooftop installations.',
    agreementStatus: 'Under Renewal',
    performanceRating: 4.1,
    approvalStatus: 'Approved',
    enabled: true,
    historicalTransactions: 41,
    documents: [
      { id: 'cd-4', name: 'Deccan_Renewal_Draft.pdf', docType: 'Renewal Draft', uploadedAt: '2026-12-10', sizeLabel: '1.7 MB' },
    ],
    billingHistory: [
      { id: 'cb-4', invoiceNo: 'DR/2026/051', date: '2026-12-12', projectCode: 'ENIL-TN-P2', amountInr: 6800000, status: 'Pending' },
    ],
    updatedAt: '2026-12-16',
    activityLog: [{ id: 'ca-3', time: '2026-12-16 09:30', actor: 'Aishvarya S', action: 'Flagged contract agreement for renewal' }],
  },
  {
    id: 'ctr-4',
    code: 'CTR-004',
    name: 'BayEnergy Projects India Pvt. Ltd.',
    registrationNo: 'ENIL-EPC-2024-004',
    gstNumber: '37AABCB9914R1Z9',
    panNumber: 'AABCB9914R',
    cinOrLlpin: 'U40108AP2018PTC108214',
    email: 'bids@bayenergy.in',
    phone: '+91 891 274 9901',
    website: 'https://bayenergy.in',
    address: 'Plot 24, Autonagar, Visakhapatnam - 530012',
    representativeName: 'K. Satyanarayana',
    representativePhone: '+91 98480 44319',
    coordinatorName: 'Sujatha R',
    staffCount: 126,
    category: 'EPC Turnkey',
    assignedZoneIds: ['z-south', 'z-ap'],
    assignedDistrictIds: ['dt-tvl', 'dt-tuk', 'dt-rmd', 'dt-kny', 'dt-vzg', 'dt-vzm', 'dt-skm', 'dt-egd'],
    assignedProjectCodes: ['ENIL-AP-P1', 'ENIL-AP-P2'],
    assignedSchoolCount: 1860,
    contractNumber: 'WO/ENIL/EPC/2025/033',
    contractType: 'Turnkey EPC',
    contractStartDate: '2025-06-15',
    contractEndDate: '2027-06-14',
    contractValueInr: 285000000,
    scopeSummary: 'Coastal-grade wind-rated solar mounting & EPC execution across coastal AP and southern TN.',
    agreementStatus: 'Signed',
    performanceRating: 4.6,
    approvalStatus: 'Approved',
    enabled: true,
    historicalTransactions: 53,
    documents: [
      { id: 'cd-5', name: 'BayEnergy_WindLoad_Compliance.pdf', docType: 'Technical Compliance', uploadedAt: '2025-06-20', sizeLabel: '2.2 MB' },
    ],
    billingHistory: [
      { id: 'cb-5', invoiceNo: 'BE/2026/210', date: '2026-12-08', projectCode: 'ENIL-AP-P1', amountInr: 14100000, status: 'Verified' },
    ],
    updatedAt: '2026-12-20',
    activityLog: [{ id: 'ca-4', time: '2026-12-20 12:00', actor: 'Aishvarya S', action: 'Confirmed cyclone-grade mounting SLA' }],
  },
  {
    id: 'ctr-5',
    code: 'CTR-005',
    name: 'Kongu GreenTech Solutions',
    registrationNo: 'ENIL-EPC-2025-005',
    gstNumber: '33AAFCK3318D1Z1',
    panNumber: 'AAFCK3318D',
    cinOrLlpin: 'U40100TN2022PTC154009',
    email: 'admin@kongugreentech.in',
    phone: '+91 422 267 1900',
    website: 'https://kongugreentech.in',
    address: '56 Avinashi Road, Peelamedu, Coimbatore - 641004',
    representativeName: 'M. Selvakumar',
    representativePhone: '+91 98422 88014',
    coordinatorName: 'Karpagam S',
    staffCount: 68,
    category: 'O&M Partner',
    assignedZoneIds: ['z-west'],
    assignedDistrictIds: ['dt-cbe', 'dt-tpr', 'dt-erd', 'dt-slm', 'dt-nmk', 'dt-nlg'],
    assignedProjectCodes: ['ENIL-TN-P3'],
    assignedSchoolCount: 1430,
    contractNumber: 'WO/ENIL/OM/2026/007',
    contractType: 'O&M SLA',
    contractStartDate: '2026-01-01',
    contractEndDate: '2028-12-31',
    contractValueInr: 142000000,
    scopeSummary: 'West zone installation support, preventive maintenance & 5-year cleaning SLA.',
    agreementStatus: 'Signed',
    performanceRating: 4.3,
    approvalStatus: 'Pending Review',
    enabled: true,
    historicalTransactions: 18,
    documents: [
      { id: 'cd-6', name: 'Kongu_OM_SLA_2026.pdf', docType: 'Contract Agreement', uploadedAt: '2026-01-03', sizeLabel: '2.1 MB' },
    ],
    billingHistory: [],
    updatedAt: '2026-12-22',
    activityLog: [{ id: 'ca-5', time: '2026-12-22 16:45', actor: 'Aishvarya S', action: 'Pending final credential review for TN-P3 expansion' }],
  },
];

export const SEED_SUBCONTRACTORS: SubcontractorProfile[] = [
  { id: 'sub-1', code: 'SUB-001', name: 'Apex Mount Fabricators', parentContractorId: 'ctr-1', gstNumber: '33AAAPA1122C1Z1', panNumber: 'AAAPA1122C', email: 'dispatch@apexmount.in', phone: '+91 98401 33001', representativeName: 'D. Kumar', workforceSize: 38, specialisation: 'Mounting Structures', assignedProjectCodes: ['ENIL-TN-P1'], assignedDistrictIds: ['dt-chn', 'dt-tvr'], assignedSchoolCodes: ['SCH-CHN-001'], assignedSchoolCount: 420, workOrderNo: 'SG-SUB-2026-01', validityStart: '2026-01-01', validityEnd: '2027-03-31', workOrderValueInr: 18500000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 29, documents: [], updatedAt: '2026-12-18', activityLog: [] },
  { id: 'sub-2', code: 'SUB-002', name: 'Metro Cable & Earthing Crew', parentContractorId: 'ctr-1', gstNumber: '33AABPM2233E1Z4', panNumber: 'AABPM2233E', email: 'metrocrew@gmail.com', phone: '+91 98401 33002', representativeName: 'R. Murugan', workforceSize: 26, specialisation: 'DC/AC Cabling', assignedProjectCodes: ['ENIL-TN-P1'], assignedDistrictIds: ['dt-kpm', 'dt-vlr'], assignedSchoolCodes: ['SCH-VLR-014'], assignedSchoolCount: 380, workOrderNo: 'SG-SUB-2026-02', validityStart: '2026-02-01', validityEnd: '2027-03-31', workOrderValueInr: 12400000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 21, documents: [], updatedAt: '2026-12-17', activityLog: [] },
  { id: 'sub-3', code: 'SUB-003', name: 'Vaigai Civil Works', parentContractorId: 'ctr-2', gstNumber: '33AACPV3344G1Z7', panNumber: 'AACPV3344G', email: 'vaigaicivil@in.com', phone: '+91 94431 44003', representativeName: 'P. Kannan', workforceSize: 32, specialisation: 'Civil Works', assignedProjectCodes: ['ENIL-TN-P2'], assignedDistrictIds: ['dt-mdu', 'dt-dgl'], assignedSchoolCodes: ['SCH-MDU-008'], assignedSchoolCount: 360, workOrderNo: 'CS-SUB-2026-04', validityStart: '2026-01-15', validityEnd: '2027-04-30', workOrderValueInr: 9800000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 18, documents: [], updatedAt: '2026-12-16', activityLog: [] },
  { id: 'sub-4', code: 'SUB-004', name: 'Southern Module Erectors', parentContractorId: 'ctr-2', gstNumber: '33AADPS4455H1Z2', panNumber: 'AADPS4455H', email: 'erectors.south@gmail.com', phone: '+91 94431 44004', representativeName: 'A. Velu', workforceSize: 28, specialisation: 'Module Installation', assignedProjectCodes: ['ENIL-TN-P2'], assignedDistrictIds: ['dt-cgl', 'dt-tvl'], assignedSchoolCodes: [], assignedSchoolCount: 340, workOrderNo: 'CS-SUB-2026-06', validityStart: '2026-03-01', validityEnd: '2027-04-30', workOrderValueInr: 11200000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 14, documents: [], updatedAt: '2026-12-15', activityLog: [] },
  { id: 'sub-5', code: 'SUB-005', name: 'Pandian Test & Commission Labs', parentContractorId: 'ctr-3', gstNumber: '33AAEPP5566J1Z8', panNumber: 'AAEPP5566J', email: 'labs@pandianenergy.in', phone: '+91 98421 55005', representativeName: 'Er. S. Vijay', workforceSize: 16, specialisation: 'Testing & Commissioning', assignedProjectCodes: ['ENIL-TN-P2'], assignedDistrictIds: ['dt-mdu', 'dt-thn'], assignedSchoolCodes: ['SCH-MDU-008'], assignedSchoolCount: 290, workOrderNo: 'DR-SUB-2026-01', validityStart: '2025-10-01', validityEnd: '2026-12-31', workOrderValueInr: 7600000, approvalStatus: 'Pending Review', enabled: true, historicalTransactions: 11, documents: [], updatedAt: '2026-12-19', activityLog: [] },
  { id: 'sub-6', code: 'SUB-006', name: 'LightningSafe Earthing Systems', parentContractorId: 'ctr-3', gstNumber: '33AAFPL6677K1Z3', panNumber: 'AAFPL6677K', email: 'info@lightningsafe.in', phone: '+91 98421 55006', representativeName: 'T. Balasundaram', workforceSize: 20, specialisation: 'Earthing & Lightning', assignedProjectCodes: ['ENIL-TN-P2'], assignedDistrictIds: ['dt-tvm', 'dt-kpm'], assignedSchoolCodes: [], assignedSchoolCount: 260, workOrderNo: 'DR-SUB-2026-02', validityStart: '2026-01-01', validityEnd: '2027-01-31', workOrderValueInr: 6200000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 9, documents: [], updatedAt: '2026-12-14', activityLog: [] },
  { id: 'sub-7', code: 'SUB-007', name: 'Vizag Marine Mounts', parentContractorId: 'ctr-4', gstNumber: '37AAGPV7788L1Z5', panNumber: 'AAGPV7788L', email: 'ops@vizagmounts.in', phone: '+91 98481 66007', representativeName: 'K. Prasad', workforceSize: 42, specialisation: 'Mounting Structures', assignedProjectCodes: ['ENIL-AP-P1'], assignedDistrictIds: ['dt-vzg', 'dt-vzm', 'dt-skm'], assignedSchoolCodes: ['SCH-VZG-003'], assignedSchoolCount: 480, workOrderNo: 'BE-SUB-2026-01', validityStart: '2026-01-01', validityEnd: '2027-06-14', workOrderValueInr: 22400000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 31, documents: [], updatedAt: '2026-12-20', activityLog: [] },
  { id: 'sub-8', code: 'SUB-008', name: 'Godavari Grid Wiring Team', parentContractorId: 'ctr-4', gstNumber: '37AAHPG8899M1Z9', panNumber: 'AAHPG8899M', email: 'team@godavariwiring.in', phone: '+91 98481 66008', representativeName: 'N. Srinivas', workforceSize: 29, specialisation: 'DC/AC Cabling', assignedProjectCodes: ['ENIL-AP-P2'], assignedDistrictIds: ['dt-egd', 'dt-gnt'], assignedSchoolCodes: [], assignedSchoolCount: 350, workOrderNo: 'BE-SUB-2026-03', validityStart: '2026-02-15', validityEnd: '2027-06-14', workOrderValueInr: 13800000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 16, documents: [], updatedAt: '2026-12-12', activityLog: [] },
  { id: 'sub-9', code: 'SUB-009', name: 'Nilgiri High-Altitude Riggers', parentContractorId: 'ctr-5', gstNumber: '33AAIPN9900N1Z1', panNumber: 'AAIPN9900N', email: 'riggers@nilgirisolar.in', phone: '+91 98422 77009', representativeName: 'M. Rajan', workforceSize: 18, specialisation: 'Module Installation', assignedProjectCodes: ['ENIL-TN-P3'], assignedDistrictIds: ['dt-cbe', 'dt-nlg'], assignedSchoolCodes: [], assignedSchoolCount: 240, workOrderNo: 'KG-SUB-2026-01', validityStart: '2026-01-01', validityEnd: '2028-01-01', workOrderValueInr: 8900000, approvalStatus: 'Approved', enabled: true, historicalTransactions: 12, documents: [], updatedAt: '2026-12-10', activityLog: [] },
  { id: 'sub-10', code: 'SUB-010', name: 'Erode Civil & Waterproofing', parentContractorId: 'ctr-5', gstNumber: '33AAJPE1011P1Z6', panNumber: 'AAJPE1011P', email: 'erodecivil@yahoo.in', phone: '+91 98422 77010', representativeName: 'C. Gopal', workforceSize: 22, specialisation: 'Civil Works', assignedProjectCodes: ['ENIL-TN-P3'], assignedDistrictIds: ['dt-erd', 'dt-slm', 'dt-tpr'], assignedSchoolCodes: [], assignedSchoolCount: 310, workOrderNo: 'KG-SUB-2026-02', validityStart: '2026-03-01', validityEnd: '2027-12-31', workOrderValueInr: 10500000, approvalStatus: 'Suspended', enabled: false, historicalTransactions: 8, documents: [], updatedAt: '2026-12-08', activityLog: [] },
];

export const SEED_VENDORS: VendorProfile[] = [
  { id: 'vnd-1', code: 'VND-001', name: 'Bharat Solar Modules Ltd.', category: 'Solar Panel', gstNumber: '33AABCB1100A1Z2', panNumber: 'AABCB1100A', email: 'sales@bharatsolar.in', phone: '+91 44 4500 1200', contactPerson: 'Arjun Mehta', city: 'Chennai', state: 'Tamil Nadu', bankName: 'HDFC Bank', accountHolder: 'Bharat Solar Modules Ltd.', accountNumber: '50200048192834', ifscCode: 'HDFC0000412', branchName: 'Guindy Branch', suppliedMaterials: ['550Wp Mono PERC Panel', '580Wp Bifacial Module'], mappedOemIds: ['oem-1', 'oem-2'], quotationsCount: 28, openPoCount: 4, completedPoCount: 32, onTimeDeliveryPct: 96, invoicesTotalInr: 148000000, rating: 4.8, validUntil: '2027-12-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 48, recentPos: [{ id: 'po-1', poNumber: 'PO/ENIL/2026/401', date: '2026-12-12', itemSummary: '1,200 x 550Wp Mono PERC', valueInr: 18400000, deliveryStatus: 'In Transit' }], documents: [], updatedAt: '2026-12-20', activityLog: [] },
  { id: 'vnd-2', code: 'VND-002', name: 'VoltEdge Power Electronics', category: 'Inverter', gstNumber: '27AADCV2200B1Z5', panNumber: 'AADCV2200B', email: 'orders@voltedge.co.in', phone: '+91 22 6610 9900', contactPerson: 'Neha Kulkarni', city: 'Pune', state: 'Maharashtra', bankName: 'ICICI Bank', accountHolder: 'VoltEdge Power Electronics', accountNumber: '003905018842', ifscCode: 'ICIC0000039', branchName: 'Shivajinagar Branch', suppliedMaterials: ['25kW String Inverter', '50kW String Inverter'], mappedOemIds: ['oem-3', 'oem-4'], quotationsCount: 21, openPoCount: 3, completedPoCount: 26, onTimeDeliveryPct: 94, invoicesTotalInr: 92000000, rating: 4.6, validUntil: '2027-09-30', approvalStatus: 'Approved', enabled: true, historicalTransactions: 36, recentPos: [{ id: 'po-2', poNumber: 'PO/ENIL/2026/389', date: '2026-12-05', itemSummary: '40 x SG50CX-P2 Inverters', valueInr: 7200000, deliveryStatus: 'Delivered' }], documents: [], updatedAt: '2026-12-19', activityLog: [] },
  { id: 'vnd-3', code: 'VND-003', name: 'IonCore Energy Storage', category: 'Battery', gstNumber: '36AAECI3300C1Z9', panNumber: 'AAECI3300C', email: 'enil@ioncore.in', phone: '+91 40 2345 7710', contactPerson: 'Raghuveer K', city: 'Hyderabad', state: 'Telangana', bankName: 'State Bank of India', accountHolder: 'IonCore Energy Storage', accountNumber: '39104488219', ifscCode: 'SBIN0004120', branchName: 'Madhapur Branch', suppliedMaterials: ['48V 200Ah LFP Rack', 'Hybrid BMS Module'], mappedOemIds: ['oem-5'], quotationsCount: 9, openPoCount: 1, completedPoCount: 8, onTimeDeliveryPct: 91, invoicesTotalInr: 24500000, rating: 4.4, validUntil: '2027-06-30', approvalStatus: 'Approved', enabled: true, historicalTransactions: 14, recentPos: [], documents: [], updatedAt: '2026-12-18', activityLog: [] },
  { id: 'vnd-4', code: 'VND-004', name: 'Kaveri Switchgear & Panels', category: 'Electrical Component', gstNumber: '33AAFCK4400D1Z1', panNumber: 'AAFCK4400D', email: 'sales@kaveriswitchgear.in', phone: '+91 422 249 3311', contactPerson: 'S. Dhamodaran', city: 'Coimbatore', state: 'Tamil Nadu', bankName: 'Axis Bank', accountHolder: 'Kaveri Switchgear & Panels', accountNumber: '91802004519821', ifscCode: 'UTIB0000249', branchName: 'Peelamedu Branch', suppliedMaterials: ['ACDB Panel 415V', 'DCDB 1000V', 'MCCB & SPD Kits'], mappedOemIds: ['oem-6'], quotationsCount: 34, openPoCount: 5, completedPoCount: 41, onTimeDeliveryPct: 93, invoicesTotalInr: 41200000, rating: 4.5, validUntil: '2027-11-30', approvalStatus: 'Approved', enabled: true, historicalTransactions: 52, recentPos: [], documents: [], updatedAt: '2026-12-15', activityLog: [] },
  { id: 'vnd-5', code: 'VND-005', name: 'Polycab & MC4 Direct Distributors', category: 'Cable & Connector', gstNumber: '33AAGCP5500E1Z6', panNumber: 'AAGCP5500E', email: 'b2b@cablenext.in', phone: '+91 44 2625 9012', contactPerson: 'R. Vignesh', city: 'Chennai', state: 'Tamil Nadu', bankName: 'Kotak Mahindra Bank', accountHolder: 'Polycab & MC4 Direct', accountNumber: '4412889012', ifscCode: 'KKBK0000462', branchName: 'Ambattur Branch', suppliedMaterials: ['4 sq.mm UV DC Cable', '6 sq.mm Solar Cable', 'MC4 Connectors'], mappedOemIds: ['oem-6'], quotationsCount: 42, openPoCount: 6, completedPoCount: 55, onTimeDeliveryPct: 97, invoicesTotalInr: 38600000, rating: 4.9, validUntil: '2028-03-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 64, recentPos: [], documents: [], updatedAt: '2026-12-22', activityLog: [] },
  { id: 'vnd-6', code: 'VND-006', name: 'SteelFrame Galv Structures', category: 'Mounting Structure', gstNumber: '37AAHCS6600F1Z3', panNumber: 'AAHCS6600F', email: 'sales@steelframe.co.in', phone: '+91 891 251 8890', contactPerson: 'M. Rao', city: 'Visakhapatnam', state: 'Andhra Pradesh', bankName: 'Union Bank of India', accountHolder: 'SteelFrame Galv Structures', accountNumber: '51010100994821', ifscCode: 'UBIN0908112', branchName: 'Gajuwaka Branch', suppliedMaterials: ['HDG Purlin & Rafter', 'Elevated Solar Structure Kit'], mappedOemIds: ['oem-7'], quotationsCount: 19, openPoCount: 2, completedPoCount: 22, onTimeDeliveryPct: 89, invoicesTotalInr: 62000000, rating: 4.3, validUntil: '2027-08-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 30, recentPos: [], documents: [], updatedAt: '2026-12-16', activityLog: [] },
  { id: 'vnd-7', code: 'VND-007', name: 'SenseGrid IoT Telemetry', category: 'Monitoring Equipment', gstNumber: '29AAICS7700G1Z8', panNumber: 'AAICS7700G', email: 'support@sensegrid.io', phone: '+91 80 4120 8822', contactPerson: 'Kavya Nair', city: 'Bengaluru', state: 'Karnataka', bankName: 'HDFC Bank', accountHolder: 'SenseGrid IoT Telemetry', accountNumber: '50200077412901', ifscCode: 'HDFC0001201', branchName: 'Indiranagar Branch', suppliedMaterials: ['4G SCADA Data Logger', 'Weather Irradiance Sensor'], mappedOemIds: ['oem-8'], quotationsCount: 14, openPoCount: 2, completedPoCount: 17, onTimeDeliveryPct: 95, invoicesTotalInr: 18400000, rating: 4.7, validUntil: '2027-10-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 22, recentPos: [], documents: [], updatedAt: '2026-12-21', activityLog: [] },
  { id: 'vnd-8', code: 'VND-008', name: 'SolarSpares Express Hub', category: 'Spare Parts', gstNumber: '33AAJCS8800H1Z2', panNumber: 'AAJCS8800H', email: 'parts@solarspares.in', phone: '+91 452 234 5560', contactPerson: 'Prakash T', city: 'Madurai', state: 'Tamil Nadu', bankName: 'Canara Bank', accountHolder: 'SolarSpares Express Hub', accountNumber: '110023948120', ifscCode: 'CNRB0001421', branchName: 'Simmakkal Branch', suppliedMaterials: ['DC Fuses', 'SPD Cartridges', 'Cooling Fans', 'MC4 Pair Kits'], mappedOemIds: ['oem-3', 'oem-6'], quotationsCount: 31, openPoCount: 4, completedPoCount: 48, onTimeDeliveryPct: 92, invoicesTotalInr: 9200000, rating: 4.4, validUntil: '2027-07-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 58, recentPos: [], documents: [], updatedAt: '2026-12-14', activityLog: [] },
  { id: 'vnd-9', code: 'VND-009', name: 'Coromandel Freight & Logistics', category: 'Logistics', gstNumber: '33AAKCC9900J1Z4', panNumber: 'AAKCC9900J', email: 'dispatch@coromandelfreight.in', phone: '+91 44 2590 7700', contactPerson: 'Suresh Pillai', city: 'Chennai', state: 'Tamil Nadu', bankName: 'ICICI Bank', accountHolder: 'Coromandel Freight & Logistics', accountNumber: '000905044123', ifscCode: 'ICIC0000009', branchName: 'George Town Branch', suppliedMaterials: ['Container Transport', 'Last-Mile School Delivery'], mappedOemIds: [], quotationsCount: 16, openPoCount: 2, completedPoCount: 29, onTimeDeliveryPct: 90, invoicesTotalInr: 14600000, rating: 4.2, validUntil: '2027-05-31', approvalStatus: 'Approved', enabled: true, historicalTransactions: 39, recentPos: [], documents: [], updatedAt: '2026-12-13', activityLog: [] },
  { id: 'vnd-10', code: 'VND-010', name: 'ThermScan Drone Inspection Services', category: 'Service', gstNumber: '33AALCT1010K1Z7', panNumber: 'AALCT1010K', email: 'ops@thermscan.in', phone: '+91 98405 11900', contactPerson: 'Dr. Naveen S', city: 'Chennai', state: 'Tamil Nadu', bankName: 'HDFC Bank', accountHolder: 'ThermScan Services LLP', accountNumber: '50200099123456', ifscCode: 'HDFC0000017', branchName: 'Adyar Branch', suppliedMaterials: ['Drone Thermography', 'IV Curve Audit Service'], mappedOemIds: [], quotationsCount: 7, openPoCount: 1, completedPoCount: 5, onTimeDeliveryPct: 98, invoicesTotalInr: 4800000, rating: 4.9, validUntil: '2027-12-31', approvalStatus: 'Pending Review', enabled: true, historicalTransactions: 6, recentPos: [], documents: [], updatedAt: '2026-12-23', activityLog: [] },
  { id: 'vnd-11', code: 'VND-011', name: 'SafeWork PPE & Calibration Co.', category: 'Other Approved', gstNumber: '33AAMCS2020L1Z1', panNumber: 'AAMCS2020L', email: 'hello@safeworkppe.in', phone: '+91 422 254 1180', contactPerson: 'Meera R', city: 'Coimbatore', state: 'Tamil Nadu', bankName: 'Indian Bank', accountHolder: 'SafeWork PPE & Calibration', accountNumber: '6209184421', ifscCode: 'IDIB000R012', branchName: 'RS Puram Branch', suppliedMaterials: ['Safety Harnesses', 'Insulated Gloves', 'LOTO Kits'], mappedOemIds: [], quotationsCount: 11, openPoCount: 0, completedPoCount: 13, onTimeDeliveryPct: 95, invoicesTotalInr: 3600000, rating: 4.5, validUntil: '2027-04-30', approvalStatus: 'Approved', enabled: true, historicalTransactions: 15, recentPos: [], documents: [], updatedAt: '2026-12-11', activityLog: [] },
  { id: 'vnd-12', code: 'VND-012', name: 'Deccan legacy Cables (On Hold)', category: 'Cable & Connector', gstNumber: '37AANCD3030M1Z9', panNumber: 'AANCD3030M', email: 'billing@deccancables.old', phone: '+91 863 221 9012', contactPerson: 'V. Murthy', city: 'Guntur', state: 'Andhra Pradesh', bankName: 'Axis Bank', accountHolder: 'Deccan Legacy Cables', accountNumber: '91202003319901', ifscCode: 'UTIB0000311', branchName: 'Brodipet Branch', suppliedMaterials: ['AC Armoured Cable'], mappedOemIds: [], quotationsCount: 4, openPoCount: 0, completedPoCount: 6, onTimeDeliveryPct: 74, invoicesTotalInr: 5100000, rating: 3.1, validUntil: '2026-10-31', approvalStatus: 'Suspended', enabled: false, historicalTransactions: 9, recentPos: [], documents: [], updatedAt: '2026-11-28', activityLog: [] },
];

export const SEED_OEMS: OemProfile[] = [
  {
    id: 'oem-1', oemId: 'OEM-001', name: 'Waaree Energies Ltd.', brandName: 'Waaree', category: 'Solar Panel', country: 'India', manufacturingLocation: 'Chikhli & Surat, Gujarat', website: 'https://waaree.com', contactPerson: 'Ritesh Shah', contactEmail: 'institutional@waaree.com', contactPhone: '+91 22 6644 4444', certifications: ['BIS IS 14286', 'IEC 61215', 'IEC 61730', 'ALMM Approved'], mappedVendorIds: ['vnd-1'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 112, updatedAt: '2026-12-20', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-1', modelCode: 'WSM-550-MP', modelName: 'BiN-550 Mono PERC Half-Cut', category: 'Solar Panel', capacityRating: '550 Wp', specs: '21.3% efficiency, 144 cells, 1500V DC', serialFormat: 'WR-550-YYYYMM-######', certifications: ['BIS', 'ALMM', 'IEC 61215'], warrantyYears: 25, status: 'Active' },
      { id: 'eq-2', modelCode: 'WSM-580-BF', modelName: 'Ahnay Bifacial TOPCon 580', category: 'Solar Panel', capacityRating: '580 Wp', specs: '22.4% efficiency, dual glass', serialFormat: 'WR-580-YYYYMM-######', certifications: ['BIS', 'ALMM', 'PID Free'], warrantyYears: 30, status: 'Active' },
    ],
    warrantyClaimsHistory: [
      { id: 'wc-1', date: '2026-10-14', modelCode: 'WSM-550-MP', serialNumber: 'WR-550-202509-004812', schoolCode: 'SCH-CHN-001', issue: 'Micro-crack hot-spot detected during IR scan', resolution: 'Replaced' },
    ],
  },
  {
    id: 'oem-2', oemId: 'OEM-002', name: 'Adani Solar (Mundra Solar PV)', brandName: 'Adani Solar', category: 'Solar Panel', country: 'India', manufacturingLocation: 'Mundra SEZ, Gujarat', website: 'https://adanisolar.com', contactPerson: 'Deepak Patel', contactEmail: 'projects@adanisolar.com', contactPhone: '+91 79 2656 5555', certifications: ['BIS', 'IEC 61701 Salt Mist', 'ALMM'], mappedVendorIds: ['vnd-1'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 78, updatedAt: '2026-12-18', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-3', modelCode: 'AS-M-545', modelName: 'Encore 545Wp Mono PERC', category: 'Solar Panel', capacityRating: '545 Wp', specs: '21.1% efficiency, coastal salt-mist rated', serialFormat: 'AS-545-YYYY-#######', certifications: ['BIS', 'IEC 61701'], warrantyYears: 25, status: 'Active' },
    ],
    warrantyClaimsHistory: [],
  },
  {
    id: 'oem-3', oemId: 'OEM-003', name: 'Sungrow Power Supply Co.', brandName: 'Sungrow', category: 'Inverter', country: 'China / India Assembly', manufacturingLocation: 'Bengaluru, Karnataka', website: 'https://sungrowpower.com', contactPerson: 'Vinayaka Rao', contactEmail: 'india.support@sungrowpower.com', contactPhone: '+91 80 4680 1100', certifications: ['IEC 62109', 'BIS', 'IP65'], mappedVendorIds: ['vnd-2', 'vnd-8'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 96, updatedAt: '2026-12-21', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-4', modelCode: 'SG20RT', modelName: 'Sungrow 20kW 3-Phase String', category: 'Inverter', capacityRating: '20 kW', specs: '2 MPPT, 98.5% max efficiency', serialFormat: 'A25SG20RT######', certifications: ['BIS', 'IEC 62109'], warrantyYears: 10, status: 'Active' },
      { id: 'eq-5', modelCode: 'SG50CX-P2', modelName: 'Sungrow 50kW Commercial String', category: 'Inverter', capacityRating: '50 kW', specs: '4 MPPT, built-in Type II SPD, AFCI', serialFormat: 'A26SG50CX######', certifications: ['BIS', 'IP66'], warrantyYears: 10, status: 'Active' },
    ],
    warrantyClaimsHistory: [
      { id: 'wc-2', date: '2026-11-28', modelCode: 'SG20RT', serialNumber: 'A25SG20RT001924', schoolCode: 'SCH-MDU-008', issue: 'Fan assembly bearing failure (Code 036)', resolution: 'Repaired' },
    ],
  },
  {
    id: 'oem-4', oemId: 'OEM-004', name: 'Growatt New Energy', brandName: 'Growatt', category: 'Inverter', country: 'China', manufacturingLocation: 'Shenzhen / India Hub Chennai', website: 'https://growatt.com', contactPerson: 'K. Balaji', contactEmail: 'service.in@growatt.com', contactPhone: '+91 44 6680 2200', certifications: ['BIS', 'CE', 'IEC 62109'], mappedVendorIds: ['vnd-2'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 64, updatedAt: '2026-12-17', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-6', modelCode: 'MID 25KTL3-X', modelName: 'Growatt 25kW Grid-Tie', category: 'Inverter', capacityRating: '25 kW', specs: '2 MPPT, OLED display, IP66', serialFormat: 'GRW25X#########', certifications: ['BIS', 'IP66'], warrantyYears: 10, status: 'Active' },
    ],
    warrantyClaimsHistory: [],
  },
  {
    id: 'oem-5', oemId: 'OEM-005', name: 'Exide Energy Solutions', brandName: 'Exide LFP', category: 'Battery', country: 'India', manufacturingLocation: 'Bengaluru, Karnataka', website: 'https://exideenergy.com', contactPerson: 'Rohan Desai', contactEmail: 'bess@exideenergy.com', contactPhone: '+91 80 6120 4400', certifications: ['UL 9540A', 'UN 38.3', 'BIS'], mappedVendorIds: ['vnd-3'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 22, updatedAt: '2026-12-16', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-7', modelCode: 'EX-LFP-48200', modelName: '48V 200Ah Lithium Rack', category: 'Battery', capacityRating: '9.6 kWh', specs: '6000 cycles @ 80% DoD, CAN/RS485 BMS', serialFormat: 'EXLFP48-YYYY-#####', certifications: ['UN 38.3', 'BIS'], warrantyYears: 8, status: 'Active' },
    ],
    warrantyClaimsHistory: [],
  },
  {
    id: 'oem-6', oemId: 'OEM-006', name: 'Schneider Electric India', brandName: 'Schneider', category: 'Protection', country: 'France / India', manufacturingLocation: 'Chennai & Hyderabad', website: 'https://se.com/in', contactPerson: 'Smita Rao', contactEmail: 'solar.care@se.com', contactPhone: '+91 1800 103 0011', certifications: ['IEC 60947', 'BIS', 'ISO 9001'], mappedVendorIds: ['vnd-4', 'vnd-5', 'vnd-8'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 88, updatedAt: '2026-12-19', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-8', modelCode: 'SE-SPD-1000DC', modelName: 'Acti9 iPRD40r DC SPD', category: 'Protection', capacityRating: '1000V DC', specs: 'Type 2, 40kA surge discharge', serialFormat: 'SE-SPD-######', certifications: ['IEC 61643-31'], warrantyYears: 5, status: 'Active' },
    ],
    warrantyClaimsHistory: [],
  },
  {
    id: 'oem-7', oemId: 'OEM-007', name: 'Pennar Engineered Structures', brandName: 'Pennar Solar', category: 'Mounting', country: 'India', manufacturingLocation: 'Patancheru, Telangana', website: 'https://pennarindia.com', contactPerson: 'Harsha Vardhan', contactEmail: 'solar.mms@pennarindia.com', contactPhone: '+91 40 4006 1621', certifications: ['IS 2062', 'IS 4759 HDG 80 Micron'], mappedVendorIds: ['vnd-6'], approvalStatus: 'Approved', enabled: true, historicalTransactions: 44, updatedAt: '2026-12-15', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-9', modelCode: 'PEN-HDG-180', modelName: 'Cyclone-Rated Elevated MMS', category: 'Mounting', capacityRating: '180 km/h wind', specs: 'Hot-dip galvanized 80µm, non-penetrating base', serialFormat: 'PEN-MMS-YYYY-####', certifications: ['IS 4759', 'STAAD Certified'], warrantyYears: 15, status: 'Active' },
    ],
    warrantyClaimsHistory: [],
  },
  {
    id: 'oem-8', oemId: 'OEM-008', name: 'TrackSo / SenseGrid Systems', brandName: 'SenseGrid', category: 'Gateway / SCADA', country: 'India', manufacturingLocation: 'Bengaluru, Karnataka', website: 'https://sensegrid.io', contactPerson: 'Kavya Nair', contactEmail: 'oem@sensegrid.io', contactPhone: '+91 80 4120 8822', certifications: ['CE', 'FCC', 'WPC India'], mappedVendorIds: ['vnd-7'], approvalStatus: 'Pending Review', enabled: true, historicalTransactions: 19, updatedAt: '2026-12-22', documents: [], activityLog: [],
    equipmentCatalog: [
      { id: 'eq-10', modelCode: 'SG-GW-4G', modelName: '4G LTE Modbus Solar Gateway', category: 'Gateway / SCADA', capacityRating: 'Up to 16 inverters', specs: 'RS485 Modbus RTU, MQTT/TLS cloud sync, IP65', serialFormat: 'SGGW4G-####-##', certifications: ['WPC', 'CE'], warrantyYears: 5, status: 'Active' },
    ],
    warrantyClaimsHistory: [
      { id: 'wc-3', date: '2026-12-03', modelCode: 'SG-GW-4G', serialNumber: 'SGGW4G-2026-0811', schoolCode: 'SCH-VZG-003', issue: 'SIM antenna moisture ingress', resolution: 'Claim Pending' },
    ],
  },
];

export function maskBankAccount(accountNumber: string): string {
  const digits = (accountNumber || '').replace(/\s+/g, '');
  if (digits.length <= 4) return '••••';
  return `${'•'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function maskIfsc(ifsc: string): string {
  const s = (ifsc || '').trim();
  if (s.length <= 4) return '••••';
  return `${s.slice(0, 4)}${'•'.repeat(s.length - 4)}`;
}

export function isValidGst(gst: string): boolean {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test((gst || '').trim().toUpperCase());
}

export function isValidPan(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test((pan || '').trim().toUpperCase());
}

export function canDeactivateBusinessEntity(entity: {
  enabled: boolean;
  historicalTransactions: number;
  linkedActiveCount?: number;
  linkedLabel?: string;
}): { allowed: boolean; note: string } {
  if (entity.enabled && (entity.linkedActiveCount || 0) > 0) {
    return {
      allowed: false,
      note: `Cannot deactivate directly while ${entity.linkedActiveCount} active ${entity.linkedLabel || 'linked record(s)'} remain assigned. Reassign or deactivate them first.`,
    };
  }
  return {
    allowed: true,
    note:
      entity.historicalTransactions > 0
        ? `Hard delete blocked (${entity.historicalTransactions} historical transactions). Controlled deactivation retains audit trail.`
        : 'Safe to deactivate.',
  };
}

export function formatInrCompact(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function computeCentralMasterDashboard(args: {
  zones: Zone[];
  districts: District[];
  schools: SchoolRecord[];
  contractors: ContractorProfile[];
  subcontractors: SubcontractorProfile[];
  vendors: VendorProfile[];
  oems: OemProfile[];
}) {
  const { zones, districts, schools, contractors, subcontractors, vendors, oems } = args;
  const totalSchools = schools.length;
  const udiseMapped = schools.filter((s) => s.udiseStatus === 'Verified' || s.udiseStatus === 'Mapped').length;
  const gpsMapped = schools.filter((s) => s.gpsStatus !== 'Missing').length;
  const gpsVerified = schools.filter((s) => s.gpsStatus === 'Verified').length;

  const pendingRegistrations =
    contractors.filter((c) => c.approvalStatus === 'Pending Review').length +
    subcontractors.filter((s) => s.approvalStatus === 'Pending Review').length +
    vendors.filter((v) => v.approvalStatus === 'Pending Review').length +
    oems.filter((o) => o.approvalStatus === 'Pending Review').length;

  const pendingVerifications =
    schools.filter((s) => s.udiseStatus === 'Pending Verification' || s.gpsStatus === 'Pending Verification').length;

  const inactiveRecords =
    districts.filter((d) => d.enabled === false).length +
    schools.filter((s) => !s.enabled).length +
    contractors.filter((c) => !c.enabled).length +
    subcontractors.filter((s) => !s.enabled).length +
    vendors.filter((v) => !v.enabled).length +
    oems.filter((o) => !o.enabled).length;

  // District-wise school distribution (top 10 for crisp chart readability)
  const distCounts = new Map<string, number>();
  const zoneCounts = new Map<string, number>();
  for (const s of schools) {
    distCounts.set(s.districtId, (distCounts.get(s.districtId) || 0) + 1);
    zoneCounts.set(s.zoneId, (zoneCounts.get(s.zoneId) || 0) + 1);
  }

  const districtSchoolSeries = districts
    .map((d) => ({ id: d.id, label: d.name, code: d.code, count: distCounts.get(d.id) || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const zoneSchoolSeries = zones.map((z) => ({
    id: z.id,
    label: z.name,
    code: z.code,
    count: zoneCounts.get(z.id) || 0,
  }));

  const contractorSeries = contractors.map((c) => ({
    id: c.id,
    label: c.name.split(' ')[0],
    fullName: c.name,
    schools: c.assignedSchoolCount,
    subs: subcontractors.filter((s) => s.parentContractorId === c.id).length,
    valueCr: Number((c.contractValueInr / 10000000).toFixed(1)),
  }));

  const completionSeries = [
    { label: 'Districts Active', pct: districts.length ? Math.round((districts.filter((d) => d.enabled !== false).length / districts.length) * 100) : 0 },
    { label: 'UDISE Mapped', pct: totalSchools ? Math.round((udiseMapped / totalSchools) * 1000) / 10 : 0 },
    { label: 'GPS Captured', pct: totalSchools ? Math.round((gpsMapped / totalSchools) * 1000) / 10 : 0 },
    { label: 'GPS Verified', pct: totalSchools ? Math.round((gpsVerified / totalSchools) * 1000) / 10 : 0 },
    { label: 'Vendors Approved', pct: vendors.length ? Math.round((vendors.filter((v) => v.approvalStatus === 'Approved').length / vendors.length) * 100) : 0 },
    { label: 'OEMs Approved', pct: oems.length ? Math.round((oems.filter((o) => o.approvalStatus === 'Approved').length / oems.length) * 100) : 0 },
  ];

  return {
    totalZones: zones.length,
    totalDistricts: districts.length,
    totalSchools,
    udiseCompletionPct: totalSchools ? Math.round((udiseMapped / totalSchools) * 1000) / 10 : 0,
    gpsCompletionPct: totalSchools ? Math.round((gpsMapped / totalSchools) * 1000) / 10 : 0,
    gpsVerifiedPct: totalSchools ? Math.round((gpsVerified / totalSchools) * 1000) / 10 : 0,
    totalContractors: contractors.length,
    totalSubcontractors: subcontractors.length,
    totalVendors: vendors.length,
    totalOems: oems.length,
    pendingRegistrations,
    pendingVerifications,
    inactiveRecords,
    districtSchoolSeries,
    zoneSchoolSeries,
    contractorSeries,
    completionSeries,
  };
}
