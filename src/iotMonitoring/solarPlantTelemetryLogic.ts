import { checkDuplicateTicket, formatUniqueTicketId, suggestBestTechnician } from './logic';
import type { FaultCategory, IotTicketRecord, TechWorkloadRecord, TicketPriority } from './types';

export interface SolarStringReading {
  stringId: string; // e.g., 'S1', 'S2', 'S3'
  mpptChannel: number;
  panelCount: number;
  panelWattPeak: number; // e.g., 545 Wp
  dcVoltageV: number;
  dcCurrentA: number;
  powerKw: number;
}

export interface SchoolSolarPlantTelemetry {
  plantId: string;
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  capacityKw: number;
  inverterId: string;
  inverterModel: string;
  gatewayId: string;
  lastPacketIso: string;
  packetAgeMins: number;
  irradianceWm2: number; // Rooftop pyranometer / weather sensor W/m²
  ambientTempC: number;
  inverterTempC: number;
  acPowerKw: number;
  acVoltageV: number; // Phase-to-neutral avg (nominal 230V)
  acCurrentA: number;
  gridFrequencyHz: number; // Nominal 50.0 Hz
  powerFactor: number;
  todayEnergyKwh: number;
  todayExportKwh: number;
  monthlyEnergyKwh: number;
  lifetimeEnergyKwh: number;
  strings: SolarStringReading[];
}

export interface SolarPlantMetrics {
  expectedPowerKw: number;
  performanceRatioPct: number;
  specificYieldKwhPerKwp: number;
  dailySavingsInr: number;
  monthlySavingsInr: number;
  lifetimeSavingsInr: number;
  dailyCo2SavedKg: number;
  lifetimeCo2SavedTonnes: number;
  selfConsumptionKwh: number;
  selfConsumptionPct: number;
  stringAnalysis: Array<{
    stringId: string;
    mpptChannel: number;
    panelCount: number;
    dcVoltageV: number;
    dcCurrentA: number;
    powerKw: number;
    wattsPerPanel: number;
    imbalancePct: number;
    status: 'Healthy' | 'Warning' | 'Fault';
  }>;
}

export interface SolarPlantDiagnosticFault {
  code: string;
  category: FaultCategory;
  severity: TicketPriority;
  title: string;
  detail: string;
  recommendedAction: string;
}

export interface SolarPlantDiagnosis {
  overallStatus: 'Optimal' | 'Degraded' | 'Critical Fault' | 'Offline' | 'Standby (Night)';
  packetValid: boolean;
  packetIssues: string[];
  faults: SolarPlantDiagnosticFault[];
  cleaningRecommended: boolean;
  estimatedDailyLossInr: number;
  metrics: SolarPlantMetrics;
}

export type SolarFaultScenario =
  | 'string-drop'
  | 'grid-overvoltage'
  | 'dust-soiling'
  | 'zero-gen-trip'
  | 'thermal-derating'
  | 'restore-healthy';

export const SOLAR_TELEMETRY_STORAGE_KEY = 'enil_live_solar_plants_v1';
export const DEFAULT_SCHOOL_TARIFF_INR = 7.5; // Standard Tamil Nadu institutional LT tariff ₹/kWh (H.57)
export const CEA_CO2_FACTOR_KG_PER_KWH = 0.82; // CEA India grid emission factor kg CO2/kWh (H.59)

