import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMediaFingerprint,
  detectDuplicateProof,
  evaluateSchoolGeofence,
  parseGpsString,
} from './proofLogic';
import type { ProofMediaItem } from './proofVault';

test('parseGpsString parses clean and labelled coordinate strings and rejects invalid input', () => {
  assert.deepEqual(parseGpsString('13.0213, 80.2231'), { lat: 13.0213, lng: 80.2231 });
  assert.deepEqual(parseGpsString('13.0067, 80.2206 (RW-CHN-01 Guindy)'), { lat: 13.0067, lng: 80.2206 });
  assert.equal(parseGpsString('not-a-coord'), null);
  assert.equal(parseGpsString('99.123, 80.223'), null);
});

test('evaluateSchoolGeofence verifies on-site pins, warns on mild drift, and requires override beyond 500m', () => {
  const exact = evaluateSchoolGeofence('13.0213, 80.2231', 'SCH-CHN-001', 'GHSS Saidapet', 'delivery-epod');
  assert.equal(exact.status, 'verified');
  assert.equal(exact.requiresOverrideReason, false);
  assert.equal(exact.distanceM, 0);

  // ~280m offset from Saidapet
  const drift = evaluateSchoolGeofence('13.0238, 80.2231', 'SCH-CHN-001', 'GHSS Saidapet', 'site-survey');
  assert.equal(drift.status, 'warning');
  assert.equal(drift.requiresOverrideReason, false);
  assert.ok((drift.distanceM || 0) > 150 && (drift.distanceM || 0) <= 500);

  // Coimbatore coordinates for a Chennai school (~420 km away)
  const far = evaluateSchoolGeofence('11.0168, 76.9558', 'SCH-CHN-001', 'GHSS Saidapet', 'delivery-epod');
  assert.equal(far.status, 'outside-geofence');
  assert.equal(far.requiresOverrideReason, true);
  assert.ok((far.distanceM || 0) > 100000);

  // Expense receipts are allowed off-site without school geofence lock
  const receipt = evaluateSchoolGeofence('11.0168, 76.9558', 'SCH-CHN-001', 'GHSS Saidapet', 'expense-receipt');
  assert.equal(receipt.status, 'verified');
  assert.equal(receipt.requiresOverrideReason, false);
});

test('detectDuplicateProof blocks duplicate expense receipts and flags cross-school recycled photos', () => {
  const existingReceipt: ProofMediaItem = {
    id: 'p-rcpt-1',
    category: 'expense-receipt',
    visibility: 'internal-finance',
    schoolCode: 'TRP-2026-0101',
    schoolName: 'Fuel Claim',
    title: 'IOCL Diesel Bill',
    notes: '',
    fileName: 'bill.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 42100,
    dataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(260),
    gpsCoords: '13.0067, 80.2206',
    capturedAt: '2026-12-29 10:00',
    uploadedBy: 'Murugan P',
    uploaderBadge: 'FL-01',
    syncStatus: 'synced',
    checksum: 'PRF-1111AAAA',
  };

  const dupReceipt = detectDuplicateProof(
    {
      dataUrl: existingReceipt.dataUrl,
      sizeBytes: existingReceipt.sizeBytes,
      fileName: 'bill-copy.jpg',
      category: 'expense-receipt',
      schoolCode: 'TRP-2026-0102',
    },
    [existingReceipt]
  );
  assert.equal(dupReceipt.isDuplicate, true);
  assert.equal(dupReceipt.severity, 'block');
  assert.match(dupReceipt.message || '', /Duplicate expense bill blocked/i);

  const existingSitePhoto: ProofMediaItem = {
    ...existingReceipt,
    id: 'p-site-1',
    category: 'installation-after',
    visibility: 'gov-shared',
    schoolCode: 'SCH-CHN-001',
    schoolName: 'GHSS Saidapet',
    checksum: 'PRF-2222BBBB',
  };

  const crossSchool = detectDuplicateProof(
    {
      dataUrl: existingSitePhoto.dataUrl,
      sizeBytes: existingSitePhoto.sizeBytes,
      fileName: 'same-photo.jpg',
      category: 'installation-after',
      schoolCode: 'SCH-CHN-004',
    },
    [existingSitePhoto]
  );
  assert.equal(crossSchool.isDuplicate, true);
  assert.equal(crossSchool.severity, 'warn');

  const uniqueFp = computeMediaFingerprint('data:image/jpeg;base64,UNIQUE123', 12345);
  assert.match(uniqueFp, /^FP-[0-9A-F]{8}$/);
});
