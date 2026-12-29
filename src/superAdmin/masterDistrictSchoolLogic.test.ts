import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_26_DISTRICTS,
  TOTAL_SEEDED_SCHOOLS,
  canDeactivateDistrict,
  computeDistrictStats,
  computeSchoolStats,
  detectGpsAnomalies,
  detectUdiseDuplicates,
  enrichDistrictsTo26,
  generateSchoolDataset,
  isValidUdiseFormat,
  parseUdiseBulkCsv,
  validateUdiseMapping,
} from './masterDistrictSchoolLogic';
import { SEED_REGIONAL_OFFICES } from './regionalOfficeLogic';
import { INITIAL_FOUR_ZONES } from './zoneLogic';

test('enrichDistrictsTo26 produces 26 districts and preserves legacy edits', () => {
  const legacy = [
    { id: 'dt-chn', code: 'DT-CHN', name: 'Chennai', zoneId: 'z-north', districtManager: 'Custom Manager' },
  ];
  const enriched = enrichDistrictsTo26(legacy, SEED_REGIONAL_OFFICES);
  assert.equal(enriched.length, 26);
  const chn = enriched.find((d) => d.id === 'dt-chn');
  assert.equal(chn?.districtManager, 'Custom Manager');
  assert.ok(chn?.headquarters === 'Chennai');
});

test('generateSchoolDataset generates exactly 9,500 schools preserving legacy IDs and deltas', () => {
  const schools = generateSchoolDataset(
    INITIAL_26_DISTRICTS,
    SEED_REGIONAL_OFFICES,
    INITIAL_FOUR_ZONES,
    { 'sch-101': { principalName: 'Updated Principal' } }
  );
  assert.equal(schools.length, TOTAL_SEEDED_SCHOOLS);
  assert.equal(schools[0].id, 'sch-101');
  assert.equal(schools[0].principalName, 'Updated Principal');
  assert.equal(schools[3].id, 'sch-301');

  const stats = computeSchoolStats(schools);
  assert.equal(stats.total, 9500);
  assert.ok(stats.udiseDuplicate >= 7);
  assert.ok(stats.udiseUnmapped > 0);
  assert.ok(stats.udiseInvalid > 0);
  assert.ok(stats.gpsMissing > 0);
  assert.ok(stats.gpsDuplicate >= 3);
  assert.ok(stats.gpsSuspicious > 0);

  const distStats = computeDistrictStats(INITIAL_26_DISTRICTS, schools);
  assert.equal(distStats.totalDistricts, 26);
  assert.equal(distStats.inactiveDistricts, 1);
});

test('UDISE validation detects invalid format and blocks duplicates unless overridden', () => {
  assert.equal(isValidUdiseFormat('33020100101'), true);
  assert.equal(isValidUdiseFormat('33020AB0101'), false);
  assert.equal(isValidUdiseFormat('12345'), false);

  const schools = generateSchoolDataset(INITIAL_26_DISTRICTS, SEED_REGIONAL_OFFICES, INITIAL_FOUR_ZONES);
  const dupes = detectUdiseDuplicates(schools);
  assert.ok(dupes.size >= 3);

  const blocked = validateUdiseMapping('sch-101', '33040201402', schools, false);
  assert.equal(blocked.valid, false);
  assert.equal(blocked.isDuplicate, true);

  const allowed = validateUdiseMapping('sch-101', '33040201402', schools, true);
  assert.equal(allowed.valid, true);
  assert.equal(allowed.isDuplicate, true);

  const preview = parseUdiseBulkCsv(
    'schoolCode,udiseCode\nSCH-CHN-001,33020100101\nSCH-VLR-014,BADCODE\nUNKNOWN-99,33020100999',
    schools,
    false
  );
  assert.equal(preview.length, 3);
  assert.equal(preview[0].valid, true);
  assert.equal(preview[1].valid, false);
  assert.equal(preview[2].valid, false);
});

test('GPS anomaly detection finds missing, duplicate, and suspicious coordinates', () => {
  const schools = generateSchoolDataset(INITIAL_26_DISTRICTS, SEED_REGIONAL_OFFICES, INITIAL_FOUR_ZONES);
  const anomalies = detectGpsAnomalies(schools);
  assert.ok(anomalies.missing.length > 0);
  assert.ok(anomalies.duplicateCoords.size > 0);
  assert.ok(anomalies.suspicious.length > 0);
});

test('canDeactivateDistrict blocks deactivation when active projects or schools exist', () => {
  const active = INITIAL_26_DISTRICTS[0];
  const check = canDeactivateDistrict(active, 440);
  assert.equal(check.allowed, false);
  assert.ok(check.blockers.length >= 2);
  assert.ok(check.warning?.includes('Hard deletion is blocked'));
});