export const INITIAL_SOLAR_PLANTS: SchoolSolarPlantTelemetry[] = [
  {
    plantId: 'PLT-CHN-001',
    schoolCode: 'SCH-CHN-001',
    schoolName: 'GHSS Saidapet',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    capacityKw: 45,
    inverterId: 'INV-SG50-260101',
    inverterModel: 'Sungrow SG50CX-P2',
    gatewayId: 'GW-ENIL-CHN-001',
    lastPacketIso: '2026-12-29T12:15:00Z',
    packetAgeMins: 2,
    irradianceWm2: 840,
    ambientTempC: 31.4,
    inverterTempC: 49.2,
    acPowerKw: 31.9,
    acVoltageV: 233.5,
    acCurrentA: 45.6,
    gridFrequencyHz: 50.02,
    powerFactor: 0.99,
    todayEnergyKwh: 184.6,
    todayExportKwh: 72.4,
    monthlyEnergyKwh: 5120,
    lifetimeEnergyKwh: 28450,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 28, panelWattPeak: 545, dcVoltageV: 642, dcCurrentA: 17.0, powerKw: 10.91 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 28, panelWattPeak: 545, dcVoltageV: 639, dcCurrentA: 16.8, powerKw: 10.74 },
      { stringId: 'S3', mpptChannel: 3, panelCount: 27, panelWattPeak: 545, dcVoltageV: 618, dcCurrentA: 16.7, powerKw: 10.32 },
    ],
  },
  {
    plantId: 'PLT-CHN-004',
    schoolCode: 'SCH-CHN-004',
    schoolName: 'GHSS Velachery',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    capacityKw: 30,
    inverterId: 'INV-SG30-260104',
    inverterModel: 'Sungrow SG30CX',
    gatewayId: 'GW-ENIL-CHN-004',
    lastPacketIso: '2026-12-29T12:14:00Z',
    packetAgeMins: 3,
    irradianceWm2: 820,
    ambientTempC: 32.0,
    inverterTempC: 51.8,
    acPowerKw: 16.4,
    acVoltageV: 236.2,
    acCurrentA: 23.1,
    gridFrequencyHz: 49.98,
    powerFactor: 0.98,
    todayEnergyKwh: 96.2,
    todayExportKwh: 31.0,
    monthlyEnergyKwh: 2980,
    lifetimeEnergyKwh: 16240,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 28, panelWattPeak: 545, dcVoltageV: 634, dcCurrentA: 13.0, powerKw: 8.24 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 27, panelWattPeak: 545, dcVoltageV: 610, dcCurrentA: 13.4, powerKw: 8.17 },
    ],
  },
  {
    plantId: 'PLT-MDU-002',
    schoolCode: 'SCH-MDU-002',
    schoolName: 'GGHSS Tallakulam',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    capacityKw: 25,
    inverterId: 'INV-SG25-260202',
    inverterModel: 'Sungrow SG25CX-P2',
    gatewayId: 'GW-ENIL-MDU-012',
    lastPacketIso: '2026-12-29T12:13:00Z',
    packetAgeMins: 4,
    irradianceWm2: 880,
    ambientTempC: 34.2,
    inverterTempC: 53.5,
    acPowerKw: 15.1,
    acVoltageV: 239.1,
    acCurrentA: 21.0,
    gridFrequencyHz: 50.05,
    powerFactor: 0.99,
    todayEnergyKwh: 88.5,
    todayExportKwh: 29.5,
    monthlyEnergyKwh: 2640,
    lifetimeEnergyKwh: 14120,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 23, panelWattPeak: 545, dcVoltageV: 590, dcCurrentA: 16.5, powerKw: 9.74 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 23, panelWattPeak: 545, dcVoltageV: 562, dcCurrentA: 9.6, powerKw: 5.40 },
    ],
  },
  {
    plantId: 'PLT-CBE-003',
    schoolCode: 'SCH-CBE-003',
    schoolName: 'GMHSS Peelamedu',
    zone: 'Coimbatore & West Zone',
    district: 'Coimbatore',
    capacityKw: 30,
    inverterId: 'INV-SG30-260309',
    inverterModel: 'Sungrow SG30CX',
    gatewayId: 'GW-ENIL-CBE-009',
    lastPacketIso: '2026-12-29T12:15:00Z',
    packetAgeMins: 2,
    irradianceWm2: 810,
    ambientTempC: 29.6,
    inverterTempC: 46.8,
    acPowerKw: 20.8,
    acVoltageV: 231.0,
    acCurrentA: 30.0,
    gridFrequencyHz: 50.0,
    powerFactor: 0.99,
    todayEnergyKwh: 121.4,
    todayExportKwh: 44.8,
    monthlyEnergyKwh: 3510,
    lifetimeEnergyKwh: 19840,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 28, panelWattPeak: 545, dcVoltageV: 644, dcCurrentA: 16.3, powerKw: 10.50 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 28, panelWattPeak: 545, dcVoltageV: 641, dcCurrentA: 16.1, powerKw: 10.32 },
    ],
  },
  {
    plantId: 'PLT-CHN-014',
    schoolCode: 'SCH-CHN-014',
    schoolName: 'GHSS Tambaram',
    zone: 'Chennai & North Zone',
    district: 'Chengalpattu',
    capacityKw: 20,
    inverterId: 'INV-SG20-260414',
    inverterModel: 'Sungrow SG20RT',
    gatewayId: 'GW-ENIL-CHN-014',
    lastPacketIso: '2026-12-29T12:14:00Z',
    packetAgeMins: 3,
    irradianceWm2: 830,
    ambientTempC: 31.8,
    inverterTempC: 48.0,
    acPowerKw: 14.1,
    acVoltageV: 257.4, // Real rural feeder overvoltage!
    acCurrentA: 18.4,
    gridFrequencyHz: 50.09,
    powerFactor: 0.98,
    todayEnergyKwh: 79.8,
    todayExportKwh: 26.2,
    monthlyEnergyKwh: 2320,
    lifetimeEnergyKwh: 11050,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 19, panelWattPeak: 545, dcVoltageV: 515, dcCurrentA: 13.8, powerKw: 7.11 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 19, panelWattPeak: 545, dcVoltageV: 512, dcCurrentA: 13.7, powerKw: 7.01 },
    ],
  },
  {
    plantId: 'PLT-MDU-005',
    schoolCode: 'SCH-MDU-005',
    schoolName: 'GHSS Melur',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    capacityKw: 15,
    inverterId: 'INV-SG15-260505',
    inverterModel: 'Sungrow SG15RT',
    gatewayId: 'GW-ENIL-MDU-005',
    lastPacketIso: '2026-12-29T12:15:00Z',
    packetAgeMins: 1,
    irradianceWm2: 865,
    ambientTempC: 33.6,
    inverterTempC: 47.4,
    acPowerKw: 11.0,
    acVoltageV: 232.0,
    acCurrentA: 15.8,
    gridFrequencyHz: 49.99,
    powerFactor: 0.99,
    todayEnergyKwh: 64.5,
    todayExportKwh: 21.0,
    monthlyEnergyKwh: 1890,
    lifetimeEnergyKwh: 9420,
    strings: [
      { stringId: 'S1', mpptChannel: 1, panelCount: 14, panelWattPeak: 545, dcVoltageV: 412, dcCurrentA: 13.4, powerKw: 5.52 },
      { stringId: 'S2', mpptChannel: 2, panelCount: 14, panelWattPeak: 545, dcVoltageV: 410, dcCurrentA: 13.4, powerKw: 5.49 },
    ],
  },
];

