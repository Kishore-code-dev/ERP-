import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_SUPER_ADMIN_STATE } from './seedData';
import {
  INITIAL_FOUR_ZONES,
  SEED_ZONE_PROJECTS,
  buildZoneReportCsv,
  canDeactivateZone,
  computeZoneDashboard,
  computeZoneMetrics,
  enrichZonesList,
  filterSortZones,
  validateZoneInput,
} from './zoneLogic';
import { Zone } from './types';

test('INITIAL_FOUR_ZONES configures four distinct zones with one awaiting Regional Manager', () => {
  assert.equal(INITIAL_FOUR_ZONES.length, 4);
  const codes = new Set(INITIAL_FOUR_ZONES.map((z) => z.code));
  assert.equal(codes.size, 4);
  const withoutRm = INITIAL_FOUR_ZONES.filter((z) => !z.regionalManager.trim());
  assert.equal(withoutRm.length, 1);
  assert.equal(withoutRm[0].code, 'ZN-04');
});

test('enrichZonesList migrates legacy 3-zone saves to 4 zones without duplicates', () => {
  const legacy: Zone[] = [
    { id: 'z-north', code: 'ZN-01', name: 'Chennai & North Zone', state: 'Tamil Nadu', regionalManager: 'Karthik Subramanian' },
    { id: 'z-south', code: 'ZN-02', name: 'Madurai & South Zone', state: 'Tamil Nadu', regionalManager: 'Meenakshi Sundaram' },
    { id: 'z-ap', code: 'ZN-03', name: 'Coastal Andhra Zone', state: 'Andhra Pradesh', regionalManager: 'Venkata Rao' },
  ];
  const enriched = enrichZonesList(legacy);
  assert.equal(enriched.length, 4);
  assert.ok(enriched.every((z) => Boolean(z.zoneNumber)));
  assert.ok(enriched.some((z) => z.id === 'z-west' && z.code === 'ZN-04'));
});

test('computeZoneDashboard returns accurate 9 KPI totals', () => {
  const emps = INITIAL_SUPER_ADMIN_STATE.employees || [];
  const kpi = computeZoneDashboard(
    INITIAL_FOUR_ZONES,
    INITIAL_SUPER_ADMIN_STATE.districts,
    INITIAL_SUPER_ADMIN_STATE.schools,
    emps,
    SEED_ZONE_PROJECTS
  );
  assert.equal(kpi.totalZones, 4);
  assert.equal(kpi.activeZones, 4);
  assert.equal(kpi.inactiveZones, 0);
  assert.equal(kpi.totalDistricts, INITIAL_SUPER_ADMIN_STATE.districts.length);
  assert.equal(kpi.totalDistricts, 26);
  assert.equal(kpi.totalSchools, 4);
  assert.equal(kpi.totalSolarPlants, 5);
  assert.equal(kpi.zonesWithoutRegionalManager, 1);
  assert.equal(kpi.totalOngoingProjects, 3);
  assert.ok(kpi.totalEmployeesAssigned >= 8);
});

test('validateZoneInput blocks duplicate code/zoneNumber, bad email, and flags extra zone warning beyond 4', () => {
  const dupCode = validateZoneInput(
    { name: 'Test', code: 'zn-01', state: 'Tamil Nadu' },
    INITIAL_FOUR_ZONES
  );
  assert.equal(dupCode.valid, false);

  const dupId = validateZoneInput(
    { name: 'Test', code: 'ZN-99', zoneNumber: 'ENIL-ZID-02', state: 'Tamil Nadu' },
    INITIAL_FOUR_ZONES
  );
  assert.equal(dupId.valid, false);

  const badEmail = validateZoneInput(
    { name: 'Test', code: 'ZN-99', state: 'Tamil Nadu', contactEmail: 'invalid-email' },
    INITIAL_FOUR_ZONES
  );
  assert.equal(badEmail.valid, false);

  const extra = validateZoneInput(
    { name: 'Extra Zone', code: 'ZN-05', zoneNumber: 'ENIL-ZID-05', state: 'Kerala', contactEmail: 'extra@enilsolar.org' },
    INITIAL_FOUR_ZONES
  );
  assert.equal(extra.valid, true);
  assert.equal(extra.extraZoneWarning, true);
});

test('canDeactivateZone blocks zones with active dependencies and allows empty zones', () => {
  const emps = INITIAL_SUPER_ADMIN_STATE.employees || [];
  const north = INITIAL_FOUR_ZONES.find((z) => z.id === 'z-north')!;
  const blocked = canDeactivateZone(
    north,
    INITIAL_SUPER_ADMIN_STATE.districts,
    INITIAL_SUPER_ADMIN_STATE.schools,
    emps,
    SEED_ZONE_PROJECTS
  );
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.dependencies.length >= 2);
  assert.match(blocked.reason || '', /unresolved dependencies/i);

  const emptyZone: Zone = {
    id: 'z-empty',
    code: 'ZN-99',
    name: 'Temp Zone',
    state: 'TN',
    regionalManager: '',
    enabled: true,
  };
  const ok = canDeactivateZone(
    emptyZone,
    INITIAL_SUPER_ADMIN_STATE.districts,
    INITIAL_SUPER_ADMIN_STATE.schools,
    emps,
    SEED_ZONE_PROJECTS
  );
  assert.equal(ok.allowed, true);
  assert.equal(ok.dependencies.length, 0);
});

test('filterSortZones and all 8 CSV reports produce expected structures', () => {
  const emps = INITIAL_SUPER_ADMIN_STATE.employees || [];
  const metricsMap = new Map(
    INITIAL_FOUR_ZONES.map((z) => [
      z.id,
      computeZoneMetrics(
        z,
        INITIAL_SUPER_ADMIN_STATE.districts,
        INITIAL_SUPER_ADMIN_STATE.schools,
        emps,
        SEED_ZONE_PROJECTS
      ),
    ])
  );

  const unassigned = filterSortZones(INITIAL_FOUR_ZONES, metricsMap, { managerFilter: 'unassigned' });
  assert.equal(unassigned.length, 1);
  assert.equal(unassigned[0].code, 'ZN-04');

  const sortedByPlants = filterSortZones(INITIAL_FOUR_ZONES, metricsMap, { sortBy: 'plants', sortDir: 'desc' });
  assert.equal(sortedByPlants[0].code, 'ZN-01');

  const reportTypes = [
    'district_distribution',
    'school_distribution',
    'employee_distribution',
    'project_progress',
    'installation_commissioning',
    'maintenance_performance',
    'contractor_performance',
    'zone_comparison',
  ] as const;

  for (const rt of reportTypes) {
    const csv = buildZoneReportCsv(
      rt,
      INITIAL_FOUR_ZONES,
      INITIAL_SUPER_ADMIN_STATE.districts,
      INITIAL_SUPER_ADMIN_STATE.schools,
      emps,
      SEED_ZONE_PROJECTS,
      INITIAL_SUPER_ADMIN_STATE.departments,
      INITIAL_SUPER_ADMIN_STATE.designations
    );
    const lines = csv.split('\n');
    assert.ok(lines.length >= 2, `Expected header + data rows for report ${rt}`);
  }
});
