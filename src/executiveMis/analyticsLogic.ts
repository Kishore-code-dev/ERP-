import {
  EXPENSE_BREAKDOWN,
  INVOICE_SUMMARY,
  SCHOOL_SITES,
  ZONE_ROLLUPS,
} from './logic';
import {
  CashFlowTxnRow,
  ContractMilestoneOverview,
  EnergyTrendPoint,
  EquipmentEventRecord,
  MaintenanceZoneSummary,
  RecurringFailureRow,
  TariffAndEmissionConfig,
  TechnicianPerfRow,
  TelemetryHistoryPoint,
  ZoneEnergyMetric,
} from './analyticsTypes';

export const ANALYTICS_STORAGE_KEY = 'enil_executive_advanced_analytics_v1';

export const INITIAL_TARIFF_EMISSION_CONFIG: TariffAndEmissionConfig = {
  tariffPerKwhInr: 7.4,
  emissionFactorKgPerKwh: 0.716,
  effectiveFrom: '2026-04-01',
  tariffLabel: 'TN & AP Institutional Rooftop Tariff (Demo Master)',
  updatedBy: 'Finance & Energy Cell',
};

export const ENERGY_TREND_SERIES: EnergyTrendPoint[] = [
  { period: 'Jul 26', expectedMwh: 8420, actualMwh: 7940, peakKw: 64200, cufPct: 16.4 },
  { period: 'Aug 26', expectedMwh: 8790, actualMwh: 8310, peakKw: 67800, cufPct: 16.9 },
  { period: 'Sep 26', expectedMwh: 9050, actualMwh: 8680, peakKw: 69100, cufPct: 17.2 },
  { period: 'Oct 26', expectedMwh: 9320, actualMwh: 8890, peakKw: 70400, cufPct: 17.5 },
  { period: 'Nov 26', expectedMwh: 9540, actualMwh: 9020, peakKw: 71800, cufPct: 17.8 },
  { period: 'Dec 26', expectedMwh: 9810, actualMwh: 9335, peakKw: 73500, cufPct: 18.1 },
  { period: 'Jan 27 (Fc)', expectedMwh: 10150, actualMwh: 9690, peakKw: 75200, cufPct: 18.4, isForecast: true },
];

/**
 * Computes Performance Ratio ONLY when irradiance sensor data is present,
 * and clearly separates Solar Plant Availability from Device Communication Availability.
 */
export function computePerformanceRatioIfSupported(params: {
  actualKwhMonth: number;
  capacityKw: number;
  irradianceSensorAvailable: boolean;
  irradianceKwhSqmMonth: number | null;
}): { prPct: number | null; lossPct: number | null; reason?: string } {
  if (!params.irradianceSensorAvailable || !params.irradianceKwhSqmMonth || params.irradianceKwhSqmMonth <= 0) {
    return {
      prPct: null,
      lossPct: null,
      reason: 'Irradiance / module temp sensor telemetry not installed in zone',
    };
  }
  const referenceYield = params.irradianceKwhSqmMonth; // kWh/m2 normalized to 1 kW/m2 STC
  const specificYield = params.actualKwhMonth / Math.max(1, params.capacityKw);
  const rawPr = (specificYield / referenceYield) * 100;
  const prPct = Math.min(92, Math.max(55, Math.round(rawPr * 10) / 10));
  const lossPct = Math.round((100 - prPct) * 10) / 10;
  return { prPct, lossPct };
}

