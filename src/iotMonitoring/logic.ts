import {
  AutoClosureConfig,
  FaultCategory,
  IotMonitoringState,
  IotTicketRecord,
  TechWorkloadRecord,
} from './types';

export function checkDuplicateTicket(
  tickets: IotTicketRecord[],
  deviceId: string,
  schoolCode: string,
  category: FaultCategory
): { isDuplicate: boolean; existingTicketRef?: string; reason: string } {
  const existing = tickets.find(
    (t) =>
      t.deviceId === deviceId &&
      t.schoolCode === schoolCode &&
      t.category === category &&
      t.status !== 'Resolved' &&
      t.status !== 'Closed'
  );
  if (existing) {
    return {
      isDuplicate: true,
      existingTicketRef: existing.ticketRef,
      reason: `Equivalent unresolved ticket ${existing.ticketRef} exists — update existing record instead of duplicating.`,
    };
  }
  return { isDuplicate: false, reason: 'No equivalent unresolved ticket found; eligible for new ticket creation.' };
}

export function formatUniqueTicketId(pattern: string, seq: number, zoneCode: string): string {
  const padded = String(seq).padStart(4, '0');
  return pattern.replace('{YYYY}', '2026').replace('{ZONE}', zoneCode).replace('{SEQ}', padded);
}

export function suggestBestTechnician(
  technicians: TechWorkloadRecord[],
  zone: string,
  district: string,
  category: FaultCategory
): TechWorkloadRecord | null {
  const pool = technicians.filter(
    (t) => t.available && t.zone === zone && t.skills.includes(category)
  );
  if (pool.length === 0) return null;
  return [...pool].sort((a, b) => {
    const distBoostA = a.district === district ? -2 : 0;
    const distBoostB = b.district === district ? -2 : 0;
    return (a.activeTickets + distBoostA) - (b.activeTickets + distBoostB);
  })[0];
}

export function evaluateSlaStatus(
  createdAtIso: string,
  actualHours: number | undefined,
  targetHours: number,
  paused: boolean,
  nowMs = Date.parse('2026-12-29T02:00:00Z')
): { elapsedHrs: number; remainingHrs: number; status: 'Met' | 'On Track' | 'Approaching' | 'Breached' | 'Paused' } {
  if (paused) return { elapsedHrs: actualHours ?? 0, remainingHrs: targetHours, status: 'Paused' };
  const elapsed =
    typeof actualHours === 'number'
      ? actualHours
      : Math.max(0, Number(((nowMs - Date.parse(createdAtIso)) / 3600000).toFixed(1)));
  const remaining = Number((targetHours - elapsed).toFixed(1));
  if (typeof actualHours === 'number') {
    return { elapsedHrs: elapsed, remainingHrs: remaining, status: elapsed <= targetHours ? 'Met' : 'Breached' };
  }
  if (elapsed > targetHours) return { elapsedHrs: elapsed, remainingHrs: remaining, status: 'Breached' };
  if (remaining <= targetHours * 0.25) return { elapsedHrs: elapsed, remainingHrs: remaining, status: 'Approaching' };
  return { elapsedHrs: elapsed, remainingHrs: remaining, status: 'On Track' };
}

export function canAutoCloseTicket(
  ticket: IotTicketRecord,
  stableCommMinutes: number,
  telemetryRecovered: boolean,
  config: AutoClosureConfig
): { allowed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!config.enabled) blockers.push('Automatic closure is currently disabled.');
  if (!config.eligibleCategories.includes(ticket.category)) {
    blockers.push(`Category "${ticket.category}" is not authorised for automatic closure.`);
  }
  if (ticket.requiresPhysicalRepair) {
    blockers.push('Tickets requiring physical repair/inspection must complete manual verification workflow.');
  }
  if (stableCommMinutes < config.minStableMinutes) {
    blockers.push(`Stable communication ${stableCommMinutes}m < required ${config.minStableMinutes}m (single heartbeat is insufficient).`);
  }
  if (config.requireTelemetryRecovery && !telemetryRecovered) {
    blockers.push('Telemetry data recovery has not been verified.');
  }
  if (config.requireEvidenceVerified && ticket.evidenceSubmitted && !ticket.evidenceVerified) {
    blockers.push('Pending resolution evidence verification.');
  }
  return { allowed: blockers.length === 0, blockers };
}

