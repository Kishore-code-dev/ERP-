import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRIVACY_CONFIG,
  PRIVACY_DOMAINS,
  ROLE_BADGE_ORDER,
  buildPrivacyMatrixCsv,
  getEffectiveAccess,
  getRolePrivacyProfile,
  maskCurrencyINR,
  maskLicenseNumber,
  maskPhoneNumber,
} from './dataPrivacyPolicy';

test('Government Authority GA-01 is strictly blocked from internal contractor costs, vendor pricing, and staff expense claims by default', () => {
  const costAccess = getEffectiveAccess('GA-01', 'contract_margins', DEFAULT_PRIVACY_CONFIG);
  const vendorAccess = getEffectiveAccess('GA-01', 'supplier_pricing', DEFAULT_PRIVACY_CONFIG);
  const claimAccess = getEffectiveAccess('GA-01', 'expense_claims', DEFAULT_PRIVACY_CONFIG);
  const handoverAccess = getEffectiveAccess('GA-01', 'gov_handover_signoff', DEFAULT_PRIVACY_CONFIG);

  assert.equal(costAccess.level, 'DENIED');
  assert.equal(vendorAccess.level, 'DENIED');
  assert.equal(claimAccess.level, 'DENIED');
  assert.equal(handoverAccess.level, 'FULL');
});

test('Subcontractor SC-01 is isolated from primary government contract values and peer subcontractors', () => {
  const primaryContract = getEffectiveAccess('SC-01', 'contract_margins', DEFAULT_PRIVACY_CONFIG);
  const peerAccess = getEffectiveAccess('SC-01', 'peer_contractors', DEFAULT_PRIVACY_CONFIG);
  const ownSites = getEffectiveAccess('SC-01', 'cross_geo_schools', DEFAULT_PRIVACY_CONFIG);

  assert.equal(primaryContract.level, 'DENIED');
  assert.equal(peerAccess.level, 'DENIED');
  assert.equal(ownSites.level, 'SCOPED');
});

test('Super Admin SA-00 retains Package O security & DPDP ownership while remaining locked out of government handover sign-off', () => {
  const dpdp = getEffectiveAccess('SA-00', 'security_audit_dpdp', DEFAULT_PRIVACY_CONFIG);
  const handover = getEffectiveAccess('SA-00', 'gov_handover_signoff', DEFAULT_PRIVACY_CONFIG);
  const techEdit = getEffectiveAccess('SA-00', 'tech_readings_edit', DEFAULT_PRIVACY_CONFIG);

  assert.equal(dpdp.level, 'FULL');
  assert.equal(handover.level, 'DENIED');
  assert.equal(techEdit.level, 'DENIED');
});

test('School Admin SM-01 and Field Engineer FE-01 cannot view commercial pricing or financial margins', () => {
  for (const badge of ['SM-01', 'FE-01', 'FL-01'] as const) {
    assert.equal(getEffectiveAccess(badge, 'contract_margins', DEFAULT_PRIVACY_CONFIG).level, 'DENIED');
    assert.equal(getEffectiveAccess(badge, 'supplier_pricing', DEFAULT_PRIVACY_CONFIG).level, 'DENIED');
  }
  assert.equal(getEffectiveAccess('SM-01', 'tech_readings_edit', DEFAULT_PRIVACY_CONFIG).level, 'DENIED');
  assert.equal(getEffectiveAccess('FE-01', 'tech_readings_edit', DEFAULT_PRIVACY_CONFIG).level, 'SCOPED');
});

test('DPDP PII masking helpers redact personal phone, driver licence, and restricted INR values cleanly', () => {
  assert.equal(maskPhoneNumber('+91 98401 22311', true), '+91 98••• ••311');
  assert.equal(maskPhoneNumber('+91 98401 22311', false), '+91 98401 22311');
  assert.equal(maskLicenseNumber('TN01-2021-0098412', true), 'TN01-••••-8412');
  assert.equal(maskCurrencyINR(450000, false), '₹ •••••• (Restricted)');
  assert.equal(maskCurrencyINR(450000, true), '₹4,50,000');
});

test('Privacy Matrix CSV exports all 10 roles and all 12 Annexure A domains cleanly', () => {
  const csv = buildPrivacyMatrixCsv(DEFAULT_PRIVACY_CONFIG);
  const lines = csv.split('\n');
  assert.equal(lines.length, PRIVACY_DOMAINS.length + 1);
  for (const badge of ROLE_BADGE_ORDER) {
    assert.ok(lines[0].includes(badge), `CSV header should include ${badge}`);
    const profile = getRolePrivacyProfile(badge, DEFAULT_PRIVACY_CONFIG);
    assert.ok(profile.canSee.length >= 3);
    assert.ok(profile.cannotSee.length >= 3);
  }
});
