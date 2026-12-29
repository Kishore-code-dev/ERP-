import {
  CommissioningState,
  CommRolePerspective,
  DossierSectionItem,
  FinalAcceptanceRecord,
  MaterialReconRow,
  PunchListItem,
} from './types';

export function checkEngineerOverlap(
  schedules: { schoolCode: string; engineerId: string; plannedStart: string; plannedEnd: string; status: string }[],
  engineerId: string,
  plannedStart: string,
  plannedEnd: string,
  excludeSchoolCode?: string
): { hasConflict: boolean; reason: string } {
  const sStart = new Date(plannedStart).getTime();
  const sEnd = new Date(plannedEnd).getTime();
  for (const row of schedules) {
    if (row.engineerId !== engineerId) continue;
    if (row.schoolCode === excludeSchoolCode) continue;
    if (row.status === 'Completed' || row.status === 'Postponed') continue;
    const rStart = new Date(row.plannedStart).getTime();
    const rEnd = new Date(row.plannedEnd).getTime();
    if (sStart <= rEnd && sEnd >= rStart) {
      return {
        hasConflict: true,
        reason: `Overlapping allocation: already scheduled at ${row.schoolCode} (${row.plannedStart} to ${row.plannedEnd}).`,
      };
    }
  }
  return { hasConflict: false, reason: 'No scheduling conflict detected.' };
}

export function computeFieldDashboardDeviation(
  fieldValue: number,
  dashboardValue: number,
  tolerancePct: number,
  fieldCapturedAt: string,
  dashboardCapturedAt: string,
  maxSkewMinutes = 15
): { deviationPct: number; status: 'Match' | 'Mismatch' | 'Non-Comparable Context'; note: string } {
  const diffMins = Math.abs(new Date(fieldCapturedAt).getTime() - new Date(dashboardCapturedAt).getTime()) / 60000;
  if (Number.isFinite(diffMins) && diffMins > maxSkewMinutes) {
    return {
      deviationPct: 0,
      status: 'Non-Comparable Context',
      note: `Timestamps differ by ${Math.round(diffMins)} mins (> ${maxSkewMinutes}m window); not directly comparable.`,
    };
  }
  const denom = Math.max(Math.abs(fieldValue), 0.0001);
  const deviationPct = Number(((Math.abs(fieldValue - dashboardValue) / denom) * 100).toFixed(2));
  if (deviationPct <= tolerancePct) {
    return { deviationPct, status: 'Match', note: `Within ±${tolerancePct}% configured tolerance.` };
  }
  return {
    deviationPct,
    status: 'Mismatch',
    note: `Deviation ${deviationPct}% exceeds ±${tolerancePct}% tolerance.`,
  };
}

export function canProgressPastMandatoryTests(
  failures: { schoolCode: string; mandatoryGate: boolean; status: string }[],
  schoolCode: string
): { allowed: boolean; blockingCount: number; reason: string } {
  const openMandatory = failures.filter(
    (f) => f.schoolCode === schoolCode && f.mandatoryGate && f.status !== 'Closed'
  );
  if (openMandatory.length > 0) {
    return {
      allowed: false,
      blockingCount: openMandatory.length,
      reason: `Blocked: ${openMandatory.length} failed mandatory test(s) await rectification and retest closure.`,
    };
  }
  return { allowed: true, blockingCount: 0, reason: 'All mandatory tests cleared.' };
}

export function canClosePunchListItem(
  item: Pick<PunchListItem, 'mandatory' | 'evidenceSubmitted' | 'reportedBy'>,
  actorRole: CommRolePerspective,
  actorName: string
): { allowed: boolean; reason: string } {
  if (actorRole === 'Super Administrator') {
    return { allowed: false, reason: 'Super Administrator cannot close technical punch list items.' };
  }
  if (!['Quality Engineer', 'Commissioning Engineer', 'District Manager', 'Regional Manager'].includes(actorRole)) {
    return { allowed: false, reason: `Role ${actorRole} is not authorised to close punch list items.` };
  }
  if (item.reportedBy.toLowerCase() === actorName.toLowerCase()) {
    return { allowed: false, reason: 'Self-approval blocked: reporter cannot independently verify and close the same item.' };
  }
  if (item.mandatory && !item.evidenceSubmitted) {
    return { allowed: false, reason: 'Mandatory punch list item cannot be closed without rectification evidence.' };
  }
  return { allowed: true, reason: 'Authorised for punch list closure.' };
}

