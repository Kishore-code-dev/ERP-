import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDepartmentReportCsv,
  canDeleteDepartment,
  computeDepartmentDashboard,
  enrichDepartmentsList,
  filterSortPaginateDepartments,
  transferEmployeeDepartment,
  validateDepartmentInput,
} from './departmentLogic';
import { INITIAL_SUPER_ADMIN_STATE } from './seedData';

test('enrichDepartmentsList populates metadata and includes missing-head & inactive departments', () => {
  const depts = enrichDepartmentsList(INITIAL_SUPER_ADMIN_STATE.departments);
  assert.ok(depts.length >= 7);
  const dash = computeDepartmentDashboard(depts, INITIAL_SUPER_ADMIN_STATE.users);
  assert.equal(dash.total, depts.length);
  assert.ok(dash.inactive >= 1);
  assert.ok(dash.withoutHead >= 1);
  assert.equal(dash.totalEmployees, INITIAL_SUPER_ADMIN_STATE.users.length);
});

test('validateDepartmentInput blocks duplicate codes and circular parent-child hierarchy', () => {
  const depts = enrichDepartmentsList(INITIAL_SUPER_ADMIN_STATE.departments);
  const dup = validateDepartmentInput({ name: 'Dup IT', code: 'DEP-IT' }, depts);
  assert.equal(dup.valid, false);

  const selfParent = validateDepartmentInput({ name: 'IT', code: 'DEP-IT', parentDepartmentId: 'dep-it' }, depts, 'dep-it');
  assert.equal(selfParent.valid, false);

  // dep-qa reports to dep-eng; setting dep-eng parent to dep-qa must fail
  const cycle = validateDepartmentInput({ name: 'Eng', code: 'DEP-ENG', parentDepartmentId: 'dep-qa' }, depts, 'dep-eng');
  assert.equal(cycle.valid, false);

  const ok = validateDepartmentInput({ name: 'Compliance Desk', code: 'DEP-CMP', parentDepartmentId: 'dep-qa' }, depts);
  assert.equal(ok.valid, true);
});

test('canDeleteDepartment blocks deleting departments with users, children, or operational records', () => {
  const depts = enrichDepartmentsList(INITIAL_SUPER_ADMIN_STATE.departments);
  const ops = depts.find((d) => d.id === 'dep-ops')!;
  const resOps = canDeleteDepartment(ops, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE.designations, depts);
  assert.equal(resOps.allowed, false);
  assert.match(resOps.reason || '', /employee/i);

  const emptyDept = { id: 'dep-tmp', code: 'DEP-TMP', name: 'Temp', head: '', operationalRecordsCount: 0, enabled: false };
  const resTmp = canDeleteDepartment(emptyDept, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE.designations, [...depts, emptyDept]);
  assert.equal(resTmp.allowed, true);
});

test('transferEmployeeDepartment enforces reason and preserves role & permissions strictly', () => {
  const user = INITIAL_SUPER_ADMIN_STATE.users.find((u) => u.id === 'u-rm1')!;
  const noReason = transferEmployeeDepartment(user, 'dep-qa', 'x', 'Aishvarya S');
  assert.equal(noReason.allowed, false);

  const sameDept = transferEmployeeDepartment(user, user.departmentId, 'Reassign test', 'Aishvarya S');
  assert.equal(sameDept.allowed, false);

  const ok = transferEmployeeDepartment(user, 'dep-qa', 'Supporting commissioning rollout', 'Aishvarya S');
  assert.equal(ok.allowed, true);
  assert.equal(ok.updatedUser?.departmentId, 'dep-qa');
  assert.equal(ok.updatedUser?.roleId, user.roleId);
  assert.equal(ok.entry?.fromDepartmentId, 'dep-ops');
  assert.equal(ok.entry?.toDepartmentId, 'dep-qa');
});

test('filterSortPaginateDepartments and buildDepartmentReportCsv generate expected outputs', () => {
  const depts = enrichDepartmentsList(INITIAL_SUPER_ADMIN_STATE.departments);
  const page1 = filterSortPaginateDepartments(depts, INITIAL_SUPER_ADMIN_STATE.users, { page: 1, pageSize: 3, sortBy: 'code', sortDir: 'asc' });
  assert.equal(page1.rows.length, 3);
  assert.equal(page1.totalPages, Math.ceil(depts.length / 3));

  const missingHead = filterSortPaginateDepartments(depts, INITIAL_SUPER_ADMIN_STATE.users, { missingHeadOnly: true });
  assert.ok(missingHead.totalFiltered >= 1);

  const csv = buildDepartmentReportCsv('head_report', depts, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE.roles, INITIAL_SUPER_ADMIN_STATE.designations, []);
  assert.ok(csv.includes('Department Head'));
  assert.ok(csv.includes('UNASSIGNED'));
});