export function computeAvailabilityBreakdown(devices: { heartbeatState: string }[]): {
  total: number;
  onlinePct: number;
  offlinePct: number;
  unknownPct: number;
} {
  const total = devices.length;
  if (total === 0) return { total: 0, onlinePct: 0, offlinePct: 0, unknownPct: 0 };
  const online = devices.filter((d) => d.heartbeatState === 'Healthy' || d.heartbeatState === 'Delayed').length;
  const offline = devices.filter((d) => d.heartbeatState === 'Offline').length;
  const unknown = devices.filter((d) => d.heartbeatState === 'Unknown').length;
  return {
    total,
    onlinePct: Number(((online / total) * 100).toFixed(1)),
    offlinePct: Number(((offline / total) * 100).toFixed(1)),
    unknownPct: Number(((unknown / total) * 100).toFixed(1)),
  };
}

export function bucketPendingAgingHours(hours: number): string {
  if (hours < 4) return '< 4 hrs';
  if (hours < 8) return '4–8 hrs';
  if (hours < 24) return '8–24 hrs';
  if (hours < 72) return '1–3 days';
  if (hours < 168) return '3–7 days';
  return '> 7 days';
}

export function exportIotCsv(filename: string, headers: string[], rows: (string | number)[][]) {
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

export const INITIAL_IOT_STATE: IotMonitoringState = {
  rolePerspective: 'IoT Monitoring Engineer',
  ticketNumberPattern: 'ENIL-{YYYY}-{ZONE}-{SEQ}',
  globalOfflineIntervalMins: 15,
  agingBuckets: ['< 4 hrs', '4–8 hrs', '8–24 hrs', '1–3 days', '3–7 days', '> 7 days'],
  autoClosure: {
    enabled: true,
    eligibleCategories: ['Communication Failure', 'Data Failure'],
    minStableMinutes: 60,
    requireTelemetryRecovery: true,
    requireNoDuplicateOpen: true,
    requireEvidenceVerified: true,
    delayMinutes: 30,
  },
  escalationMatrix: [
    { level: 1, role: 'Assigned Technician', responsibility: 'Initial acknowledgment and resolution', ackThresholdHrs: 2, resolutionThresholdHrs: 12, notifyChannels: ['In-App'] },
    { level: 2, role: 'District Technical Supervisor', responsibility: 'District-level intervention', ackThresholdHrs: 4, resolutionThresholdHrs: 18, notifyChannels: ['In-App', 'Email'] },
    { level: 3, role: 'District Manager', responsibility: 'District operational escalation', ackThresholdHrs: 6, resolutionThresholdHrs: 24, notifyChannels: ['In-App', 'Email'] },
    { level: 4, role: 'Regional Manager', responsibility: 'Regional intervention', ackThresholdHrs: 12, resolutionThresholdHrs: 36, notifyChannels: ['In-App', 'Email', 'SMS (Sim)'] },
    { level: 5, role: 'Central Maintenance Authority', responsibility: 'Organisation-level escalation', ackThresholdHrs: 24, resolutionThresholdHrs: 48, notifyChannels: ['In-App', 'Email', 'SMS (Sim)'] },
  ],
  devices: [
    { id: 'dev-1', deviceId: 'INV-SG25-260114', name: 'String Inverter 25kW', category: 'Inverter', oem: 'Sungrow', model: 'SG25CX-P2', schoolCode: 'SCH-CHN-001', schoolName: 'GHSS Saidapet', zone: 'Chennai & North Zone', district: 'Chennai', gatewayId: 'GW-ENIL-CHN-001', expectedHeartbeatMins: 5, lastHeartbeatAt: '2026-12-29 01:58', lastCommAt: '2026-12-29 01:58', lastDataReceiptAt: '2026-12-29 01:56', lastDashboardUpdateAt: '2026-12-29 01:57', heartbeatState: 'Healthy', commChannelUp: true, freshnessState: 'Fresh', offlineDurationMins: 0, interruptionCount: 0, completenessPct: 100, missingParams: [], recoveryStatus: 'Recovery Confirmed', stableCommMinutes: 720 },
    { id: 'dev-2', deviceId: 'GW-ENIL-MDU-012', name: 'ENIL Gateway MDU-012', category: 'IoT Gateway', oem: 'ENIL Tech', model: 'EGW-4G-PRO', schoolCode: 'SCH-MDU-012', schoolName: 'GGHSS Tallakulam', zone: 'Madurai & South Zone', district: 'Madurai', gatewayId: 'GW-ENIL-MDU-012', expectedHeartbeatMins: 5, lastHeartbeatAt: '2026-12-28 21:10', lastCommAt: '2026-12-28 21:10', lastDataReceiptAt: '2026-12-28 20:55', lastDashboardUpdateAt: '2026-12-28 20:56', heartbeatState: 'Offline', commChannelUp: false, freshnessState: 'Critical Stale', offlineDurationMins: 290, interruptionCount: 4, completenessPct: 0, missingParams: ['DC Voltage', 'AC Current', 'Energy Gen'], recoveryStatus: 'Recovery Not Detected', stableCommMinutes: 0, suspectedFailureType: 'Gateway Fault' },
    { id: 'dev-3', deviceId: 'MTR-SEC-88421', name: 'Net Energy Meter', category: 'Energy Meter', oem: 'Secure Meters', model: 'Premier 300', schoolCode: 'SCH-CHN-004', schoolName: 'GHSS Velachery', zone: 'Chennai & North Zone', district: 'Chennai', gatewayId: 'GW-ENIL-CHN-004', expectedHeartbeatMins: 15, lastHeartbeatAt: '2026-12-29 01:55', lastCommAt: '2026-12-29 01:55', lastDataReceiptAt: '2026-12-28 22:30', lastDashboardUpdateAt: '2026-12-28 22:32', heartbeatState: 'Healthy', commChannelUp: true, freshnessState: 'Stale', offlineDurationMins: 0, interruptionCount: 1, completenessPct: 62, missingParams: ['AC Frequency', 'Meter kWh'], recoveryStatus: 'Communication Restored', stableCommMinutes: 45, suspectedFailureType: 'Data Failure' },
    { id: 'dev-4', deviceId: 'INV-SG20-260309', name: 'String Inverter 20kW', category: 'Inverter', oem: 'Sungrow', model: 'SG20RT', schoolCode: 'SCH-CBE-009', schoolName: 'GMHSS Peelamedu', zone: 'Coimbatore & West Zone', district: 'Coimbatore', gatewayId: 'GW-ENIL-CBE-009', expectedHeartbeatMins: 5, lastHeartbeatAt: '2026-12-29 01:40', lastCommAt: '2026-12-29 01:40', lastDataReceiptAt: '2026-12-29 01:39', lastDashboardUpdateAt: '2026-12-29 01:41', heartbeatState: 'Intermittent', commChannelUp: true, freshnessState: 'Delayed', offlineDurationMins: 35, interruptionCount: 6, completenessPct: 86, missingParams: ['DC Current'], recoveryStatus: 'Recovery Under Verification', stableCommMinutes: 18, suspectedFailureType: 'Communication Failure' },
    { id: 'dev-5', deviceId: 'SNS-VZG-004', name: 'Irradiance Sensor', category: 'Weather Sensor', oem: 'Kipp & Zonen', model: 'SMP10', schoolCode: 'SCH-VZG-004', schoolName: 'ZPHS Anakapalle', zone: 'Coastal Andhra Zone', district: 'Visakhapatnam', gatewayId: 'GW-ENIL-VZG-004', expectedHeartbeatMins: 10, lastHeartbeatAt: 'Unknown', lastCommAt: 'Unknown', lastDataReceiptAt: 'Unknown', lastDashboardUpdateAt: 'Unknown', heartbeatState: 'Unknown', commChannelUp: false, freshnessState: 'Unknown', offlineDurationMins: 0, interruptionCount: 0, completenessPct: 0, missingParams: ['Irradiance'], recoveryStatus: 'Recovery Not Detected', stableCommMinutes: 0 },
  ],
  alerts: [
    { id: 'al-1', alertRef: 'ALT-2026-8801', deviceId: 'GW-ENIL-MDU-012', schoolCode: 'SCH-MDU-012', category: 'Gateway Fault', priority: 'Critical', detectedAt: '2026-12-28 21:25', message: 'No heartbeat received for 290 mins (>15m threshold).', status: 'Active', linkedTicketRef: 'ENIL-2026-MDU-0102' },
    { id: 'al-2', alertRef: 'ALT-2026-8802', deviceId: 'MTR-SEC-88421', schoolCode: 'SCH-CHN-004', category: 'Data Failure', priority: 'High', detectedAt: '2026-12-28 23:00', message: 'Heartbeat healthy, but meter telemetry missing for 210 mins (not zero generation).', status: 'Active', linkedTicketRef: 'ENIL-2026-CHN-0103' },
    { id: 'al-3', alertRef: 'ALT-2026-8803', deviceId: 'INV-SG20-260309', schoolCode: 'SCH-CBE-009', category: 'Communication Failure', priority: 'Medium', detectedAt: '2026-12-28 23:45', message: '6 intermittent reconnections in last 12 hours.', status: 'Acknowledged', linkedTicketRef: 'ENIL-2026-CBE-0104' },
  ],
  tickets: [
    {
      id: 'tk-1',
      ticketRef: 'ENIL-2026-MDU-0102',
      deviceId: 'GW-ENIL-MDU-012',
      schoolCode: 'SCH-MDU-012',
      schoolName: 'GGHSS Tallakulam',
      zone: 'Madurai & South Zone',
      district: 'Madurai',
      category: 'Gateway Fault',
      priority: 'Critical',
      source: 'Auto (Simulated)',
      status: 'Escalated',
      assignedTeam: 'Madurai South Maintenance Team',
      assignedTechId: 'tech-2',
      assignedTechName: 'R. Senthamizh',
      assignedAt: '2026-12-28T21:26:00Z',
      ackStatus: 'Awaiting Acknowledgment',
      createdAt: '2026-12-28T21:25:00Z',
      responseSlaHrs: 2,
      resolutionSlaHrs: 12,
      slaPaused: false,
      escalationLevel: 2,
      escalationAuthority: 'District Technical Supervisor',
      escalationReason: 'Unacknowledged past 2h Critical SLA threshold.',
      evidenceSubmitted: false,
      evidenceVerified: false,
      requiresPhysicalRepair: true,
      deviceRecoveryStatus: 'Recovery Not Detected',
      reopenCount: 0,
      parentAlertRef: 'ALT-2026-8801',
      summary: 'Gateway offline — verify SMPS supply, SIM status & RS485 bus.',
      activity: [
        { id: 'ev-1', time: '2026-12-28 21:25', actor: 'ENIL Auto Rule (Sim)', role: 'System', type: 'Generation', remarks: 'Triggered from ALT-2026-8801 (>15m offline).' },
        { id: 'ev-2', time: '2026-12-28 21:26', actor: 'Zone Router (Sim)', role: 'System', type: 'Auto Assign', remarks: 'Assigned to Madurai South Maintenance Team.' },
        { id: 'ev-3', time: '2026-12-28 23:30', actor: 'SLA Watchdog (Sim)', role: 'System', type: 'Escalation', remarks: 'Escalated to Level 2 (District Technical Supervisor).' },
      ],
    },
    {
      id: 'tk-2',
      ticketRef: 'ENIL-2026-CHN-0103',
      deviceId: 'MTR-SEC-88421',
      schoolCode: 'SCH-CHN-004',
      schoolName: 'GHSS Velachery',
      zone: 'Chennai & North Zone',
      district: 'Chennai',
      category: 'Data Failure',
      priority: 'High',
      source: 'Auto (Simulated)',
      status: 'In Progress',
      assignedTeam: 'Chennai Metro O&M Team',
      assignedTechId: 'tech-1',
      assignedTechName: 'V. Aravind',
      assignedAt: '2026-12-28T23:02:00Z',
      ackStatus: 'Acknowledged',
      ackAt: '2026-12-28T23:25:00Z',
      ackRemarks: 'Inspecting Modbus register mapping remotely.',
      createdAt: '2026-12-28T23:00:00Z',
      responseSlaHrs: 4,
      resolutionSlaHrs: 18,
      actualResponseHrs: 0.4,
      slaPaused: false,
      escalationLevel: 1,
      escalationAuthority: 'Assigned Technician',
      evidenceSubmitted: false,
      evidenceVerified: false,
      requiresPhysicalRepair: false,
      deviceRecoveryStatus: 'Communication Restored',
      reopenCount: 0,
      parentAlertRef: 'ALT-2026-8802',
      summary: 'Stale meter telemetry while heartbeat remains online.',
      activity: [
        { id: 'ev-4', time: '2026-12-28 23:00', actor: 'ENIL Auto Rule (Sim)', role: 'System', type: 'Generation', remarks: 'Telemetry missing >180m (heartbeat healthy).' },
        { id: 'ev-5', time: '2026-12-28 23:25', actor: 'V. Aravind', role: 'Field Technician', type: 'Acknowledgment', remarks: 'Acknowledged; checking RS485 polling config.' },
      ],
    },
    {
      id: 'tk-3',
      ticketRef: 'ENIL-2026-CBE-0104',
      deviceId: 'INV-SG20-260309',
      schoolCode: 'SCH-CBE-009',
      schoolName: 'GMHSS Peelamedu',
      zone: 'Coimbatore & West Zone',
      district: 'Coimbatore',
      category: 'Communication Failure',
      priority: 'Medium',
      source: 'Auto (Simulated)',
      status: 'Pending Verification',
      assignedTeam: 'Coimbatore West O&M Team',
      assignedTechId: 'tech-3',
      assignedTechName: 'P. Karthikeyan',
      assignedAt: '2026-12-28T16:10:00Z',
      ackStatus: 'Acknowledged',
      ackAt: '2026-12-28T16:40:00Z',
      createdAt: '2026-12-28T16:00:00Z',
      responseSlaHrs: 6,
      resolutionSlaHrs: 24,
      actualResponseHrs: 0.7,
      slaPaused: false,
      escalationLevel: 1,
      escalationAuthority: 'Assigned Technician',
      evidenceSubmitted: true,
      evidenceVerified: false,
      requiresPhysicalRepair: false,
      deviceRecoveryStatus: 'Recovery Under Verification',
      reopenCount: 1,
      parentAlertRef: 'ALT-2026-8803',
      summary: 'Intermittent 4G disconnects — antenna re-terminated; stability monitoring.',
      activity: [
        { id: 'ev-6', time: '2026-12-28 16:00', actor: 'ENIL Auto Rule (Sim)', role: 'System', type: 'Generation', remarks: 'Intermittent connectivity threshold breached.' },
      ],
    },
  ],
  technicians: [
    { id: 'tech-1', empId: 'EMP-3011', name: 'V. Aravind', designation: 'Senior Field Technician', team: 'Chennai Metro O&M Team', zone: 'Chennai & North Zone', district: 'Chennai', skills: ['Data Failure', 'Gateway Fault', 'Communication Failure', 'Inverter Fault'], available: true, activeTickets: 1, resolvedCount: 28, reopenedCount: 1, avgAckHrs: 0.6, avgResolutionHrs: 5.4, slaCompliancePct: 96 },
    { id: 'tech-2', empId: 'EMP-3044', name: 'R. Senthamizh', designation: 'Field Technician', team: 'Madurai South Maintenance Team', zone: 'Madurai & South Zone', district: 'Madurai', skills: ['Gateway Fault', 'Power Failure', 'Meter Fault'], available: true, activeTickets: 4, resolvedCount: 19, reopenedCount: 3, avgAckHrs: 1.9, avgResolutionHrs: 11.2, slaCompliancePct: 81 },
    { id: 'tech-3', empId: 'EMP-3072', name: 'P. Karthikeyan', designation: 'IoT Support Specialist', team: 'Coimbatore West O&M Team', zone: 'Coimbatore & West Zone', district: 'Coimbatore', skills: ['Communication Failure', 'Data Failure', 'Inverter Fault'], available: true, activeTickets: 1, resolvedCount: 22, reopenedCount: 1, avgAckHrs: 0.8, avgResolutionHrs: 6.1, slaCompliancePct: 93 },
  ],
  duplicateChecks: [
    { id: 'dc-1', time: '2026-12-28 23:10', deviceId: 'GW-ENIL-MDU-012', category: 'Gateway Fault', existingTicketRef: 'ENIL-2026-MDU-0102', result: 'Merged / Updated Existing', reason: 'Matching device, school & unresolved category within 24h window.' },
  ],
  reassignmentHistory: [
    { id: 'rh-1', time: '2026-12-28 21:40', ticketRef: 'ENIL-2026-MDU-0102', fromAssignee: 'Unassigned Queue', toAssignee: 'R. Senthamizh (Madurai South)', reason: 'Auto district-level skill match', by: 'Zone Router (Sim)' },
  ],
};
