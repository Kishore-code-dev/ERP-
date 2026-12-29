import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GOV_PERMISSIONS,
  authenticateGovOfficial,
  buildProjectsCsv,
  canDecideStage,
  filterVisibleProjects,
} from './logic';
import { GovOfficialAccount, GovProject } from './types';

const sampleProjects: GovProject[] = [
  {
    id: 'p1', code: 'PRJ-1', schoolId: 'SCH-CHN-001', schoolName: 'Saidapet HSS',
    district: 'Chennai', zone: 'Chennai & North Zone', buildingName: 'Block A', plantName: 'SP-1',
    capacityKw: 45, installationStatus: 'Completed', commissioningStatus: 'Commissioned',
    handoverStatus: 'Pending Approval', acceptanceStatus: 'Not Ready', progressPct: 100,
    contractor: 'Apex Solar EPC', subcontractor: 'Madurai Steel', internalCostINR: 2450000,
    startDate: '2025-10-01', targetDate: '2026-01-15', schoolAcknowledged: true,
    qaCleared: true, commissioningReportReady: true, completionReportReady: true, docsVerified: true,
    milestones: [], statusHistory: [], evidenceLabel: '14 photos',
  },
  {
    id: 'p2', code: 'PRJ-2', schoolId: 'SCH-VZG-003', schoolName: 'ZPHS Seethammadhara',
    district: 'Visakhapatnam', zone: 'Coastal Andhra Zone', buildingName: 'East Block', plantName: 'SP-2',
    capacityKw: 50, installationStatus: 'In Progress', commissioningStatus: 'Pending',
    handoverStatus: 'Not Ready', acceptanceStatus: 'Not Ready', progressPct: 75,
    contractor: 'Coastal Renewables', subcontractor: 'Sri Sai Electrical', internalCostINR: 2900000,
    startDate: '2026-01-10', targetDate: '2026-04-30', schoolAcknowledged: false,
    qaCleared: false, commissioningReportReady: false, completionReportReady: false, docsVerified: false,
    milestones: [], statusHistory: [], evidenceLabel: '6 photos',
  },
];

test('filterVisibleProjects enforces assigned district/school scope unless Super Admin grants out-of-scope', () => {
  const scoped = filterVisibleProjects(sampleProjects, DEFAULT_GOV_PERMISSIONS);
  assert.equal(scoped.length, 1);
  assert.equal(scoped[0].district, 'Chennai');

  const unrestricted = filterVisibleProjects(sampleProjects, {
    ...DEFAULT_GOV_PERMISSIONS,
    additional: { ...DEFAULT_GOV_PERMISSIONS.additional, accessOutOfScopeProjects: true },
  });
  assert.equal(unrestricted.length, 2);
});

test('authenticateGovOfficial validates separate login credentials', () => {
  const acct: GovOfficialAccount = {
    id: 'g1', email: 'nodal.tn@gov.in', password: 'GovLogin@2026', name: 'R. Kavitha IAS',
    designation: 'Director', department: 'School Energy Dept', badgeId: 'GOV-101',
    assignedZones: ['Chennai & North Zone'], assignedDistricts: ['Chennai'],
    language: 'en', notificationsEnabled: { inspections: true, handovers: true, acceptance: true, delays: true },
  };
  assert.equal(authenticateGovOfficial(acct, 'nodal.tn@gov.in', 'GovLogin@2026').ok, true);
  assert.equal(authenticateGovOfficial(acct, 'nodal.tn@gov.in', 'wrong').ok, false);
});

test('canDecideStage enforces approve permission, lock, and anti-self-approval', () => {
  assert.equal(canDecideStage(sampleProjects[0], 'handover', 'R. Kavitha IAS', 'Approved', DEFAULT_GOV_PERMISSIONS).allowed, true);
  assert.equal(canDecideStage(sampleProjects[0], 'handover', 'Apex Solar EPC', 'Approved', DEFAULT_GOV_PERMISSIONS).allowed, false);
  assert.equal(canDecideStage(sampleProjects[0], 'handover', 'R. Kavitha IAS', 'Approved', {
    ...DEFAULT_GOV_PERMISSIONS,
    actions: { ...DEFAULT_GOV_PERMISSIONS.actions, approve: false },
  }).allowed, false);
});

test('buildProjectsCsv hides internal cost unless Super Admin grants viewInternalCosts', () => {
  const restricted = buildProjectsCsv(sampleProjects, false);
  assert.equal(restricted.includes('Internal Cost'), false);
  const allowed = buildProjectsCsv(sampleProjects, true);
  assert.equal(allowed.includes('Internal Cost'), true);
});
