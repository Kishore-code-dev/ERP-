import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSchoolLifecycle, recommendBalancedOfficer } from './schoolLifecycleLogic';
import type { GovProject } from './types';
import { INITIAL_FIELD_ROSTER } from '../fleetPortal/logic';
import type { ProofMediaItem } from '../proof/proofVault';

const SAMPLE_PROJECT: GovProject = {
  id: 'gp-test-1',
  code: 'SOL-CHN-001',
  schoolId: 'SCH-CHN-001',
  schoolName: 'Govt. Higher Secondary School, Saidapet',
  district: 'Chennai',
  zone: 'Chennai & North Zone',
  buildingName: 'Main Block',
  plantName: '25 kW Rooftop',
  capacityKw: 25,
  installationStatus: 'In Progress',
  commissioningStatus: 'Pending',
  handoverStatus: 'Not Ready',
  acceptanceStatus: 'Not Ready',
  progressPct: 70,
  contractor: 'ENIL Solar EPC',
  subcontractor: 'Apex Solar Crew',
  internalCostINR: 1200000,
  startDate: '2026-10-01',
  targetDate: '2026-12-20', // past 2026-12-29 -> SLA Breached
  schoolAcknowledged: false,
  qaCleared: false,
  commissioningReportReady: false,
  completionReportReady: false,
  docsVerified: false,
  milestones: [{ label: 'Survey', status: 'done', date: '2026-10-05' }],
  statusHistory: [],
  evidenceLabel: 'Survey OK',
};

test('evaluateSchoolLifecycle computes SLA breach, missing requirements, and boosts score when signed ePOD proof is uploaded', () => {
  const before = evaluateSchoolLifecycle(SAMPLE_PROJECT, INITIAL_FIELD_ROSTER[0], [], '2026-12-29');
  assert.equal(before.slaRisk, 'SLA Breached');
  assert.equal(before.billingEligibility.deliveryEligible, false);
  assert.ok(before.missingRequirements.includes('Upload signed Delivery ePOD'));

  const signedEpod: ProofMediaItem = {
    id: 'p-1',
    category: 'delivery-epod',
    visibility: 'gov-shared',
    schoolCode: 'SCH-CHN-001',
    schoolName: 'GHSS Saidapet',
    title: 'Delivery ePOD',
    notes: 'Delivered 48 panels',
    fileName: 'epod.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 22000,
    dataUrl: 'data:image/jpeg;base64,AAA',
    signatureDataUrl: 'data:image/png;base64,BBB',
    signerName: 'Dr. Meenakshi',
    gpsCoords: '13.0213, 80.2231',
    capturedAt: '2026-12-29 10:00',
    uploadedBy: 'Murugan P',
    uploaderBadge: 'FL-01',
    syncStatus: 'synced',
    checksum: 'PRF-AAAA1111',
  };

  const after = evaluateSchoolLifecycle(SAMPLE_PROJECT, INITIAL_FIELD_ROSTER[0], [signedEpod], '2026-12-29');
  assert.ok(after.readinessScore > before.readinessScore);
  assert.equal(after.billingEligibility.deliveryEligible, true);
  assert.equal(after.missingRequirements.includes('Upload signed Delivery ePOD'), false);
});

test('recommendBalancedOfficer matches district and picks least-loaded non-driver active officer', () => {
  const roster = [
    { ...INITIAL_FIELD_ROSTER[0], assignedSchools: ['S1', 'S2', 'S3'] }, // Chennai, 3 schools
    { ...INITIAL_FIELD_ROSTER[1], assignedSchools: ['S1'] }, // Chennai, 1 school
    { ...INITIAL_FIELD_ROSTER[4], assignedSchools: [] }, // Fleet Driver -> excluded
  ];
  const picked = recommendBalancedOfficer({ district: 'Chennai', zone: 'Chennai & North Zone' }, roster);
  assert.equal(picked?.id, INITIAL_FIELD_ROSTER[1].id);
});
