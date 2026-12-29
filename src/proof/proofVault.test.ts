import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ProofMediaItem,
  buildProofChecksum,
  defaultVisibilityForCategory,
  filterProofForRole,
  filterProofForSchool,
  syncOfflineProofItems,
  validateUploadFile,
} from './proofVault';

const sampleProof = (overrides: Partial<ProofMediaItem>): ProofMediaItem => ({
  id: 'prf-1',
  category: 'delivery-epod',
  visibility: 'gov-shared',
  schoolCode: 'SCH-CHN-001',
  schoolName: 'GHSS Saidapet',
  title: 'Solar Panel Delivery ePOD',
  notes: '92 panels received intact',
  fileName: 'epod-saidapet.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 120_000,
  dataUrl: 'data:image/jpeg;base64,AAA',
  gpsCoords: '13.0213, 80.2231',
  capturedAt: '2026-12-29 10:15',
  uploadedBy: 'S. Karthikeyan',
  uploaderBadge: 'FL-01',
  syncStatus: 'synced',
  checksum: 'PRF-12345678',
  ...overrides,
});

test('validateUploadFile allows valid JPG/PNG/WebP/PDF and blocks HTML/SVG/executables and oversized files (O.20)', () => {
  assert.equal(validateUploadFile({ name: 'site-roof.jpg', type: 'image/jpeg', size: 400_000 }).valid, true);
  assert.equal(validateUploadFile({ name: 'challan.pdf', type: 'application/pdf', size: 900_000 }).valid, true);

  assert.equal(validateUploadFile({ name: 'payload.svg', type: 'image/svg+xml', size: 1200 }).valid, false);
  assert.equal(validateUploadFile({ name: 'script.html', type: 'text/html', size: 500 }).valid, false);
  assert.equal(validateUploadFile({ name: 'huge.png', type: 'image/png', size: 12 * 1024 * 1024 }).valid, false);
});

test('filterProofForRole blocks internal-finance expense receipts from Government Authority GA-01 and School Admin SM-01', () => {
  const items = [
    sampleProof({ id: 'p-epod', category: 'delivery-epod', visibility: defaultVisibilityForCategory('delivery-epod') }),
    sampleProof({
      id: 'p-fuel',
      category: 'expense-receipt',
      visibility: defaultVisibilityForCategory('expense-receipt'),
      title: 'Diesel Fuel Receipt',
    }),
  ];

  const govVisible = filterProofForRole(items, 'GA-01');
  const schoolVisible = filterProofForRole(items, 'SM-01');
  const fleetVisible = filterProofForRole(items, 'FL-01');

  assert.equal(govVisible.length, 1);
  assert.equal(govVisible[0].id, 'p-epod');
  assert.equal(schoolVisible.length, 1);
  assert.equal(fleetVisible.length, 2);
});

test('filterProofForSchool matches GHSS Saidapet proof to Govt. Higher Secondary School, Saidapet dossier row', () => {
  const items = [
    sampleProof({ id: 'p1', schoolName: 'GHSS Saidapet', schoolCode: 'SCH-CHN-001' }),
    sampleProof({ id: 'p2', schoolName: 'GHSS Velachery', schoolCode: 'SCH-CHN-009' }),
  ];

  const matched = filterProofForSchool(items, 'Govt. Higher Secondary School, Saidapet');
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, 'p1');
});

test('syncOfflineProofItems marks queued offline proof items as synced and generates deterministic checksums', () => {
  const items = [
    sampleProof({ id: 'p-off', syncStatus: 'queued-offline' }),
    sampleProof({ id: 'p-on', syncStatus: 'synced' }),
  ];
  const { updated, syncedCount } = syncOfflineProofItems(items);
  assert.equal(syncedCount, 1);
  assert.equal(updated.every((i) => i.syncStatus === 'synced'), true);

  const hash1 = buildProofChecksum(['SCH-CHN-001', 'epod.jpg', '13.0213']);
  const hash2 = buildProofChecksum(['SCH-CHN-001', 'epod.jpg', '13.0213']);
  assert.equal(hash1, hash2);
  assert.ok(hash1.startsWith('PRF-'));
});