export function buildZoneEnergyMetrics(
  zoneIds: string[],
  config: TariffAndEmissionConfig
): ZoneEnergyMetric[] {
  const sensorMap: Record<string, { plantAvail: number; sensorOk: boolean; irr: number | null; annualMult: number; lifeMult: number; peakRatio: number }> = {
    'z-chennai': { plantAvail: 97.4, sensorOk: true, irr: 138, annualMult: 10.6, lifeMult: 19.4, peakRatio: 0.86 },
    'z-madurai': { plantAvail: 94.8, sensorOk: true, irr: 141, annualMult: 10.4, lifeMult: 18.2, peakRatio: 0.84 },
    'z-coimbatore': { plantAvail: 98.2, sensorOk: true, irr: 142, annualMult: 11.1, lifeMult: 21.0, peakRatio: 0.88 },
    'z-vizag': { plantAvail: 93.1, sensorOk: false, irr: null, annualMult: 9.8, lifeMult: 15.6, peakRatio: 0.81 },
  };

  return ZONE_ROLLUPS.filter((z) => zoneIds.includes(z.id)).map((z) => {
    const meta = sensorMap[z.id] || { plantAvail: 95, sensorOk: false, irr: null, annualMult: 10, lifeMult: 16, peakRatio: 0.82 };
    const monthlyMwh = z.energyMwhMonth;
    const monthlyKwh = monthlyMwh * 1000;
    const totalDevices = z.onlineDevices + z.offlineDevices;
    const deviceCommAvailabilityPct = totalDevices
      ? Math.round((z.onlineDevices / totalDevices) * 1000) / 10
      : 0;

    const prResult = computePerformanceRatioIfSupported({
      actualKwhMonth: monthlyKwh,
      capacityKw: z.capacityKw,
      irradianceSensorAvailable: meta.sensorOk,
      irradianceKwhSqmMonth: meta.irr,
    });

    const specificYieldKwhPerKwp = Math.round((monthlyKwh / Math.max(1, z.capacityKw)) * 10) / 10;
    const cufPct = Math.round((monthlyKwh / (Math.max(1, z.capacityKw) * 24 * 30)) * 1000) / 10;
    const expectedMonthlyMwh = Math.round(monthlyMwh * 1.06);

    return {
      zoneId: z.id,
      zoneName: z.name,
      capacityKw: z.capacityKw,
      dailyKwh: Math.round(monthlyKwh / 30),
      monthlyMwh,
      annualMwh: Math.round(monthlyMwh * meta.annualMult),
      lifetimeMwh: Math.round(monthlyMwh * meta.lifeMult),
      expectedMonthlyMwh,
      peakKw: Math.round(z.capacityKw * meta.peakRatio),
      specificYieldKwhPerKwp,
      cufPct,
      solarPlantAvailabilityPct: meta.plantAvail,
      deviceCommAvailabilityPct,
      irradianceSensorAvailable: meta.sensorOk,
      irradianceKwhSqmMonth: meta.irr,
      performanceRatioPct: prResult.prPct,
      soilingAndThermalLossPct: prResult.lossPct,
      estimatedSavingsInr: Math.round(monthlyKwh * config.tariffPerKwhInr),
      estimatedCo2Tonnes: Math.round((monthlyKwh * config.emissionFactorKgPerKwh) / 100) / 10,
    };
  });
}

export const TELEMETRY_HISTORY_SERIES: TelemetryHistoryPoint[] = [
  { date: '2026-12-16', dcVoltageAvg: 638, acOutputKw: 68400, commUptimePct: 94.1, alarmsCount: 19 },
  { date: '2026-12-18', dcVoltageAvg: 642, acOutputKw: 69900, commUptimePct: 94.6, alarmsCount: 16 },
  { date: '2026-12-20', dcVoltageAvg: 635, acOutputKw: 67200, commUptimePct: 93.8, alarmsCount: 24 },
  { date: '2026-12-22', dcVoltageAvg: 644, acOutputKw: 71100, commUptimePct: 95.2, alarmsCount: 14 },
  { date: '2026-12-24', dcVoltageAvg: 646, acOutputKw: 72050, commUptimePct: 95.5, alarmsCount: 12 },
  { date: '2026-12-26', dcVoltageAvg: 641, acOutputKw: 70800, commUptimePct: 94.9, alarmsCount: 15 },
  { date: '2026-12-28', dcVoltageAvg: 645, acOutputKw: 72900, commUptimePct: 94.5, alarmsCount: 18 },
  { date: '2026-12-29', dcVoltageAvg: 647, acOutputKw: 73500, commUptimePct: 94.5, alarmsCount: 14 },
];

