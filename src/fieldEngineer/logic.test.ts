import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_FE_PERMISSIONS,
  EMPTY_FE_STATE,
  canApproveFeSubmission,
  canEditSubmittedSurvey,
  canModifyIotReading,
  filterVisibleAssignments,
} from './logic';
import { FeAssignment } from './types';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('EMPTY_FE_STATE has strictly zero default records or simulated IoT readings', () => {
  assert.equal(EMPTY_FE_STATE.assignments.length, 0);
  assert.equal(EMPTY_FE_STATE.surveys.length, 0);
  assert.equal(EMPTY_FE_STATE.feasibilities.length, 0);
  assert.equal(EMPTY_FE_STATE.installations.length, 0);
  assert.equal(EMPTY_FE_STATE.inspections.length, 0);
  assert.equal(EMPTY_FE_STATE.commissionings.length, 0);
  assert.equal(EMPTY_FE_STATE.equipment.length, 0);
  assert.equal(EMPTY_FE_STATE.iotReadings.length, 0);
  assert.equal(EMPTY_FE_STATE.maintenance.length, 0);
  assert.equal(EMPTY_FE_STATE.materialRequests.length, 0);
  assert.equal(EMPTY_FE_STATE.visits.length, 0);
  assert.equal(EMPTY_FE_STATE.documents.length, 0);
  assert.equal(EMPTY_FE_STATE.auditTrail.length, 0);
  assert.equal(EMPTY_FE_STATE.profile.fullName, '');
});

test('filterVisibleAssignments enforces assigned project scope unless accessAdditionalProjects is granted', () => {
  const rows: FeAssignment[] = [
    { id: '1', projectCode: 'PRJ-A', projectName: 'Site A', schoolName: 'S1', district: 'D1', location: '', siteContact: '', contractor: '', subcontractor: '', schedule: '', specs: '', priority: 'Medium', deadline: '', status: 'Assigned' },
    { id: '2', projectCode: 'PRJ-B', projectName: 'Site B', schoolName: 'S2', district: 'D2', location: '', siteContact: '', contractor: '', subcontractor: '', schedule: '', specs: '', priority: 'Medium', deadline: '', status: 'Assigned' },
  ];
  const scoped = {
    ...DEFAULT_FE_PERMISSIONS,
    assignedProjects: ['PRJ-A'],
    additional: { ...DEFAULT_FE_PERMISSIONS.additional, accessAdditionalProjects: false },
  };
  assert.deepEqual(filterVisibleAssignments(rows, scoped).map((r) => r.projectCode), ['PRJ-A']);

  const wide = {
    ...scoped,
    additional: { ...scoped.additional, accessAdditionalProjects: true },
  };
  assert.equal(filterVisibleAssignments(rows, wide).length, 2);
});

test('canModifyIotReading always blocks Field Engineer edits', () => {
  assert.equal(canModifyIotReading().allowed, false);
});

test('canEditSubmittedSurvey protects submitted and finalized surveys', () => {
  assert.equal(canEditSubmittedSurvey('Draft', DEFAULT_FE_PERMISSIONS).allowed, true);
  assert.equal(canEditSubmittedSurvey('Submitted', DEFAULT_FE_PERMISSIONS).allowed, false);
  assert.equal(canEditSubmittedSurvey('Approved', {
    ...DEFAULT_FE_PERMISSIONS,
    additional: { ...DEFAULT_FE_PERMISSIONS.additional, modifySubmittedSurveys: true },
  }).allowed, false);
  assert.equal(canEditSubmittedSurvey('Submitted', {
    ...DEFAULT_FE_PERMISSIONS,
    additional: { ...DEFAULT_FE_PERMISSIONS.additional, modifySubmittedSurveys: true },
  }).allowed, true);
});

test('canApproveFeSubmission enforces anti-self-approval, permissions, and history lock', () => {
  const perms = {
    ...DEFAULT_FE_PERMISSIONS,
    actions: { ...DEFAULT_FE_PERMISSIONS.actions, approve: true },
    additional: { ...DEFAULT_FE_PERMISSIONS.additional, approveCommissioningReports: true },
  };
  assert.equal(canApproveFeSubmission({ status: 'Submitted', createdBy: 'Eng A' }, 'Eng A', 'approveCommissioningReports', perms).allowed, false);
  assert.equal(canApproveFeSubmission({ status: 'Submitted', createdBy: 'Eng A' }, 'Lead B', 'approveCommissioningReports', perms).allowed, true);
  assert.equal(canApproveFeSubmission({ status: 'Approved', createdBy: 'Eng A' }, 'Lead B', 'approveCommissioningReports', perms).allowed, false);
  assert.equal(canApproveFeSubmission({ status: 'Submitted', createdBy: 'Eng A' }, 'Lead B', 'approveSurveySubmissions', perms).allowed, false);
});

test('unified login authenticates Field Engineer account and scopes to FE-01 only', () => {
  const res = authenticatePortalUser('field.eng@enilsolar.org', 'Field@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(res.user!.badge, 'FE-01');
  assert.equal(canUserAccessPortal(res.user!, 'field-engineer'), true);
  assert.equal(canUserAccessPortal(res.user!, 'super-admin'), false);
  assert.equal(canUserAccessPortal(res.user!, 'warehouse-portal'), false);
});
