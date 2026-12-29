import {
  CapacityRuleConfig,
  ChecklistItem,
  ConfigurableFormTemplate,
  DailySurveyTarget,
  DelayRecord,
  ResurveyLink,
  SurveyCertificate,
  SurveyEngineer,
  SurveyMgmtState,
  SurveyRecord,
  SurveyRolePerspective,
  SurveyTeam,
} from './types';

export const SURVEY_STORAGE_KEY = 'enil_survey_mgmt_v1';

export const ENIL_ZONES = [
  'Chennai & North Zone',
  'Madurai & South Zone',
  'Coimbatore & West Zone',
  'Coastal Andhra Zone',
] as const;

export const ZONE_DISTRICTS: Record<string, string[]> = {
  'Chennai & North Zone': ['Chennai', 'Thiruvallur', 'Kancheepuram', 'Chengalpattu', 'Vellore', 'Ranipet', 'Tiruvannamalai'],
  'Madurai & South Zone': ['Madurai', 'Dindigul', 'Theni', 'Tirunelveli', 'Thoothukudi', 'Ramanathapuram', 'Kanniyakumari'],
  'Coimbatore & West Zone': ['Coimbatore', 'Tiruppur', 'Erode', 'Salem', 'Namakkal', 'The Nilgiris'],
  'Coastal Andhra Zone': ['Visakhapatnam', 'Vizianagaram', 'Srikakulam', 'East Godavari', 'Guntur', 'Nellore'],
};

export const DEFAULT_CAPACITY_RULE: CapacityRuleConfig = {
  id: 'cap-rule-placeholder-v1',
  label: 'Configurable Placeholder Rule (Pending Approved ENIL Engineering Formula)',
  sqmPerKwPlaceholder: 10,
  deratingFactorPlaceholder: 0.9,
  note: 'Do not treat as final engineering design standard. Replace parameters once approved ENIL formulas are issued.',
  updatedBy: 'Aishvarya S',
  updatedAt: '2026-12-20',
  approved: false,
};

/** Haversine distance in meters between two GPS coordinates (simulated verification helper). */
export function haversineDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/** Configurable placeholder capacity calculation — strictly avoids inventing official solar standards. */
export function evaluateProposedCapacity(usableAreaSqm: number, rule: CapacityRuleConfig): {
  rawKw: number;
  calculatedKw: number;
  note: string;
} {
  const sqmPerKw = rule.sqmPerKwPlaceholder > 0 ? rule.sqmPerKwPlaceholder : 10;
  const derating = rule.deratingFactorPlaceholder > 0 && rule.deratingFactorPlaceholder <= 1 ? rule.deratingFactorPlaceholder : 1;
  const rawKw = Math.max(0, usableAreaSqm / sqmPerKw);
  const calculatedKw = Number((rawKw * derating).toFixed(1));
  return {
    rawKw: Number(rawKw.toFixed(1)),
    calculatedKw,
    note: `Placeholder estimate using ${sqmPerKw} sq.m/kW × ${derating} factor`,
  };
}

export function computeSurveyCompletion(survey: SurveyRecord): {
  percent: number;
  missingFields: string[];
  incompleteMandatoryChecklist: number;
} {
  const missingFields: string[] = [];
  if (!survey.gpsCheck.checkInAt) missingFields.push('GPS Site Check-in');
  if (!survey.buildings.length) missingFields.push('Building Type & Height Details');
  if (!survey.rooftop.usableAreaSqm || survey.rooftop.usableAreaSqm <= 0) missingFields.push('Usable Rooftop Area');
  if (!survey.electrical.meterNo.trim()) missingFields.push('Energy Meter Details');
  if (!survey.equipmentLocations.inverterLoc.trim()) missingFields.push('Proposed Inverter Location');
  if (!survey.cableRoutes.acLengthM && !survey.cableRoutes.dcLengthM) missingFields.push('AC/DC Cable Route Lengths');
  if (!survey.earthingCivil.additionalEarthingReq.trim()) missingFields.push('Earthing & Civil Assessment');
  if (survey.iotNetwork.availability === 'Not Tested') missingFields.push('IoT Network Availability Test');
  if (survey.evidence.length === 0) missingFields.push('Geo-tagged Evidence Photographs');
  if (survey.representative.status === 'Pending') missingFields.push('School Representative Acknowledgment');

  const mandatoryChecklist = survey.checklist.filter((c) => c.mandatory);
  const incompleteMandatoryChecklist = mandatoryChecklist.filter((c) => c.status !== 'Completed').length;

  const totalChecks = 10 + mandatoryChecklist.length;
  const completedChecks = 10 - missingFields.length + (mandatoryChecklist.length - incompleteMandatoryChecklist);
  const percent = totalChecks > 0 ? Math.round((Math.max(0, completedChecks) / totalChecks) * 100) : 100;

  return { percent, missingFields, incompleteMandatoryChecklist };
}

export function validateSurveySubmission(survey: SurveyRecord): { valid: boolean; reasons: string[] } {
  const comp = computeSurveyCompletion(survey);
  const reasons: string[] = [];
  if (comp.missingFields.length > 0) {
    reasons.push(`Missing mandatory section(s): ${comp.missingFields.join(', ')}`);
  }
  if (comp.incompleteMandatoryChecklist > 0) {
    reasons.push(`${comp.incompleteMandatoryChecklist} mandatory checklist item(s) incomplete`);
  }
  return { valid: reasons.length === 0, reasons };
}

export function canApproveSurveyStage(
  stage: string,
  actorRole: SurveyRolePerspective,
  actorName: string,
  submittedByEngineerName: string
): { allowed: boolean; reason?: string } {
  if (actorRole === 'Super Administrator') {
    return {
      allowed: false,
      reason: 'Policy guard: Super Administrator configures templates & workflows and cannot perform technical approvals.',
    };
  }
  if (actorName.trim().toLowerCase() === submittedByEngineerName.trim().toLowerCase()) {
    return {
      allowed: false,
      reason: 'No self-approval enforced: submitting engineer cannot verify or approve their own survey.',
    };
  }
  if (stage === 'Supervisor Verification' && actorRole === 'Survey Engineer') {
    return { allowed: false, reason: 'Only supervisors / managers can perform Supervisor Verification.' };
  }
  if (stage === 'Design Engineer / Technical Review' && actorRole !== 'Design Engineer' && actorRole !== 'Project Manager') {
    return { allowed: false, reason: 'Design Engineer or Project Manager required for Technical Review.' };
  }
  return { allowed: true };
}

