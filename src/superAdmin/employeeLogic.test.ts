import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_EMPLOYEES,
  buildEmployeeHierarchyTree,
  buildEmployeeReportCsv,
  changeEmployeeStatus,
  computeEmployeeDashboard,
  filterSortPaginateEmployees,
  generateNextEmployeeId,
  linkEmployeeToUserAccount,
  validateBulkEmployeeCsv,
  validateEmployeeInput,
} from './employeeLogic';
import { INITIAL_SUPER_ADMIN_STATE } from './seedData';

test('computeEmployeeDashboard matches seeded statuses, newly registered, and without-manager counts', () => {
  const kpis = computeEmployeeDashboard(
    SEED_EMPLOYEES,
    INITIAL_SUPER_ADMIN_STATE.departments,
    INITIAL_SUPER_ADMIN_STATE.designations,
    INITIAL_SUPER_ADMIN_STATE.zones,
    INITIAL_SUPER_ADMIN_STATE.districts
  );
  assert.equal(kpis.total, 10);
  assert.equal(kpis.active, 6);
  assert.equal(kpis.inactive, 1);
  assert.equal(kpis.onLeave, 1);
  assert.equal(kpis.suspended, 1);
  assert.equal(kpis.resignedOrTerminated, 1);
  assert.equal(kpis.newlyRegistered, 3);
  assert.equal(kpis.withoutManager, 1);
  assert.equal(kpis.unlinkedAccounts, 3);
});

test('generateNextEmployeeId and validateEmployeeInput catch duplicates and circular manager loops', () => {
  assert.equal(generateNextEmployeeId(SEED_EMPLOYEES), 'ENIL-090');
  assert.equal(
    validateEmployeeInput(
      { empId: 'ENIL-001', fullName: 'Dup', email: 'dup@enilsolar.org', phone: '999', departmentId: 'dep-it', designationId: 'dg-sa' },
      SEED_EMPLOYEES
    ).valid,
    false
  );
  // emp-1 -> emp-2 -> emp-5 (cannot set emp-1 manager to emp-5)
  assert.equal(
    validateEmployeeInput(
      { empId: 'ENIL-001', fullName: 'Aishvarya S', email: 'aishvarya.satheeshkumar@gmail.com', phone: '+91 98401 11220', departmentId: 'dep-it', designationId: 'dg-sa', reportingManagerId: 'emp-5' },
      SEED_EMPLOYEES,
      'emp-1'
    ).valid,
    false
  );
  assert.equal(
    validateEmployeeInput(
      { empId: 'ENIL-090', fullName: 'Arjun Nair', email: 'arjun.nair@enilsolar.org', phone: '+91 90000 12345', departmentId: 'dep-ops', designationId: 'dg-se', reportingManagerId: 'emp-2' },
      SEED_EMPLOYEES
    ).valid,
    true
  );
});

test('changeEmployeeStatus requires reason/date and preserves historical records & documents', () => {
  const emp = SEED_EMPLOYEES.find((e) => e.id === 'emp-2')!;
  assert.equal(changeEmployeeStatus(emp, 'Resigned', 'No', '2026-12-29', 'Aishvarya S').allowed, false);
  const ok = changeEmployeeStatus(emp, 'On Leave', 'Annual family medical leave', '2026-12-30', 'Aishvarya S');
  assert.equal(ok.allowed, true);
  assert.equal(ok.updated?.status, 'On Leave');
  assert.equal(ok.updated?.historicalRecordsCount, emp.historicalRecordsCount);
  assert.equal(ok.updated?.documents.length, emp.documents.length);
  assert.equal(ok.updated?.linkedUserId, emp.linkedUserId);
});

test('linkEmployeeToUserAccount keeps employee records separate and logs association history', () => {
  const emp = SEED_EMPLOYEES.find((e) => e.id === 'emp-8')!;
  assert.equal(emp.linkedUserId, undefined);
  const user = INITIAL_SUPER_ADMIN_STATE.users[0];
  const linked = linkEmployeeToUserAccount(emp, user, 'Aishvarya S');
  assert.equal(linked.linkedUserId, user.id);
  assert.equal(linked.accountAssociationHistory.length, 1);
  const unlinked = linkEmployeeToUserAccount(linked, null, 'Aishvarya S');
  assert.equal(unlinked.linkedUserId, undefined);
  assert.equal(unlinked.accountAssociationHistory.length, 2);
});

test('validateBulkEmployeeCsv flags invalid dept/designation/duplicates and accepts valid rows', () => {
  const csv = [
    'FullName,Email,Phone,DeptCode,DesigCode,Location,JoiningDate,Status',
    'Divya R,divya.r@enilsolar.org,+91 90001 00001,DEP-OPS,DES-06,Madurai,2026-12-29,Active',
    'Bad Email,notanemail,+91 90001 00002,DEP-BAD,DES-99,Chennai,2026-12-29,Active',
    'Dup Emp,karthik.s@enilsolar.org,+91 90001 00003,DEP-OPS,DES-02,Chennai,2026-12-29,Active',
  ].join('\n');
  const preview = validateBulkEmployeeCsv(csv, SEED_EMPLOYEES, INITIAL_SUPER_ADMIN_STATE.departments, INITIAL_SUPER_ADMIN_STATE.designations);
  assert.equal(preview.length, 3);
  assert.equal(preview[0].valid, true);
  assert.equal(preview[1].valid, false);
  assert.equal(preview[2].valid, false);
});

test('buildEmployeeHierarchyTree computes direct and indirect reports safely', () => {
  const tree = buildEmployeeHierarchyTree(SEED_EMPLOYEES);
  const aish = tree.find((n) => n.employee.id === 'emp-1')!;
  assert.equal(aish.directCount, 3); // emp-2, emp-3, emp-4
  assert.equal(aish.indirectCount, 3); // emp-5, emp-6, emp-7 under emp-2
});

test('filterSortPaginateEmployees and all 9 CSV reports work accurately', () => {
  const paged = filterSortPaginateEmployees(SEED_EMPLOYEES, { status: 'On Leave' });
  assert.equal(paged.totalFiltered, 1);
  assert.equal(paged.rows[0].empId, 'ENIL-048');

  const reports = [
    'directory',
    'by_department',
    'by_designation',
    'by_region_district',
    'active_inactive',
    'new_employees',
    'transfer_history',
    'employment_status',
    'reporting_hierarchy',
  ] as const;

  for (const r of reports) {
    const csv = buildEmployeeReportCsv(
      r,
      SEED_EMPLOYEES,
      INITIAL_SUPER_ADMIN_STATE.users,
      INITIAL_SUPER_ADMIN_STATE.departments,
      INITIAL_SUPER_ADMIN_STATE.designations,
      INITIAL_SUPER_ADMIN_STATE.zones,
      INITIAL_SUPER_ADMIN_STATE.districts
    );
    assert.ok(csv.includes(','), `Expected valid CSV output for ${r}`);
  }
});
