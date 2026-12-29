import {
  ActivityDefinition,
  ActivityRecord,
  InstalledAsset,
  InstallationMgmtState,
  InstallRolePerspective,
  ReadinessStatus,
  SchoolInstallationRecord,
  SiteReadinessRecord,
  WorkforceMember,
} from './types';

export const INST_STORAGE_KEY = 'enil_installation_mgmt_v1';

export const INSTALLATION_WORKFLOW: ActivityDefinition[] = [
  { key: 'site-prep', phase: 'Preparation', label: 'Site Preparation', dependsOn: [], defaultWeight: 5 },
  { key: 'civil-foundation', phase: 'Civil & Mech', label: 'Civil Foundation', dependsOn: ['site-prep'], defaultWeight: 8 },
  { key: 'drilling-anchoring', phase: 'Civil & Mech', label: 'Drilling & Anchoring', dependsOn: ['civil-foundation'], defaultWeight: 7 },
  { key: 'mounting-assembly', phase: 'Civil & Mech', label: 'Mounting Structure Assembly', dependsOn: ['drilling-anchoring'], defaultWeight: 7 },
  { key: 'structure-erection', phase: 'Civil & Mech', label: 'Structure Erection', dependsOn: ['mounting-assembly'], defaultWeight: 8 },
  { key: 'solar-panels', phase: 'DC/AC Equipment', label: 'Solar Panel Installation', dependsOn: ['structure-erection'], defaultWeight: 12 },
  { key: 'inverter', phase: 'DC/AC Equipment', label: 'Inverter Installation', dependsOn: ['structure-erection'], defaultWeight: 7 },
  { key: 'acdb-dcdb', phase: 'DC/AC Equipment', label: 'ACDB / DCDB Installation', dependsOn: ['inverter'], defaultWeight: 6 },
  { key: 'ac-dc-cables', phase: 'Cabling & Grid', label: 'AC / DC Cable Installation', dependsOn: ['solar-panels', 'acdb-dcdb'], defaultWeight: 7 },
  { key: 'tray-conduit', phase: 'Cabling & Grid', label: 'Cable Tray & Conduit', dependsOn: ['structure-erection'], defaultWeight: 5 },
  { key: 'string-connections', phase: 'Cabling & Grid', label: 'Solar String Connections', dependsOn: ['solar-panels', 'ac-dc-cables'], defaultWeight: 6 },
  { key: 'cable-termination', phase: 'Cabling & Grid', label: 'Cable Termination', dependsOn: ['string-connections'], defaultWeight: 4 },
  { key: 'energy-meter', phase: 'Cabling & Grid', label: 'Energy Meter Installation', dependsOn: ['acdb-dcdb'], defaultWeight: 3 },
  { key: 'ct-install', phase: 'Cabling & Grid', label: 'CT Installation', dependsOn: ['energy-meter'], defaultWeight: 2 },
  { key: 'spd-grid', phase: 'IoT & Protection', label: 'SPD & Grid Interconnection', dependsOn: ['acdb-dcdb', 'energy-meter'], defaultWeight: 3 },
  { key: 'earthing', phase: 'IoT & Protection', label: 'Earthing Installation', dependsOn: ['civil-foundation'], defaultWeight: 4 },
  { key: 'lightning-protection', phase: 'IoT & Protection', label: 'Lightning Protection', dependsOn: ['structure-erection', 'earthing'], defaultWeight: 2 },
  { key: 'iot-gateway', phase: 'IoT & Protection', label: 'IoT Gateway & Comm Install', dependsOn: ['inverter'], defaultWeight: 2 },
  { key: 'inspection', phase: 'Inspection', label: 'Final Installation Inspection', dependsOn: ['cable-termination', 'ct-install', 'earthing', 'lightning-protection', 'iot-gateway', 'spd-grid'], defaultWeight: 2 },
];

export const QUALITY_CHECKLIST_ITEMS = [
  'Civil foundation quality',
  'Drilling and anchoring',
  'Mounting structure alignment',
  'Mechanical fastening',
  'Solar panel alignment',
  'Panel mounting and physical condition',
  'Inverter installation',
  'ACDB and DCDB installation',
  'AC and DC cable routing',
  'Cable termination',
  'Solar string connections',
  'Energy meter and CT installation',
  'SPD installation',
  'Earthing system',
  'Lightning protection',
  'Grid interconnection',
  'IoT gateway and communication installation',
];

export const SAFETY_CHECKLIST_ITEMS = [
  'Personal protective equipment verification',
  'Rooftop working safety',
  'Electrical isolation and shutdown verification',
  'Work-at-height safety',
  'Fall protection arrangements',
  'Tools and equipment condition',
  'Electrical hazard identification',
  'Cable and equipment handling safety',
  'Site housekeeping',
  'Emergency and first-aid arrangements',
];

