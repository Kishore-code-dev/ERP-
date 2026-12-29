import {
  Department,
  Designation,
  District,
  EmployeeRecord,
  EmploymentStatus,
  SAUser,
  Zone,
} from './types';

export const EMPLOYMENT_STATUSES: EmploymentStatus[] = [
  'Active',
  'Inactive',
  'On Leave',
  'Suspended',
  'Resigned',
  'Terminated',
];

export const EMPLOYEE_TYPES = [
  'Permanent',
  'Contract',
  'Trainee',
  'Consultant',
  'Deputation',
] as const;

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const EMPLOYEE_DOC_CATEGORIES = [
  'Identity Document',
  'Employment Document',
  'Qualification Certificate',
  'Experience Certificate',
  'Appointment Letter',
  'Supporting Document',
] as const;

export const SEED_EMPLOYEES: EmployeeRecord[] = [
  {
    id: 'emp-1',
    empId: 'ENIL-001',
    fullName: 'Aishvarya S',
    dob: '1993-04-18',
    gender: 'Female',
    bloodGroup: 'O+',
    phone: '+91 98401 11220',
    altPhone: '+91 44 2815 4401',
    email: 'aishvarya.satheeshkumar@gmail.com',
    address: 'No. 14, Sardar Patel Road, Adyar, Chennai 600020',
    emergencyContactName: 'Satheesh Kumar',
    emergencyContactPhone: '+91 98401 99001',
    emergencyContactRelation: 'Parent',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2022-05-01',
    status: 'Active',
    departmentId: 'dep-it',
    designationId: 'dg-sa',
    workLocation: 'Chennai HQ — Floor 4',
    zoneIds: ['ALL'],
    districtIds: ['ALL'],
    projectIds: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    schoolIds: ['ALL'],
    teamName: 'Platform Governance',
    responsibilities: 'ERP governance, RBAC hygiene, audit oversight and organisational master data control.',
    documents: [
      { id: 'ed-1', category: 'Appointment Letter', name: 'ENIL-001_Appointment_Letter.pdf', uploadedAt: '2022-05-01', sizeLabel: '420 KB' },
      { id: 'ed-2', category: 'Identity Document', name: 'ENIL-001_Govt_ID_Verified.pdf', uploadedAt: '2022-05-01', sizeLabel: '280 KB' },
    ],
    linkedUserId: 'u-admin',
    accountAssociationHistory: [
      { id: 'aa-1', time: '2022-05-01 09:30', action: 'Linked login account aishvarya.satheeshkumar@gmail.com', actor: 'System Bootstrap', userEmail: 'aishvarya.satheeshkumar@gmail.com' },
    ],
    historicalRecordsCount: 24,
    createdAt: '2022-05-01',
    updatedAt: '2026-12-28',
    history: [
      { id: 'eh-1', category: 'Registration', summary: 'Registered permanent employee ENIL-001', actor: 'System Bootstrap', time: '2022-05-01 09:00' },
    ],
  },
  {
    id: 'emp-2',
    empId: 'ENIL-014',
    fullName: 'Karthik Subramanian',
    dob: '1988-09-12',
    gender: 'Male',
    bloodGroup: 'B+',
    phone: '+91 98402 33410',
    email: 'karthik.s@enilsolar.org',
    address: '28, Anna Nagar East, Chennai 600102',
    emergencyContactName: 'Lakshmi Subramanian',
    emergencyContactPhone: '+91 98402 33499',
    emergencyContactRelation: 'Spouse',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2023-03-15',
    status: 'Active',
    departmentId: 'dep-ops',
    designationId: 'dg-rm',
    reportingManagerId: 'emp-1',
    workLocation: 'Regional Hub — Guindy',
    zoneIds: ['z-north'],
    districtIds: ['dt-chn', 'dt-vlr'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: ['sch-101', 'sch-102'],
    teamName: 'North Zone Field Ops',
    responsibilities: 'Oversees regional deployment, district managers, contractor KPIs and escalations.',
    documents: [
      { id: 'ed-3', category: 'Appointment Letter', name: 'ENIL-014_Appointment.pdf', uploadedAt: '2023-03-15', sizeLabel: '390 KB' },
      { id: 'ed-4', category: 'Qualification Certificate', name: 'BE_Electrical_Degree.pdf', uploadedAt: '2023-03-16', sizeLabel: '610 KB' },
    ],
    linkedUserId: 'u-rm1',
    accountAssociationHistory: [
      { id: 'aa-2', time: '2023-03-15 10:15', action: 'Linked login account karthik.s@enilsolar.org', actor: 'Aishvarya S', userEmail: 'karthik.s@enilsolar.org' },
    ],
    historicalRecordsCount: 38,
    createdAt: '2023-03-15',
    updatedAt: '2026-12-26',
    history: [
      { id: 'eh-2', category: 'Promotion', summary: 'Promoted from District Manager to Regional Manager', effectiveDate: '2026-08-14', reason: 'Zone expansion leadership', actor: 'Aishvarya S', time: '2026-08-14 11:20' },
      { id: 'eh-2b', category: 'Registration', summary: 'Employee onboarded to Field Installation & O&M', actor: 'Aishvarya S', time: '2023-03-15 10:00' },
    ],
  },
  {
    id: 'emp-3',
    empId: 'ENIL-022',
    fullName: 'Dr. Sundar V',
    dob: '1981-01-27',
    gender: 'Male',
    bloodGroup: 'A+',
    phone: '+91 98405 99812',
    email: 'sundar.v@enilsolar.org',
    address: '9, Besant Nagar 4th Avenue, Chennai 600090',
    emergencyContactName: 'Revathi V',
    emergencyContactPhone: '+91 98405 99800',
    emergencyContactRelation: 'Spouse',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2022-11-01',
    status: 'Active',
    departmentId: 'dep-qa',
    designationId: 'dg-ce',
    reportingManagerId: 'emp-1',
    workLocation: 'Chennai HQ — Floor 3',
    zoneIds: ['z-north', 'z-south'],
    districtIds: ['dt-chn', 'dt-mdu'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: ['sch-101', 'sch-201'],
    teamName: 'Quality & Commissioning',
    responsibilities: 'Authorised grid testing, IV curve validation, safety sign-offs and government liaison.',
    documents: [
      { id: 'ed-5', category: 'Experience Certificate', name: 'TANGEDCO_Safety_Exp.pdf', uploadedAt: '2022-11-01', sizeLabel: '540 KB' },
    ],
    linkedUserId: 'u-ce1',
    accountAssociationHistory: [
      { id: 'aa-3', time: '2022-11-01 11:00', action: 'Linked login account sundar.v@enilsolar.org', actor: 'Aishvarya S', userEmail: 'sundar.v@enilsolar.org' },
    ],
    historicalRecordsCount: 44,
    createdAt: '2022-11-01',
    updatedAt: '2026-12-27',
    history: [
      { id: 'eh-3', category: 'Registration', summary: 'Onboarded Authorised Commissioning Engineer', actor: 'Aishvarya S', time: '2022-11-01 10:30' },
    ],
  },
  {
    id: 'emp-4',
    empId: 'ENIL-031',
    fullName: 'Deepa Lakshmi',
    dob: '1986-07-04',
    gender: 'Female',
    bloodGroup: 'AB+',
    phone: '+91 98409 77231',
    email: 'deepa.l@enilsolar.org',
    address: '42, Alwarpet, Chennai 600018',
    emergencyContactName: 'Ramanathan K',
    emergencyContactPhone: '+91 98409 11002',
    emergencyContactRelation: 'Spouse',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2023-06-05',
    status: 'Active',
    departmentId: 'dep-fin',
    designationId: 'dg-fc',
    reportingManagerId: 'emp-1',
    workLocation: 'Chennai HQ — Floor 2',
    zoneIds: ['ALL'],
    districtIds: ['ALL'],
    projectIds: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    schoolIds: ['ALL'],
    teamName: 'Project Billing & Finance',
    responsibilities: 'Billing audit, contractor payout reconciliation and budget controls.',
    documents: [
      { id: 'ed-6', category: 'Qualification Certificate', name: 'CA_Membership_Cert.pdf', uploadedAt: '2023-06-05', sizeLabel: '310 KB' },
    ],
    linkedUserId: 'u-fin1',
    accountAssociationHistory: [
      { id: 'aa-4', time: '2023-06-05 09:45', action: 'Linked login account deepa.l@enilsolar.org', actor: 'Aishvarya S', userEmail: 'deepa.l@enilsolar.org' },
    ],
    historicalRecordsCount: 31,
    createdAt: '2023-06-05',
    updatedAt: '2026-12-18',
    history: [
      { id: 'eh-4', category: 'Registration', summary: 'Onboarded Finance Controller', actor: 'Aishvarya S', time: '2023-06-05 09:30' },
    ],
  },
  {
    id: 'emp-5',
    empId: 'ENIL-048',
    fullName: 'Praveen Kumar',
    dob: '1994-11-19',
    gender: 'Male',
    bloodGroup: 'O-',
    phone: '+91 97901 66520',
    email: 'praveen.k@enilsolar.org',
    address: '12, KK Nagar, Madurai 625020',
    emergencyContactName: 'Muthu Kumar',
    emergencyContactPhone: '+91 97901 66500',
    emergencyContactRelation: 'Parent',
    employeeType: 'Contract',
    employmentCategory: 'Contract',
    joiningDate: '2024-02-12',
    status: 'On Leave',
    statusReason: 'Approved medical recovery leave',
    statusEffectiveDate: '2026-12-18',
    departmentId: 'dep-ops',
    designationId: 'dg-se',
    reportingManagerId: 'emp-2',
    workLocation: 'Madurai Field Office',
    zoneIds: ['z-south'],
    districtIds: ['dt-mdu'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: ['sch-201'],
    teamName: 'Madurai O&M Crew',
    responsibilities: 'On-site inverter diagnostics, string cleaning checks and ticket closure.',
    documents: [
      { id: 'ed-7', category: 'Employment Document', name: 'ENIL-048_Contract_2026.pdf', uploadedAt: '2026-01-10', sizeLabel: '250 KB' },
    ],
    linkedUserId: 'u-ft1',
    accountAssociationHistory: [
      { id: 'aa-5', time: '2024-02-12 10:00', action: 'Linked login account praveen.k@enilsolar.org', actor: 'Aishvarya S', userEmail: 'praveen.k@enilsolar.org' },
    ],
    historicalRecordsCount: 16,
    createdAt: '2024-02-12',
    updatedAt: '2026-12-18',
    history: [
      { id: 'eh-5', category: 'Status Change', summary: 'Active → On Leave', effectiveDate: '2026-12-18', reason: 'Approved medical recovery leave', actor: 'Aishvarya S', time: '2026-12-18 09:30' },
    ],
  },
  {
    id: 'emp-6',
    empId: 'ENIL-052',
    fullName: 'Raghavendra M',
    dob: '1992-03-08',
    gender: 'Male',
    bloodGroup: 'B-',
    phone: '+91 98661 44123',
    email: 'raghavendra.m@enilsolar.org',
    address: 'MVP Colony Sector 4, Visakhapatnam 530017',
    employeeType: 'Contract',
    employmentCategory: 'Contract',
    joiningDate: '2024-07-01',
    status: 'Suspended',
    statusReason: 'Pending security review after repeated failed login lockouts',
    statusEffectiveDate: '2026-12-10',
    departmentId: 'dep-ops',
    designationId: 'dg-se',
    reportingManagerId: 'emp-2',
    workLocation: 'Visakhapatnam Satellite Office',
    zoneIds: ['z-ap'],
    districtIds: ['dt-vzg'],
    projectIds: ['ENIL-AP-P2'],
    schoolIds: ['sch-301'],
    teamName: 'AP Coastal Maintenance',
    responsibilities: 'Field maintenance & warranty inspections for Visakhapatnam schools.',
    documents: [],
    linkedUserId: 'u-ft2',
    accountAssociationHistory: [
      { id: 'aa-6', time: '2024-07-01 11:20', action: 'Linked login account raghavendra.m@enilsolar.org', actor: 'Aishvarya S', userEmail: 'raghavendra.m@enilsolar.org' },
    ],
    historicalRecordsCount: 11,
    createdAt: '2024-07-01',
    updatedAt: '2026-12-10',
    history: [
      { id: 'eh-6', category: 'Status Change', summary: 'Active → Suspended', effectiveDate: '2026-12-10', reason: 'Pending security review after repeated failed logins', actor: 'System Security Guard', time: '2026-12-10 09:15' },
    ],
  },
  {
    id: 'emp-7',
    empId: 'ENIL-061',
    fullName: 'Harini Natarajan',
    dob: '1995-08-22',
    gender: 'Female',
    bloodGroup: 'A+',
    phone: '+91 94440 22911',
    email: 'harini.n@enilsolar.org',
    address: 'Katpadi Main Road, Vellore 632007',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2026-12-16',
    status: 'Active',
    departmentId: 'dep-ops',
    designationId: 'dg-dm',
    reportingManagerId: 'emp-2',
    workLocation: 'Vellore District Office',
    zoneIds: ['z-north'],
    districtIds: ['dt-vlr'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: ['sch-102'],
    teamName: 'Vellore District Rollout',
    responsibilities: 'District school coordination, survey follow-ups and site handover tracking.',
    documents: [
      { id: 'ed-8', category: 'Appointment Letter', name: 'ENIL-061_Offer_Accepted.pdf', uploadedAt: '2026-12-16', sizeLabel: '340 KB' },
    ],
    linkedUserId: 'u-p1',
    accountAssociationHistory: [
      { id: 'aa-7', time: '2026-12-16 14:10', action: 'Linked pending login account harini.n@enilsolar.org', actor: 'Aishvarya S', userEmail: 'harini.n@enilsolar.org' },
    ],
    historicalRecordsCount: 2,
    createdAt: '2026-12-16',
    updatedAt: '2026-12-26',
    history: [
      { id: 'eh-7', category: 'Registration', summary: 'Newly onboarded District Manager for Vellore', actor: 'Aishvarya S', time: '2026-12-16 14:00' },
    ],
  },
  {
    id: 'emp-8',
    empId: 'ENIL-074',
    fullName: 'Vikramaditya R',
    dob: '1990-05-30',
    gender: 'Male',
    bloodGroup: 'O+',
    phone: '+91 98412 55091',
    email: 'vikram.r@enilsolar.org',
    address: 'Velachery Main Road, Chennai 600042',
    employeeType: 'Consultant',
    employmentCategory: 'Consultant',
    joiningDate: '2026-12-22',
    status: 'Active',
    departmentId: 'dep-eng',
    designationId: 'dg-pm',
    workLocation: 'Chennai Technical Center',
    zoneIds: ['z-north', 'z-south'],
    districtIds: ['dt-chn'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: ['sch-101'],
    teamName: 'Solar Engineering PMO',
    responsibilities: 'WBS schedule review, PVsyst QA and milestone dependency tracking (no portal login yet).',
    documents: [
      { id: 'ed-9', category: 'Supporting Document', name: 'Consultancy_NDA_2026.pdf', uploadedAt: '2026-12-22', sizeLabel: '295 KB' },
    ],
    accountAssociationHistory: [],
    historicalRecordsCount: 1,
    createdAt: '2026-12-22',
    updatedAt: '2026-12-22',
    history: [
      { id: 'eh-8', category: 'Registration', summary: 'Registered employee record without login account (pending reporting manager)', actor: 'Aishvarya S', time: '2026-12-22 10:30' },
    ],
  },
  {
    id: 'emp-9',
    empId: 'ENIL-081',
    fullName: 'Kavitha Selvam',
    dob: '1991-12-03',
    gender: 'Female',
    bloodGroup: 'B+',
    phone: '+91 99400 77814',
    email: 'kavitha.s@enilsolar.org',
    address: 'Porur, Chennai 600116',
    employeeType: 'Permanent',
    employmentCategory: 'Full-Time',
    joiningDate: '2024-01-10',
    status: 'Resigned',
    statusReason: 'Relocated overseas — exit clearance completed',
    statusEffectiveDate: '2026-11-30',
    departmentId: 'dep-log',
    designationId: 'dg-pe',
    reportingManagerId: 'emp-8',
    workLocation: 'Guindy Central Warehouse',
    zoneIds: ['z-north'],
    districtIds: ['dt-chn'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: [],
    teamName: 'Warehouse Dispatch',
    responsibilities: 'Historical dispatch & BOQ coordination records retained for audit.',
    documents: [
      { id: 'ed-10', category: 'Experience Certificate', name: 'ENIL-081_Relieving_Letter.pdf', uploadedAt: '2026-11-30', sizeLabel: '180 KB' },
    ],
    accountAssociationHistory: [],
    historicalRecordsCount: 9,
    createdAt: '2024-01-10',
    updatedAt: '2026-11-30',
    history: [
      { id: 'eh-9', category: 'Status Change', summary: 'Active → Resigned (historical records preserved)', effectiveDate: '2026-11-30', reason: 'Relocated overseas — exit clearance completed', actor: 'Aishvarya S', time: '2026-11-30 17:00' },
    ],
  },
  {
    id: 'emp-10',
    empId: 'ENIL-089',
    fullName: 'Manoj Kumar P',
    dob: '1997-02-14',
    gender: 'Male',
    bloodGroup: 'A-',
    phone: '+91 96770 11842',
    email: 'manoj.p@enilsolar.org',
    address: 'Thillai Nagar, Tiruchirappalli 620018',
    employeeType: 'Trainee',
    employmentCategory: 'Full-Time',
    joiningDate: '2026-12-26',
    status: 'Inactive',
    statusReason: 'Awaiting safety induction & site badge issuance',
    statusEffectiveDate: '2026-12-26',
    departmentId: 'dep-eng',
    designationId: 'dg-pe',
    reportingManagerId: 'emp-8',
    workLocation: 'Chennai Technical Center',
    zoneIds: ['z-south'],
    districtIds: ['dt-mdu'],
    projectIds: ['ENIL-TN-P1'],
    schoolIds: [],
    teamName: 'Design Trainee Pool',
    responsibilities: 'Assists Project Engineer with rooftop CAD layouts after induction.',
    documents: [],
    accountAssociationHistory: [],
    historicalRecordsCount: 0,
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    history: [
      { id: 'eh-10', category: 'Registration', summary: 'Pre-onboarded trainee record (Inactive until induction)', actor: 'Aishvarya S', time: '2026-12-26 11:00' },
    ],
  },
];

export function generateNextEmployeeId(existing: EmployeeRecord[]): string {
  let maxNum = 89;
  for (const e of existing) {
    const m = e.empId.match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }
  return `ENIL-${String(maxNum + 1).padStart(3, '0')}`;
}

export function computeEmployeeDashboard(
  employees: EmployeeRecord[],
  departments: Department[],
  designations: Designation[],
  zones: Zone[],
  districts: District[]
) {
  const byStatus = (s: EmploymentStatus) => employees.filter((e) => e.status === s).length;
  const newlyRegistered = employees.filter((e) => (e.createdAt || '') >= '2026-12-01').length;
  const withoutManager = employees.filter(
    (e) => !e.reportingManagerId && e.designationId !== 'dg-sa' && e.designationId !== 'dg-ceo'
  ).length;
  const unlinkedAccounts = employees.filter((e) => !e.linkedUserId).length;

  const byDepartment = departments
    .map((d) => ({ id: d.id, name: d.name, code: d.code, count: employees.filter((e) => e.departmentId === d.id).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const byDesignation = designations
    .map((d) => ({ id: d.id, name: d.name, code: d.code, count: employees.filter((e) => e.designationId === d.id).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const byRegion = zones.map((z) => ({
    id: z.id,
    name: z.name,
    count: employees.filter((e) => e.zoneIds.includes('ALL') || e.zoneIds.includes(z.id)).length,
  }));

  const byDistrict = districts.map((d) => ({
    id: d.id,
    name: d.name,
    count: employees.filter((e) => e.districtIds.includes('ALL') || e.districtIds.includes(d.id)).length,
  }));

  return {
    total: employees.length,
    active: byStatus('Active'),
    inactive: byStatus('Inactive'),
    onLeave: byStatus('On Leave'),
    suspended: byStatus('Suspended'),
    resignedOrTerminated: byStatus('Resigned') + byStatus('Terminated'),
    newlyRegistered,
    withoutManager,
    unlinkedAccounts,
    byDepartment,
    byDesignation,
    byRegion,
    byDistrict,
  };
}

export function validateEmployeeInput(
  input: {
    empId: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: string;
    designationId: string;
    reportingManagerId?: string;
  },
  existing: EmployeeRecord[],
  editingId?: string
): { valid: boolean; error?: string } {
  if (!input.fullName.trim()) return { valid: false, error: 'Employee full name is required.' };
  if (!input.email.trim() || !input.email.includes('@')) return { valid: false, error: 'A valid email address is required.' };
  if (!input.phone.trim()) return { valid: false, error: 'Contact number is required.' };
  if (!input.departmentId) return { valid: false, error: 'Department selection is required.' };
  if (!input.designationId) return { valid: false, error: 'Designation selection is required.' };

  const dupId = existing.find((e) => e.empId.toUpperCase() === input.empId.trim().toUpperCase() && e.id !== editingId);
  if (dupId) return { valid: false, error: `Employee ID "${input.empId}" is already assigned to ${dupId.fullName}.` };

  const dupEmail = existing.find((e) => e.email.toLowerCase() === input.email.trim().toLowerCase() && e.id !== editingId);
  if (dupEmail) return { valid: false, error: `Email "${input.email}" is already used by ${dupEmail.fullName}.` };

  if (editingId && input.reportingManagerId) {
    if (input.reportingManagerId === editingId) {
      return { valid: false, error: 'An employee cannot report to themselves.' };
    }
    let cursor = input.reportingManagerId;
    const seen = new Set<string>([editingId]);
    while (cursor) {
      if (seen.has(cursor)) {
        return { valid: false, error: 'Circular employee reporting hierarchy is not allowed.' };
      }
      seen.add(cursor);
      const mgr = existing.find((e) => e.id === cursor);
      cursor = mgr?.reportingManagerId || '';
    }
  }

  return { valid: true };
}

export function filterSortPaginateEmployees(
  employees: EmployeeRecord[],
  opts: {
    search?: string;
    departmentId?: string;
    designationId?: string;
    zoneId?: string;
    districtId?: string;
    status?: string;
    withoutManagerOnly?: boolean;
    sortBy?: 'fullName' | 'empId' | 'joiningDate' | 'status' | 'updatedAt';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }
) {
  const q = (opts.search || '').trim().toLowerCase();
  const filtered = employees.filter((e) => {
    const matchQ =
      !q ||
      e.fullName.toLowerCase().includes(q) ||
      e.empId.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.phone.toLowerCase().includes(q) ||
      e.workLocation.toLowerCase().includes(q);
    const matchDept = !opts.departmentId || opts.departmentId === 'all' || e.departmentId === opts.departmentId;
    const matchDesig = !opts.designationId || opts.designationId === 'all' || e.designationId === opts.designationId;
    const matchZone = !opts.zoneId || opts.zoneId === 'all' || e.zoneIds.includes('ALL') || e.zoneIds.includes(opts.zoneId);
    const matchDist = !opts.districtId || opts.districtId === 'all' || e.districtIds.includes('ALL') || e.districtIds.includes(opts.districtId);
    const matchStatus = !opts.status || opts.status === 'all' || e.status === opts.status;
    const matchMgr = !opts.withoutManagerOnly || (!e.reportingManagerId && e.designationId !== 'dg-sa' && e.designationId !== 'dg-ceo');
    return matchQ && matchDept && matchDesig && matchZone && matchDist && matchStatus && matchMgr;
  });

  const dir = opts.sortDir === 'desc' ? -1 : 1;
  const sortBy = opts.sortBy || 'fullName';
  const sorted = [...filtered].sort((a, b) => String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir);

  const pageSize = opts.pageSize || 6;
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(1, opts.page || 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    rows: sorted.slice(start, start + pageSize),
    totalFiltered: sorted.length,
    page,
    pageSize,
    totalPages,
  };
}

export interface BulkEmployeeRowPreview {
  rowNum: number;
  fullName: string;
  email: string;
  phone: string;
  departmentCode: string;
  designationCode: string;
  workLocation: string;
  joiningDate: string;
  status: EmploymentStatus;
  valid: boolean;
  errors: string[];
}

export function validateBulkEmployeeCsv(
  csvText: string,
  existing: EmployeeRecord[],
  departments: Department[],
  designations: Designation[]
): BulkEmployeeRowPreview[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const dataLines = lines[0].toLowerCase().includes('email') ? lines.slice(1) : lines;
  const seenEmails = new Set(existing.map((e) => e.email.toLowerCase()));

  return dataLines.map((line, idx) => {
    const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    const [fullName = '', email = '', phone = '', departmentCode = '', designationCode = '', workLocation = 'Chennai HQ', joiningDate = '2026-12-29', statusRaw = 'Active'] = cols;
    const errors: string[] = [];
    if (!fullName) errors.push('Missing full name');
    if (!email || !email.includes('@')) errors.push('Invalid email');
    else if (seenEmails.has(email.toLowerCase())) errors.push('Duplicate email');
    else seenEmails.add(email.toLowerCase());
    if (!phone) errors.push('Missing phone');
    if (!departments.some((d) => d.code.toUpperCase() === departmentCode.toUpperCase())) {
      errors.push(`Unknown dept code "${departmentCode}"`);
    }
    if (!designations.some((d) => d.code.toUpperCase() === designationCode.toUpperCase())) {
      errors.push(`Unknown designation code "${designationCode}"`);
    }
    const status = EMPLOYMENT_STATUSES.includes(statusRaw as EmploymentStatus) ? (statusRaw as EmploymentStatus) : 'Active';
    return {
      rowNum: idx + 1,
      fullName,
      email,
      phone,
      departmentCode: departmentCode.toUpperCase(),
      designationCode: designationCode.toUpperCase(),
      workLocation,
      joiningDate,
      status,
      valid: errors.length === 0,
      errors,
    };
  });
}

export function changeEmployeeStatus(
  emp: EmployeeRecord,
  nextStatus: EmploymentStatus,
  reason: string,
  effectiveDate: string,
  actor: string
): { allowed: boolean; error?: string; updated?: EmployeeRecord } {
  const cleanReason = reason.trim();
  if (cleanReason.length < 4) return { allowed: false, error: 'A status change reason (min 4 characters) is mandatory.' };
  if (!effectiveDate) return { allowed: false, error: 'Effective date is required.' };
  if (emp.status === nextStatus) return { allowed: false, error: `Employee is already "${nextStatus}".` };
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return {
    allowed: true,
    // Intentionally preserves historicalRecordsCount, documents, linkedUserId, and all prior history!
    updated: {
      ...emp,
      status: nextStatus,
      statusReason: cleanReason,
      statusEffectiveDate: effectiveDate,
      updatedAt: now.slice(0, 10),
      history: [
        {
          id: `eh-${Date.now()}`,
          category: 'Status Change',
          summary: `${emp.status} → ${nextStatus}`,
          effectiveDate,
          reason: cleanReason,
          actor,
          time: now,
        },
        ...emp.history,
      ],
    },
  };
}

export function linkEmployeeToUserAccount(
  emp: EmployeeRecord,
  user: SAUser | null,
  actor: string
): EmployeeRecord {
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const action = user
    ? `Linked ENIL login account ${user.email} (${user.empId})`
    : `Unlinked previous login account`;
  return {
    ...emp,
    linkedUserId: user?.id,
    updatedAt: now.slice(0, 10),
    accountAssociationHistory: [
      { id: `aa-${Date.now()}`, time: now, action, actor, userEmail: user?.email },
      ...emp.accountAssociationHistory,
    ],
    history: [
      { id: `eh-${Date.now()}`, category: 'Account Link', summary: action, actor, time: now },
      ...emp.history,
    ],
  };
}

export interface EmpHierarchyNode {
  employee: EmployeeRecord;
  directCount: number;
  indirectCount: number;
  children: EmpHierarchyNode[];
}

export function buildEmployeeHierarchyTree(employees: EmployeeRecord[]): EmpHierarchyNode[] {
  const validIds = new Set(employees.map((e) => e.id));
  const childrenMap = new Map<string, EmployeeRecord[]>();
  for (const e of employees) {
    const parentId = e.reportingManagerId && validIds.has(e.reportingManagerId) && e.reportingManagerId !== e.id
      ? e.reportingManagerId
      : '__ROOT__';
    const list = childrenMap.get(parentId) || [];
    list.push(e);
    childrenMap.set(parentId, list);
  }

  const buildNode = (emp: EmployeeRecord, seen: Set<string>): EmpHierarchyNode => {
    const nextSeen = new Set(seen);
    nextSeen.add(emp.id);
    const kids = (childrenMap.get(emp.id) || [])
      .filter((k) => !nextSeen.has(k.id))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
    const childNodes = kids.map((k) => buildNode(k, nextSeen));
    const indirectCount = childNodes.reduce((sum, c) => sum + c.directCount + c.indirectCount, 0);
    return {
      employee: emp,
      directCount: childNodes.length,
      indirectCount,
      children: childNodes,
    };
  };

  return (childrenMap.get('__ROOT__') || [])
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
    .map((r) => buildNode(r, new Set<string>()));
}

export type EmployeeReportType =
  | 'directory'
  | 'by_department'
  | 'by_designation'
  | 'by_region_district'
  | 'active_inactive'
  | 'new_employees'
  | 'transfer_history'
  | 'employment_status'
  | 'reporting_hierarchy';

export function buildEmployeeReportCsv(
  type: EmployeeReportType,
  employees: EmployeeRecord[],
  users: SAUser[],
  departments: Department[],
  designations: Designation[],
  zones: Zone[],
  districts: District[]
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name || id;
  const desigName = (id: string) => designations.find((d) => d.id === id)?.name || id;
  const mgrName = (id?: string) => (id ? employees.find((e) => e.id === id)?.fullName || id : 'None / Top Level');
  const acctStatus = (e: EmployeeRecord) => (e.linkedUserId ? users.find((u) => u.id === e.linkedUserId)?.status || 'linked' : 'Unlinked');

  if (type === 'directory') {
    const rows = employees.map((e) => [e.empId, e.fullName, deptName(e.departmentId), desigName(e.designationId), e.phone, e.email, mgrName(e.reportingManagerId), e.workLocation, e.joiningDate, e.status, acctStatus(e)]);
    return [['Emp ID', 'Full Name', 'Department', 'Designation', 'Phone', 'Email', 'Manager', 'Location', 'Joining Date', 'Status', 'Account'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'by_department') {
    const rows = departments.map((d) => [d.code, d.name, employees.filter((e) => e.departmentId === d.id).length, employees.filter((e) => e.departmentId === d.id && e.status === 'Active').length]);
    return [['Code', 'Department', 'Total Employees', 'Active'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'by_designation') {
    const rows = designations.map((d) => [d.code, d.name, d.level, employees.filter((e) => e.designationId === d.id).length]);
    return [['Code', 'Designation', 'Level', 'Employees'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'by_region_district') {
    const rows: unknown[][] = [];
    for (const z of zones) {
      rows.push(['Region', z.name, employees.filter((e) => e.zoneIds.includes('ALL') || e.zoneIds.includes(z.id)).length]);
    }
    for (const d of districts) {
      rows.push(['District', d.name, employees.filter((e) => e.districtIds.includes('ALL') || e.districtIds.includes(d.id)).length]);
    }
    return [['Scope', 'Area Name', 'Employees'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'active_inactive') {
    const rows = employees.map((e) => [e.empId, e.fullName, e.status === 'Active' ? 'Active' : 'Non-Active', e.status, e.statusEffectiveDate || e.joiningDate]);
    return [['Emp ID', 'Full Name', 'Bucket', 'Exact Status', 'Effective Date'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'new_employees') {
    const rows = employees.filter((e) => (e.createdAt || '') >= '2026-12-01').map((e) => [e.empId, e.fullName, e.joiningDate, deptName(e.departmentId), desigName(e.designationId), e.status]);
    return [['Emp ID', 'Full Name', 'Joining Date', 'Department', 'Designation', 'Status'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'transfer_history') {
    const rows: unknown[][] = [];
    for (const e of employees) {
      for (const h of e.history.filter((x) => x.category === 'Department Transfer' || x.category === 'Promotion' || x.category === 'Designation Change' || x.category === 'Manager Change')) {
        rows.push([h.time, e.empId, e.fullName, h.category, h.summary, h.reason || '', h.actor]);
      }
    }
    return [['Time', 'Emp ID', 'Employee', 'Category', 'Change', 'Reason', 'Actor'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  if (type === 'employment_status') {
    const rows = EMPLOYMENT_STATUSES.map((s) => [s, employees.filter((e) => e.status === s).length]);
    return [['Status', 'Count'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
  }
  const rows = employees.map((e) => [e.empId, e.fullName, deptName(e.departmentId), desigName(e.designationId), mgrName(e.reportingManagerId), employees.filter((c) => c.reportingManagerId === e.id).length]);
  return [['Emp ID', 'Employee', 'Department', 'Designation', 'Reporting Manager', 'Direct Reports'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
}