export function canGenerateCommissioningCertificate(
  fa: FinalAcceptanceRecord,
  openMandatoryPunchCount: number
): { allowed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!fa.commissioningApproved) blockers.push('Commissioning approval is pending.');
  if (openMandatoryPunchCount > 0) blockers.push(`${openMandatoryPunchCount} mandatory punch list item(s) remain open.`);
  if (!fa.jointInspectionDone) blockers.push('Joint inspection record not completed.');
  if (fa.dossierCompletePct < 100) blockers.push(`Handover dossier incomplete (${fa.dossierCompletePct}%).`);
  return { allowed: blockers.length === 0, blockers };
}

export function canIssueCompletionCertificate(
  fa: FinalAcceptanceRecord,
  openMandatoryPunchCount: number
): { allowed: boolean; blockers: string[] } {
  const base = canGenerateCommissioningCertificate(fa, openMandatoryPunchCount);
  const blockers = [...base.blockers];
  if (!fa.schoolAcknowledged) blockers.push('School acknowledgment is still pending (separate from govt acceptance).');
  if (!fa.govtAcceptanceApproved) blockers.push('Government Authority final acceptance approval is required.');
  return { allowed: blockers.length === 0, blockers };
}

export function computeMaterialReconciliation(row: MaterialReconRow): {
  totalIssued: number;
  accountedQty: number;
  balanceQty: number;
  unaccountedQty: number;
} {
  const totalIssued = row.issued + row.additional;
  const accountedQty = row.consumed + row.returnedGood + row.damaged;
  const balanceQty = totalIssued - row.consumed;
  const unaccountedQty = Math.max(0, totalIssued - accountedQty);
  return { totalIssued, accountedQty, balanceQty, unaccountedQty };
}

export function computeDossierCompleteness(items: DossierSectionItem[]): {
  totalMandatory: number;
  completedMandatory: number;
  completenessPct: number;
} {
  const mandatory = items.filter((d) => d.mandatory);
  const completed = mandatory.filter((d) => d.status === 'Verified' || d.status === 'Uploaded');
  const completenessPct = mandatory.length === 0 ? 100 : Math.round((completed.length / mandatory.length) * 100);
  return {
    totalMandatory: mandatory.length,
    completedMandatory: completed.length,
    completenessPct,
  };
}