/** Validates incoming Modbus/MQTT telemetry packets against physical bounds (H.18–H.22). */
export function validateTelemetryPacket(plant: SchoolSolarPlantTelemetry): {
  valid: boolean;
  issues: string[];
} {
  const issues: string[] = [];
  if (plant.packetAgeMins > 30) {
    issues.push(`Stale telemetry packet (${plant.packetAgeMins} mins old; threshold 30 mins).`);
  }
  if (plant.acPowerKw < 0 || plant.acPowerKw > plant.capacityKw * 1.25) {
    issues.push(`Invalid AC power value (${plant.acPowerKw} kW outside 0–${(plant.capacityKw * 1.25).toFixed(1)} kW).`);
  }
  if (plant.irradianceWm2 < 0 || plant.irradianceWm2 > 1400) {
    issues.push(`Out-of-range irradiance sensor reading (${plant.irradianceWm2} W/m²).`);
  }
  if (plant.strings.some((s) => s.dcVoltageV < 0 || s.dcVoltageV > 1050 || s.dcCurrentA < 0)) {
    issues.push('Invalid DC string voltage/current reading outside 0–1050V physical limits.');
  }
  return { valid: issues.length === 0, issues };
}

/** Computes Performance Ratio (PR%), Specific Yield, Electricity Savings (₹), CO₂ Offset & String Imbalance (H.39–H.59). */
export function computeSolarPlantMetrics(
  plant: SchoolSolarPlantTelemetry,
  tariffInrPerKwh = DEFAULT_SCHOOL_TARIFF_INR,
  co2KgPerKwh = CEA_CO2_FACTOR_KG_PER_KWH
): SolarPlantMetrics {
  // Ideal expected AC output at standard 0.85 nominal system factor (STC irradiance 1000 W/m²)
  const theoreticalPowerKw = plant.capacityKw * (Math.max(0, plant.irradianceWm2) / 1000);
  const expectedPowerKw = Number((theoreticalPowerKw * 0.84).toFixed(2));
  const performanceRatioPct =
    theoreticalPowerKw > 0.5
      ? Number(Math.min(100, Math.max(0, (plant.acPowerKw / theoreticalPowerKw) * 100)).toFixed(1))
      : 0;
  const specificYieldKwhPerKwp =
    plant.capacityKw > 0 ? Number((plant.todayEnergyKwh / plant.capacityKw).toFixed(2)) : 0;

  const dailySavingsInr = Math.round(plant.todayEnergyKwh * tariffInrPerKwh);
  const monthlySavingsInr = Math.round(plant.monthlyEnergyKwh * tariffInrPerKwh);
  const lifetimeSavingsInr = Math.round(plant.lifetimeEnergyKwh * tariffInrPerKwh);
  const dailyCo2SavedKg = Number((plant.todayEnergyKwh * co2KgPerKwh).toFixed(1));
  const lifetimeCo2SavedTonnes = Number(((plant.lifetimeEnergyKwh * co2KgPerKwh) / 1000).toFixed(2));

  const selfConsumptionKwh = Number(Math.max(0, plant.todayEnergyKwh - plant.todayExportKwh).toFixed(1));
  const selfConsumptionPct =
    plant.todayEnergyKwh > 0 ? Math.round((selfConsumptionKwh / plant.todayEnergyKwh) * 100) : 0;

  // Per-string normalized W/panel analysis to detect shading, soiling, loose MC4, or blown string fuse
  const rawStrings = plant.strings.map((s) => ({
    ...s,
    wattsPerPanel: s.panelCount > 0 ? Number(((s.powerKw * 1000) / s.panelCount).toFixed(1)) : 0,
  }));
  const maxWpp = Math.max(...rawStrings.map((s) => s.wattsPerPanel), 0);

  const stringAnalysis = rawStrings.map((s) => {
    const imbalancePct =
      maxWpp > 40 ? Number(Math.max(0, ((maxWpp - s.wattsPerPanel) / maxWpp) * 100).toFixed(1)) : 0;
    const status: 'Healthy' | 'Warning' | 'Fault' =
      imbalancePct >= 18 ? 'Fault' : imbalancePct >= 10 ? 'Warning' : 'Healthy';
    return {
      stringId: s.stringId,
      mpptChannel: s.mpptChannel,
      panelCount: s.panelCount,
      dcVoltageV: s.dcVoltageV,
      dcCurrentA: s.dcCurrentA,
      powerKw: s.powerKw,
      wattsPerPanel: s.wattsPerPanel,
      imbalancePct,
      status,
    };
  });

  return {
    expectedPowerKw,
    performanceRatioPct,
    specificYieldKwhPerKwp,
    dailySavingsInr,
    monthlySavingsInr,
    lifetimeSavingsInr,
    dailyCo2SavedKg,
    lifetimeCo2SavedTonnes,
    selfConsumptionKwh,
    selfConsumptionPct,
    stringAnalysis,
  };
}

