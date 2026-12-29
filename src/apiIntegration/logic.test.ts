import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_API_STATE,
  canAutoRetryJob,
  canConfigureApis,
  canExportData,
  canViewFinanceIntegration,
  canViewGovIntegration,
  checkSingleApprovedExternalSystem,
  checkWebhookIdempotency,
  exportOpenApiJson,
  maskSecret,
  summarizeSchoolSyncBatch,
} from './logic';

describe('API & Third-Party Integration business rules', () => {
  it('always masks secrets and credential values', () => {
    const masked = maskSecret('sk_live_1234567890abcdef');
    assert.equal(masked.includes('1234567890'), false);
    assert.ok(masked.includes('••••••'));
    assert.equal(maskSecret('short'), '••••••');
  });

  it('enforces exactly one approved Government system and one approved ERP system', () => {
    const govDeny = checkSingleApprovedExternalSystem(INITIAL_API_STATE.singleGovSystem, 'GOV-SYS-002');
    assert.equal(govDeny.allowed, false);
    const govSame = checkSingleApprovedExternalSystem(INITIAL_API_STATE.singleGovSystem, 'GOV-SYS-001');
    assert.equal(govSame.allowed, true);

    const erpDeny = checkSingleApprovedExternalSystem(INITIAL_API_STATE.singleErpSystem, 'ERP-SYS-002');
    assert.equal(erpDeny.allowed, false);
    const erpSame = checkSingleApprovedExternalSystem(INITIAL_API_STATE.singleErpSystem, 'ERP-SYS-001');
    assert.equal(erpSame.allowed, true);
  });

  it('blocks blind automatic retry on non-idempotent or exhausted jobs', () => {
    const nonIdem = INITIAL_API_STATE.retryQueue.find((j) => !j.idempotent)!;
    assert.equal(canAutoRetryJob(nonIdem).allowed, false);

    const safe = INITIAL_API_STATE.retryQueue.find((j) => j.idempotent && j.attempts < j.maxRetries)!;
    assert.equal(canAutoRetryJob(safe).allowed, true);

    assert.equal(canAutoRetryJob({ idempotent: true, attempts: 5, maxRetries: 5 }).allowed, false);
  });

  it('blocks duplicate webhook event references via idempotency guard', () => {
    assert.equal(checkWebhookIdempotency(INITIAL_API_STATE.webhookLogs, 'evt-comm-8821').duplicate, true);
    assert.equal(checkWebhookIdempotency(INITIAL_API_STATE.webhookLogs, 'evt-unique-9999').duplicate, false);
  });

  it('enforces separate Android & iOS profiles and RBAC gates', () => {
    const platforms = INITIAL_API_STATE.mobileProfiles.map((p) => p.platform);
    assert.deepEqual(platforms.sort(), ['Android', 'iOS']);

    assert.equal(canConfigureApis('Super Administrator'), true);
    assert.equal(canConfigureApis('IoT Monitoring Engineer'), false);
    assert.equal(canViewFinanceIntegration('Finance Manager'), true);
    assert.equal(canViewFinanceIntegration('Government Authority'), false);
    assert.equal(canViewGovIntegration('Government Authority'), true);
    assert.equal(canViewGovIntegration('Finance Manager'), false);
    assert.equal(canExportData('IoT Monitoring Engineer'), false);
  });

  it('detects duplicates, missing GPS, and invalid UDISE in school sync batches', () => {
    const summary = summarizeSchoolSyncBatch(INITIAL_API_STATE.schoolSyncRows);
    assert.equal(summary.total, 4);
    assert.equal(summary.matched, 1);
    assert.equal(summary.duplicates, 1);
    assert.equal(summary.missingGps, 1);
    assert.equal(summary.invalidUdise, 1);
  });

  it('generates valid mock OpenAPI 3.1 JSON spec', () => {
    const parsed = JSON.parse(exportOpenApiJson(INITIAL_API_STATE)) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(parsed.openapi, '3.1.0');
    assert.ok(parsed.paths['/api/v2/schools/sync']);
  });
});
