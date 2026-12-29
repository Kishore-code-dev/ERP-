export interface TariffAndEmissionConfig {
  tariffPerKwhInr: number; // Configurable Electricity Tariff Master (INR/kWh)
  emissionFactorKgPerKwh: number; // Configurable Carbon Emission Factor (kg CO2/kWh)
  effectiveFrom: string;
  tariffLabel: string;
  updatedBy: string;
}

export interface EnergyTrendPoint {
  period: string;
  expectedMwh: number;
  actualMwh: number;
  peakKw: number;
  cufPct: number;
  isForecast?: boolean;
}

export interface ZoneEnergyMetric {
  zoneId: string;
  zoneName: string;
  capacityKw: number;
  dailyKwh: number;
  monthlyMwh: number;
  annualMwh: number;
  lifetimeMwh: number;
  expectedMonthlyMwh: number;
  peakKw: number;
  specificYieldKwhPerKwp: number;
  cufPct: number;
  solarPlantAvailabilityPct: number; // Plant generation uptime (distinct from comm availability)
  deviceCommAvailabilityPct: number; // IoT gateway/SIM telemetry uptime
  irradianceSensorAvailable: boolean; // Required to compute Performance Ratio & Energy Loss
  irradianceKwhSqmMonth: number | null;
  performanceRatioPct: number | null; // null if sensor data unavailable
  soilingAndThermalLossPct: number | null; // null if insufficient sensor data
  estimatedSavingsInr: number; // Clearly labeled Estimated (not actual utility bill credit)
  estimatedCo2Tonnes: number;
}

export interface TelemetryHistoryPoint {
  date: string;
  dcVoltageAvg: number;
  acOutputKw: number;
  commUptimePct: number;
  alarmsCount: number;
}

export interface EquipmentEventRecord {
  id: string;
  timestamp: string;
  schoolCode: string;
  zoneId: string;
  equipmentTag: string;
  category: 'Inverter Fault' | 'Grid Trip' | 'String Undervoltage' | 'Gateway Offline' | 'Firmware Reset';
  severity: 'Critical' | 'High' | 'Medium' | 'Info';
  durationMins: number;
  status: 'Active' | 'Cleared';
  summary: string;
}

export interface TechnicianPerfRow {
  id: string;
  name: string;
  zoneId: string;
  zoneName: string;
  assignedTickets: number;
  resolvedOnTime: number;
  avgMttrHrs: number;
  pmVisitsDone: number;
  slaCompliancePct: number;
}

export interface RecurringFailureRow {
  id: string;
  equipmentType: string;
  faultCode: string;
  occurrences90d: number;
  totalDowntimeHrs: number;
  affectedZones: string;
  primaryCause: string;
}

export interface MaintenanceZoneSummary {
  zoneId: string;
  zoneName: string;
  pmScheduled: number;
  pmCompleted: number;
  pmCompliancePct: number;
  breakdownCount: number;
  slaCompliancePct: number;
  downtimeHrs: number;
  maintenanceCostLakh: number; // Confidential financial metric
}

export interface CashFlowTxnRow {
  id: string;
  month: string;
  date: string;
  refNo: string;
  party: string;
  zoneId: string;
  txnType: 'Budget Release / Inflow' | 'Contractor Payment Outflow' | 'Vendor Material Payment' | 'Retention Held';
  amountLakh: number;
  recordedStatus: 'Posted (Recorded)' | 'Cleared';
}

export interface ContractMilestoneOverview {
  id: string;
  contractNo: string;
  contractor: string;
  zoneId: string;
  zoneName: string;
  contractValueCr: number;
  billedToDateCr: number;
  paidToDateCr: number;
  retentionHeldLakh: number;
  securityDepositLakh: number;
  currentMilestone: string;
  milestoneStatus: 'Completed' | 'Verified — Ready for Billing' | 'In Progress' | 'On Hold';
}

export type IotWidgetId = 'telemetry-trend' | 'inverter-summary' | 'alarm-history' | 'equipment-perf';