export function exportCommCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const INITIAL_COMMISSIONING_STATE: CommissioningState = {
  rolePerspective: 'Commissioning Engineer',
  selectedSchoolCode: 'SCH-CHN-001',
  engineers: [
    {
      id: 'ce-1',
      empId: 'EMP-2041',
      name: 'Dr. Sundar V',
      qualification: 'M.Tech Power Systems • CEA Certified',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      availability: 'Allocated',
      activeAssignments: 2,
      completedTests: 14,
      assignedSchoolCodes: ['SCH-CHN-001', 'SCH-CHN-004'],
    },
    {
      id: 'ce-2',
      empId: 'EMP-2088',
      name: 'Kavitha Raman',
      qualification: 'B.E. Electrical • Solar Grid Specialist',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      availability: 'Allocated',
      activeAssignments: 1,
      completedTests: 11,
      assignedSchoolCodes: ['SCH-MDU-012'],
    },
    {
      id: 'ce-3',
      empId: 'EMP-2110',
      name: 'Prashanth Rao',
      qualification: 'B.Tech EEE • SCADA & IoT Testing',
      zone: 'Coastal Andhra Zone',
      district: 'Visakhapatnam',
      availability: 'Available',
      activeAssignments: 0,
      completedTests: 9,
      assignedSchoolCodes: [],
    },
  ],
  schedules: [
    {
      id: 'sch-1',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      capacityKw: 25,
      installationApproved: true,
      plannedStart: '2026-12-26',
      plannedEnd: '2026-12-30',
      engineerId: 'ce-1',
      engineerName: 'Dr. Sundar V',
      status: 'Ongoing',
    },
    {
      id: 'sch-2',
      schoolCode: 'SCH-MDU-012',
      schoolName: 'GGHSS Tallakulam',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      capacityKw: 20,
      installationApproved: true,
      plannedStart: '2026-12-27',
      plannedEnd: '2027-01-02',
      engineerId: 'ce-2',
      engineerName: 'Kavitha Raman',
      status: 'Delayed',
      rescheduleReason: 'Pending earth resistance re-test after soil treatment.',
    },
    {
      id: 'sch-3',
      schoolCode: 'SCH-CBE-009',
      schoolName: 'GMHSS Peelamedu',
      zone: 'Coimbatore & West Zone',
      district: 'Coimbatore',
      capacityKw: 15,
      installationApproved: true,
      plannedStart: '2026-12-18',
      plannedEnd: '2026-12-22',
      engineerId: 'ce-1',
      engineerName: 'Dr. Sundar V',
      status: 'Completed',
    },
  ],
  preCommItems: [
    { id: 'pc-1', schoolCode: 'SCH-CHN-001', category: 'Approvals', label: 'Installation completion approval verified', mandatory: true, status: 'Pass', remarks: 'Approved ref INST-CMP-2026-019', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 09:30' },
    { id: 'pc-2', schoolCode: 'SCH-CHN-001', category: 'Documents', label: 'Approved electrical drawings & SLD available on-site', mandatory: true, status: 'Pass', remarks: 'Rev B stamped copy checked', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 09:42' },
    { id: 'pc-3', schoolCode: 'SCH-CHN-001', category: 'Mechanical', label: 'Solar panel installation & clamp torque check', mandatory: true, status: 'Pass', remarks: 'All 46 bifacial modules aligned', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 10:15' },
    { id: 'pc-4', schoolCode: 'SCH-CHN-001', category: 'Mechanical', label: 'Mounting structure foundation & corrosion check', mandatory: true, status: 'Pass', remarks: 'HDG coating intact', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 10:35' },
    { id: 'pc-5', schoolCode: 'SCH-CHN-001', category: 'Electrical', label: 'Inverter mounting, clearances & ventilation', mandatory: true, status: 'Pass', remarks: '350mm clearance maintained', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 11:00' },
    { id: 'pc-6', schoolCode: 'SCH-CHN-001', category: 'Electrical', label: 'ACDB & DCDB enclosure, labeling & lugs', mandatory: true, status: 'Pass', remarks: 'IP65 seals verified', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 11:20' },
    { id: 'pc-7', schoolCode: 'SCH-CHN-001', category: 'Cabling', label: 'DC & AC cable routing, conduits & glands', mandatory: true, status: 'Pass', remarks: 'UV conduits clamped every 1.2m', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 11:45' },
    { id: 'pc-8', schoolCode: 'SCH-CHN-001', category: 'Cabling', label: 'Cable termination & ferrule IDs', mandatory: true, status: 'Pass', remarks: 'No loose lugs detected', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 12:10' },
    { id: 'pc-9', schoolCode: 'SCH-CHN-001', category: 'Protection', label: 'Earthing pits & lightning arrestor continuity', mandatory: true, status: 'Pass', remarks: 'Dual copper rods connected', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 14:00' },
    { id: 'pc-10', schoolCode: 'SCH-CHN-001', category: 'Protection', label: 'DC & AC SPD cartridge status indicators', mandatory: true, status: 'Pass', remarks: 'All indicators green', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 14:15' },
    { id: 'pc-11', schoolCode: 'SCH-CHN-001', category: 'Grid', label: 'Grid interconnection readiness & isolator lock', mandatory: true, status: 'Pass', remarks: 'LOTO tags installed', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 14:30' },
    { id: 'pc-12', schoolCode: 'SCH-CHN-001', category: 'Metering', label: 'Energy meter & CT polarity verification', mandatory: true, status: 'Pass', remarks: 'CT ratio 100/5A confirmed', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 14:50' },
    { id: 'pc-13', schoolCode: 'SCH-CHN-001', category: 'IoT', label: 'IoT gateway enclosure, antenna & SIM readiness', mandatory: true, status: 'Pending', remarks: 'Awaiting stable 4G signal verification', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 15:10' },
    { id: 'pc-14', schoolCode: 'SCH-CHN-001', category: 'Assets', label: 'Equipment serial number audit against BOM', mandatory: true, status: 'Pass', remarks: 'No duplicates detected', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 15:30' },
    { id: 'pc-15', schoolCode: 'SCH-CHN-001', category: 'Safety', label: 'PPE, danger signage & electrical shutdown drill', mandatory: true, status: 'Pass', remarks: 'Signage mounted at main gate & roof', engineer: 'Dr. Sundar V', timestamp: '2026-12-26 15:45' },
  ],
  electricalTests: [
    { id: 'et-1', refNo: 'TST-DCV-0101', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'DC Voltage', pointOrString: 'String S1 (Voc)', measuredValue: '612.4 V', approvedLimitLabel: 'Approved Design: 590–640 V', instrument: 'Fluke 1507 (Cal 2027-06)', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 10:15', mandatory: true, status: 'Pass', remarks: 'Measured at irradiance 820 W/m²', submittedBy: 'Dr. Sundar V', verifiedBy: 'M. Elangovan' },
    { id: 'et-2', refNo: 'TST-DCC-0102', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'DC Current', pointOrString: 'String S1 (Isc)', measuredValue: '13.2 A', approvedLimitLabel: 'Approved Design: 12.0–14.5 A', instrument: 'Fluke 376 FC', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 10:25', mandatory: true, status: 'Pass', remarks: 'Steady reading', submittedBy: 'Dr. Sundar V' },
    { id: 'et-3', refNo: 'TST-POL-0103', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'Polarity', pointOrString: 'Strings S1–S4', measuredValue: 'Correct (+/−)', approvedLimitLabel: 'Design SLD Polarity Spec', instrument: 'Fluke 179', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 10:40', mandatory: true, status: 'Pass', remarks: 'All strings verified', submittedBy: 'Dr. Sundar V' },
    { id: 'et-4', refNo: 'TST-ACV-0104', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'AC Voltage', pointOrString: 'ACDB RY/YB/BR', measuredValue: '414 / 412 / 415 V', approvedLimitLabel: 'Utility Spec: Configurable', instrument: 'Fluke 435', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 11:10', mandatory: true, status: 'Pass', remarks: 'Phase balance OK', submittedBy: 'Dr. Sundar V' },
    { id: 'et-5', refNo: 'TST-ACC-0105', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'AC Current', pointOrString: 'ACDB R/Y/B', measuredValue: '28.4 / 28.1 / 28.6 A', approvedLimitLabel: 'Inverter Rating Limit', instrument: 'Fluke 376 FC', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 11:20', mandatory: true, status: 'Pass', remarks: 'Balanced load', submittedBy: 'Dr. Sundar V' },
    { id: 'et-6', refNo: 'TST-FRQ-0106', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'Frequency', pointOrString: 'PCC Bus', measuredValue: '50.02 Hz', approvedLimitLabel: 'Utility Grid Window', instrument: 'Fluke 435', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 11:30', mandatory: true, status: 'Pass', remarks: 'Nominal grid frequency', submittedBy: 'Dr. Sundar V' },
    { id: 'et-7', refNo: 'TST-PHS-0107', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'Phase Sequence', pointOrString: 'ACDB Main', measuredValue: 'R–Y–B (Clockwise)', approvedLimitLabel: 'Matches Utility PCC', instrument: 'Kyoritsu 8031', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 11:40', mandatory: true, status: 'Pass', remarks: 'Rotation verified', submittedBy: 'Dr. Sundar V' },
    { id: 'et-8', refNo: 'TST-INS-0108', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'Insulation', pointOrString: 'DC+ / DC− to Earth (1000V)', measuredValue: '420 MΩ', approvedLimitLabel: 'Approved OEM Criteria', instrument: 'Megger MIT430', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 13:15', mandatory: true, status: 'Pass', remarks: 'Dry ambient conditions', submittedBy: 'Dr. Sundar V' },
    { id: 'et-9', refNo: 'TST-ERT-0109', schoolCode: 'SCH-MDU-012', plantId: 'PLT-MDU-012-A', domain: 'Earth Resistance', pointOrString: 'LA Pit #2', measuredValue: '3.4 Ω', approvedLimitLabel: 'Project Design Threshold', instrument: 'Fluke 1625-2', engineer: 'Kavitha Raman', testedAt: '2026-12-27 15:00', mandatory: true, status: 'Fail', remarks: 'Elevated soil resistivity — chemical backfill scheduled.', submittedBy: 'Kavitha Raman' },
    { id: 'et-10', refNo: 'TST-CON-0110', schoolCode: 'SCH-CHN-001', plantId: 'PLT-CHN-001-A', domain: 'Earth Continuity', pointOrString: 'Frame-to-Grid Bus', measuredValue: '0.18 Ω', approvedLimitLabel: 'Design Continuity Limit', instrument: 'Fluke 1625-2', engineer: 'Dr. Sundar V', testedAt: '2026-12-27 14:20', mandatory: true, status: 'Pass', remarks: 'All module rails bonded', submittedBy: 'Dr. Sundar V' },
  ],
  protectionSettings: [
    { id: 'ps-1', schoolCode: 'SCH-CHN-001', parameter: 'Overvoltage Protection', configuredValue: 'Per Approved Utility Profile', approvedRefRange: 'Utility/OEM Approved Doc', sourceDoc: 'TANGEDCO-SLD-RevB', status: 'Pass', remarks: 'Verified via inverter LCD export' },
    { id: 'ps-2', schoolCode: 'SCH-CHN-001', parameter: 'Undervoltage Protection', configuredValue: 'Per Approved Utility Profile', approvedRefRange: 'Utility/OEM Approved Doc', sourceDoc: 'TANGEDCO-SLD-RevB', status: 'Pass', remarks: 'Trip response verified' },
    { id: 'ps-3', schoolCode: 'SCH-CHN-001', parameter: 'Overfrequency / Underfrequency', configuredValue: 'Utility Grid Code Profile', approvedRefRange: 'Approved Design Setting', sourceDoc: 'OEM-INV-25K-V3', status: 'Pass', remarks: 'No deviations' },
    { id: 'ps-4', schoolCode: 'SCH-CHN-001', parameter: 'Overcurrent & Earth Fault', configuredValue: 'Relay Profile A1', approvedRefRange: 'Approved Relay Study', sourceDoc: 'REL-STU-001', status: 'Pass', remarks: 'Pickup verified' },
    { id: 'ps-5', schoolCode: 'SCH-CHN-001', parameter: 'Anti-Islanding Protection', configuredValue: 'Enabled (Active + Passive)', approvedRefRange: 'Mandatory IEC/Utility Rule', sourceDoc: 'OEM-INV-25K-V3', status: 'Pass', remarks: 'Grid-loss trip simulation passed' },
  ],
  gridMeterChecks: [
    {
      id: 'gm-1',
      schoolCode: 'SCH-CHN-001',
      gridAvailable: true,
      gridVoltageOk: true,
      gridFreqOk: true,
      phaseSeqOk: true,
      protectionVerified: true,
      syncStatus: 'Sync Test Passed',
      gridConnectionApproved: false,
      meterMakeModel: 'Secure Premier 300',
      meterSerial: 'MTR-SEC-88421',
      ctRatio: '100/5A Class 0.5S',
      phaseMapping: 'R-Y-B Verified',
      initialReadingKwh: 12.4,
      meterCommStatus: 'Verified',
    },
  ],
  iotVerifications: [
    {
      id: 'iv-1',
      schoolCode: 'SCH-CHN-001',
      gatewaySerial: 'GW-ENIL-CHN-001',
      inverterSerial: 'INV-SG25-260114',
      mappingStatus: 'Verified',
      simNetwork: 'Airtel M2M 4G (Simulated)',
      signalStrengthDbm: -74,
      commProtocol: 'Modbus TCP → MQTT TLS',
      commStatus: 'Connected (Sim)',
      lastPacketAt: '2026-12-29 01:58',
      offlineRecoveryState: 'Recovered',
      missingPeriod: '2026-12-28 11:10–11:42',
      recoveredTimestamps: 'Backfilled 16 packets',
      duplicateDataFlag: false,
      remarks: 'Simulated packet recovery validated; awaiting engineer sign-off.',
    },
    {
      id: 'iv-2',
      schoolCode: 'SCH-MDU-012',
      gatewaySerial: 'GW-ENIL-MDU-012',
      inverterSerial: 'INV-SG20-260208',
      mappingStatus: 'Duplicate Flag',
      simNetwork: 'Jio IoT 4G (Simulated)',
      signalStrengthDbm: -92,
      commProtocol: 'Modbus RTU → HTTPS',
      commStatus: 'Intermittent (Sim)',
      lastPacketAt: '2026-12-29 01:22',
      offlineRecoveryState: 'Partially Recovered',
      missingPeriod: '2026-12-28 14:00–16:15',
      duplicateDataFlag: true,
      remarks: 'Duplicate serial alert raised on gateway mapping.',
    },
  ],
  alarmVerifications: [
    { id: 'av-1', schoolCode: 'SCH-CHN-001', alarmType: 'Grid Failure Alarm', thresholdConfigured: 'Loss of PCC > 5s', expectedBehaviour: 'Raise Critical alarm & queue auto-ticket', actualBehaviour: 'Simulated Critical alarm raised cleanly', ticketTriggered: true, simulatedTicketRef: 'TKT-SIM-2026-0911', ticketCategory: 'Power Failure', ticketPriority: 'Critical', duplicateDetected: false, status: 'Verified', verifiedAt: '2026-12-28 10:12' },
    { id: 'av-2', schoolCode: 'SCH-CHN-001', alarmType: 'Gateway Offline Alarm', thresholdConfigured: 'No heartbeat > 15m', expectedBehaviour: 'Raise Comm Failure ticket (deduplicated)', actualBehaviour: 'Updated existing simulated ticket', ticketTriggered: true, simulatedTicketRef: 'TKT-SIM-2026-0912', ticketCategory: 'Gateway Fault', ticketPriority: 'High', duplicateDetected: true, status: 'Verified', verifiedAt: '2026-12-28 10:45' },
    { id: 'av-3', schoolCode: 'SCH-MDU-012', alarmType: 'High Voltage Alarm', thresholdConfigured: 'Utility Overvoltage Limit', expectedBehaviour: 'Trigger High alarm & SMS sim alert', actualBehaviour: 'Pending retest after earthing repair', ticketTriggered: false, status: 'Pending', verifiedAt: '—' },
  ],
  fieldVsDashboard: [
    { id: 'fvd-1', schoolCode: 'SCH-CHN-001', deviceId: 'INV-SG25-260114', parameter: 'DC Voltage (V)', fieldValue: 612.4, dashboardValue: 610.8, unit: 'V', tolerancePct: 2.0, fieldCapturedAt: '2026-12-28T11:00:00Z', dashboardCapturedAt: '2026-12-28T11:03:00Z', contextNote: 'Same irradiance window', status: 'Match' },
    { id: 'fvd-2', schoolCode: 'SCH-CHN-001', deviceId: 'MTR-SEC-88421', parameter: 'AC Current R-Phase (A)', fieldValue: 28.4, dashboardValue: 26.1, unit: 'A', tolerancePct: 3.0, fieldCapturedAt: '2026-12-28T11:10:00Z', dashboardCapturedAt: '2026-12-28T11:12:00Z', contextNote: 'Check CT ratio factor', status: 'Mismatch' },
    { id: 'fvd-3', schoolCode: 'SCH-MDU-012', deviceId: 'INV-SG20-260208', parameter: 'Grid Frequency (Hz)', fieldValue: 50.02, dashboardValue: 49.98, unit: 'Hz', tolerancePct: 0.5, fieldCapturedAt: '2026-12-28T09:00:00Z', dashboardCapturedAt: '2026-12-28T10:15:00Z', contextNote: '75 min skew — cloud transition', status: 'Non-Comparable Context' },
  ],
  failuresCapa: [
    {
      id: 'fc-1',
      schoolCode: 'SCH-MDU-012',
      testRef: 'TST-ERT-0109',
      equipment: 'Earth Pit LA #2',
      category: 'Earthing',
      severity: 'High',
      mandatoryGate: true,
      assignedTo: 'Southern Infra EPC Team',
      status: 'In Correction',
      originalReading: '3.4 Ω (Fail)',
      dueDate: '2027-01-03',
      evidenceNote: 'Chemical backfill compound issued from RW-MDU-02.',
    },
  ],
  trialRuns: [
    {
      id: 'tr-1',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      capacityKw: 25,
      engineerName: 'Dr. Sundar V',
      startDate: '2026-12-27',
      endDate: '2027-01-02',
      durationDays: 7,
      status: 'Ongoing',
      observations: [
        { id: 'ob-1', at: '2026-12-28 16:00', generationKwh: 108.4, dcV: 608, acV: 414, gridAvailable: true, iotCommOk: true, alarmsCount: 0, remarks: 'Smooth export profile throughout peak sun.' },
        { id: 'ob-2', at: '2026-12-29 01:30', generationKwh: 0, dcV: 0, acV: 412, gridAvailable: true, iotCommOk: true, alarmsCount: 0, remarks: 'Standby night mode normal.' },
      ],
    },
  ],
  punchList: [
    {
      id: 'pl-1',
      refNo: 'PL-2026-041',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      category: 'Communication',
      description: 'IoT gateway external antenna bracket needs tighter torque and weatherproof boot.',
      severity: 'Medium',
      mandatory: true,
      assignedTo: 'TechWave Solar Subcontractor',
      dueDate: '2026-12-31',
      reportedBy: 'R. Karthik',
      createdAt: '2026-12-27',
      rectificationNotes: 'Replaced weather boot & torqued bracket to spec.',
      evidenceSubmitted: true,
      status: 'Rectified',
    },
    {
      id: 'pl-2',
      refNo: 'PL-2026-042',
      schoolCode: 'SCH-MDU-012',
      schoolName: 'GGHSS Tallakulam',
      category: 'Electrical',
      description: 'Earth pit #2 resistance exceeds project limit; backfill & re-test required.',
      severity: 'High',
      mandatory: true,
      assignedTo: 'Southern Infra EPC Team',
      dueDate: '2027-01-03',
      reportedBy: 'Kavitha Raman',
      createdAt: '2026-12-27',
      evidenceSubmitted: false,
      status: 'In Progress',
    },
  ],
  jointInspections: [
    {
      id: 'ji-1',
      refNo: 'JI-2026-018',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      inspectionDate: '2026-12-30 11:00',
      location: 'Rooftop Block A & LT Room',
      purpose: 'Pre-Handover Joint Technical Inspection',
      outcome: 'Accepted with Observations',
      punchListRefs: ['PL-2026-041'],
      participants: [
        { id: 'jp-1', name: 'Headmaster S. Lakshmi', role: 'School Representative', organisation: 'GHSS Saidapet', acknowledged: true, ackAt: '2026-12-30 12:40', remarks: 'Observation noted; pending antenna boot check.' },
        { id: 'jp-2', name: 'Dr. Sundar V', role: 'Commissioning Engineer', organisation: 'ENIL Solar', acknowledged: true, ackAt: '2026-12-30 12:45' },
        { id: 'jp-3', name: 'Er. K. Balaji', role: 'Government Authority', organisation: 'State Energy Dept', acknowledged: false },
      ],
    },
  ],
  asBuiltDrawings: [
    { id: 'ab-1', schoolCode: 'SCH-CHN-001', drawingNo: 'DRG-CHN-001-SLD', type: 'SLD', designRef: 'DES-SLD-RevB', revision: 'AB-R1', stage: 'As-Built Verified', preparedBy: 'Apex EPC Design', verifiedBy: 'Dr. Sundar V', updatedAt: '2026-12-28' },
    { id: 'ab-2', schoolCode: 'SCH-CHN-001', drawingNo: 'DRG-CHN-001-LAY', type: 'Panel Layout', designRef: 'DES-LAY-RevA', revision: 'AB-R1', stage: 'As-Built Draft', preparedBy: 'Apex EPC Design', updatedAt: '2026-12-28' },
    { id: 'ab-3', schoolCode: 'SCH-CHN-001', drawingNo: 'DRG-CHN-001-IOT', type: 'IoT Architecture', designRef: 'DES-IOT-RevA', revision: 'RevA', stage: 'Approved Design', preparedBy: 'ENIL Engineering', updatedAt: '2026-12-15' },
  ],
  assets: [
    { id: 'ca-1', assetId: 'AST-CHN-INV-001', schoolCode: 'SCH-CHN-001', category: 'Inverter', name: 'String Inverter 25kW', oem: 'Sungrow', model: 'SG25CX-P2', serialNo: 'INV-SG25-260114', rating: '25 kW', commissionedDate: '2026-12-27', qrRef: 'QR-CHN-001-INV', warrantyCertNo: 'WRN-SG-260114', warrantyStart: '2026-12-27', warrantyEnd: '2031-12-26', warrantyStatus: 'Active', status: 'Active' },
    { id: 'ca-2', assetId: 'AST-CHN-GW-001', schoolCode: 'SCH-CHN-001', category: 'IoT Gateway', name: 'ENIL Smart Telemetry Gateway', oem: 'ENIL Tech', model: 'EGW-4G-PRO', serialNo: 'GW-ENIL-CHN-001', rating: '4G LTE / RS485', commissionedDate: '2026-12-27', qrRef: 'QR-CHN-001-GW', warrantyCertNo: 'WRN-GW-260101', warrantyStart: '2026-12-27', warrantyEnd: '2028-12-26', warrantyStatus: 'Active', status: 'Active' },
    { id: 'ca-3', assetId: 'AST-CBE-MTR-009', schoolCode: 'SCH-CBE-009', category: 'Energy Meter', name: 'Net Bi-Directional Meter', oem: 'Secure Meters', model: 'Premier 300', serialNo: 'MTR-SEC-77210', rating: 'Class 0.5S', commissionedDate: '2026-12-22', qrRef: 'QR-CBE-009-MTR', warrantyCertNo: 'WRN-SEC-77210', warrantyStart: '2026-12-22', warrantyEnd: '2027-02-20', warrantyStatus: 'Expiring Soon', status: 'Active' },
  ],
  materialRecon: [
    { id: 'mr-1', schoolCode: 'SCH-CHN-001', itemCode: 'MOD-545-BF', itemName: 'Solar PV Module 545Wp Bifacial', uom: 'Nos', approvedBom: 46, issued: 46, additional: 0, consumed: 46, returnedGood: 0, damaged: 0, verified: true },
    { id: 'mr-2', schoolCode: 'SCH-CHN-001', itemCode: 'CBL-DC-4SQ', itemName: 'Solar DC Cable 4 sq.mm UV', uom: 'Mtr', approvedBom: 320, issued: 350, additional: 0, consumed: 318, returnedGood: 28, damaged: 2, warehouseReceiptRef: 'RET-RWCHN-0041', verified: false },
  ],
  trainings: [
    {
      id: 'trn-1',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      date: '2026-12-29',
      durationHrs: 2.5,
      trainer: 'Dr. Sundar V',
      attendeesCount: 4,
      topics: ['Plant Basic Operation', 'Inverter Status & Safety', 'Dashboard Usage', 'Alarms & Raising Service Requests', 'Warranty & Maintenance'],
      acknowledged: false,
      status: 'Awaiting Ack',
    },
  ],
  dossierItems: [
    { id: 'ds-1', sectionCode: 'A', sectionTitle: 'Project Documentation', docTitle: 'School Profile & Installation Completion Record', mandatory: true, status: 'Verified', version: 'v1.0', updatedAt: '2026-12-26' },
    { id: 'ds-2', sectionCode: 'B', sectionTitle: 'Technical Documentation', docTitle: 'As-Built SLD & Panel Layout Drawings', mandatory: true, status: 'Uploaded', version: 'AB-R1', updatedAt: '2026-12-28' },
    { id: 'ds-3', sectionCode: 'C', sectionTitle: 'Testing & Commissioning', docTitle: 'DC/AC/IR/Earthing Test Reports & Trial Run Summary', mandatory: true, status: 'Verified', version: 'v1.1', updatedAt: '2026-12-28' },
    { id: 'ds-4', sectionCode: 'D', sectionTitle: 'Equipment & Warranty', docTitle: 'Asset Serial Register & OEM Warranty Certificates', mandatory: true, status: 'Verified', version: 'v1.0', updatedAt: '2026-12-28' },
    { id: 'ds-5', sectionCode: 'E', sectionTitle: 'Quality & Compliance', docTitle: 'Joint Inspection Record & Closed Punch List', mandatory: true, status: 'Missing', version: '—', updatedAt: '—' },
    { id: 'ds-6', sectionCode: 'F', sectionTitle: 'Material Documentation', docTitle: 'Final Material Reconciliation Report', mandatory: true, status: 'Uploaded', version: 'v0.9', updatedAt: '2026-12-28' },
    { id: 'ds-7', sectionCode: 'G', sectionTitle: 'Customer Training', docTitle: 'School Training Attendance & Acknowledgment', mandatory: true, status: 'Missing', version: '—', updatedAt: '—' },
    { id: 'ds-8', sectionCode: 'H', sectionTitle: 'Certificates & Acceptance', docTitle: 'Commissioning Cert & Final Acceptance Cert', mandatory: true, status: 'Missing', version: '—', updatedAt: '—' },
  ],
  finalAcceptances: [
    {
      id: 'fa-1',
      schoolCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      capacityKw: 25,
      commissioningApproved: true,
      commissioningApprovedBy: 'M. Elangovan (RM)',
      punchListClosed: false,
      jointInspectionDone: true,
      dossierCompletePct: 63,
      schoolAcknowledged: false,
      govtAcceptanceApproved: false,
      stage: 'Punch List Verification',
      remarks: '1 mandatory punch list item awaiting final closure.',
    },
    {
      id: 'fa-2',
      schoolCode: 'SCH-CBE-009',
      schoolName: 'GMHSS Peelamedu',
      zone: 'Coimbatore & West Zone',
      district: 'Coimbatore',
      capacityKw: 15,
      commissioningApproved: true,
      commissioningApprovedBy: 'S. Natarajan (RM)',
      punchListClosed: true,
      jointInspectionDone: true,
      dossierCompletePct: 100,
      schoolAcknowledged: true,
      schoolAckBy: 'HM P. Selvam',
      govtAcceptanceApproved: true,
      govtApprovedBy: 'Er. K. Balaji (State Energy Dept)',
      certNumber: 'COMM-CERT-2026-009',
      certIssuedAt: '2026-12-23',
      completionCertNumber: 'COMP-CERT-2026-009',
      stage: 'Final Accepted',
      remarks: 'All mandatory commissioning, dossier & govt acceptance gates completed.',
    },
  ],
  auditLog: [
    { id: 'ca-l1', timestamp: '2026-12-28 16:40', actor: 'Dr. Sundar V', role: 'Commissioning Engineer', action: 'Submitted DC/AC/IR electrical test pack for SCH-CHN-001', target: 'SCH-CHN-001' },
    { id: 'ca-l2', timestamp: '2026-12-27 15:10', actor: 'Kavitha Raman', role: 'Commissioning Engineer', action: 'Logged failed mandatory Earth Resistance test (3.4 Ω) & created CAPA FC-1', target: 'TST-ERT-0109' },
  ],
};
