import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DM_PERMISSIONS,
  buildDmReportCsv,
  canVerifyDistrictRecord,
  filterDmProjects,
} from './logic';
import { INITIAL_DM_STATE } from './seedData';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('filterDmProjects restricts to assigned district unless Super Admin grants accessOutsideDistrict', () => {
  const defaultVisible = filterDmProjects(INITIAL_DM_STATE.projects, DEFAULT_DM_PERMISSIONS);
  assert.equal(defaultVisible.length, 2);
  assert.ok(defaultVisible.every((p) => p.district === 'Madurai'));

  const expanded = filterDmProjects(INITIAL_DM_STATE.projects, {
    ...DEFAULT_DM_PERMISSIONS,
    additional: { ...DEFAULT_DM_PERMISSIONS.additional, accessOutsideDistrict: true },
  });
  assert.equal(expanded.length, 3);
});

test('canVerifyDistrictRecord blocks self-approval and Regional/Govt-locked records', () => {
  assert.equal(
    canVerifyDistrictRecord('K. Kaviyarasan', 'K. Kaviyarasan', 'Pending District', DEFAULT_DM_PERMISSIONS).allowed,
    false
  );
  assert.equal(
    canVerifyDistrictRecord('Suresh Menon', 'K. Kaviyarasan', 'RM Approved', DEFAULT_DM_PERMISSIONS).allowed,
    false
  );
  assert.equal(
    canVerifyDistrictRecord('Suresh Menon', 'K. Kaviyarasan', 'Govt Approved', DEFAULT_DM_PERMISSIONS).allowed,
    false
  );
  assert.equal(
    canVerifyDistrictRecord('Suresh Menon', 'K. Kaviyarasan', 'Pending District', DEFAULT_DM_PERMISSIONS).allowed,
    true
  );
});

test('buildDmReportCsv gates confidential financial columns', () => {
  const hidden = buildDmReportCsv(INITIAL_DM_STATE.projects.slice(0, 2), false);
  assert.ok(!hidden.includes('Budget INR'));
  const visible = buildDmReportCsv(INITIAL_DM_STATE.projects.slice(0, 2), true);
  assert.ok(visible.includes('Budget INR'));
});

test('unified login authenticates District Manager account and scopes to DM-01 only', () => {
  const res = authenticatePortalUser('district.mdu@enilsolar.org', 'District@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(canUserAccessPortal(res.user, 'district-manager'), true);
  assert.equal(canUserAccessPortal(res.user, 'regional-manager'), false);
  assert.equal(canUserAccessPortal(res.user, 'super-admin'), false);
});
