import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MC_PERMISSIONS,
  buildMcReportCsv,
  canApproveSubcontractorSubmission,
  filterMcProjects,
} from './logic';
import { authenticatePortalUser, canUserAccessPortal } from '../auth/portalAuth';
import { McProject, McSubcontractor } from './types';

test('unified portal authentication works for all roles and enforces portal scope', () => {
  const admin = authenticatePortalUser('aishvarya.satheeshkumar@gmail.com', 'Admin@2026');
  assert.equal(admin.ok, true);
  assert.equal(canUserAccessPortal(admin.user!, 'super-admin'), true);
  assert.equal(canUserAccessPortal(admin.user!, 'gov-authority'), true);
  assert.equal(canUserAccessPortal(admin.user!, 'main-contractor'), true);

  const mc = authenticatePortalUser('ops@apexsolarepc.com', 'Contractor@2026');
  assert.equal(mc.ok, true);
  assert.equal(canUserAccessPortal(mc.user!, 'main-contractor'), true);
  assert.equal(canUserAccessPortal(mc.user!, 'super-admin'), false);

  assert.equal(authenticatePortalUser('ops@apexsolarepc.com', 'bad').ok, false);
});

test('filterMcProjects respects assigned project scope unless Super Admin grants out-of-scope', () => {
  const projects: McProject[] = [
    {
      id: '1', code: 'SOL-CHN-001', schoolName: 'Saidapet', district: 'Chennai', zone: 'North',
      latLng: '13.02,80.22', building: 'A', capacityKw: 45, status: 'Awaiting Approval',
      progressPct: 100, deadline: '2026-01-20', siteReady: true, accessNotes: 'OK',
      surveyStatus: 'Done', contractValueINR: 2450000, govtApproved: false,
      stages: { structure: 100, panels: 100, inverter: 100, wiring: 100 }, dependencies: 'None',
    },
    {
      id: '2', code: 'SOL-VZG-003', schoolName: 'Vizag', district: 'Vizag', zone: 'AP',
      latLng: '17.7,83.3', building: 'East', capacityKw: 50, status: 'Active',
      progressPct: 60, deadline: '2026-05-15', siteReady: true, accessNotes: 'OK',
      surveyStatus: 'Done', contractValueINR: 2890000, govtApproved: false,
      stages: { structure: 100, panels: 60, inverter: 20, wiring: 10 }, dependencies: 'None',
    },
  ];
  assert.equal(filterMcProjects(projects, DEFAULT_MC_PERMISSIONS).length, 1);
  assert.equal(
    filterMcProjects(projects, {
      ...DEFAULT_MC_PERMISSIONS,
      additional: { ...DEFAULT_MC_PERMISSIONS.additional, accessOutOfScopeAreas: true },
    }).length,
    2
  );
  assert.equal(buildMcReportCsv(projects, false).includes('Contract Value'), false);
  assert.equal(buildMcReportCsv(projects, true).includes('Contract Value'), true);
});

test('canApproveSubcontractorSubmission blocks self-approval and already-decided records', () => {
  const sub: McSubcontractor = {
    id: 's1', name: 'Madurai Steel', specialty: 'Structures', teamSize: 8,
    assignedProjects: ['SOL-CHN-001'], allocatedTask: 'Mounting', progressPct: 100,
    rating: 4.6, submissionStatus: 'Pending Review', submittedBy: 'Suresh Menon', evidenceNote: '12 photos',
  };
  assert.equal(canApproveSubcontractorSubmission(sub, 'Suresh Menon', DEFAULT_MC_PERMISSIONS).allowed, false);
  assert.equal(canApproveSubcontractorSubmission({ ...sub, submittedBy: 'Site Lead' }, 'Suresh Menon', DEFAULT_MC_PERMISSIONS).allowed, true);
  assert.equal(canApproveSubcontractorSubmission({ ...sub, submissionStatus: 'Approved' }, 'Other', DEFAULT_MC_PERMISSIONS).allowed, false);
});