/**
 * Full real-world solar plant health & fault diagnosis engine (Annexure A Package H + I + J):
 * Distinguishes night standby vs daytime zero-generation, string imbalance, rural grid voltage trips,
 * thermal derating, stale/corrupt packets, and dust soiling requiring panel cleaning.
 */
export function diagnoseSolarPlantHealth(
  plant: SchoolSolarPlantTelemetry,
  tariffInrPerKwh = DEFAULT_SCHOOL_TARIFF_INR
): SolarPlantDiagnosis {
  const packet = validateTelemetryPacket(plant);
  const metrics = computeSolarPlantMetrics(plant, tariffInrPerKwh);
  const faults: SolarPlantDiagnosticFault[] = [];

  if (!packet.valid) {
    faults.push({
      code: 'H.18-PKT',
      category: plant.packetAgeMins > 30 ? 'Gateway Fault' : 'Data Failure',
      severity: plant.packetAgeMins > 60 ? 'Critical' : 'High',
      title: plant.packetAgeMins > 30 ? 'Gateway Telemetry Offline / Stale' : 'Invalid SCADA Telemetry Packet',
      detail: packet.issues.join(' '),
      recommendedAction: 'Check 4G SIM signal, RS485 Modbus wiring, and gateway power supply.',
    });
  }

  // Nighttime standby check: never raise false zero-generation alerts after sunset!
  const isNightStandby = plant.irradianceWm2 < 40 && packet.valid;

  if (!isNightStandby && plant.irradianceWm2 >= 250 && plant.acPowerKw <= 0.2) {
    faults.push({
      code: 'H.72-ZERO',
      category: 'Inverter Fault',
      severity: 'Critical',
      title: 'Daytime Zero-Generation Trip',
      detail: `Irradiance is ${plant.irradianceWm2} W/m² yet AC output is ${plant.acPowerKw} kW (expected ~${metrics.expectedPowerKw} kW).`,
      recommendedAction: 'Dispatch technician immediately: inspect ACDB breaker, EB grid supply, and inverter fault log.',
    });
  }

  // Per-string panel imbalance / loose MC4 / hotspot detection (H.39)
  if (!isNightStandby && plant.acPowerKw > 0.5) {
    for (const st of metrics.stringAnalysis) {
      if (st.status === 'Fault') {
        faults.push({
          code: `H.39-${st.stringId}`,
          category: 'Inverter Fault',
          severity: st.imbalancePct >= 35 ? 'High' : 'Medium',
          title: `Panel String ${st.stringId} Underperformance (-${st.imbalancePct}%)`,
          detail: `MPPT ${st.mpptChannel} (${st.stringId}) delivers ${st.wattsPerPanel} W/panel vs sibling reference (${st.dcVoltageV}V / ${st.dcCurrentA}A).`,
          recommendedAction: `Inspect ${st.stringId} panels for tree/tank shading, loose MC4 connectors, or blown DC string fuse.`,
        });
      }
    }
  }

  // Grid overvoltage / undervoltage / frequency protection (H.69–H.71)
  if (plant.acVoltageV > 253) {
    faults.push({
      code: 'H.69-OV',
      category: 'Power Failure',
      severity: 'High',
      title: `EB Grid Overvoltage (${plant.acVoltageV}V > 253V)`,
      detail: 'High feeder voltage risks imminent inverter AC overvoltage trip and lost school generation.',
      recommendedAction: 'Coordinate with local EB substation tap setting and verify neutral earthing resistance.',
    });
  } else if (plant.acVoltageV > 0 && plant.acVoltageV < 207) {
    faults.push({
      code: 'H.69-UV',
      category: 'Power Failure',
      severity: 'High',
      title: `EB Grid Undervoltage (${plant.acVoltageV}V < 207V)`,
      detail: 'Low utility voltage degrades inverter AC output and may disconnect grid synchronization.',
      recommendedAction: 'Check LT panel phase balance and school main breaker lug tightness.',
    });
  }

  if (plant.gridFrequencyHz > 0 && (plant.gridFrequencyHz < 49.5 || plant.gridFrequencyHz > 50.5)) {
    faults.push({
      code: 'H.71-FREQ',
      category: 'Power Failure',
      severity: 'Medium',
      title: `Grid Frequency Deviation (${plant.gridFrequencyHz} Hz)`,
      detail: 'Outside 49.5–50.5 Hz Indian grid synchronization window.',
      recommendedAction: 'Monitor EB feeder stability and verify inverter anti-islanding logs.',
    });
  }

  // Inverter thermal derating (H.38)
  if (plant.inverterTempC >= 65) {
    faults.push({
      code: 'H.38-TEMP',
      category: 'Inverter Fault',
      severity: plant.inverterTempC >= 72 ? 'Critical' : 'High',
      title: `Inverter Thermal Derating (${plant.inverterTempC}°C)`,
      detail: 'Cabinet temperature exceeds 65°C safe threshold; inverter is throttling AC power.',
      recommendedAction: 'Clean inverter cooling fans/heatsink filters and improve electrical room ventilation.',
    });
  }

  // Dust soiling detection (H.52 -> J.07 Panel Cleaning): all strings balanced, sun bright, PR < 72%
  const hasStringFault = metrics.stringAnalysis.some((s) => s.status === 'Fault');
  const cleaningRecommended =
    !isNightStandby &&
    packet.valid &&
    plant.irradianceWm2 >= 450 &&
    plant.acPowerKw > 0.5 &&
    !hasStringFault &&
    metrics.performanceRatioPct < 72;

  if (cleaningRecommended) {
    faults.push({
      code: 'J.07-SOIL',
      category: 'Inverter Fault',
      severity: 'Medium',
      title: `Dust Soiling Detected (PR ${metrics.performanceRatioPct}% < 72%)`,
      detail: `Uniform drop across all strings under ${plant.irradianceWm2} W/m² irradiance indicates module dust/bird-dropping buildup.`,
      recommendedAction: 'Schedule rooftop solar panel water wash (Package J.07) to recover ~15–22% generation.',
    });
  }

  // Estimated daily ₹ loss when actual AC output lags expected AC output
  const powerGapKw = Math.max(0, metrics.expectedPowerKw - plant.acPowerKw);
  const estimatedDailyLossInr =
    !isNightStandby && powerGapKw > 0.5 ? Math.round(powerGapKw * 5.2 * tariffInrPerKwh) : 0;

  let overallStatus: SolarPlantDiagnosis['overallStatus'] = 'Optimal';
  if (plant.packetAgeMins > 30) {
    overallStatus = 'Offline';
  } else if (isNightStandby) {
    overallStatus = 'Standby (Night)';
  } else if (faults.some((f) => f.severity === 'Critical')) {
    overallStatus = 'Critical Fault';
  } else if (faults.length > 0) {
    overallStatus = 'Degraded';
  }

  return {
    overallStatus,
    packetValid: packet.valid,
    packetIssues: packet.issues,
    faults,
    cleaningRecommended,
    estimatedDailyLossInr,
    metrics,
  };
}

