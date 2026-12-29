import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_TARIFF_EMISSION_CONFIG,
  buildZoneEnergyMetrics,
  computeCommercialRollup,
  computePerformanceRatioIfSupported,
} from './analyticsLogic';

test('computePerformanceRatioIfSupported returns null when irradiance sensor is missing', () => {
  const missing = computePerformanceRatioIfSupported({
    actualKwhMonth: 1200000,
    capacityKw: 10000,
    irradianceSensorAvailable: false,
    irradianceKwhSqmMonth: null,
  });
  assert.equal(missing.prPct, null);
  assert.equal(missing.lossPct, null);
  assert.ok(missing.reason && missing.reason.includes('not installed'));

  const present = computePerformanceRatioIfSupported({
    actualKwhMonth: 1120000,
    capacityKw: 10000,
    irradianceSensorAvailable: true,
    irradianceKwhSqmMonth: 140,
  });
  assert.equal(present.prPct, 80);
  assert.equal(present.lossPct, 20);
});

test('buildZoneEnergyMetrics keeps plant availability distinct from comm availability and scales with tariff/emission master', () => {
  const baseMetrics = buildZoneEnergyMetrics(['z-chennai', 'z-vizag'], INITIAL_TARIFF_EMISSION_CONFIG);
  assert.equal(baseMetrics.length, 2);

  const chennai = baseMetrics.find((m) => m.zoneId === 'z-chennai')!;
  const vizag = baseMetrics.find((m) => m.zoneId === 'z-vizag')!;

  assert.notEqual(chennai.performanceRatioPct, null);
  assert.equal(vizag.irradianceSensorAvailable, false);
  assert.equal(vizag.performanceRatioPct, null);
  assert.equal(vizag.soilingAndThermalLossPct, null);
  assert.notEqual(chennai.solarPlantAvailabilityPct, chennai.deviceCommAvailabilityPct);

  const updated = buildZoneEnergyMetrics(['z-chennai'], {
    ...INITIAL_TARIFF_EMISSION_CONFIG,
    tariffPerKwhInr: 10,
    emissionFactorKgPerKwh: 0.8,
  })[0];

  assert.ok(updated.estimatedSavingsInr > chennai.estimatedSavingsInr);
  assert.ok(updated.estimatedCo2Tonnes > chennai.estimatedCo2Tonnes);
});

test('computeCommercialRollup totals contracts, recorded cash flows, retention, and deposits for scoped zones', () => {
  const allRollup = computeCommercialRollup(['z-chennai', 'z-madurai', 'z-coimbatore', 'z-vizag']);
  assert.equal(allRollup.contracts.length, 4);
  assert.ok(allRollup.totalContractValueCr > 400);
  assert.ok(allRollup.totalRetentionLakh > 1400);
  assert.ok(allRollup.totalDepositLakh > 900);

  const singleZone = computeCommercialRollup(['z-coimbatore']);
  assert.equal(singleZone.contracts.length, 1);
  assert.equal(singleZone.contracts[0].contractNo, 'EPC-TN-2026-03');
  assert.equal(singleZone.txns.every((t) => t.zoneId === 'z-coimbatore'), true);
});
