import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_12_PERMISSION_ACTIONS,
  ENIL_22_ROLES_CATALOG,
  changeUserAccountStatus,
  computeEffectivePermission,
  computeUamDashboardMetrics,
  duplicateRole,
  migrateSuperAdminState,
  sortAndFilterUamUsers,
  transferUserOrgUnit,
  validateBulkUserCsv,
} from './uamLogic';
import { INITIAL_SUPER_ADMIN_STATE } from './seedData';

test('ENIL role catalog defines all 22 roles including future Maintenance Manager disabled', () => {
  assert.equal(ENIL_22_ROLES_CATALOG.length, 22);
  const maint = ENIL_22_ROLES_CATALOG.find((r) => r.code === 'MAINT_MANAGER');
  assert.ok(maint);
  assert.equal(maint.isFutureRole, true);
  assert.equal(maint.enabled, false);
});

test('ALL_12_PERMISSION_ACTIONS includes all 12 requested actions', () => {
  assert.equal(ALL_12_PERMISSION_ACTIONS.length, 12);
  for (const act of ['view', 'create', 'edit', 'delete', 'assign', 'submit', 'verify', 'approve', 'reject', 'export', 'download', 'configure']) {
    assert.ok(ALL_12_PERMISSION_ACTIONS.includes(act as any));
  }
});

test('validateBulkUserCsv validates duplicates, unknown/disabled roles, and dates', () => {
  const csv = [
    'empId,name,email,phone,roleCode,deptCode,zoneCode,distCode,expiry,status',
    'ENIL-901,Valid User,valid.user@enilsolar.org,+91 98400 00001,FIELD_TECH,DEP-OPS,ZN-01,DT-CHN,2027-12-31,pending',
    'ENIL-902,Dup User,karthik.s@enilsolar.org,+91 98400 00002,FIELD_TECH,DEP-OPS,ZN-01,DT-CHN,2027-12-31,pending',
    'ENIL-903,Disabled Role,future@enilsolar.org,+91 98400 00003,MAINT_MANAGER,DEP-OPS,ZN-01,DT-CHN,2027-12-31,pending',
    'ENIL-904,Bad Date,bad.date@enilsolar.org,+91 98400 00004,FIELD_TECH,DEP-OPS,ZN-01,DT-CHN,31-12-2027,pending',
  ].join('\n');

  const rows = validateBulkUserCsv(csv, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].valid, true);
  assert.equal(rows[1].valid, false);
  assert.ok(rows[1].errors.some((e) => /Duplicate/i.test(e)));
  assert.equal(rows[2].valid, false);
  assert.ok(rows[2].errors.some((e) => /disabled/i.test(e)));
  assert.equal(rows[3].valid, false);
  assert.ok(rows[3].errors.some((e) => /Invalid expiry/i.test(e)));
});

test('changeUserAccountStatus blocks self-deactivation and requires reason', () => {
  const admin = INITIAL_SUPER_ADMIN_STATE.users.find((u) => u.isCurrentAdmin)!;
  const selfRes = changeUserAccountStatus(admin, 'inactive', 'Testing block', 'Aishvarya S');
  assert.equal(selfRes.allowed, false);

  const regular = INITIAL_SUPER_ADMIN_STATE.users.find((u) => !u.isCurrentAdmin && u.status === 'active')!;
  const noReason = changeUserAccountStatus(regular, 'suspended', 'no', 'Aishvarya S');
  assert.equal(noReason.allowed, false);

  const ok = changeUserAccountStatus(regular, 'suspended', 'Repeated login policy breach', 'Aishvarya S');
  assert.equal(ok.allowed, true);
  assert.equal(ok.updated?.status, 'suspended');
  assert.equal(ok.updated?.statusHistory?.[0].reason, 'Repeated login policy breach');
});

test('computeEffectivePermission enforces policy blocks, restrictions, and expiry', () => {
  const saRole = ENIL_22_ROLES_CATALOG.find((r) => r.code === 'SUPER_ADMIN')!;
  const policyBlocked = computeEffectivePermission(
    saRole,
    [{ id: 'ov-1', module: 'payments', action: 'approve', grantType: 'additional', reason: 'Attempt bypass', grantedBy: 'A', grantedAt: '2026-12-28' }],
    'payments',
    'approve'
  );
  assert.equal(policyBlocked.allowed, false);
  assert.equal(policyBlocked.source, 'policy-blocked');

  const rmRole = ENIL_22_ROLES_CATALOG.find((r) => r.code === 'REGIONAL_MGR')!;
  const tempExpired = computeEffectivePermission(
    rmRole,
    [{ id: 'ov-2', module: 'installation_records', action: 'delete', grantType: 'temporary', expiresAt: '2026-01-01', reason: 'Cleanup', grantedBy: 'Admin', grantedAt: '2025-12-01' }],
    'installation_records',
    'delete',
    '2026-12-29'
  );
  assert.equal(tempExpired.allowed, false);

  const restricted = computeEffectivePermission(
    rmRole,
    [{ id: 'ov-3', module: 'installation_records', action: 'export', grantType: 'restricted', reason: 'Audit hold', grantedBy: 'Admin', grantedAt: '2026-12-28' }],
    'installation_records',
    'export',
    '2026-12-29'
  );
  assert.equal(restricted.allowed, false);
  assert.equal(restricted.source, 'restricted');
});

test('duplicateRole, transferUserOrgUnit, migrateSuperAdminState, and dashboard metrics work cleanly', () => {
  const rmRole = ENIL_22_ROLES_CATALOG.find((r) => r.code === 'REGIONAL_MGR')!;
  const dup = duplicateRole(rmRole, 'Assistant RM', 'ASST_RM', 'Aishvarya S');
  assert.equal(dup.isCustom, true);
  assert.equal(dup.code, 'ASST_RM');

  const user = INITIAL_SUPER_ADMIN_STATE.users[1];
  const transferred = transferUserOrgUnit(user, { zoneIds: ['z-south'], districtIds: ['dt-mdu'], schoolIds: ['sch-201'], projects: ['ENIL-TN-P1'] }, 'Reassigned to Madurai zone', 'Aishvarya S');
  assert.equal(transferred.allowed, true);
  assert.equal(transferred.updated?.orgHistory?.length, 1);

  const migrated = migrateSuperAdminState({ ...INITIAL_SUPER_ADMIN_STATE, roles: [rmRole] });
  assert.equal(migrated.roles.length, 22);

  const metrics = computeUamDashboardMetrics(INITIAL_SUPER_ADMIN_STATE);
  assert.equal(metrics.totalUsers, INITIAL_SUPER_ADMIN_STATE.users.length);
  assert.equal(metrics.totalRoles, 22);
  assert.equal(metrics.customRoles, 1);

  const sorted = sortAndFilterUamUsers(INITIAL_SUPER_ADMIN_STATE.users, { sortBy: 'empId', sortDir: 'asc' });
  assert.equal(sorted[0].empId, 'ENIL-001');
});
