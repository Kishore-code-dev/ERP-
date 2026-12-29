import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_VENDOR_CATEGORIES,
  SEED_CONTRACTORS,
  SEED_OEMS,
  SEED_SUBCONTRACTORS,
  SEED_VENDORS,
  canDeactivateBusinessEntity,
  computeCentralMasterDashboard,
  isValidGst,
  isValidPan,
  maskBankAccount,
  maskIfsc,
} from './businessMasterLogic';
import { INITIAL_26_DISTRICTS, generateSchoolDataset } from './masterDistrictSchoolLogic';
import { INITIAL_FOUR_ZONES } from './zoneLogic';
import { SEED_REGIONAL_OFFICES } from './regionalOfficeLogic';

test('vendor seeds cover all 11 required categories and mask bank details', () => {
  const covered = new Set(SEED_VENDORS.map((v) => v.category));
  for (const cat of ALL_VENDOR_CATEGORIES) {
    assert.ok(covered.has(cat), `Missing vendor category: ${cat}`);
  }
  assert.equal(maskBankAccount('50200048192834'), '••••••••••2834');
  assert.equal(maskIfsc('HDFC0000412'), 'HDFC•••••••');
});

test('GST and PAN validators and deactivation guard work correctly', () => {
  assert.equal(isValidGst('33AAECS4912Q1Z5'), true);
  assert.equal(isValidGst('INVALIDGST'), false);
  assert.equal(isValidPan('AAECS4912Q'), true);
  assert.equal(isValidPan('12345'), false);

  const blocked = canDeactivateBusinessEntity({
    enabled: true,
    historicalTransactions: 40,
    linkedActiveCount: 2,
    linkedLabel: 'subcontractors',
  });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.note.includes('Cannot deactivate'));

  const allowed = canDeactivateBusinessEntity({
    enabled: true,
    historicalTransactions: 12,
    linkedActiveCount: 0,
  });
  assert.equal(allowed.allowed, true);
  assert.ok(allowed.note.includes('Hard delete blocked'));
});

test('computeCentralMasterDashboard aggregates unified KPIs and chart series', () => {
  const schools = generateSchoolDataset(INITIAL_26_DISTRICTS, SEED_REGIONAL_OFFICES, INITIAL_FOUR_ZONES);
  const summary = computeCentralMasterDashboard({
    zones: INITIAL_FOUR_ZONES,
    districts: INITIAL_26_DISTRICTS,
    schools,
    contractors: SEED_CONTRACTORS,
    subcontractors: SEED_SUBCONTRACTORS,
    vendors: SEED_VENDORS,
    oems: SEED_OEMS,
  });
  assert.equal(summary.totalZones, 4);
  assert.equal(summary.totalDistricts, 26);
  assert.equal(summary.totalSchools, 9500);
  assert.equal(summary.totalContractors, 5);
  assert.equal(summary.totalSubcontractors, 10);
  assert.equal(summary.totalVendors, 12);
  assert.equal(summary.totalOems, 8);
  assert.equal(summary.districtSchoolSeries.length, 10);
  assert.equal(summary.zoneSchoolSeries.length, 4);
  assert.ok(summary.udiseCompletionPct > 80);
  assert.ok(summary.gpsCompletionPct > 90);
});