export function canCompleteActivity(
  activities: Record<string, ActivityRecord>,
  activityKey: string
): { allowed: boolean; missingPrerequisites: string[] } {
  const def = INSTALLATION_WORKFLOW.find((d) => d.key === activityKey);
  if (!def) return { allowed: false, missingPrerequisites: ['Unknown activity'] };
  const missing = def.dependsOn.filter((dep) => activities[dep]?.status !== 'Completed');
  return {
    allowed: missing.length === 0,
    missingPrerequisites: missing.map((k) => INSTALLATION_WORKFLOW.find((d) => d.key === k)?.label || k),
  };
}

export function computeSiteReadinessStatus(readiness: SiteReadinessRecord): ReadinessStatus {
  if (readiness.onHoldReason && readiness.onHoldReason.trim().length > 0) return 'On Hold';
  const checks = [
    readiness.siteAccessible,
    readiness.rooftopAccessible,
    readiness.structuralReady,
    readiness.storageReady,
    readiness.safetyReady,
    readiness.materialVerified,
  ];
  const approvedPerms = readiness.permissions.filter((p) => p.status === 'Approved').length;
  const doneCount = checks.filter(Boolean).length;
  if (doneCount === checks.length && approvedPerms === readiness.permissions.length) return 'Ready';
  if (doneCount >= 3) return 'Partially Ready';
  return 'Not Ready';
}

export function computeInstallationProgress(
  activities: Record<string, ActivityRecord>,
  weights: Record<string, number>,
  mode: 'weighted' | 'quantity' = 'weighted'
): number {
  if (mode === 'quantity') {
    let planned = 0;
    let done = 0;
    for (const def of INSTALLATION_WORKFLOW) {
      const a = activities[def.key];
      if (!a) continue;
      planned += Math.max(a.plannedQty, 0);
      done += Math.min(Math.max(a.completedQty, 0), Math.max(a.plannedQty, 0));
    }
    return planned > 0 ? Math.round((done / planned) * 100) : 0;
  }
  let totalW = 0;
  let score = 0;
  for (const def of INSTALLATION_WORKFLOW) {
    const w = Math.max(0, weights[def.key] ?? def.defaultWeight);
    const a = activities[def.key];
    totalW += w;
    if (!a) continue;
    const pct = a.status === 'Completed' ? 100 : a.progressPct;
    score += (w * pct) / 100;
  }
  return totalW > 0 ? Math.round((score / totalW) * 100) : 0;
}

export function detectWorkforceConflicts(workforce: WorkforceMember[]): { empId: string; name: string; reason: string }[] {
  const byEmp = new Map<string, WorkforceMember[]>();
  for (const m of workforce) {
    const list = byEmp.get(m.empId) || [];
    list.push(m);
    byEmp.set(m.empId, list);
  }
  const conflicts: { empId: string; name: string; reason: string }[] = [];
  for (const [empId, list] of byEmp.entries()) {
    if (list.length < 2) continue;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.startDate <= b.endDate && b.startDate <= a.endDate && a.assignedSchoolId !== b.assignedSchoolId) {
          conflicts.push({
            empId,
            name: a.name,
            reason: `Overlapping allocation: ${a.assignedSchoolId} (${a.startDate}–${a.endDate}) & ${b.assignedSchoolId} (${b.startDate}–${b.endDate})`,
          });
        }
      }
    }
  }
  return conflicts;
}

export function validateDuplicateAssetSerial(
  assets: InstalledAsset[],
  serialNumber: string,
  excludeId?: string
): { valid: boolean; message: string } {
  const clean = serialNumber.trim().toUpperCase();
  if (!clean || clean.length < 5) return { valid: false, message: 'Serial number must be at least 5 characters.' };
  const dup = assets.find((a) => a.serialNumber.trim().toUpperCase() === clean && a.id !== excludeId);
  if (dup) {
    return { valid: false, message: `Duplicate serial blocked: already mapped to ${dup.assetTag} (${dup.schoolId}).` };
  }
  return { valid: true, message: 'Unique serial verified.' };
}

export function canApproveInstallationStage(
  role: InstallRolePerspective,
  stageAuthor: string | undefined,
  currentActor: string
): { allowed: boolean; reason: string } {
  if (role === 'Super Administrator') {
    return {
      allowed: false,
      reason: 'Policy guard: Super Administrator cannot approve technical installation stages or completion reports.',
    };
  }
  if (stageAuthor && stageAuthor.trim().toLowerCase() === currentActor.trim().toLowerCase()) {
    return {
      allowed: false,
      reason: 'Self-approval blocked: the submitting/performing user cannot approve their own stage.',
    };
  }
  if (role === 'Site Engineer') {
    return {
      allowed: false,
      reason: 'Site Engineer can submit work and evidence but cannot perform final verification/approval.',
    };
  }
  return { allowed: true, reason: 'Authorized to verify/approve this installation stage.' };
}

