import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SM_PERMISSIONS,
  EMPTY_SM_STATE,
  acknowledgeHandoverSafely,
  buildSmReportCsv,
  canModifyTechnicalReading,
} from './logic';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';

test('EMPTY_SM_STATE has strictly zero default records or details anywhere', () => {
  assert.equal(EMPTY_SM_STATE.school.schoolName, '');
  assert.equal(EMPTY_SM_STATE.school.schoolId, '');
  assert.equal(EMPTY_SM_STATE.plant.plantName, '');
  assert.equal(EMPTY_SM_STATE.plant.capacityKw, '');
  assert.equal(EMPTY_SM_STATE.plant.iotConnected, false);
  assert.equal(EMPTY_SM_STATE.deliveries.length, 0);
  assert.equal(EMPTY_SM_STATE.complaints.length, 0);
  assert.equal(EMPTY_SM_STATE.maintenance.length, 0);
  assert.equal(EMPTY_SM_STATE.inspections.length, 0);
  assert.equal(EMPTY_SM_STATE.handovers.length, 0);
  assert.equal(EMPTY_SM_STATE.documents.length, 0);
  assert.equal(EMPTY_SM_STATE.notifications.length, 0);
  assert.equal(DEFAULT_SM_PERMISSIONS.assignedSchool, '');
});

test('canModifyTechnicalReading always blocks School Admin edits', () => {
  const res = canModifyTechnicalReading();
  assert.equal(res.allowed, false);
  assert.match(res.error, /cannot modify/i);
});

test('acknowledgeHandoverSafely never auto-grants government acceptance', () => {
  const updated = acknowledgeHandoverSafely('Pending Government Acceptance');
  assert.equal(updated.schoolStatus, 'Acknowledged');
  assert.equal(updated.govtAcceptanceStatus, 'Pending Government Acceptance');
});

test('buildSmReportCsv outputs truthful empty/disconnected values with zero fake readings', () => {
  const csv = buildSmReportCsv(EMPTY_SM_STATE);
  assert.ok(csv.includes('No IoT Device Connected'));
  assert.ok(csv.includes('"0"'));
});

test('unified login authenticates School Admin account and scopes to SM-01 only', () => {
  const res = authenticatePortalUser('school.admin@enilsolar.org', 'School@2026');
  assert.equal(res.ok, true);
  assert.ok(res.user);
  assert.equal(canUserAccessPortal(res.user, 'school-portal'), true);
  assert.equal(canUserAccessPortal(res.user, 'super-admin'), false);
});