/** Deterministic telemetry refresh tick simulating fresh Modbus/MQTT polling from field gateways. */
export function pollNextTelemetryTick(
  plants: SchoolSolarPlantTelemetry[],
  tickIndex: number
): SchoolSolarPlantTelemetry[] {
  const nowStamp = new Date().toISOString().slice(0, 19) + 'Z';
  return plants.map((plant, idx) => {
    if (plant.packetAgeMins > 30) return plant; // Keep offline plants offline until restored
    const delta = ((tickIndex + idx) % 3 === 0 ? 1 : (tickIndex + idx) % 3 === 1 ? -1 : 0) * 0.015;
    const nextIrr = Math.max(0, Math.round(plant.irradianceWm2 * (1 + delta)));
    const nextStrings = plant.strings.map((s) => {
      const nextCurrent = Number(Math.max(0, s.dcCurrentA * (1 + delta)).toFixed(2));
      const nextPow = Number(((s.dcVoltageV * nextCurrent) / 1000).toFixed(2));
      return { ...s, dcCurrentA: nextCurrent, powerKw: nextPow };
    });
    const summedStringKw = nextStrings.reduce((acc, s) => acc + s.powerKw, 0);
    const nextAcKw = plant.acPowerKw <= 0.2 ? plant.acPowerKw : Number((summedStringKw * 0.985).toFixed(2));
    const addedKwh = Number((nextAcKw * 0.083).toFixed(2)); // ~5-min polling interval increment

    return {
      ...plant,
      lastPacketIso: nowStamp,
      packetAgeMins: 1,
      irradianceWm2: nextIrr,
      acPowerKw: nextAcKw,
      acCurrentA: plant.acVoltageV > 0 ? Number(((nextAcKw * 1000) / (3 * plant.acVoltageV)).toFixed(1)) : 0,
      todayEnergyKwh: Number((plant.todayEnergyKwh + addedKwh).toFixed(1)),
      todayExportKwh: Number((plant.todayExportKwh + addedKwh * 0.36).toFixed(1)),
      lifetimeEnergyKwh: Number((plant.lifetimeEnergyKwh + addedKwh).toFixed(1)),
      strings: nextStrings,
    };
  });
}