export function buildStandardChecklist(completed: boolean): ChecklistItem[] {
  const items: Array<Omit<ChecklistItem, 'value' | 'status'>> = [
    { id: 'cl-1', category: 'School Infrastructure', prompt: 'Boundary access & vehicle approach verified for material delivery', responseType: 'Yes/No', mandatory: true },
    { id: 'cl-2', category: 'Rooftop', prompt: 'Roof slab structural integrity & waterproofing free from major seepage', responseType: 'Pass/Fail', mandatory: true },
    { id: 'cl-3', category: 'Structural', prompt: 'Parapet height & mounting anchor feasibility confirmed', responseType: 'Yes/No', mandatory: true },
    { id: 'cl-4', category: 'Solar Feasibility', prompt: 'Shadow-free window between 09:00 and 16:00 assessed', responseType: 'Pass/Fail', mandatory: true },
    { id: 'cl-5', category: 'Electrical', prompt: 'Sanctioned load & existing EB meter serial photographed', responseType: 'Yes/No', mandatory: true },
    { id: 'cl-6', category: 'Equipment Locations', prompt: 'Shaded, ventilated wall space identified for inverter & ACDB/DCDB', responseType: 'Yes/No', mandatory: true },
    { id: 'cl-7', category: 'Cable Routes', prompt: 'AC & DC cable routing length measured with obstacles noted', responseType: 'Measurement', mandatory: true },
    { id: 'cl-8', category: 'Earthing', prompt: 'Three distinct earth pit locations (DC, AC, LA) marked', responseType: 'Yes/No', mandatory: true },
    { id: 'cl-9', category: 'Lightning Protection', prompt: 'Lightning arrestor cone coverage radius verified', responseType: 'Pass/Fail', mandatory: false },
    { id: 'cl-10', category: 'IoT Connectivity', prompt: '4G / GSM signal strength tested at proposed gateway point', responseType: 'Dropdown', mandatory: true, options: ['Available', 'Weak', 'Unavailable', 'Not Tested'] },
  ];
  return items.map((it, idx) => ({
    ...it,
    value: completed ? (it.responseType === 'Pass/Fail' ? 'Pass' : it.responseType === 'Measurement' ? '42 m' : it.responseType === 'Dropdown' ? 'Available' : 'Yes') : idx < 3 ? 'Yes' : '',
    status: completed ? 'Completed' : idx < 3 ? 'Completed' : 'Pending',
  }));
}

export function computeSurveyDashboardStats(surveys: SurveyRecord[], teams: SurveyTeam[]) {
  const counts = {
    total: surveys.length,
    planned: surveys.filter((s) => s.status === 'Planned').length,
    scheduled: surveys.filter((s) => s.status === 'Scheduled' || s.status === 'Rescheduled').length,
    ongoing: surveys.filter((s) => s.status === 'In Progress').length,
    completed: surveys.filter((s) => s.status === 'Approved').length,
    pendingApproval: surveys.filter((s) => s.status === 'Submitted' || s.status === 'Under Verification' || s.status === 'Under Technical Approval').length,
    returned: surveys.filter((s) => s.status === 'Returned for Correction' || s.status === 'Rejected').length,
    overdue: surveys.filter((s) => s.status === 'Overdue').length,
    totalCapacityKw: Number(surveys.reduce((acc, s) => acc + (s.capacity.technicallyFeasibleKw || s.capacity.calculatedKw), 0).toFixed(1)),
    gpsMismatchCount: surveys.filter((s) => s.gpsCheck.mismatchFlag).length,
    pendingSyncCount: surveys.filter((s) => s.syncStatus !== 'Synchronized').length,
    availableTeams: teams.filter((t) => t.availability === 'Available').length,
  };
  return counts;
}

export function computeZoneMis(surveys: SurveyRecord[]) {
  return ENIL_ZONES.map((zone) => {
    const zs = surveys.filter((s) => s.zone === zone);
    return {
      zone,
      allocated: zs.length,
      scheduled: zs.filter((s) => ['Scheduled', 'Rescheduled', 'In Progress'].includes(s.status)).length,
      completed: zs.filter((s) => s.status === 'Approved').length,
      pending: zs.filter((s) => ['Planned', 'Submitted', 'Under Verification', 'Under Technical Approval'].includes(s.status)).length,
      overdue: zs.filter((s) => s.status === 'Overdue').length,
      rejected: zs.filter((s) => s.status === 'Rejected' || s.status === 'Returned for Correction').length,
      capacityKw: Number(zs.reduce((sum, s) => sum + s.capacity.recommendedKw, 0).toFixed(1)),
    };
  });
}

export function computeDistrictMis(surveys: SurveyRecord[]) {
  const districts = Array.from(new Set(surveys.map((s) => s.district)));
  return districts.map((district) => {
    const ds = surveys.filter((s) => s.district === district);
    return {
      district,
      zone: ds[0]?.zone || '',
      total: ds.length,
      approved: ds.filter((s) => s.status === 'Approved').length,
      inProgress: ds.filter((s) => s.status === 'In Progress').length,
      pending: ds.filter((s) => !['Approved', 'Cancelled', 'Rejected'].includes(s.status)).length,
      suitableRoofs: ds.filter((s) => s.rooftop.suitability === 'Suitable').length,
      capacityKw: Number(ds.reduce((sum, s) => sum + s.capacity.recommendedKw, 0).toFixed(1)),
      bomEstimateInr: ds.reduce(
        (sum, s) => sum + s.bomLines.reduce((b, l) => b + l.qty * l.estimatedUnitCostInr, 0),
        0
      ),
    };
  });
}