export const EQUIPMENT_EVENT_HISTORY: EquipmentEventRecord[] = [
  { id: 'ev-1', timestamp: '2026-12-29 10:01', schoolCode: 'SCH-MDU-005', zoneId: 'z-madurai', equipmentTag: 'INV-MDU-005-A', category: 'Inverter Fault', severity: 'Critical', durationMins: 95, status: 'Active', summary: 'IGBT over-temperature trip (confirmed hardware fault; ticket dispatched).' },
  { id: 'ev-2', timestamp: '2026-12-29 09:42', schoolCode: 'SCH-CHN-014', zoneId: 'z-chennai', equipmentTag: 'GW-CHN-014', category: 'Gateway Offline', severity: 'High', durationMins: 140, status: 'Active', summary: '4G SIM heartbeat missed >30m; plant still generating locally.' },
  { id: 'ev-3', timestamp: '2026-12-29 07:10', schoolCode: 'SCH-VZG-004', zoneId: 'z-vizag', equipmentTag: 'GW-VZG-004', category: 'Gateway Offline', severity: 'Medium', durationMins: 210, status: 'Active', summary: 'RS485 logger polling timeout at Anakapalle campus.' },
  { id: 'ev-4', timestamp: '2026-12-28 16:20', schoolCode: 'SCH-CBE-009', zoneId: 'z-coimbatore', equipmentTag: 'INV-CBE-009-B', category: 'Grid Trip', severity: 'Medium', durationMins: 18, status: 'Cleared', summary: 'Momentary utility grid over-voltage trip; auto-resynchronized.' },
  { id: 'ev-5', timestamp: '2026-12-28 11:05', schoolCode: 'SCH-SLM-003', zoneId: 'z-coimbatore', equipmentTag: 'INV-SLM-003-A', category: 'String Undervoltage', severity: 'Medium', durationMins: 42, status: 'Cleared', summary: 'String-2 shading dip during cloud transient; cleared normally.' },
  { id: 'ev-6', timestamp: '2026-12-27 14:50', schoolCode: 'SCH-CHN-001', zoneId: 'z-chennai', equipmentTag: 'GW-CHN-001', category: 'Firmware Reset', severity: 'Info', durationMins: 4, status: 'Cleared', summary: 'Scheduled NTP & MQTT telemetry buffer flush completed.' },
];