export function generateSimpleQrMatrix(value: string, size = 15): boolean[][] {
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        grid[oy + y][ox + x] = x === 0 || x === 4 || y === 0 || y === 4 || (x === 2 && y === 2);
      }
    }
  };
  finder(0, 0);
  finder(size - 5, 0);
  finder(0, size - 5);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder = (x < 5 && y < 5) || (x >= size - 5 && y < 5) || (x < 5 && y >= size - 5);
      if (inFinder) continue;
      seed = Math.imul(seed ^ (x * 31 + y * 17), 16777619);
      grid[y][x] = (Math.abs(seed) % 10) < 5;
    }
  }
  return grid;
}

export function exportInstallationCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  if (typeof window === 'undefined') return;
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

function makeActivities(completedKeys: string[], inProgressKeys: string[], delayedKeys: string[] = []): Record<string, ActivityRecord> {
  const out: Record<string, ActivityRecord> = {};
  INSTALLATION_WORKFLOW.forEach((def, idx) => {
    const dayStart = String(Math.min(28, 2 + idx)).padStart(2, '0');
    const dayEnd = String(Math.min(28, 4 + idx)).padStart(2, '0');
    const isDone = completedKeys.includes(def.key);
    const isProg = inProgressKeys.includes(def.key);
    const isDel = delayedKeys.includes(def.key);
    out[def.key] = {
      key: def.key,
      status: isDone ? 'Completed' : isDel ? 'Delayed' : isProg ? 'In Progress' : 'Not Started',
      plannedStart: `2026-12-${dayStart}`,
      plannedEnd: `2026-12-${dayEnd}`,
      actualStart: isDone || isProg || isDel ? `2026-12-${dayStart}` : undefined,
      actualEnd: isDone ? `2026-12-${dayEnd}` : undefined,
      plannedQty: def.key === 'solar-panels' ? 92 : def.key === 'ac-dc-cables' ? 320 : 1,
      completedQty: isDone ? (def.key === 'solar-panels' ? 92 : def.key === 'ac-dc-cables' ? 320 : 1) : isProg ? (def.key === 'solar-panels' ? 54 : def.key === 'ac-dc-cables' ? 180 : 0) : 0,
      uom: def.key === 'solar-panels' ? 'NOS' : def.key === 'ac-dc-cables' ? 'MTR' : 'SET',
      assignedEngineer: 'Karthik Rajan',
      assignedSupervisor: 'Senthil Kumar',
      progressPct: isDone ? 100 : isProg ? 60 : isDel ? 30 : 0,
      verification: isDone ? 'Verified' : isProg ? 'Submitted' : 'Pending',
      verifiedBy: isDone ? 'Senthil Kumar' : undefined,
      remarks: isDel ? 'Delayed awaiting component dispatch / school slot.' : isDone ? 'Checked against approved drawing & photo evidence.' : '',
      evidenceCount: isDone ? 2 : isProg ? 1 : 0,
      history: [{ ts: '2026-12-20 10:00', actor: 'System Plan', note: `Scheduled ${def.label}` }],
    };
  });
  return out;
}

const DEFAULT_WEIGHTS: Record<string, number> = Object.fromEntries(
  INSTALLATION_WORKFLOW.map((d) => [d.key, d.defaultWeight])
);