/** Injects a realistic field fault scenario (or restores a plant to nominal healthy state) for live operational verification. */
export function injectPlantFaultScenario(
  plant: SchoolSolarPlantTelemetry,
  scenario: SolarFaultScenario
): SchoolSolarPlantTelemetry {
  const base = INITIAL_SOLAR_PLANTS.find((p) => p.plantId === plant.plantId) || plant;
  const nowStamp = new Date().toISOString().slice(0, 19) + 'Z';

  if (scenario === 'restore-healthy') {
    const healthyStrings = base.strings.map((s) => {
      const nominalKw = Number(((s.panelCount * s.panelWattPeak * 0.72) / 1000).toFixed(2));
      const dcCurrentA = Number(((nominalKw * 1000) / Math.max(200, s.dcVoltageV)).toFixed(1));
      return { ...s, dcCurrentA, powerKw: nominalKw };
    });
    const totalKw = Number((healthyStrings.reduce((a, b) => a + b.powerKw, 0) * 0.98).toFixed(1));
    return {
      ...base,
      lastPacketIso: nowStamp,
      packetAgeMins: 1,
      irradianceWm2: 850,
      inverterTempC: 48.0,
      acVoltageV: 232.5,
      gridFrequencyHz: 50.01,
      acPowerKw: totalKw,
      strings: healthyStrings,
    };
  }

  if (scenario === 'string-drop') {
    const nextStrings = plant.strings.map((s, idx) => {
      if (idx !== plant.strings.length - 1) return s;
      const droppedCurrent = Number((s.dcCurrentA * 0.54).toFixed(1));
      return {
        ...s,
        dcCurrentA: droppedCurrent,
        powerKw: Number(((s.dcVoltageV * droppedCurrent) / 1000).toFixed(2)),
      };
    });
    const nextAc = Number((nextStrings.reduce((a, b) => a + b.powerKw, 0) * 0.98).toFixed(1));
    return { ...plant, lastPacketIso: nowStamp, packetAgeMins: 1, acPowerKw: nextAc, strings: nextStrings };
  }

  if (scenario === 'grid-overvoltage') {
    return { ...plant, lastPacketIso: nowStamp, packetAgeMins: 1, acVoltageV: 263.8 };
  }

  if (scenario === 'dust-soiling') {
    const dustyStrings = plant.strings.map((s) => {
      const reducedA = Number((s.dcCurrentA * 0.72).toFixed(1));
      return {
        ...s,
        dcCurrentA: reducedA,
        powerKw: Number(((s.dcVoltageV * reducedA) / 1000).toFixed(2)),
      };
    });
    const nextAc = Number((dustyStrings.reduce((a, b) => a + b.powerKw, 0) * 0.97).toFixed(1));
    return { ...plant, lastPacketIso: nowStamp, packetAgeMins: 1, irradianceWm2: 860, acPowerKw: nextAc, strings: dustyStrings };
  }

  if (scenario === 'zero-gen-trip') {
    return {
      ...plant,
      lastPacketIso: nowStamp,
      packetAgeMins: 1,
      irradianceWm2: 820,
      acPowerKw: 0,
      acCurrentA: 0,
      strings: plant.strings.map((s) => ({ ...s, dcCurrentA: 0, powerKw: 0 })),
    };
  }

  // thermal-derating
  return { ...plant, lastPacketIso: nowStamp, packetAgeMins: 1, inverterTempC: 71.4 };
}