export const MAINTENANCE_ZONE_SUMMARIES: MaintenanceZoneSummary[] = [
  { zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', pmScheduled: 140, pmCompleted: 129, pmCompliancePct: 92, breakdownCount: 24, slaCompliancePct: 91, downtimeHrs: 68, maintenanceCostLakh: 5.4 },
  { zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', pmScheduled: 118, pmCompleted: 101, pmCompliancePct: 86, breakdownCount: 33, slaCompliancePct: 84, downtimeHrs: 112, maintenanceCostLakh: 6.8 },
  { zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', pmScheduled: 126, pmCompleted: 121, pmCompliancePct: 96, breakdownCount: 14, slaCompliancePct: 96, downtimeHrs: 31, maintenanceCostLakh: 3.9 },
  { zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', pmScheduled: 96, pmCompleted: 80, pmCompliancePct: 83, breakdownCount: 26, slaCompliancePct: 82, downtimeHrs: 94, maintenanceCostLakh: 4.7 },
];

export const TECHNICIAN_PERFORMANCE_ROWS: TechnicianPerfRow[] = [
  { id: 'tech-1', name: 'S. Murugan', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', assignedTickets: 48, resolvedOnTime: 45, avgMttrHrs: 4.2, pmVisitsDone: 36, slaCompliancePct: 94 },
  { id: 'tech-2', name: 'K. Arputharaj', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', assignedTickets: 52, resolvedOnTime: 44, avgMttrHrs: 6.1, pmVisitsDone: 29, slaCompliancePct: 85 },
  { id: 'tech-3', name: 'R. Vignesh', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', assignedTickets: 39, resolvedOnTime: 38, avgMttrHrs: 3.4, pmVisitsDone: 41, slaCompliancePct: 97 },
  { id: 'tech-4', name: 'M. Srinivasa Rao', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', assignedTickets: 43, resolvedOnTime: 35, avgMttrHrs: 6.8, pmVisitsDone: 26, slaCompliancePct: 81 },
];

export const RECURRING_FAILURE_ANALYSIS: RecurringFailureRow[] = [
  { id: 'rf-1', equipmentType: 'String Inverter (15–25 kW)', faultCode: 'FLT-IGBT-THM', occurrences90d: 14, totalDowntimeHrs: 118, affectedZones: 'Madurai, Chennai', primaryCause: 'Dust clogging on heatsink fan intake; PM filter cleaning added.' },
  { id: 'rf-2', equipmentType: '4G / RS485 Telemetry Gateway', faultCode: 'COM-SIM-DROP', occurrences90d: 29, totalDowntimeHrs: 0, affectedZones: 'Coastal Andhra, Madurai', primaryCause: 'Weak cellular RSSI in coastal blocks (telemetry-only; 0 kWh generation downtime).' },
  { id: 'rf-3', equipmentType: 'ACDB Surge Protection (SPD)', faultCode: 'FLT-SPD-TRIP', occurrences90d: 9, totalDowntimeHrs: 46, affectedZones: 'Coastal Andhra', primaryCause: 'Grid voltage transients during coastal feeders switching.' },
  { id: 'rf-4', equipmentType: 'MC4 DC String Connector', faultCode: 'FLT-DC-ARC', occurrences90d: 7, totalDowntimeHrs: 38, affectedZones: 'Tirunelveli, Vellore', primaryCause: 'Improper field crimping torque; resolved via torque check audit.' },
];

export const RECORDED_CASHFLOW_TXNS: CashFlowTxnRow[] = [
  { id: 'cf-1', month: 'Oct 26', date: '2026-10-14', refNo: 'TR-FY27-104', party: 'State Nodal Grant Tranche-3', zoneId: 'z-chennai', txnType: 'Budget Release / Inflow', amountLakh: 640.0, recordedStatus: 'Cleared' },
  { id: 'cf-2', month: 'Oct 26', date: '2026-10-22', refNo: 'PAY-SG-072', party: 'SuryaGrid EPC Pvt Ltd', zoneId: 'z-chennai', txnType: 'Contractor Payment Outflow', amountLakh: -185.0, recordedStatus: 'Cleared' },
  { id: 'cf-3', month: 'Nov 26', date: '2026-11-09', refNo: 'PAY-PSM-190', party: 'Prime Solar Modules Ltd', zoneId: 'z-madurai', txnType: 'Vendor Material Payment', amountLakh: -240.0, recordedStatus: 'Cleared' },
  { id: 'cf-4', month: 'Nov 26', date: '2026-11-21', refNo: 'TR-FY27-118', party: 'State Nodal Grant Tranche-4', zoneId: 'z-coimbatore', txnType: 'Budget Release / Inflow', amountLakh: 580.0, recordedStatus: 'Cleared' },
  { id: 'cf-5', month: 'Dec 26', date: '2026-12-12', refNo: 'PAY-KSE-041', party: 'Kongu Sun Energy', zoneId: 'z-coimbatore', txnType: 'Contractor Payment Outflow', amountLakh: -118.0, recordedStatus: 'Cleared' },
  { id: 'cf-6', month: 'Dec 26', date: '2026-12-19', refNo: 'RET-2026-088', party: 'Retention Pool (5% EPC Hold)', zoneId: 'z-vizag', txnType: 'Retention Held', amountLakh: 48.5, recordedStatus: 'Posted (Recorded)' },
];

export const CONTRACT_MILESTONE_OVERVIEWS: ContractMilestoneOverview[] = [
  { id: 'cm-1', contractNo: 'EPC-TN-2026-01', contractor: 'SuryaGrid EPC Pvt Ltd', zoneId: 'z-chennai', zoneName: 'Chennai & North Zone', contractValueCr: 118.4, billedToDateCr: 89.2, paidToDateCr: 81.4, retentionHeldLakh: 446.0, securityDepositLakh: 295.0, currentMilestone: 'M4: Handover & Final Acceptance', milestoneStatus: 'Verified — Ready for Billing' },
  { id: 'cm-2', contractNo: 'EPC-TN-2026-02', contractor: 'Kaveri Solar Works', zoneId: 'z-madurai', zoneName: 'Madurai & South Zone', contractValueCr: 96.8, billedToDateCr: 70.1, paidToDateCr: 64.5, retentionHeldLakh: 350.5, securityDepositLakh: 242.0, currentMilestone: 'M3: Commissioning & Grid Sync', milestoneStatus: 'In Progress' },
  { id: 'cm-3', contractNo: 'EPC-TN-2026-03', contractor: 'Kongu Sun Energy', zoneId: 'z-coimbatore', zoneName: 'Coimbatore & West Zone', contractValueCr: 102.5, billedToDateCr: 81.8, paidToDateCr: 79.1, retentionHeldLakh: 409.0, securityDepositLakh: 256.0, currentMilestone: 'M4: Handover Closure', milestoneStatus: 'Completed' },
  { id: 'cm-4', contractNo: 'EPC-AP-2026-04', contractor: 'Vizag Volt Systems', zoneId: 'z-vizag', zoneName: 'Coastal Andhra Zone', contractValueCr: 88.3, billedToDateCr: 58.4, paidToDateCr: 50.8, retentionHeldLakh: 292.0, securityDepositLakh: 220.0, currentMilestone: 'M2: Material Delivery & Install', milestoneStatus: 'On Hold' },
];

export function computeCommercialRollup(zoneIds: string[]) {
  const contracts = CONTRACT_MILESTONE_OVERVIEWS.filter((c) => zoneIds.includes(c.zoneId));
  const txns = RECORDED_CASHFLOW_TXNS.filter((t) => zoneIds.includes(t.zoneId));
  const totalContractValueCr = contracts.reduce((s, c) => s + c.contractValueCr, 0);
  const totalBilledCr = contracts.reduce((s, c) => s + c.billedToDateCr, 0);
  const totalPaidCr = contracts.reduce((s, c) => s + c.paidToDateCr, 0);
  const totalRetentionLakh = contracts.reduce((s, c) => s + c.retentionHeldLakh, 0);
  const totalDepositLakh = contracts.reduce((s, c) => s + c.securityDepositLakh, 0);
  const netCashFlowLakh = txns.reduce((s, t) => s + t.amountLakh, 0);
  const totalOutstandingLakh = INVOICE_SUMMARY.reduce((s, i) => s + i.outstandingLakh, 0);
  const totalExpenseBudgetLakh = EXPENSE_BREAKDOWN.reduce((s, e) => s + e.budgetLakh, 0);
  const totalExpenseActualLakh = EXPENSE_BREAKDOWN.reduce((s, e) => s + e.actualLakh, 0);

  return {
    contracts,
    txns,
    totalContractValueCr,
    totalBilledCr,
    totalPaidCr,
    totalRetentionLakh,
    totalDepositLakh,
    netCashFlowLakh,
    totalOutstandingLakh,
    totalExpenseBudgetLakh,
    totalExpenseActualLakh,
    schoolSitesCount: SCHOOL_SITES.filter((s) => zoneIds.includes(s.zoneId)).length,
  };
}
