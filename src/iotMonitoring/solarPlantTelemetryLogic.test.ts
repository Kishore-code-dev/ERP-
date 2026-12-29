import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_IOT_STATE } from './logic';
import {
  INITIAL_SOLAR_PLANTS,
  buildAutoTicketFromSolarFault,
  computeSolarPlantMetrics,
  diagnoseSolarPlantHealth,
  injectPlantFaultScenario,
  pollNextTelemetryTick,
  validateTelemetryPacket,
} from './solarPlantTelemetryLogic';

test('healthy commissioned plant reports Optimal status, accurate PR%, EB savings, and CO2 reduction', () => {
  const saidapet = INITIAL_SOLAR_PLANTS[0];
  const diag = diagnoseSolarPlantHealth(saidapet);
  assert.equal(diag.overallStatus, 'Optimal');
  assert.equal(diag.packetValid, true);
  assert.equal(diag.faults.length, 0);
  assert.ok(diag.metrics.performanceRatioPct >= 80);
  assert.ok(diag.metrics.dailySavingsInr > 1200);
  assert.ok(diag.metrics.lifetimeCo2SavedTonnes > 20);
});

test('diagnoseSolarPlantHealth detects MPPT string drop, EB overvoltage, dust soiling, daytime zero-gen, and night standby cleanly', () => {
  const base = INITIAL_SOLAR_PLANTS[0];

  // String 2/3 drop detection
  const dropped = injectPlantFaultScenario(base, 'string-drop');
  const dropDiag = diagnoseSolarPlantHealth(dropped);
  assert.equal(dropDiag.overallStatus, 'Degraded');
  assert.ok(dropDiag.faults.some((f) => f.code.startsWith('H.39-')));

  // Rural EB feeder overvoltage (>253V)
  const overvolt = injectPlantFaultScenario(base, 'grid-overvoltage');
  const ovDiag = diagnoseSolarPlantHealth(overvolt);
  assert.ok(ovDiag.faults.some((f) => f.code === 'H.69-OV'));

  // Dust soiling triggers Package J.07 cleaning recommendation & loss calculation
  const dusty = injectPlantFaultScenario(base, 'dust-soiling');
  const dustDiag = diagnoseSolarPlantHealth(dusty);
  assert.equal(dustDiag.cleaningRecommended, true);
  assert.ok(dustDiag.estimatedDailyLossInr > 100);

  // Daytime zero-gen trip triggers Critical fault
  const zeroGen = injectPlantFaultScenario(base, 'zero-gen-trip');
  const zeroDiag = diagnoseSolarPlantHealth(zeroGen);
  assert.equal(zeroDiag.overallStatus, 'Critical Fault');
  assert.ok(zeroDiag.faults.some((f) => f.code === 'H.72-ZERO'));

  // Nighttime 0 W/m² and 0 kW must NOT create false alarms
  const night = { ...zeroGen, irradianceWm2: 5, acPowerKw: 0 };
  const nightDiag = diagnoseSolarPlantHealth(night);
  assert.equal(nightDiag.overallStatus, 'Standby (Night)');
  assert.equal(nightDiag.faults.length, 0);
});

test('validateTelemetryPacket flags stale/corrupt packets and pollNextTelemetryTick increments daily kWh', () => {
  const stale = { ...INITIAL_SOLAR_PLANTS[0], packetAgeMins: 48 };
  const pkt = validateTelemetryPacket(stale);
  assert.equal(pkt.valid, false);
  assert.ok(pkt.issues[0].includes('Stale telemetry'));

  const polled = pollNextTelemetryTick(INITIAL_SOLAR_PLANTS, 1);
  assert.ok(polled[0].todayEnergyKwh > INITIAL_SOLAR_PLANTS[0].todayEnergyKwh);
  const metrics = computeSolarPlantMetrics(polled[0]);
  assert.equal(metrics.stringAnalysis.length, 3);
});

test('buildAutoTicketFromSolarFault auto-assigns district technician and prevents duplicate open tickets', () => {
  const saidapetTrip = injectPlantFaultScenario(INITIAL_SOLAR_PLANTS[0], 'zero-gen-trip');
  const diag = diagnoseSolarPlantHealth(saidapetTrip);
  const fault = diag.faults[0];

  const first = buildAutoTicketFromSolarFault(
    saidapetTrip,
    fault,
    INITIAL_IOT_STATE.tickets,
    INITIAL_IOT_STATE.technicians
  );
  assert.equal(first.created, true);
  assert.ok(first.ticket);
  assert.equal(first.ticket!.assignedTechName, 'V. Aravind'); // Chennai district match!

  const second = buildAutoTicketFromSolarFault(
    saidapetTrip,
    fault,
    [first.ticket!, ...INITIAL_IOT_STATE.tickets],
    INITIAL_IOT_STATE.technicians
  );
  assert.equal(second.created, false);
  assert.equal(second.existingTicketRef, first.ticket!.ticketRef);
});