/**
 * Bridges Package H fault diagnostics directly into Package I Deduplicated O&M Ticketing (I.12–I.13),
 * auto-selecting the best available district/zone technician.
 */
export function buildAutoTicketFromSolarFault(
  plant: SchoolSolarPlantTelemetry,
  fault: SolarPlantDiagnosticFault,
  existingTickets: IotTicketRecord[],
  technicians: TechWorkloadRecord[],
  ticketPattern = 'ENIL-{YYYY}-{ZONE}-{SEQ}'
): { created: boolean; ticket?: IotTicketRecord; existingTicketRef?: string; message: string } {
  const dup = checkDuplicateTicket(existingTickets, plant.inverterId, plant.schoolCode, fault.category);
  if (dup.isDuplicate) {
    return {
      created: false,
      existingTicketRef: dup.existingTicketRef,
      message: `Duplicate prevented (I.13): ${dup.reason}`,
    };
  }

  const bestTech = suggestBestTechnician(technicians, plant.zone, plant.district, fault.category);
  const zoneCode = plant.schoolCode.split('-')[1] || 'TN';
  const ref = formatUniqueTicketId(ticketPattern, existingTickets.length + 105, zoneCode);
  const nowIso = new Date().toISOString();
  const displayTime = nowIso.slice(0, 16).replace('T', ' ');

  const ticket: IotTicketRecord = {
    id: `tk-solar-${Date.now()}`,
    ticketRef: ref,
    deviceId: plant.inverterId,
    schoolCode: plant.schoolCode,
    schoolName: plant.schoolName,
    zone: plant.zone,
    district: plant.district,
    category: fault.category,
    priority: fault.severity,
    source: 'Auto (Simulated)',
    status: bestTech ? 'Awaiting Acknowledgment' : 'Unassigned',
    assignedTeam: bestTech ? bestTech.team : `${plant.district} O&M Queue`,
    assignedTechId: bestTech?.id,
    assignedTechName: bestTech?.name,
    assignedAt: bestTech ? nowIso : undefined,
    ackStatus: 'Awaiting Acknowledgment',
    createdAt: nowIso,
    responseSlaHrs: fault.severity === 'Critical' ? 2 : fault.severity === 'High' ? 4 : 8,
    resolutionSlaHrs: fault.severity === 'Critical' ? 12 : fault.severity === 'High' ? 18 : 24,
    slaPaused: false,
    escalationLevel: 1,
    escalationAuthority: bestTech ? bestTech.name : 'District Technical Supervisor',
    evidenceSubmitted: false,
    evidenceVerified: false,
    requiresPhysicalRepair: fault.category !== 'Data Failure',
    deviceRecoveryStatus: 'Recovery Not Detected',
    reopenCount: 0,
    summary: `[${fault.code}] ${fault.title} — ${fault.recommendedAction}`,
    activity: [
      {
        id: `ev-${Date.now()}`,
        time: displayTime,
        actor: 'Solar Telemetry Diagnostics (H.68/I.12)',
        role: 'System',
        type: 'Generation',
        remarks: `${fault.title}: ${fault.detail}`,
      },
      ...(bestTech
        ? [
            {
              id: `ev-${Date.now() + 1}`,
              time: displayTime,
              actor: 'Zone Skill Router (I.23–I.25)',
              role: 'System',
              type: 'Auto Assign' as const,
              remarks: `Auto-assigned to ${bestTech.name} (${bestTech.district}).`,
            },
          ]
        : []),
    ],
  };

  return {
    created: true,
    ticket,
    message: `Auto-ticket ${ref} created for ${plant.schoolName}${bestTech ? ` and routed to ${bestTech.name}` : ''}.`,
  };
}

export function loadLiveSolarPlants(): SchoolSolarPlantTelemetry[] {
  if (typeof window === 'undefined') return INITIAL_SOLAR_PLANTS;
  try {
    const raw = window.localStorage.getItem(SOLAR_TELEMETRY_STORAGE_KEY);
    if (!raw) return INITIAL_SOLAR_PLANTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SOLAR_PLANTS;
  } catch {
    return INITIAL_SOLAR_PLANTS;
  }
}

export function saveLiveSolarPlants(plants: SchoolSolarPlantTelemetry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOLAR_TELEMETRY_STORAGE_KEY, JSON.stringify(plants));
  } catch {
    // ignore storage errors
  }
}
