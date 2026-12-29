import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_REGIONAL_OFFICES,
  attachDistrictOfficeDefaults,
  buildRegionalOfficeReportCsv,
  canDeactivateRegionalOffice,
  computeRegionalOfficeDashboard,
  computeRegionalOfficeMetrics,
  enrichRegionalOffices,
  filterSortPaginateOffices,
  validateRegionalOfficeInput,
} from './regionalOfficeLogic';
import { INITIAL_FOUR_ZONES, SEED_ZONE_PROJECTS } from './zoneLogic';
import { SEED_EMPLOYEES } from './employeeLogic';
import { District, School } from './types';

const TEST_DISTRICTS: District[] = [
  { id: 'dt-chn', code: 'DT-CHN', name: 'Chennai', zoneId: 'z-north', districtManager: 'Priya Nair' },
  { id: 'dt-vlr', code: 'DT-VLR', name: 'Vellore', zoneId: 'z-north', districtManager: 'Senthil Kumar' },
  { id: 'dt-mdu', code: 'DT-MDU', name: 'Madurai', zoneId: 'z-south', districtManager: 'Anitha Raj' },
  { id: 'dt-vzg', code: 'DT-VZG', name: 'Visakhapatnam', zoneId: 'z-ap', districtManager: 'Srinivas Reddy' },
];

const TEST_SCHOOLS: School[] = [
  {
    id: 'sch-101',
    code: 'SCH-CHN-001',
    name: 'Govt HSS Saidapet',
    districtId: 'dt-chn',
    zoneId: 'z-north',
    principal: 'Dr. Revathi',
    totalCapacityKw: 45,
    buildings: [{ id: 'b1', name: 'Block A', floors: 3, roofAreaSqFt: 3200, solarPlants: [{ id: 'sp1', name: 'SP-1', capacityKw: 45, inverterModel: 'Growatt', commissionedDate: '2025-11-12', status: 'Operational' }] }],
  },
];

test('seed regional offices support multiple offices within a zone and include an unassigned manager case', () => {
  const offices = enrichRegionalOffices();
  assert.equal(offices.length, 5);
  const northOffices = offices.filter((o) => o.zoneId === 'z-north');
  assert.equal(northOffices.length, 2);

  const dash = computeRegionalOfficeDashboard(offices, attachDistrictOfficeDefaults(TEST_DISTRICTS, offices), SEED_EMPLOYEES);
  assert.equal(dash.totalOffices, 5);
  assert.equal(dash.activeOffices, 5);
  assert.equal(dash.inactiveOffices, 0);
  assert.equal(dash.zonesCovered, 4);
  assert.equal(dash.regionalManagersAssigned, 4);
  assert.equal(dash.officesWithoutManager, 1);
  assert.equal(dash.districtsManaged, 4);
});

test('validateRegionalOfficeInput enforces required fields, PIN/email/coords, and uniqueness', () => {
  const badPin = validateRegionalOfficeInput(
    { name: 'Test', code: 'RO-NEW', officeNumber: 'ENIL-RO-999', zoneId: 'z-north', address: '12 Main St', state: 'TN', city: 'Salem', pinCode: '123', email: 'ro@enil.org', primaryPhone: '9999999999' },
    SEED_REGIONAL_OFFICES
  );
  assert.equal(badPin.valid, false);
  assert.match(badPin.error || '', /PIN/i);

  const dupCode = validateRegionalOfficeInput(
    { name: 'Dup', code: 'ro-chn-01', officeNumber: 'ENIL-RO-999', zoneId: 'z-north', address: '12 Main St', state: 'TN', city: 'Chennai', pinCode: '600032', email: 'dup@enil.org', primaryPhone: '9999999999' },
    SEED_REGIONAL_OFFICES
  );
  assert.equal(dupCode.valid, false);
  assert.match(dupCode.error || '', /already assigned/i);

  const badCoord = validateRegionalOfficeInput(
    { name: 'Bad Geo', code: 'RO-GEO', officeNumber: 'ENIL-RO-888', zoneId: 'z-north', address: '12 Main St', state: 'TN', city: 'Salem', pinCode: '636001', email: 'geo@enil.org', primaryPhone: '9999999999', latitude: '120' },
    SEED_REGIONAL_OFFICES
  );
  assert.equal(badCoord.valid, false);
  assert.match(badCoord.error || '', /Latitude/i);

  const ok = validateRegionalOfficeInput(
    { name: 'Salem Desk', code: 'RO-SLM-01', officeNumber: 'ENIL-RO-2026-006', zoneId: 'z-west', address: '5 Five Roads', state: 'Tamil Nadu', city: 'Salem', pinCode: '636004', email: 'ro.salem@enilsolar.org', primaryPhone: '+91 427 244 1100', latitude: '11.6643', longitude: '78.1460' },
    SEED_REGIONAL_OFFICES
  );
  assert.equal(ok.valid, true);
});

test('canDeactivateRegionalOffice blocks when active districts, employees, or ongoing projects exist', () => {
  const chn = SEED_REGIONAL_OFFICES[0];
  const blocked = canDeactivateRegionalOffice(chn, TEST_DISTRICTS, SEED_EMPLOYEES, SEED_ZONE_PROJECTS);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.districtCount >= 1);
  assert.ok(blocked.employeeCount >= 1);

  const emptyOffice = { ...SEED_REGIONAL_OFFICES[4], districtIds: [], assignedEmployeeIds: [], projectIds: [] };
  const allowed = canDeactivateRegionalOffice(emptyOffice, TEST_DISTRICTS, SEED_EMPLOYEES, SEED_ZONE_PROJECTS);
  assert.equal(allowed.allowed, true);
  assert.equal(allowed.dependencies.length, 0);
});

test('filterSortPaginateOffices handles search, filters, sorting, and pagination accurately', () => {
  const metricsMap = new Map(
    SEED_REGIONAL_OFFICES.map((o) => [
      o.id,
      computeRegionalOfficeMetrics(o, TEST_DISTRICTS, TEST_SCHOOLS, SEED_EMPLOYEES, SEED_ZONE_PROJECTS),
    ])
  );

  const page1 = filterSortPaginateOffices(SEED_REGIONAL_OFFICES, metricsMap, { page: 1, pageSize: 2, sortBy: 'code', sortDir: 'asc' });
  assert.equal(page1.totalItems, 5);
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.items.length, 2);

  const unassignedOnly = filterSortPaginateOffices(SEED_REGIONAL_OFFICES, metricsMap, { managerFilter: 'unassigned' });
  assert.equal(unassignedOnly.totalItems, 1);
  assert.equal(unassignedOnly.items[0].code, 'RO-CBE-01');

  const northOnly = filterSortPaginateOffices(SEED_REGIONAL_OFFICES, metricsMap, { zoneId: 'z-north' });
  assert.equal(northOnly.totalItems, 2);
});

test('buildRegionalOfficeReportCsv exports all 7 report types cleanly', () => {
  const types = [
    'office_directory',
    'zone_distribution',
    'employee_distribution',
    'district_coverage',
    'project_performance',
    'office_infrastructure',
    'operational_summary',
  ] as const;

  for (const t of types) {
    const csv = buildRegionalOfficeReportCsv(
      t,
      SEED_REGIONAL_OFFICES,
      INITIAL_FOUR_ZONES,
      TEST_DISTRICTS,
      TEST_SCHOOLS,
      SEED_EMPLOYEES,
      SEED_ZONE_PROJECTS,
      [],
      []
    );
    const lines = csv.split('\n');
    assert.ok(lines.length >= 2, `Report ${t} should have header and data rows`);
  }
});