export const INITIAL_INSTALLATION_STATE: InstallationMgmtState = {
  rolePerspective: 'Project Manager',
  selectedSchoolId: 'ins-sch-1',
  progressMode: 'weighted',
  activityWeights: DEFAULT_WEIGHTS,
  dailyTargetCount: 14,
  dailyActualCount: 11,
  schools: [
    {
      id: 'ins-sch-1',
      planCode: 'INST-CHN-2026-001',
      udiseCode: '33020100101',
      schoolName: 'Govt. Higher Secondary School, Saidapet',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      building: 'Main Academic Block (RCC)',
      capacityKw: 50,
      surveyRef: 'SRV-ENIL-2026-001',
      boqRef: 'BOQ-TN-50KW-01',
      teamName: 'Team Alpha — North',
      supervisor: 'Senthil Kumar',
      leadEngineer: 'Karthik Rajan',
      plannedStart: '2026-12-01',
      plannedEnd: '2026-12-29',
      actualStart: '2026-12-02',
      status: 'In Progress',
      readiness: {
        siteAccessible: true,
        rooftopAccessible: true,
        structuralReady: true,
        storageReady: true,
        safetyReady: true,
        materialVerified: true,
        permissions: [
          { id: 'prm-1', type: 'Site Access', requestDate: '2026-11-24', approvalDate: '2026-11-26', validTill: '2027-01-31', status: 'Approved', authorityName: 'Headmaster, GHSS Saidapet', docRef: 'DOC-SA-001' },
          { id: 'prm-2', type: 'School Authority', requestDate: '2026-11-25', approvalDate: '2026-11-27', validTill: '2027-01-31', status: 'Approved', authorityName: 'DEO Chennai', docRef: 'DOC-SCH-001' },
          { id: 'prm-3', type: 'Electrical Shutdown', requestDate: '2026-12-10', approvalDate: '2026-12-12', validTill: '2026-12-31', status: 'Approved', authorityName: 'TANGEDCO AE Saidapet', docRef: 'DOC-ES-001' },
        ],
      },
      activities: makeActivities(
        ['site-prep', 'civil-foundation', 'drilling-anchoring', 'mounting-assembly', 'structure-erection', 'solar-panels', 'inverter', 'acdb-dcdb', 'tray-conduit', 'earthing'],
        ['ac-dc-cables', 'iot-gateway', 'spd-grid']
      ),
      materials: [
        { id: 'm1', code: 'EQ-PNL-545', name: '545Wp Mono PERC Solar Module', uom: 'NOS', bomQty: 92, issuedQty: 92, consumedQty: 92, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-CHN-01' },
        { id: 'm2', code: 'EQ-INV-25', name: '25kW String Inverter', uom: 'UNIT', bomQty: 2, issuedQty: 2, consumedQty: 2, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-CHN-01' },
        { id: 'm3', code: 'MAT-CAB-DC4', name: 'DC Solar Cable 4 sq.mm', uom: 'MTR', bomQty: 320, issuedQty: 350, consumedQty: 335, returnedUnusedQty: 15, damagedQty: 0, warehouseRef: 'RW-CHN-01' },
        { id: 'm4', code: 'MAT-ACDB-50', name: 'ACDB & DCDB Distribution Set', uom: 'SET', bomQty: 1, issuedQty: 1, consumedQty: 1, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-CHN-01' },
      ],
      gridUtility: 'TANGEDCO — Saidapet Feeder',
      gridPointId: 'HT-LT-CHN-0921',
      gridStatus: 'Ready',
      spdAcRating: 'Type 2, 40kA, 415V AC',
      spdDcRating: 'Type 1+2, 1000V DC',
      iot: {
        gatewaySerial: 'IOT-GW-CHN-8821',
        oem: 'ENIL Telemetry (Sim)',
        model: 'SolarEdge-Link v3',
        enclosureId: 'ENC-IP65-019',
        commCableSpec: 'RS485 Shielded Cat6 (25m)',
        commContinuity: 'Verified',
        simId: 'SIM-IND-99401-XX',
        carrier: 'Airtel IoT (Simulated)',
        signalStrength: 'Good',
        configVersion: 'CFG-v1.4',
        configDate: '2026-12-27',
        configuredBy: 'Karthik Rajan',
        status: 'Configured (Simulated)',
      },
      qualityChecklist: QUALITY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `qc-${i}`,
        label,
        result: i < 10 ? 'Pass' : i === 10 ? 'Fail' : 'Pending',
        inspector: 'Praveen QA',
        date: '2026-12-28',
        remarks: i === 10 ? 'String S2 connector polarity label missing.' : '',
      })),
      safetyChecklist: SAFETY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `sf-${i}`,
        label,
        result: i < 8 ? 'Pass' : 'Pending',
        inspector: 'Senthil Kumar',
        date: '2026-12-28',
        remarks: '',
      })),
      approvals: [
        { stage: 'Installation Team Submission', actor: 'Karthik Rajan', role: 'Site Engineer', status: 'Approved', timestamp: '2026-12-28 16:40', remarks: 'Civil, mounting, panels & inverter complete.' },
        { stage: 'Installation Supervisor Verification', status: 'Pending' },
        { stage: 'Quality Inspection Verification', status: 'Pending' },
        { stage: 'Technical Review', status: 'Pending' },
        { stage: 'Authorised Installation Approval', status: 'Pending' },
      ],
      completionDocVersion: 'Submitted',
      scheduleRevisions: [
        { ts: '2026-12-18', prevEnd: '2026-12-24', nextEnd: '2026-12-29', reason: 'Added 5-day rain buffer for curing & cabling.', by: 'Senthil Kumar' },
      ],
    },
    {
      id: 'ins-sch-2',
      planCode: 'INST-MDU-2026-002',
      udiseCode: '33240200814',
      schoolName: 'Govt. Girls Higher Secondary School, Tallakulam',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      building: 'Science Wing (RCC)',
      capacityKw: 25,
      surveyRef: 'SRV-ENIL-2026-002',
      boqRef: 'BOQ-TN-25KW-04',
      teamName: 'Team Beta — South',
      supervisor: 'Ramesh Babu',
      leadEngineer: 'Meenakshi Sundaram',
      plannedStart: '2026-12-08',
      plannedEnd: '2026-12-26',
      actualStart: '2026-12-09',
      status: 'Delayed',
      readiness: {
        siteAccessible: true,
        rooftopAccessible: true,
        structuralReady: true,
        storageReady: false,
        safetyReady: true,
        materialVerified: false,
        permissions: [
          { id: 'prm-4', type: 'Site Access', requestDate: '2026-12-01', approvalDate: '2026-12-03', validTill: '2027-01-15', status: 'Approved', authorityName: 'Headmistress', docRef: 'DOC-SA-002' },
          { id: 'prm-5', type: 'Electrical Shutdown', requestDate: '2026-12-12', status: 'Pending', authorityName: 'TANGEDCO AE Tallakulam', docRef: 'DOC-ES-002' },
        ],
      },
      activities: makeActivities(
        ['site-prep', 'civil-foundation', 'drilling-anchoring'],
        ['mounting-assembly'],
        ['structure-erection']
      ),
      materials: [
        { id: 'm5', code: 'EQ-PNL-545', name: '545Wp Mono PERC Solar Module', uom: 'NOS', bomQty: 46, issuedQty: 46, consumedQty: 0, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-MDU-02' },
        { id: 'm6', code: 'EQ-INV-25', name: '25kW String Inverter', uom: 'UNIT', bomQty: 1, issuedQty: 0, consumedQty: 0, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-MDU-02' },
      ],
      gridUtility: 'TANGEDCO — Madurai North',
      gridPointId: 'LT-MDU-0412',
      gridStatus: 'Pending',
      spdAcRating: 'Type 2, 40kA, 415V AC',
      spdDcRating: 'Type 1+2, 1000V DC',
      iot: {
        gatewaySerial: 'PENDING',
        oem: 'ENIL Telemetry (Sim)',
        model: 'SolarEdge-Link v3',
        enclosureId: 'PENDING',
        commCableSpec: 'RS485 Shielded Cat6',
        commContinuity: 'Pending',
        simId: 'PENDING',
        carrier: 'Pending',
        signalStrength: 'Simulated Offline',
        configVersion: 'N/A',
        configDate: '—',
        configuredBy: '—',
        status: 'Pending Config',
      },
      qualityChecklist: QUALITY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `qc2-${i}`,
        label,
        result: i < 2 ? 'Pass' : 'Pending',
        inspector: 'QA South',
        date: '2026-12-26',
        remarks: '',
      })),
      safetyChecklist: SAFETY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `sf2-${i}`,
        label,
        result: i < 5 ? 'Pass' : 'Pending',
        inspector: 'Ramesh Babu',
        date: '2026-12-26',
        remarks: '',
      })),
      approvals: [
        { stage: 'Installation Team Submission', status: 'Pending' },
        { stage: 'Installation Supervisor Verification', status: 'Pending' },
        { stage: 'Quality Inspection Verification', status: 'Pending' },
        { stage: 'Technical Review', status: 'Pending' },
        { stage: 'Authorised Installation Approval', status: 'Pending' },
      ],
      completionDocVersion: 'Draft',
      scheduleRevisions: [],
    },
    {
      id: 'ins-sch-3',
      planCode: 'INST-CBE-2026-003',
      udiseCode: '33120100309',
      schoolName: 'Govt. Model Higher Secondary School, Peelamedu',
      zone: 'Coimbatore & West Zone',
      district: 'Coimbatore',
      building: 'Auditorium Roof',
      capacityKw: 40,
      surveyRef: 'SRV-ENIL-2026-003',
      boqRef: 'BOQ-TN-40KW-02',
      teamName: 'Team Gamma — West',
      supervisor: 'Dinesh Kumar',
      leadEngineer: 'Arvind N',
      plannedStart: '2026-11-15',
      plannedEnd: '2026-12-20',
      actualStart: '2026-11-15',
      actualEnd: '2026-12-19',
      status: 'Approved',
      readiness: {
        siteAccessible: true,
        rooftopAccessible: true,
        structuralReady: true,
        storageReady: true,
        safetyReady: true,
        materialVerified: true,
        permissions: [
          { id: 'prm-6', type: 'Site Access', requestDate: '2026-11-01', approvalDate: '2026-11-03', validTill: '2027-03-31', status: 'Approved', authorityName: 'Principal', docRef: 'DOC-SA-003' },
        ],
      },
      activities: makeActivities(INSTALLATION_WORKFLOW.map((d) => d.key), []),
      materials: [
        { id: 'm7', code: 'EQ-PNL-545', name: '545Wp Mono PERC Solar Module', uom: 'NOS', bomQty: 74, issuedQty: 74, consumedQty: 74, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-CBE-03' },
      ],
      gridUtility: 'TANGEDCO — Peelamedu',
      gridPointId: 'HT-CBE-1102',
      gridStatus: 'Inspected',
      spdAcRating: 'Type 2, 40kA',
      spdDcRating: 'Type 1+2, 1000V DC',
      iot: {
        gatewaySerial: 'IOT-GW-CBE-4410',
        oem: 'ENIL Telemetry (Sim)',
        model: 'SolarEdge-Link v3',
        enclosureId: 'ENC-IP65-044',
        commCableSpec: 'RS485 Shielded Cat6',
        commContinuity: 'Verified',
        simId: 'SIM-IND-77801-XX',
        carrier: 'Jio IoT (Simulated)',
        signalStrength: 'Good',
        configVersion: 'CFG-v1.5',
        configDate: '2026-12-18',
        configuredBy: 'Arvind N',
        status: 'Configured (Simulated)',
      },
      qualityChecklist: QUALITY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `qc3-${i}`,
        label,
        result: 'Pass',
        inspector: 'Praveen QA',
        date: '2026-12-19',
        remarks: 'Verified compliant.',
      })),
      safetyChecklist: SAFETY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `sf3-${i}`,
        label,
        result: 'Pass',
        inspector: 'Dinesh Kumar',
        date: '2026-12-19',
        remarks: '',
      })),
      approvals: [
        { stage: 'Installation Team Submission', actor: 'Arvind N', role: 'Site Engineer', status: 'Approved', timestamp: '2026-12-19 10:00' },
        { stage: 'Installation Supervisor Verification', actor: 'Dinesh Kumar', role: 'Installation Supervisor', status: 'Approved', timestamp: '2026-12-19 12:30' },
        { stage: 'Quality Inspection Verification', actor: 'Praveen QA', role: 'Quality Engineer', status: 'Approved', timestamp: '2026-12-19 15:00' },
        { stage: 'Technical Review', actor: 'Lakshmi Narayanan', role: 'Project Manager', status: 'Approved', timestamp: '2026-12-19 16:45' },
        { stage: 'Authorised Installation Approval', actor: 'Regional Director West', role: 'Regional Manager', status: 'Approved', timestamp: '2026-12-19 17:30' },
      ],
      completionDocVersion: 'Approved',
      scheduleRevisions: [],
    },
    {
      id: 'ins-sch-4',
      planCode: 'INST-VZG-2026-004',
      udiseCode: '28130101204',
      schoolName: 'ZPHS High School, MVP Colony',
      zone: 'Coastal Andhra Zone',
      district: 'Visakhapatnam',
      building: 'North Block (RCC)',
      capacityKw: 30,
      surveyRef: 'SRV-ENIL-2026-004',
      boqRef: 'BOQ-AP-30KW-01',
      teamName: 'Team Delta — Coastal AP',
      supervisor: 'Venkat Rao',
      leadEngineer: 'Srinivasa K',
      plannedStart: '2026-12-22',
      plannedEnd: '2027-01-12',
      status: 'Scheduled',
      readiness: {
        siteAccessible: true,
        rooftopAccessible: true,
        structuralReady: true,
        storageReady: true,
        safetyReady: false,
        materialVerified: true,
        permissions: [
          { id: 'prm-7', type: 'Site Access', requestDate: '2026-12-14', approvalDate: '2026-12-17', validTill: '2027-02-28', status: 'Approved', authorityName: 'Headmaster', docRef: 'DOC-SA-004' },
        ],
      },
      activities: makeActivities(['site-prep'], []),
      materials: [
        { id: 'm8', code: 'EQ-PNL-545', name: '545Wp Mono PERC Solar Module', uom: 'NOS', bomQty: 55, issuedQty: 55, consumedQty: 0, returnedUnusedQty: 0, damagedQty: 0, warehouseRef: 'RW-VZG-04' },
      ],
      gridUtility: 'APEPDCL — Visakhapatnam',
      gridPointId: 'LT-VZG-0891',
      gridStatus: 'Pending',
      spdAcRating: 'Type 2, 40kA',
      spdDcRating: 'Type 1+2, 1000V DC',
      iot: {
        gatewaySerial: 'PENDING',
        oem: 'ENIL Telemetry (Sim)',
        model: 'SolarEdge-Link v3',
        enclosureId: 'PENDING',
        commCableSpec: 'RS485 Shielded Cat6',
        commContinuity: 'Pending',
        simId: 'PENDING',
        carrier: 'Pending',
        signalStrength: 'Simulated Offline',
        configVersion: 'N/A',
        configDate: '—',
        configuredBy: '—',
        status: 'Pending Config',
      },
      qualityChecklist: QUALITY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `qc4-${i}`,
        label,
        result: 'Pending',
        inspector: 'QA AP',
        date: '—',
        remarks: '',
      })),
      safetyChecklist: SAFETY_CHECKLIST_ITEMS.map((label, i) => ({
        id: `sf4-${i}`,
        label,
        result: 'Pending',
        inspector: 'Venkat Rao',
        date: '—',
        remarks: '',
      })),
      approvals: [
        { stage: 'Installation Team Submission', status: 'Pending' },
        { stage: 'Installation Supervisor Verification', status: 'Pending' },
        { stage: 'Quality Inspection Verification', status: 'Pending' },
        { stage: 'Technical Review', status: 'Pending' },
        { stage: 'Authorised Installation Approval', status: 'Pending' },
      ],
      completionDocVersion: 'Draft',
      scheduleRevisions: [],
    },
  ],
  workforce: [
    { id: 'wf-1', empId: 'EMP-101', name: 'Senthil Kumar', role: 'Installation Supervisor', teamName: 'Team Alpha — North', skills: 'RCC Mounting, Safety Lead', experienceYrs: 9, zone: 'Chennai & North Zone', district: 'Chennai', assignedSchoolId: 'ins-sch-1', startDate: '2026-12-01', endDate: '2026-12-29', attendance: 'Deployed', completedTasks: 18 },
    { id: 'wf-2', empId: 'EMP-104', name: 'Karthik Rajan', role: 'Engineer', teamName: 'Team Alpha — North', skills: 'HT/LT Cabling, IoT Config', experienceYrs: 5, zone: 'Chennai & North Zone', district: 'Chennai', assignedSchoolId: 'ins-sch-1', startDate: '2026-12-01', endDate: '2026-12-29', attendance: 'Deployed', completedTasks: 21 },
    { id: 'wf-3', empId: 'EMP-104', name: 'Karthik Rajan', role: 'Engineer', teamName: 'Team Beta — South', skills: 'HT/LT Cabling, IoT Config', experienceYrs: 5, zone: 'Madurai & South Zone', district: 'Madurai', assignedSchoolId: 'ins-sch-2', startDate: '2026-12-20', endDate: '2026-12-28', attendance: 'Deployed', completedTasks: 12 },
    { id: 'wf-4', empId: 'EMP-202', name: 'Muthu Selvam', role: 'Technician', teamName: 'Team Alpha — North', skills: 'Panel Clamping, MC4 Crimping', experienceYrs: 4, zone: 'Chennai & North Zone', district: 'Chennai', assignedSchoolId: 'ins-sch-1', startDate: '2026-12-01', endDate: '2026-12-29', attendance: 'Present', completedTasks: 26 },
    { id: 'wf-5', empId: 'EMP-209', name: 'Bala Murugan', role: 'Helper', teamName: 'Team Beta — South', skills: 'Material Lifting, Civil Assist', experienceYrs: 2, zone: 'Madurai & South Zone', district: 'Madurai', assignedSchoolId: 'ins-sch-2', startDate: '2026-12-08', endDate: '2026-12-26', attendance: 'On Leave', completedTasks: 9 },
  ],
  assets: [
    { id: 'as-1', assetTag: 'AST-CHN-PNL-001', category: 'Solar Panel', oem: 'Waaree', model: 'Bi-545Wp', serialNumber: 'WAA545-26-0001', schoolId: 'ins-sch-1', building: 'Main Academic Block', installedDate: '2026-12-18', warrantyMonths: 300, status: 'Verified' },
    { id: 'as-2', assetTag: 'AST-CHN-INV-001', category: 'Inverter', oem: 'Growatt', model: 'MAX 25KTL3-X', serialNumber: 'GRW25K-26-0118', schoolId: 'ins-sch-1', building: 'Main Academic Block', installedDate: '2026-12-21', warrantyMonths: 120, status: 'Installed' },
    { id: 'as-3', assetTag: 'AST-CHN-IOT-001', category: 'IoT Gateway', oem: 'ENIL Telemetry', model: 'SolarEdge-Link v3', serialNumber: 'IOT-GW-CHN-8821', schoolId: 'ins-sch-1', building: 'Main Academic Block', installedDate: '2026-12-27', warrantyMonths: 60, status: 'Installed' },
    { id: 'as-4', assetTag: 'AST-CBE-PNL-001', category: 'Solar Panel', oem: 'Waaree', model: 'Bi-545Wp', serialNumber: 'WAA545-26-0442', schoolId: 'ins-sch-3', building: 'Auditorium Roof', installedDate: '2026-12-05', warrantyMonths: 300, status: 'Verified' },
  ],
  evidence: [
    { id: 'ev-1', schoolId: 'ins-sch-1', stage: 'Before', activityKey: 'site-prep', caption: 'Existing RCC roof slab baseline prior to civil marking', lat: 13.0213, lng: 80.2231, timestamp: '2026-12-02 09:15', uploadedBy: 'Karthik Rajan', status: 'Verified' },
    { id: 'ev-2', schoolId: 'ins-sch-1', stage: 'During', activityKey: 'solar-panels', caption: 'String arrays mounted & torque-checked on East wing', lat: 13.0214, lng: 80.2232, timestamp: '2026-12-18 14:40', uploadedBy: 'Muthu Selvam', status: 'Verified' },
    { id: 'ev-3', schoolId: 'ins-sch-1', stage: 'After', activityKey: 'inverter', caption: '25kW inverter & ACDB/DCDB termination completed', lat: 13.0213, lng: 80.2231, timestamp: '2026-12-27 16:05', uploadedBy: 'Karthik Rajan', status: 'Pending' },
  ],
  additionalMaterialRequests: [
    { id: 'amr-1', schoolId: 'ins-sch-1', itemCode: 'MAT-CAB-DC4', itemName: 'DC Solar Cable 4 sq.mm', qty: 30, uom: 'MTR', reason: 'Extended roof parapet routing to AC/DC room', status: 'Approved', requestedBy: 'Karthik Rajan', requestedAt: '2026-12-22' },
    { id: 'amr-2', schoolId: 'ins-sch-2', itemCode: 'EQ-INV-25', itemName: '25kW String Inverter', qty: 1, uom: 'UNIT', reason: 'Original dispatch delayed at Madurai hub', status: 'Pending', requestedBy: 'Meenakshi Sundaram', requestedAt: '2026-12-26' },
  ],
  stoppages: [
    { id: 'stp-1', schoolId: 'ins-sch-2', activityKey: 'structure-erection', teamName: 'Team Beta — South', stoppedAt: '2026-12-24 11:00', durationHrs: 32, category: 'Material shortage', revisedEnd: '2027-01-03', remarks: 'Waiting for inverter & balance rafter kit dispatch from RW-MDU-02.', status: 'Active' },
  ],
  issues: [
    { id: 'iss-1', schoolId: 'ins-sch-1', activityKey: 'string-connections', category: 'Labeling', priority: 'Medium', description: 'String S2 polarity tag missing at DCDB gland plate.', assignedTo: 'Muthu Selvam', status: 'In Progress', correctiveAction: 'Print & affix UV-rated tag before reinspection.', createdAt: '2026-12-28' },
    { id: 'iss-2', schoolId: 'ins-sch-2', activityKey: 'inverter', category: 'Supply Chain', priority: 'Critical', description: '25kW inverter pending dispatch from Madurai regional warehouse.', assignedTo: 'Ramesh Babu', status: 'Open', correctiveAction: 'Escalated to Logistics Manager for priority trip.', createdAt: '2026-12-25' },
  ],
  reworks: [
    { id: 'rwk-1', schoolId: 'ins-sch-1', activityKey: 'string-connections', defectCategory: 'Polarity Labeling', severity: 'Minor', assignedTeam: 'Team Alpha — North', deadline: '2026-12-30', status: 'In Progress', notes: 'Failed QA item #11; awaiting before/after photo upload.' },
  ],
  dailyReports: [
    { id: 'dpr-1', date: '2026-12-28', schoolId: 'ins-sch-1', teamName: 'Team Alpha — North', headcount: 6, completedSummary: 'Completed earthing pit resistance test (1.4Ω) and IoT enclosure mounting.', materialsUsed: '110m DC cable, 2 earthing strips', pendingSummary: 'Final string labeling & termination.', remarks: 'Zero safety incidents.', status: 'Submitted' },
  ],
  auditTrail: [
    { id: 'iaud-1', ts: '2026-12-28 16:40', actor: 'Karthik Rajan', role: 'Site Engineer', schoolId: 'ins-sch-1', action: 'Submitted Installation Progress', details: 'Team submission stage recorded for INST-CHN-2026-001' },
    { id: 'iaud-2', ts: '2026-12-19 17:30', actor: 'Regional Director West', role: 'Regional Manager', schoolId: 'ins-sch-3', action: 'Authorised Installation Approval', details: 'Approved INST-CBE-2026-003 (separate from Commissioning/Govt handover)' },
  ],
};

export function loadInstallationState(): InstallationMgmtState {
  if (typeof window === 'undefined') return INITIAL_INSTALLATION_STATE;
  try {
    const raw = window.localStorage.getItem(INST_STORAGE_KEY);
    if (!raw) return INITIAL_INSTALLATION_STATE;
    const parsed = JSON.parse(raw) as Partial<InstallationMgmtState>;
    return {
      ...INITIAL_INSTALLATION_STATE,
      ...parsed,
      activityWeights: { ...DEFAULT_WEIGHTS, ...(parsed.activityWeights || {}) },
    };
  } catch {
    return INITIAL_INSTALLATION_STATE;
  }
}

export function saveInstallationState(state: InstallationMgmtState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
