import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assignEmployeeDesignation,
  buildDesignationHierarchyTree,
  buildDesignationReportCsv,
  canDeleteDesignation,
  computeDesignationDashboard,
  enrichDesignationsList,
  filterSortPaginateDesignations,
  validateDesignationInput,
} from './designationLogic';
import { INITIAL_SUPER_ADMIN_STATE } from './seedData';

test('enrichDesignationsList adds hierarchy, unassigned, and inactive designations and dashboard KPIs match', () => {
  const enriched = enrichDesignationsList([
    { id: 'dg-sa', code: 'DES-01', name: 'Super Administrator', level: 'L1 - System', departmentId: 'dep-it' },
    { id: 'dg-rm', code: 'DES-02', name: 'Regional Manager', level: 'L2 - Zone', departmentId: 'dep-ops' },
    { id: 'dg-dm', code: 'DES-03', name: 'District Manager', level: 'L3 - District', departmentId: 'dep-ops' },
    { id: 'dg-ce', code: 'DES-04', name: 'Authorised Commissioning Engineer', level: 'L3 - Technical', departmentId: 'dep-qa' },
    { id: 'dg-fc', code: 'DES-05', name: 'Finance Controller', level: 'L2 - Finance', departmentId: 'dep-fin' },
    { id: 'dg-se', code: 'DES-06', name: 'Field Maintenance Engineer', level: 'L4 - Field', departmentId: 'dep-ops' },
  ]);
  assert.equal(enriched.length, 10);
  const kpis = computeDesignationDashboard(enriched, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE.departments);
  assert.equal(kpis.total, 10);
  assert.equal(kpis.active, 9);
  assert.equal(kpis.inactive, 1);
  assert.ok(kpis.unassignedDesignations >= 3);
  assert.ok(kpis.byDepartment.length >= 4);
});

test('validateDesignationInput blocks duplicate codes, self-reporting, and circular chains', () => {
  const list = enrichDesignationsList(INITIAL_SUPER_ADMIN_STATE.designations);
  assert.equal(
    validateDesignationInput({ name: 'Dup Test', code: 'des-01', departmentId: 'dep-it' }, list).valid,
    false
  );
  assert.equal(
    validateDesignationInput({ name: 'Self', code: 'DES-99', departmentId: 'dep-it', reportingDesignationId: 'dg-pm' }, list, 'dg-pm').valid,
    false
  );
  // dg-se reports to dg-pe -> dg-pm -> dg-dm -> dg-rm -> dg-ceo
  assert.equal(
    validateDesignationInput({ name: 'CEO', code: 'DES-00', departmentId: 'dep-it', reportingDesignationId: 'dg-se' }, list, 'dg-ceo').valid,
    false
  );
  assert.equal(
    validateDesignationInput({ name: 'Solar Analyst', code: 'DES-11', departmentId: 'dep-eng', reportingDesignationId: 'dg-pm' }, list).valid,
    true
  );
});

test('canDeleteDesignation protects assigned, parent, and historical designations but allows unreferenced inactive', () => {
  const list = enrichDesignationsList(INITIAL_SUPER_ADMIN_STATE.designations);
  const users = INITIAL_SUPER_ADMIN_STATE.users;
  const rm = list.find((d) => d.id === 'dg-rm')!;
  const ceo = list.find((d) => d.id === 'dg-ceo')!;
  const pm = list.find((d) => d.id === 'dg-pm')!;
  const legacy = list.find((d) => d.id === 'dg-leg')!;

  assert.equal(canDeleteDesignation(rm, users, list).allowed, false); // employees assigned + child
  assert.equal(canDeleteDesignation(ceo, users, list).allowed, false); // children report to it
  assert.equal(canDeleteDesignation(pm, users, list).allowed, false); // historical records / child
  assert.equal(canDeleteDesignation(legacy, users, list).allowed, true); // 0 users, 0 children, 0 historical
});

test('assignEmployeeDesignation enforces reason, records history, and never changes roleId or overrides', () => {
  const user = {
    ...INITIAL_SUPER_ADMIN_STATE.users.find((u) => u.id === 'u-rm1')!,
    permissionOverrides: [{
      id: 'ov-1',
      module: 'organisation',
      action: 'export' as const,
      grantType: 'additional' as const,
      reason: 'Approved audit export',
      grantedBy: 'Aishvarya S',
      grantedAt: '2026-12-01',
    }],
  };

  assert.equal(assignEmployeeDesignation(user, 'dg-pm', 'Promotion', 'No', 'Aishvarya S').allowed, false);
  const ok = assignEmployeeDesignation(user, 'dg-pm', 'Promotion', 'Assigned regional package leadership', 'Aishvarya S');
  assert.equal(ok.allowed, true);
  assert.equal(ok.updatedUser?.designationId, 'dg-pm');
  assert.equal(ok.updatedUser?.roleId, user.roleId);
  assert.deepEqual(ok.updatedUser?.permissionOverrides, user.permissionOverrides);
  assert.equal(ok.entry?.changeType, 'Promotion');
  assert.equal(ok.entry?.fromDesignationId, 'dg-rm');
  assert.equal(ok.entry?.toDesignationId, 'dg-pm');
});

test('buildDesignationHierarchyTree builds expected CEO -> RM -> DM -> PM -> PE -> Field chain', () => {
  const list = enrichDesignationsList(INITIAL_SUPER_ADMIN_STATE.designations);
  const tree = buildDesignationHierarchyTree(list, INITIAL_SUPER_ADMIN_STATE.users);
  assert.equal(tree.length, 1);
  assert.equal(tree[0].designation.id, 'dg-ceo');
  const rm = tree[0].children.find((n) => n.designation.id === 'dg-rm');
  const dm = rm?.children.find((n) => n.designation.id === 'dg-dm');
  const pm = dm?.children.find((n) => n.designation.id === 'dg-pm');
  const pe = pm?.children.find((n) => n.designation.id === 'dg-pe');
  const fe = pe?.children.find((n) => n.designation.id === 'dg-se');
  assert.ok(fe, 'Expected Field Maintenance Engineer nested under CEO -> RM -> DM -> PM -> PE');
});

test('filterSortPaginateDesignations and all 6 CSV reports produce expected outputs', () => {
  const list = enrichDesignationsList(INITIAL_SUPER_ADMIN_STATE.designations);
  const paged = filterSortPaginateDesignations(list, INITIAL_SUPER_ADMIN_STATE.users, INITIAL_SUPER_ADMIN_STATE.departments, {
    status: 'inactive',
    pageSize: 5,
  });
  assert.equal(paged.totalFiltered, 1);
  assert.equal(paged.rows[0].code, 'DES-09');

  const reports = [
    'dept_distribution',
    'employee_count',
    'reporting_hierarchy',
    'status_report',
    'employee_history',
    'role_mapping',
  ] as const;

  for (const r of reports) {
    const csv = buildDesignationReportCsv(
      r,
      list,
      INITIAL_SUPER_ADMIN_STATE.users,
      INITIAL_SUPER_ADMIN_STATE.departments,
      INITIAL_SUPER_ADMIN_STATE.roles,
      INITIAL_SUPER_ADMIN_STATE.designationHistory || []
    );
    assert.ok(csv.includes(','), `CSV report ${r} should contain header columns`);
  }
});