export function exportSurveyCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined)[][]) {
  const esc = (v: string | number | boolean | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SEED_TEAMS: SurveyTeam[] = [
  {
    id: 'tm-chn-1',
    code: 'STM-CHN-01',
    name: 'North Metro Survey Squad A',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    leaderName: 'Karthik Rajan',
    engineerIds: ['eng-1', 'eng-2'],
    technicians: ['Surya P', 'Bala M'],
    dailyCapacity: 4,
    activeAssignments: 3,
    completedToday: 2,
    availability: 'On Field',
    history: [{ id: 'th-1', time: '2026-12-28 08:30', note: 'Deployed to Saidapet & Guindy cluster' }],
  },
  {
    id: 'tm-mdu-1',
    code: 'STM-MDU-01',
    name: 'South Vaigai Survey Squad',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    leaderName: 'Meenakshi Sundaram',
    engineerIds: ['eng-3'],
    technicians: ['Arun V', 'Kumar R'],
    dailyCapacity: 3,
    activeAssignments: 2,
    completedToday: 1,
    availability: 'Available',
    history: [{ id: 'th-2', time: '2026-12-27 17:45', note: 'Completed Tallakulam cluster checks' }],
  },
  {
    id: 'tm-cbe-1',
    code: 'STM-CBE-01',
    name: 'West Kongu Survey Squad',
    zone: 'Coimbatore & West Zone',
    district: 'Coimbatore',
    leaderName: 'Divya Bharathi',
    engineerIds: ['eng-4'],
    technicians: ['Prakash S', 'Naveen K'],
    dailyCapacity: 3,
    activeAssignments: 2,
    completedToday: 2,
    availability: 'On Field',
    history: [{ id: 'th-3', time: '2026-12-29 07:50', note: 'Assigned Peelamedu & Erode school blocks' }],
  },
  {
    id: 'tm-vzg-1',
    code: 'STM-VZG-01',
    name: 'Coastal Andhra Survey Unit',
    zone: 'Coastal Andhra Zone',
    district: 'Visakhapatnam',
    leaderName: 'Venkatesh Rao',
    engineerIds: ['eng-5'],
    technicians: ['Ravi T', 'Mohan K'],
    dailyCapacity: 3,
    activeAssignments: 2,
    completedToday: 1,
    availability: 'Busy',
    history: [{ id: 'th-4', time: '2026-12-26 11:00', note: 'Reassigned to resolve GPS mismatch tickets' }],
  },
];

const SEED_ENGINEERS: SurveyEngineer[] = [
  { id: 'eng-1', empId: 'ENIL-SE-101', name: 'Karthik Rajan', designation: 'Senior Survey Engineer', phone: '+91 98401 22101', email: 'karthik.r@enilsolar.in', zone: 'Chennai & North Zone', district: 'Chennai', teamId: 'tm-chn-1', dailyTarget: 2, completedToday: 2, monthlyTarget: 38, completedMonth: 35, firstTimeAcceptRate: 94, rejectedCount: 1, resurveyCount: 1, avgCompletionHrs: 3.1, availability: 'On Site' },
  { id: 'eng-2', empId: 'ENIL-SE-104', name: 'Anitha Krishnan', designation: 'Site Survey Engineer', phone: '+91 98401 22104', email: 'anitha.k@enilsolar.in', zone: 'Chennai & North Zone', district: 'Vellore', teamId: 'tm-chn-1', dailyTarget: 2, completedToday: 1, monthlyTarget: 36, completedMonth: 28, firstTimeAcceptRate: 88, rejectedCount: 2, resurveyCount: 2, avgCompletionHrs: 3.8, availability: 'En Route' },
  { id: 'eng-3', empId: 'ENIL-SE-112', name: 'Meenakshi Sundaram', designation: 'Lead Survey Engineer', phone: '+91 94431 33412', email: 'meenakshi.s@enilsolar.in', zone: 'Madurai & South Zone', district: 'Madurai', teamId: 'tm-mdu-1', dailyTarget: 2, completedToday: 1, monthlyTarget: 34, completedMonth: 31, firstTimeAcceptRate: 91, rejectedCount: 1, resurveyCount: 0, avgCompletionHrs: 3.4, availability: 'Available' },
  { id: 'eng-4', empId: 'ENIL-SE-118', name: 'Divya Bharathi', designation: 'Site Survey Engineer', phone: '+91 97900 44118', email: 'divya.b@enilsolar.in', zone: 'Coimbatore & West Zone', district: 'Coimbatore', teamId: 'tm-cbe-1', dailyTarget: 2, completedToday: 2, monthlyTarget: 36, completedMonth: 34, firstTimeAcceptRate: 96, rejectedCount: 0, resurveyCount: 1, avgCompletionHrs: 2.9, availability: 'On Site' },
  { id: 'eng-5', empId: 'ENIL-SE-125', name: 'Venkatesh Rao', designation: 'Site Survey Engineer', phone: '+91 98480 55125', email: 'venkatesh.r@enilsolar.in', zone: 'Coastal Andhra Zone', district: 'Visakhapatnam', teamId: 'tm-vzg-1', dailyTarget: 2, completedToday: 1, monthlyTarget: 34, completedMonth: 25, firstTimeAcceptRate: 82, rejectedCount: 3, resurveyCount: 2, avgCompletionHrs: 4.3, availability: 'On Site' },
];

const SEED_TARGETS: DailySurveyTarget[] = [
  { id: 'tg-1', date: '2026-12-29', engineerId: 'eng-1', teamId: 'tm-chn-1', district: 'Chennai', targetCount: 2, completedCount: 2, pendingCount: 0, missedCount: 0, rescheduledCount: 0, distanceKm: 18 },
  { id: 'tg-2', date: '2026-12-29', engineerId: 'eng-2', teamId: 'tm-chn-1', district: 'Vellore', targetCount: 2, completedCount: 1, pendingCount: 1, missedCount: 0, rescheduledCount: 0, distanceKm: 32 },
  { id: 'tg-3', date: '2026-12-29', engineerId: 'eng-3', teamId: 'tm-mdu-1', district: 'Madurai', targetCount: 2, completedCount: 1, pendingCount: 0, missedCount: 0, rescheduledCount: 1, distanceKm: 26 },
  { id: 'tg-4', date: '2026-12-29', engineerId: 'eng-4', teamId: 'tm-cbe-1', district: 'Coimbatore', targetCount: 2, completedCount: 2, pendingCount: 0, missedCount: 0, rescheduledCount: 0, distanceKm: 21 },
  { id: 'tg-5', date: '2026-12-29', engineerId: 'eng-5', teamId: 'tm-vzg-1', district: 'Visakhapatnam', targetCount: 2, completedCount: 1, pendingCount: 0, missedCount: 1, rescheduledCount: 0, distanceKm: 44 },
];

const SEED_SURVEYS: SurveyRecord[] = [
  {
    id: 'srv-1',
    refNo: 'SRV-ENIL-2026-001',
    schoolId: 'SCH-CHN-001',
    schoolName: 'Govt. Higher Secondary School, Saidapet',
    udiseCode: '33020100101',
    schoolCategory: 'Higher Secondary',
    address: 'Anna Salai, Saidapet, Chennai - 600015',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    registeredLat: 13.0213,
    registeredLng: 80.2231,
    existingSolarKw: 0,
    priority: 'High',
    status: 'Approved',
    scheduledDate: '2026-12-22',
    expectedCompletionDate: '2026-12-23',
    completedDate: '2026-12-22',
    assignedTeamId: 'tm-chn-1',
    assignedEngineerId: 'eng-1',
    syncStatus: 'Synchronized',
    lastSyncedAt: '2026-12-22 16:40',
    locked: true,
    version: 'v2.0',
    gpsCheck: {
      checkInAt: '2026-12-22 09:32',
      checkOutAt: '2026-12-22 13:05',
      recordedLat: 13.0215,
      recordedLng: 80.2233,
      distanceMeters: 31,
      state: 'Checked Out',
      mismatchFlag: false,
      verificationStatus: 'Verified',
      remarks: 'Within 150m site geofence threshold.',
      history: [
        { id: 'gh-1', time: '2026-12-22 09:32', event: 'Check-In (Verified)', coords: '13.0215, 80.2233' },
        { id: 'gh-2', time: '2026-12-22 13:05', event: 'Check-Out', coords: '13.0214, 80.2232' },
      ],
    },
    representative: { name: 'Dr. Kavitha Raman', designation: 'Headmistress', phone: '+91 98409 11220', status: 'Acknowledged', acknowledgedAt: '2026-12-22 13:10', signatureLabel: 'K. Raman (Digital Ack)', remarks: 'Survey conducted safely during non-exam hours.' },
    infrastructure: { buildingCount: 3, floorCount: 3, constructionType: 'RCC Framed Structure', approxAgeYears: 18, structuralCondition: 'Good', electricityAvailable: true, existingEquipment: '2× 63A LT panels, UPS lab room', accessibility: 'Wide gate entry for 12-wheel truck', constraints: 'Overhead cable near east gate' },
    buildings: [
      { id: 'b-1', name: 'Main Academic Block A', buildingType: 'Classroom', material: 'RCC', floors: 3, heightMeters: 10.5, roofAccess: 'Permanent Staircase', structuralCondition: 'Good', visibleDamage: 'None', totalRoofSqm: 580, usableRoofSqm: 440, obstructedSqm: 140, lengthM: 29, widthM: 20 },
      { id: 'b-2', name: 'Science Lab Wing B', buildingType: 'Laboratory', material: 'RCC', floors: 2, heightMeters: 7.2, roofAccess: 'Metal Ladder', structuralCondition: 'Good', visibleDamage: 'Minor parapet flaking', totalRoofSqm: 260, usableRoofSqm: 180, obstructedSqm: 80, lengthM: 20, widthM: 13 },
    ],
    rooftop: { type: 'RCC', surfaceCondition: 'Smooth waterproofed slab', structuralObservations: 'Good load bearing observed', visibleDamage: 'None on primary zone', suitability: 'Suitable', totalAreaSqm: 840, usableAreaSqm: 620, obstructedAreaSqm: 220, lengthM: 29, widthM: 20, orientation: 'South (180°)', proposedPanelOrientation: 'True South', tiltDeg: 13, shadingLevel: 'Low', shadingObstructions: 'Single neem tree on NE corner', riskRemarks: 'Install fall-arrest lifelines along west edge.' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 55.8, recommendedKw: 50, technicallyFeasibleKw: 50, approvalStatus: 'Verified', verifiedBy: 'Arvind N (Design Engineer)', notes: 'Rounded down to match 50kW string inverter block.' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 85, connectedLoadKw: 62, meterNo: 'TNEB-CHN-440918', meterType: '3-Phase Smart Net-Ready', panelCondition: 'Good', mdbCondition: 'Good', existingProtection: '100A MCCB + ELCB', remarks: 'Spare breaker slot available for solar ACDB tie-in.' },
    equipmentLocations: { inverterLoc: 'Block A Ground Electrical Room (North Wall)', acdbLoc: 'Adjacent to Inverter (1.5m clearance)', dcdbLoc: 'Block A Roof Stairhead Enclosure', monitoringLoc: 'Headmistress Office Corridor', iotGatewayLoc: 'Electrical Room Window Conduit', safetyNotes: 'Lockable IP65 cage recommended.' },
    cableRoutes: { acRouteDesc: 'Inverter Room to Main LT Panel via GI Cable Tray', acLengthM: 38, dcRouteDesc: 'South Array to Stairhead DCDB then down vertical shaft', dcLengthM: 64, routeType: 'Elevated GI Tray + UV Conduit', obstacles: 'Avoid water tank overflow pipe' },
    earthingCivil: { existingEarthing: '1× GI Pipe Earth (MDB)', additionalEarthingReq: '3× Copper Bonded Chemical Pits (DC, AC, LA)', lightningProtectionReq: '1× ESE Air Terminal (Block A center)', civilFoundationReq: 'PCC Pedestal Ballast (M20) to protect waterproofing', mountingSupportReq: 'Elevated HDG Structure (1.8m clearance)', remarks: 'Zero drilling on waterproof slab preferred.' },
    iotNetwork: { gatewayLocation: 'Block A Electrical Room Wall', operators: ['Airtel 4G', 'Jio 4G'], signalStrengthDbm: -74, availability: 'Available', remarks: 'Strong LTE coverage on both SIM slots.' },
    checklist: buildStandardChecklist(true),
    evidence: [
      { id: 'ev-1', category: 'School Exterior', fileName: 'saidapet_gate_exterior.jpg', mediaType: 'Photo', lat: 13.0214, lng: 80.2231, capturedAt: '2026-12-22 09:40', uploadStatus: 'Uploaded', verificationStatus: 'Verified' },
      { id: 'ev-2', category: 'Rooftop', fileName: 'block_a_rooftop_panorama.jpg', mediaType: 'Photo', lat: 13.0215, lng: 80.2232, capturedAt: '2026-12-22 10:15', uploadStatus: 'Uploaded', verificationStatus: 'Verified' },
      { id: 'ev-3', category: 'Energy Meter', fileName: 'tneb_meter_440918.jpg', mediaType: 'Photo', lat: 13.0213, lng: 80.2230, capturedAt: '2026-12-22 11:20', uploadStatus: 'Uploaded', verificationStatus: 'Verified' },
    ],
    bomStatus: 'Approved',
    bomLines: [
      { id: 'bl-1', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', specs: 'Half-Cut 545Wp', qty: 92, boqQty: 92, uom: 'NOS', estimatedUnitCostInr: 14500, buildingName: 'Block A' },
      { id: 'bl-2', itemCode: 'EQ-INV-50', description: '50kW 3-Phase String Inverter', category: 'Inverters', specs: 'IP65 MPPT', qty: 1, boqQty: 1, uom: 'UNIT', estimatedUnitCostInr: 165000, buildingName: 'Block A' },
      { id: 'bl-3', itemCode: 'EQ-MMS-HDG', description: 'Elevated HDG Mounting Structure', category: 'Mounting', specs: '25kWp Set', qty: 2, boqQty: 2, uom: 'SET', estimatedUnitCostInr: 120000, buildingName: 'Block A' },
      { id: 'bl-4', itemCode: 'MAT-CAB-DC4', description: '4 sq.mm DC Solar Cable', category: 'Cables', specs: 'UV EN50618', qty: 320, boqQty: 300, uom: 'MTR', estimatedUnitCostInr: 48, buildingName: 'Block A' },
      { id: 'bl-5', itemCode: 'EQ-GW-SCADA', description: '4G SCADA IoT Gateway', category: 'IoT', specs: 'RS485/MQTT', qty: 1, boqQty: 1, uom: 'UNIT', estimatedUnitCostInr: 18500, buildingName: 'Block A' },
    ],
    drawings: [
      { id: 'dr-1', title: '50kW Rooftop Plant SLD', drawingNo: 'ENIL-SLD-CHN001', type: 'SLD', format: 'PDF', revision: 'R2', uploadedBy: 'Karthik Rajan', uploadedAt: '2026-12-22', status: 'Approved', remarks: 'Cleared by Design Engg.', buildingRef: 'Block A' },
      { id: 'dr-2', title: 'Block A Module Arrangement Layout', drawingNo: 'ENIL-LAY-CHN001', type: 'Panel Arrangement', format: 'PNG', revision: 'R2', uploadedBy: 'Karthik Rajan', uploadedAt: '2026-12-22', status: 'Approved', remarks: 'Walkway 0.8m maintained.', buildingRef: 'Block A' },
    ],
    docVersions: [
      { id: 'dv-1', docName: 'Survey_Report_CHN001.pdf', version: 'v1.0', uploadedBy: 'Karthik Rajan', uploadedAt: '2026-12-22 14:00', status: 'Superseded', revisionRemarks: 'Initial field capture', isCurrentApproved: false },
      { id: 'dv-2', docName: 'Survey_Report_CHN001.pdf', version: 'v2.0', uploadedBy: 'Karthik Rajan', uploadedAt: '2026-12-22 16:30', status: 'Approved', revisionRemarks: 'Updated DC cable route + added meter photo', isCurrentApproved: true },
    ],
    approvalTrail: [
      { stage: 'Survey Engineer Submission', role: 'Survey Engineer', actor: 'Karthik Rajan', status: 'Approved', timestamp: '2026-12-22 16:35', remarks: 'Complete site survey submitted.' },
      { stage: 'Supervisor Verification', role: 'District Manager', actor: 'Senthil Kumar', status: 'Approved', timestamp: '2026-12-23 10:15', remarks: 'GPS & checklist verified.' },
      { stage: 'Design Engineer / Technical Review', role: 'Design Engineer', actor: 'Arvind N', status: 'Approved', timestamp: '2026-12-23 15:40', remarks: '50kW feasibility validated.' },
      { stage: 'Authorised Technical Approval', role: 'Project Manager', actor: 'Lakshmi Narayanan', status: 'Approved', timestamp: '2026-12-24 11:00', remarks: 'Cleared for engineering release.' },
    ],
    updatedAt: '2026-12-24',
  },
  {
    id: 'srv-2',
    refNo: 'SRV-ENIL-2026-002',
    schoolId: 'SCH-MDU-004',
    schoolName: 'Govt. Girls Higher Secondary School, Tallakulam',
    udiseCode: '33240100402',
    schoolCategory: 'Higher Secondary',
    address: 'Alagar Kovil Main Rd, Madurai - 625002',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    registeredLat: 9.9391,
    registeredLng: 78.1332,
    existingSolarKw: 0,
    priority: 'High',
    status: 'Under Verification',
    scheduledDate: '2026-12-27',
    expectedCompletionDate: '2026-12-29',
    assignedTeamId: 'tm-mdu-1',
    assignedEngineerId: 'eng-3',
    syncStatus: 'Synchronized',
    lastSyncedAt: '2026-12-27 18:10',
    locked: true,
    version: 'v1.0',
    gpsCheck: {
      checkInAt: '2026-12-27 10:05',
      checkOutAt: '2026-12-27 14:12',
      recordedLat: 9.9392,
      recordedLng: 78.1330,
      distanceMeters: 24,
      state: 'Checked Out',
      mismatchFlag: false,
      verificationStatus: 'Pending',
      remarks: 'Accurate check-in captured.',
      history: [{ id: 'gh-3', time: '2026-12-27 10:05', event: 'Check-In (Verified)', coords: '9.9392, 78.1330' }],
    },
    representative: { name: 'Smt. Revathi M', designation: 'Principal', phone: '+91 94432 88210', status: 'Acknowledged', acknowledgedAt: '2026-12-27 14:15', signatureLabel: 'Revathi M', remarks: 'Acknowledged participation in site visit.' },
    infrastructure: { buildingCount: 2, floorCount: 2, constructionType: 'RCC & Metal Roof Annex', approxAgeYears: 22, structuralCondition: 'Fair', electricityAvailable: true, existingEquipment: '1× 3-phase MDB, backup DG', accessibility: 'Standard gate access', constraints: 'Courtyard events on Mondays' },
    buildings: [{ id: 'b-3', name: 'Main Block', buildingType: 'Classroom', material: 'RCC', floors: 2, heightMeters: 7.5, roofAccess: 'Permanent Staircase', structuralCondition: 'Good', visibleDamage: 'None', totalRoofSqm: 410, usableRoofSqm: 310, obstructedSqm: 100, lengthM: 25, widthM: 16.4 }],
    rooftop: { type: 'RCC', surfaceCondition: 'Minor hairline cracks on south parapet', structuralObservations: 'Adequate for elevated array', visibleDamage: 'Hairline plaster crack', suitability: 'Suitable', totalAreaSqm: 410, usableAreaSqm: 310, obstructedAreaSqm: 100, lengthM: 25, widthM: 16.4, orientation: 'South-East (165°)', proposedPanelOrientation: 'South (180°)', tiltDeg: 11, shadingLevel: 'Moderate', shadingObstructions: 'Overhead water tank shadows west bay after 15:30', riskRemarks: 'Seal hairline cracks prior to installation.' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 27.9, recommendedKw: 25, technicallyFeasibleKw: 25, approvalStatus: 'Pending Review', notes: 'Sized to 25kW inverter block.' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 50, connectedLoadKw: 38, meterNo: 'TNEB-MDU-772104', meterType: '3-Phase Digital', panelCondition: 'Fair', mdbCondition: 'Good', existingProtection: '63A MCB', remarks: 'Upgrade meter to bi-directional net meter.' },
    equipmentLocations: { inverterLoc: 'Corridor Electrical Alcove', acdbLoc: 'Next to Inverter', dcdbLoc: 'Roof Landing', monitoringLoc: 'Principal Room', iotGatewayLoc: 'Corridor Alcove', safetyNotes: 'Restricted student access required.' },
    cableRoutes: { acRouteDesc: 'Alcove to EB Meter Room', acLengthM: 26, dcRouteDesc: 'Roof edge drop via conduit', dcLengthM: 42, routeType: 'Conduit Pipe', obstacles: 'Beam crossover near stairs' },
    earthingCivil: { existingEarthing: '1× Older GI pit', additionalEarthingReq: '3× Chemical earthing pits', lightningProtectionReq: '1× LA spike', civilFoundationReq: 'Ballast blocks', mountingSupportReq: 'HDG low-rise tilted frame', remarks: 'Clear soil patch available behind library.' },
    iotNetwork: { gatewayLocation: 'Corridor Alcove', operators: ['Jio 4G', 'BSNL 3G'], signalStrengthDbm: -88, availability: 'Weak', remarks: 'Consider external high-gain antenna.' },
    checklist: buildStandardChecklist(true),
    evidence: [{ id: 'ev-4', category: 'Rooftop', fileName: 'tallakulam_roof_south.jpg', mediaType: 'Photo', lat: 9.9392, lng: 78.1330, capturedAt: '2026-12-27 11:00', uploadStatus: 'Uploaded', verificationStatus: 'Pending' }],
    bomStatus: 'Pending Review',
    bomLines: [
      { id: 'bl-6', itemCode: 'EQ-PNL-545', description: '545Wp Mono PERC Solar Module', category: 'Solar Panels', specs: 'Half-Cut 545Wp', qty: 46, boqQty: 46, uom: 'NOS', estimatedUnitCostInr: 14500, buildingName: 'Main Block' },
      { id: 'bl-7', itemCode: 'EQ-INV-25', description: '25kW 3-Phase String Inverter', category: 'Inverters', specs: 'IP65 MPPT', qty: 1, boqQty: 1, uom: 'UNIT', estimatedUnitCostInr: 92000, buildingName: 'Main Block' },
    ],
    drawings: [{ id: 'dr-3', title: 'Tallakulam SLD Draft', drawingNo: 'ENIL-SLD-MDU004', type: 'SLD', format: 'PDF', revision: 'R1', uploadedBy: 'Meenakshi Sundaram', uploadedAt: '2026-12-27', status: 'Submitted', remarks: 'Ready for supervisor check.', buildingRef: 'Main Block' }],
    docVersions: [{ id: 'dv-3', docName: 'Survey_Report_MDU004.pdf', version: 'v1.0', uploadedBy: 'Meenakshi Sundaram', uploadedAt: '2026-12-27 18:00', status: 'Submitted', revisionRemarks: 'Initial submission', isCurrentApproved: false }],
    approvalTrail: [
      { stage: 'Survey Engineer Submission', role: 'Survey Engineer', actor: 'Meenakshi Sundaram', status: 'Approved', timestamp: '2026-12-27 18:05', remarks: 'Submitted with complete checklist.' },
      { stage: 'Supervisor Verification', role: 'District Manager', actor: 'Pending Review', status: 'Pending', remarks: '' },
      { stage: 'Design Engineer / Technical Review', role: 'Design Engineer', actor: 'Pending Review', status: 'Pending', remarks: '' },
      { stage: 'Authorised Technical Approval', role: 'Project Manager', actor: 'Pending Review', status: 'Pending', remarks: '' },
    ],
    updatedAt: '2026-12-27',
  },
  {
    id: 'srv-3',
    refNo: 'SRV-ENIL-2026-003',
    schoolId: 'SCH-VZG-009',
    schoolName: 'ZPHS High School, Gajuwaka',
    udiseCode: '28131200904',
    schoolCategory: 'High School',
    address: 'NH-16 Service Rd, Gajuwaka, Visakhapatnam',
    zone: 'Coastal Andhra Zone',
    district: 'Visakhapatnam',
    registeredLat: 17.6905,
    registeredLng: 83.2094,
    existingSolarKw: 0,
    previousSurveyRef: 'SRV-ENIL-2025-114',
    priority: 'Critical',
    status: 'Returned for Correction',
    scheduledDate: '2026-12-20',
    expectedCompletionDate: '2026-12-21',
    assignedTeamId: 'tm-vzg-1',
    assignedEngineerId: 'eng-5',
    syncStatus: 'Conflict',
    offlineSavedAt: '2026-12-20 15:20',
    lastSyncedAt: '2026-12-21 09:05',
    syncError: 'GPS coordinate mismatch (412m from registered school pin)',
    locked: false,
    version: 'v1.1',
    gpsCheck: {
      checkInAt: '2026-12-20 10:12',
      checkOutAt: '2026-12-20 13:00',
      recordedLat: 17.6938,
      recordedLng: 83.2112,
      distanceMeters: 412,
      state: 'Checked Out',
      mismatchFlag: true,
      verificationStatus: 'Mismatched',
      remarks: 'Check-in recorded 412m away from registered master GPS coordinate.',
      history: [{ id: 'gh-4', time: '2026-12-20 10:12', event: 'Check-In (Mismatch Flagged!)', coords: '17.6938, 83.2112' }],
    },
    representative: { name: 'Sri Prasad Rao', designation: 'Headmaster', phone: '+91 98481 77602', status: 'Pending', remarks: 'Unavailable during afternoon visit.' },
    infrastructure: { buildingCount: 2, floorCount: 1, constructionType: 'Metal Sheet / RCC Mixed', approxAgeYears: 14, structuralCondition: 'Fair', electricityAvailable: true, existingEquipment: 'Standard LT panel', accessibility: 'Good', constraints: 'Coastal wind zone load check required' },
    buildings: [{ id: 'b-4', name: 'East Shed Wing', buildingType: 'Workshop', material: 'Metal Sheet', floors: 1, heightMeters: 5.5, roofAccess: 'External Access Required', structuralCondition: 'Fair', visibleDamage: 'Minor rust near ridge', totalRoofSqm: 290, usableRoofSqm: 220, obstructedSqm: 70, lengthM: 29, widthM: 10 }],
    rooftop: { type: 'Metal Sheet', surfaceCondition: 'Galvanised sheet with coastal oxidation', structuralObservations: 'Purlin spacing check needed', visibleDamage: 'Surface rust', suitability: 'Conditional', totalAreaSqm: 290, usableAreaSqm: 220, obstructedAreaSqm: 70, lengthM: 29, widthM: 10, orientation: 'South (175°)', proposedPanelOrientation: 'Flush with sheet', tiltDeg: 10, shadingLevel: 'None', shadingObstructions: 'None', riskRemarks: 'Corrosion-resistant AL rails mandatory.' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 19.8, recommendedKw: 15, technicallyFeasibleKw: 15, approvalStatus: 'Draft', notes: 'Pending resurvey verification.' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 35, connectedLoadKw: 22, meterNo: '', meterType: 'Unknown', panelCondition: 'Needs Cleaning', mdbCondition: 'Fair', existingProtection: 'MCB 40A', remarks: 'Meter number photo blurred — recapture required.' },
    equipmentLocations: { inverterLoc: 'Rear Utility Wall', acdbLoc: 'TBD', dcdbLoc: 'TBD', monitoringLoc: 'Headmaster Room', iotGatewayLoc: 'TBD', safetyNotes: 'Verify coastal IP65 rating.' },
    cableRoutes: { acRouteDesc: 'Underground trench suggested', acLengthM: 32, dcRouteDesc: 'Along purlin channel', dcLengthM: 28, routeType: 'Conduit', obstacles: 'Crossing playground path' },
    earthingCivil: { existingEarthing: 'Unclear', additionalEarthingReq: '3× pits required', lightningProtectionReq: 'High priority coastal LA', civilFoundationReq: 'Standing seam clamps (non-penetrating)', mountingSupportReq: 'Wind-rated 180 kmph frame', remarks: '' },
    iotNetwork: { gatewayLocation: 'Utility Room', operators: ['Airtel 4G'], signalStrengthDbm: -80, availability: 'Available', remarks: 'Good signal near gate.' },
    checklist: buildStandardChecklist(false),
    evidence: [],
    bomStatus: 'Draft',
    bomLines: [],
    drawings: [],
    docVersions: [{ id: 'dv-4', docName: 'Survey_Report_VZG009.pdf', version: 'v1.0', uploadedBy: 'Venkatesh Rao', uploadedAt: '2026-12-20 16:00', status: 'Rejected', revisionRemarks: 'Returned: GPS mismatch & missing meter photo', isCurrentApproved: false }],
    approvalTrail: [
      { stage: 'Survey Engineer Submission', role: 'Survey Engineer', actor: 'Venkatesh Rao', status: 'Approved', timestamp: '2026-12-20 16:10', remarks: 'Submitted offline.' },
      { stage: 'Supervisor Verification', role: 'District Manager', actor: 'Srinivas P', status: 'Returned', timestamp: '2026-12-21 11:30', remarks: 'Re-capture GPS pin, meter photo & school ack.' },
    ],
    correctionCategory: 'GPS Mismatch & Incomplete Evidence',
    correctionSections: ['GPS Check-in', 'Electrical Assessment', 'Geo-tagged Evidence'],
    correctionRemarks: 'GPS recorded 412m outside geofence; meter number missing and school representative ack pending.',
    updatedAt: '2026-12-21',
  },
  {
    id: 'srv-4',
    refNo: 'SRV-ENIL-2026-004',
    schoolId: 'SCH-CBE-011',
    schoolName: 'Govt. Model Higher Secondary School, Peelamedu',
    udiseCode: '33120401105',
    schoolCategory: 'Model School',
    address: 'Avinashi Rd, Peelamedu, Coimbatore - 641004',
    zone: 'Coimbatore & West Zone',
    district: 'Coimbatore',
    registeredLat: 11.0283,
    registeredLng: 77.0028,
    existingSolarKw: 5,
    priority: 'Medium',
    status: 'In Progress',
    scheduledDate: '2026-12-29',
    expectedCompletionDate: '2026-12-30',
    assignedTeamId: 'tm-cbe-1',
    assignedEngineerId: 'eng-4',
    syncStatus: 'Saved Locally',
    offlineSavedAt: '2026-12-29 10:45',
    locked: false,
    version: 'v0.9',
    gpsCheck: {
      checkInAt: '2026-12-29 09:15',
      recordedLat: 11.0284,
      recordedLng: 77.0029,
      distanceMeters: 16,
      state: 'In Progress',
      mismatchFlag: false,
      verificationStatus: 'Verified',
      remarks: 'Active on-site survey.',
      history: [{ id: 'gh-5', time: '2026-12-29 09:15', event: 'Check-In (Verified)', coords: '11.0284, 77.0029' }],
    },
    representative: { name: 'Thiru Balasubramanian', designation: 'Assistant Headmaster', phone: '+91 97901 55412', status: 'Pending', remarks: '' },
    infrastructure: { buildingCount: 4, floorCount: 3, constructionType: 'RCC', approxAgeYears: 12, structuralCondition: 'Good', electricityAvailable: true, existingEquipment: '5kW legacy off-grid plant on Block C', accessibility: 'Excellent', constraints: 'Coordinate around existing 5kW array' },
    buildings: [{ id: 'b-5', name: 'New Commerce Block', buildingType: 'Classroom', material: 'RCC', floors: 3, heightMeters: 10.8, roofAccess: 'Permanent Staircase', structuralCondition: 'Good', visibleDamage: 'None', totalRoofSqm: 500, usableRoofSqm: 390, obstructedSqm: 110, lengthM: 25, widthM: 20 }],
    rooftop: { type: 'RCC', surfaceCondition: 'Clean concrete slab', structuralObservations: 'Good', visibleDamage: 'None', suitability: 'Suitable', totalAreaSqm: 500, usableAreaSqm: 390, obstructedAreaSqm: 110, lengthM: 25, widthM: 20, orientation: 'South (180°)', proposedPanelOrientation: 'True South', tiltDeg: 11, shadingLevel: 'None', shadingObstructions: 'Clear skyline', riskRemarks: '' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 35.1, recommendedKw: 35, technicallyFeasibleKw: 35, approvalStatus: 'Draft', notes: 'Auto-calculated with placeholder rule.' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 70, connectedLoadKw: 48, meterNo: 'TNEB-CBE-119820', meterType: '3-Phase Digital', panelCondition: 'Good', mdbCondition: 'Good', existingProtection: 'MCCB 100A', remarks: 'Existing 5kW off-grid isolated.' },
    equipmentLocations: { inverterLoc: 'Block C Stairwell Room', acdbLoc: 'Same room', dcdbLoc: 'Roof junction', monitoringLoc: 'Computer Lab', iotGatewayLoc: 'Lab corridor', safetyNotes: '' },
    cableRoutes: { acRouteDesc: 'Shaft to LT panel', acLengthM: 34, dcRouteDesc: 'Surface tray', dcLengthM: 48, routeType: 'GI Cable Tray', obstacles: 'None' },
    earthingCivil: { existingEarthing: '2× pits', additionalEarthingReq: '2× chemical pits', lightningProtectionReq: '1× ESE LA', civilFoundationReq: 'Ballast concrete', mountingSupportReq: 'HDG tilted frame', remarks: '' },
    iotNetwork: { gatewayLocation: 'Computer Lab', operators: ['Airtel 4G', 'Jio 4G'], signalStrengthDbm: -70, availability: 'Available', remarks: 'Excellent signal.' },
    checklist: buildStandardChecklist(false),
    evidence: [{ id: 'ev-5', category: 'School Exterior', fileName: 'peelamedu_entrance.jpg', mediaType: 'Photo', lat: 11.0284, lng: 77.0029, capturedAt: '2026-12-29 09:20', uploadStatus: 'Pending', verificationStatus: 'Pending' }],
    bomStatus: 'Draft',
    bomLines: [],
    drawings: [],
    docVersions: [],
    approvalTrail: [],
    updatedAt: '2026-12-29',
  },
  {
    id: 'srv-5',
    refNo: 'SRV-ENIL-2026-005',
    schoolId: 'SCH-VLR-015',
    schoolName: 'Govt. Boys Higher Secondary School, Katpadi',
    udiseCode: '33040201501',
    schoolCategory: 'Higher Secondary',
    address: 'Katpadi Main Rd, Vellore - 632007',
    zone: 'Chennai & North Zone',
    district: 'Vellore',
    registeredLat: 12.9698,
    registeredLng: 79.1384,
    existingSolarKw: 0,
    isDuplicateFlag: true,
    priority: 'High',
    status: 'Overdue',
    scheduledDate: '2026-12-18',
    expectedCompletionDate: '2026-12-19',
    assignedTeamId: 'tm-chn-1',
    assignedEngineerId: 'eng-2',
    syncStatus: 'Pending Sync',
    locked: false,
    version: 'v0.1',
    gpsCheck: { state: 'Not Started', mismatchFlag: false, verificationStatus: 'Pending', remarks: '', history: [] },
    representative: { name: 'Thiru Murugan V', designation: 'Headmaster', phone: '+91 94433 66709', status: 'Unavailable', remarks: 'Half-yearly exam hall locked.' },
    infrastructure: { buildingCount: 2, floorCount: 2, constructionType: 'RCC', approxAgeYears: 20, structuralCondition: 'Fair', electricityAvailable: true, existingEquipment: 'Standard LT supply', accessibility: 'Good', constraints: 'School exams blocked rooftop access' },
    buildings: [],
    rooftop: { type: 'RCC', surfaceCondition: 'Pending inspection', structuralObservations: '', visibleDamage: '', suitability: 'Conditional', totalAreaSqm: 0, usableAreaSqm: 0, obstructedAreaSqm: 0, lengthM: 0, widthM: 0, orientation: 'South', proposedPanelOrientation: 'South', tiltDeg: 13, shadingLevel: 'Low', shadingObstructions: '', riskRemarks: '' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 0, recommendedKw: 20, technicallyFeasibleKw: 0, approvalStatus: 'Draft', notes: '' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 40, connectedLoadKw: 28, meterNo: '', meterType: 'Digital', panelCondition: 'Pending', mdbCondition: 'Pending', existingProtection: '', remarks: '' },
    equipmentLocations: { inverterLoc: '', acdbLoc: '', dcdbLoc: '', monitoringLoc: '', iotGatewayLoc: '', safetyNotes: '' },
    cableRoutes: { acRouteDesc: '', acLengthM: 0, dcRouteDesc: '', dcLengthM: 0, routeType: 'Conduit', obstacles: '' },
    earthingCivil: { existingEarthing: '', additionalEarthingReq: '', lightningProtectionReq: '', civilFoundationReq: '', mountingSupportReq: '', remarks: '' },
    iotNetwork: { gatewayLocation: '', operators: [], signalStrengthDbm: 0, availability: 'Not Tested', remarks: '' },
    checklist: buildStandardChecklist(false),
    evidence: [],
    bomStatus: 'Draft',
    bomLines: [],
    drawings: [],
    docVersions: [],
    approvalTrail: [],
    updatedAt: '2026-12-26',
  },
  {
    id: 'srv-6',
    refNo: 'SRV-ENIL-2026-006',
    schoolId: 'SCH-SLM-008',
    schoolName: 'Govt. Municipal High School, Hasthampatti',
    udiseCode: '33080100803',
    schoolCategory: 'High School',
    address: 'Hasthampatti, Salem - 636007',
    zone: 'Coimbatore & West Zone',
    district: 'Salem',
    registeredLat: 11.6789,
    registeredLng: 78.1512,
    existingSolarKw: 0,
    priority: 'Medium',
    status: 'Scheduled',
    scheduledDate: '2026-12-30',
    expectedCompletionDate: '2026-12-31',
    assignedTeamId: 'tm-cbe-1',
    assignedEngineerId: 'eng-4',
    syncStatus: 'Synchronized',
    lastSyncedAt: '2026-12-28 19:00',
    locked: false,
    version: 'v0.1',
    gpsCheck: { state: 'Not Started', mismatchFlag: false, verificationStatus: 'Pending', remarks: '', history: [] },
    representative: { name: 'Smt. Deepa S', designation: 'Headmistress', phone: '+91 98422 99011', status: 'Pending', remarks: '' },
    infrastructure: { buildingCount: 2, floorCount: 2, constructionType: 'RCC', approxAgeYears: 10, structuralCondition: 'Good', electricityAvailable: true, existingEquipment: 'Standard 3-phase supply', accessibility: 'Good', constraints: '' },
    buildings: [],
    rooftop: { type: 'RCC', surfaceCondition: 'Pending', structuralObservations: '', visibleDamage: '', suitability: 'Suitable', totalAreaSqm: 320, usableAreaSqm: 260, obstructedAreaSqm: 60, lengthM: 20, widthM: 16, orientation: 'South', proposedPanelOrientation: 'South', tiltDeg: 12, shadingLevel: 'None', shadingObstructions: '', riskRemarks: '' },
    capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 23.4, recommendedKw: 20, technicallyFeasibleKw: 20, approvalStatus: 'Draft', notes: '' },
    electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 35, connectedLoadKw: 20, meterNo: '', meterType: 'Digital', panelCondition: 'Pending', mdbCondition: 'Pending', existingProtection: '', remarks: '' },
    equipmentLocations: { inverterLoc: '', acdbLoc: '', dcdbLoc: '', monitoringLoc: '', iotGatewayLoc: '', safetyNotes: '' },
    cableRoutes: { acRouteDesc: '', acLengthM: 0, dcRouteDesc: '', dcLengthM: 0, routeType: '', obstacles: '' },
    earthingCivil: { existingEarthing: '', additionalEarthingReq: '', lightningProtectionReq: '', civilFoundationReq: '', mountingSupportReq: '', remarks: '' },
    iotNetwork: { gatewayLocation: '', operators: [], signalStrengthDbm: 0, availability: 'Not Tested', remarks: '' },
    checklist: buildStandardChecklist(false),
    evidence: [],
    bomStatus: 'Draft',
    bomLines: [],
    drawings: [],
    docVersions: [],
    approvalTrail: [],
    updatedAt: '2026-12-28',
  },
];

const SEED_RESURVEYS: ResurveyLink[] = [
  {
    id: 'rs-1',
    originalRef: 'SRV-ENIL-2025-114',
    resurveyRef: 'SRV-ENIL-2026-003',
    reason: 'GPS Mismatch',
    assignedEngineerId: 'eng-5',
    scheduledDate: '2026-12-31',
    priority: 'Critical',
    status: 'Scheduled',
    previousUsableSqm: 200,
    updatedUsableSqm: 220,
    previousCapacityKw: 12,
    updatedCapacityKw: 15,
    remarks: 'Linked after 412m geofence discrepancy & blurred meter photo.',
  },
];

const SEED_DELAYS: DelayRecord[] = [
  {
    id: 'dl-1',
    surveyRef: 'SRV-ENIL-2026-005',
    schoolName: 'Govt. Boys Higher Secondary School, Katpadi',
    zone: 'Chennai & North Zone',
    district: 'Vellore',
    engineerName: 'Anitha Krishnan',
    scheduledDate: '2026-12-18',
    revisedDate: '2027-01-03',
    delayDays: 11,
    reason: 'Access Restrictions',
    explanation: 'Half-yearly public exam hall locked; rooftop staircase sealed by school committee.',
    escalationStatus: 'Escalated to DM',
    managementRemark: 'Reschedule post New Year reopen.',
    pendingExplanation: false,
  },
  {
    id: 'dl-2',
    surveyRef: 'SRV-ENIL-2026-003',
    schoolName: 'ZPHS High School, Gajuwaka',
    zone: 'Coastal Andhra Zone',
    district: 'Visakhapatnam',
    engineerName: 'Venkatesh Rao',
    scheduledDate: '2026-12-20',
    revisedDate: '2026-12-31',
    delayDays: 9,
    reason: 'Incomplete Information',
    explanation: '',
    escalationStatus: 'Escalated to RM',
    managementRemark: 'Mandatory GPS re-check required.',
    pendingExplanation: true,
  },
];

const SEED_CERTIFICATES: SurveyCertificate[] = [
  {
    id: 'cert-1',
    certificateNo: 'ENIL-SCC-2026-0001',
    surveyRef: 'SRV-ENIL-2026-001',
    schoolName: 'Govt. Higher Secondary School, Saidapet',
    udiseCode: '33020100101',
    district: 'Chennai',
    zone: 'Chennai & North Zone',
    completedDate: '2026-12-22',
    engineerName: 'Karthik Rajan',
    supervisorName: 'Senthil Kumar',
    approverName: 'Lakshmi Narayanan',
    status: 'Issued',
    issuedAt: '2026-12-24 11:30',
    version: 'v1.0',
  },
];

const SEED_FORM_TEMPLATES: ConfigurableFormTemplate[] = [
  {
    id: 'ft-1',
    code: 'FORM-HS-RCC',
    name: 'Higher Secondary RCC Rooftop Survey',
    schoolCategory: 'Higher Secondary',
    buildingType: 'RCC Framed Structure',
    version: 'v2.1',
    status: 'Published',
    updatedAt: '2026-12-15',
    fields: [
      { id: 'ff-1', label: 'UDISE School Code', type: 'text', section: 'Identification', mandatory: true },
      { id: 'ff-2', label: 'Usable Roof Area (sq.m)', type: 'measurement', section: 'Rooftop', mandatory: true },
      { id: 'ff-3', label: 'Roof Waterproofing Condition', type: 'dropdown', section: 'Rooftop', mandatory: true, options: ['Intact', 'Minor Cracks', 'Seepage Observed'] },
      { id: 'ff-4', label: 'Existing Solar Plant Present?', type: 'checkbox', section: 'Infrastructure', mandatory: false },
      { id: 'ff-5', label: 'EB Meter Serial Photo', type: 'photo', section: 'Electrical', mandatory: true },
      { id: 'ff-6', label: 'SLD Attachment', type: 'document', section: 'Technical', mandatory: false, conditionalOn: 'Existing Solar Plant Present?' },
    ],
    history: [{ id: 'fth-1', time: '2026-12-15 10:00', actor: 'Aishvarya S', summary: 'Published v2.1 with conditional SLD upload rule' }],
  },
  {
    id: 'ft-2',
    code: 'FORM-SHED-MTL',
    name: 'Workshop / Metal Sheet Roof Survey',
    schoolCategory: 'High School',
    buildingType: 'Metal Sheet Truss',
    version: 'v1.3',
    status: 'Draft',
    updatedAt: '2026-12-22',
    fields: [
      { id: 'ff-7', label: 'Purlin Spacing (m)', type: 'measurement', section: 'Structural', mandatory: true },
      { id: 'ff-8', label: 'Corrosion Severity', type: 'radio', section: 'Rooftop', mandatory: true, options: ['None', 'Surface Rust', 'Severe'] },
    ],
    history: [{ id: 'fth-2', time: '2026-12-22 14:20', actor: 'Aishvarya S', summary: 'Drafted wind-load check section' }],
  },
];

export const INITIAL_SURVEY_STATE: SurveyMgmtState = {
  rolePerspective: 'Super Administrator',
  offlineMode: false,
  lastGlobalSyncAt: '2026-12-29 01:30',
  capacityRule: DEFAULT_CAPACITY_RULE,
  teams: SEED_TEAMS,
  engineers: SEED_ENGINEERS,
  targets: SEED_TARGETS,
  surveys: SEED_SURVEYS,
  resurveys: SEED_RESURVEYS,
  delays: SEED_DELAYS,
  certificates: SEED_CERTIFICATES,
  formTemplates: SEED_FORM_TEMPLATES,
};

export function loadSurveyState(): SurveyMgmtState {
  try {
    const raw = localStorage.getItem(SURVEY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SurveyMgmtState;
      if (parsed && Array.isArray(parsed.surveys)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_SURVEY_STATE;
}

export function saveSurveyState(state: SurveyMgmtState) {
  try {
    localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
