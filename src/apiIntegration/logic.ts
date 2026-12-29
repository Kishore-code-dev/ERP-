import {
  ApiIntegrationState,
  ApiRolePerspective,
  ExternalSingleSystem,
  RetryJobItem,
  SchoolSyncBatchRow,
  WebhookDeliveryLog,
} from './types';

export function maskSecret(raw: string): string {
  if (!raw) return '••••••••';
  const trimmed = raw.trim();
  if (trimmed.length <= 6) return '••••••';
  return `${trimmed.slice(0, 3)}••••••${trimmed.slice(-3)}`;
}

export function canConfigureApis(role: ApiRolePerspective): boolean {
  return role === 'Super Administrator' || role === 'Technical / Integration Administrator';
}

export function canExportData(role: ApiRolePerspective): boolean {
  return [
    'Super Administrator',
    'Technical / Integration Administrator',
    'Finance Manager',
    'Government Authority',
  ].includes(role);
}

export function canViewFinanceIntegration(role: ApiRolePerspective): boolean {
  return [
    'Super Administrator',
    'Technical / Integration Administrator',
    'Finance Manager',
  ].includes(role);
}

export function canViewGovIntegration(role: ApiRolePerspective): boolean {
  return [
    'Super Administrator',
    'Technical / Integration Administrator',
    'Government Authority',
  ].includes(role);
}

export function checkSingleApprovedExternalSystem(
  existing: ExternalSingleSystem | null,
  attemptedSystemId: string
): { allowed: boolean; reason: string } {
  if (!existing) return { allowed: true, reason: 'No existing approved system registered.' };
  if (existing.systemId === attemptedSystemId) {
    return { allowed: true, reason: 'Updating the single existing approved system configuration.' };
  }
  const label = existing.slotType === 'Government' ? 'government system' : 'external ERP/accounting system';
  return {
    allowed: false,
    reason: `Blocked: Only one approved ${label} is permitted (currently ${existing.systemName} / ${existing.systemId}).`,
  };
}

export function canAutoRetryJob(job: Pick<RetryJobItem, 'idempotent' | 'attempts' | 'maxRetries'>): {
  allowed: boolean;
  reason: string;
} {
  if (!job.idempotent) {
    return {
      allowed: false,
      reason: 'Blocked: Non-idempotent operation cannot be retried blindly. Manual review and reconciliation required.',
    };
  }
  if (job.attempts >= job.maxRetries) {
    return {
      allowed: false,
      reason: `Blocked: Maximum retry limit (${job.maxRetries}) reached. Escalate to manual queue.`,
    };
  }
  return { allowed: true, reason: 'Safe idempotent retry eligible.' };
}

export function checkWebhookIdempotency(
  logs: Pick<WebhookDeliveryLog, 'eventRef'>[],
  eventRef: string
): { duplicate: boolean; reason: string } {
  const exists = logs.some((l) => l.eventRef === eventRef);
  if (exists) {
    return {
      duplicate: true,
      reason: `Duplicate event reference "${eventRef}" blocked by idempotency guard.`,
    };
  }
  return { duplicate: false, reason: 'Unique event reference accepted.' };
}

export function summarizeSchoolSyncBatch(rows: SchoolSyncBatchRow[]) {
  return {
    total: rows.length,
    matched: rows.filter((r) => r.validationStatus === 'Matched').length,
    duplicates: rows.filter((r) => r.validationStatus === 'Duplicate').length,
    missingGps: rows.filter((r) => r.validationStatus === 'Missing GPS').length,
    invalidUdise: rows.filter((r) => r.validationStatus === 'Invalid UDISE').length,
  };
}

export function exportApiCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportOpenApiJson(state: ApiIntegrationState): string {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const api of state.apis) {
    paths[api.endpoint] = paths[api.endpoint] || {};
    paths[api.endpoint][api.method.toLowerCase()] = {
      operationId: api.apiId,
      summary: api.name,
      description: `${api.description} (MOCK SPECIFICATION — NOT A LIVE API)`,
      tags: [api.category],
      responses: {
        '200': { description: 'Standardized ENIL JSON response (mock example)' },
        '400': { description: 'Validation error' },
        '401': { description: 'Unauthorized' },
      },
    };
  }
  return JSON.stringify(
    {
      openapi: '3.1.0',
      info: {
        title: 'ENIL Solar ERP API Specification (Mock Prototype)',
        version: '2.4.0',
        description: 'Illustrative OpenAPI documentation preview — no backend APIs are implemented.',
      },
      paths,
    },
    null,
    2
  );
}

export const INITIAL_API_STATE: ApiIntegrationState = {
  role: 'Super Administrator',
  apis: [
    {
      id: 'api-1',
      apiId: 'ENIL-API-AUTH-01',
      name: 'User Authentication & RBAC Session',
      description: 'Validates user credentials and issues short-lived session context with ENIL role scope.',
      endpoint: '/api/v2/auth/session',
      method: 'POST',
      category: 'Authentication',
      version: 'v2.4',
      authType: 'OAuth 2.0',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'Platform Security',
      environment: 'Production (Sim)',
      status: 'Active',
      avgLatencyMs: 112,
      errorRatePct: 0.4,
      requests24h: 18420,
      rateLimitPerMin: 120,
      idempotent: false,
      sampleRequest: '{ "username": "eng.chennai@enil.example", "grantType": "oauth_pkce" }',
      sampleResponse: '{ "status": "ok", "code": 200, "data": { "role": "COMMISSIONING_ENG", "tokenRef": "jwt_••••9a2" } }',
    },
    {
      id: 'api-2',
      apiId: 'ENIL-API-SCH-02',
      name: 'School Master Registry Sync',
      description: 'Controlled read/upsert endpoint anchoring ENIL School ID against UDISE code.',
      endpoint: '/api/v2/schools/sync',
      method: 'GET',
      category: 'School Master',
      version: 'v2.2',
      authType: 'JWT',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'Master Data Team',
      environment: 'Production (Sim)',
      status: 'Active',
      avgLatencyMs: 186,
      errorRatePct: 0.8,
      requests24h: 9240,
      rateLimitPerMin: 200,
      idempotent: true,
      sampleRequest: 'GET /api/v2/schools/sync?zone=ZN-01&page=1&limit=50',
      sampleResponse: '{ "status": "ok", "meta": { "page": 1, "total": 9500 }, "data": [{ "schoolId": "SCH-CHN-001", "udise": "33020101401" }] }',
    },
    {
      id: 'api-3',
      apiId: 'ENIL-API-IOT-03',
      name: 'IoT Telemetry & Heartbeat Ingestion',
      description: 'Ingests periodic gateway heartbeat and simulated inverter/meter generation packets.',
      endpoint: '/api/v2/iot/telemetry',
      method: 'POST',
      category: 'IoT Platform',
      version: 'v2.4',
      authType: 'Service-to-Service',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'IoT Engineering',
      environment: 'Production (Sim)',
      status: 'Active',
      avgLatencyMs: 245,
      errorRatePct: 1.9,
      requests24h: 142600,
      rateLimitPerMin: 1200,
      idempotent: true,
      sampleRequest: '{ "deviceId": "INV-SG25-260114", "eventId": "hb-20261229-994", "kw": 19.4 }',
      sampleResponse: '{ "status": "accepted", "code": 202, "traceId": "tr-iot-8812" }',
    },
    {
      id: 'api-4',
      apiId: 'ENIL-API-ERP-04',
      name: 'External ERP Invoice Posting',
      description: 'Pushes approved invoice records to the single approved external ERP/accounting system.',
      endpoint: '/api/v2/erp/invoices/post',
      method: 'POST',
      category: 'ERP & Accounting',
      version: 'v1.8',
      authType: 'OAuth 2.0',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'Finance Systems',
      environment: 'Production (Sim)',
      status: 'Active',
      avgLatencyMs: 410,
      errorRatePct: 2.6,
      requests24h: 412,
      rateLimitPerMin: 30,
      idempotent: false,
      sampleRequest: '{ "invoiceNo": "SG-INV-2026-084", "costCenter": "CC-ZN01", "amountInr": 14250000 }',
      sampleResponse: '{ "status": "queued", "voucherRef": "EXT-ERP-PENDING", "note": "Mock response" }',
    },
    {
      id: 'api-5',
      apiId: 'ENIL-API-GOV-05',
      name: 'Government Portal Progress Exchange',
      description: 'Exchanges authorised project progress milestones with the single approved government system.',
      endpoint: '/api/v1/gov-exchange/milestones',
      method: 'PUT',
      category: 'Government System',
      version: 'v1.5',
      authType: 'API Key',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'Governance Office',
      environment: 'Staging (Sim)',
      status: 'Active',
      avgLatencyMs: 520,
      errorRatePct: 3.1,
      requests24h: 286,
      rateLimitPerMin: 20,
      idempotent: true,
      sampleRequest: '{ "batchId": "GOV-2026-W52", "zones": 4, "commissioned": 4180 }',
      sampleResponse: '{ "status": "ok", "ackRef": "GOV-ACK-MOCK-109" }',
    },
    {
      id: 'api-6',
      apiId: 'ENIL-API-LOG-06',
      name: 'Logistics Routing & ETA Preview',
      description: 'Calculates simulated delivery corridors linked to Logistics Trip Scheduling.',
      endpoint: '/api/v2/logistics/routes',
      method: 'POST',
      category: 'Location & Routing',
      version: 'v2.0',
      authType: 'API Key',
      reqFormat: 'JSON',
      resFormat: 'JSON',
      owner: 'Logistics Ops',
      environment: 'Sandbox (Sim)',
      status: 'Development',
      avgLatencyMs: 310,
      errorRatePct: 0.2,
      requests24h: 690,
      rateLimitPerMin: 60,
      idempotent: true,
      sampleRequest: '{ "origin": "RW-CHN-01", "stops": ["SCH-CHN-001", "SCH-TRL-008"] }',
      sampleResponse: '{ "status": "simulated", "distanceKm": 64.2, "etaMin": 115 }',
    },
    {
      id: 'api-7',
      apiId: 'ENIL-API-LEG-07',
      name: 'Legacy CSV Survey Upload',
      description: 'Deprecated v1 survey upload endpoint retained for migration traceability.',
      endpoint: '/api/v1/survey/upload-legacy',
      method: 'POST',
      category: 'Survey',
      version: 'v1.0',
      authType: 'Basic (Legacy)',
      reqFormat: 'CSV',
      resFormat: 'JSON',
      owner: 'Survey Team',
      environment: 'Production (Sim)',
      status: 'Deprecated',
      avgLatencyMs: 880,
      errorRatePct: 6.4,
      requests24h: 18,
      rateLimitPerMin: 10,
      idempotent: false,
      sampleRequest: 'POST multipart/form-data (deprecated)',
      sampleResponse: '{ "warning": "Use /api/v2/surveys/import", "sunsetDate": "2027-03-31" }',
    },
  ],
  gateways: [
    { id: 'gw-1', gatewayId: 'GW-CORE-PROD', name: 'ENIL Primary API Gateway', endpoint: 'https://gw.enil-sim.internal/v2/*', environment: 'Production (Sim)', routeRule: '/v2/* → core-mesh', backendService: 'enil-core-services', timeoutMs: 8000, trafficBurst: 500, health: 'Healthy' },
    { id: 'gw-2', gatewayId: 'GW-IOT-INGEST', name: 'IoT Telemetry Edge Gateway', endpoint: 'https://iot-gw.enil-sim.internal/ingest/*', environment: 'Production (Sim)', routeRule: '/ingest/* → telemetry-bus', backendService: 'enil-iot-collector', timeoutMs: 5000, trafficBurst: 2500, health: 'Degraded' },
    { id: 'gw-3', gatewayId: 'GW-EXT-PARTNER', name: 'External Partner DMZ Gateway', endpoint: 'https://partner-gw.enil-sim.internal/*', environment: 'Staging (Sim)', routeRule: '/ext/* → gov-erp-proxy', backendService: 'enil-external-bridge', timeoutMs: 12000, trafficBurst: 100, health: 'Healthy' },
  ],
  credentials: [
    { id: 'cr-1', label: 'Primary OAuth 2.0 Client', method: 'OAuth 2.0', credentialRef: 'oauth_••••••9f4a', tokenExpiryMins: 60, autoRenew: true, status: 'Active', lastRotated: '2026-11-15', expiresAt: '2027-05-15', recentAuthFailures: 2 },
    { id: 'cr-2', label: 'IoT Service-to-Service Cert', method: 'Service-to-Service', credentialRef: 'mTLS_••••••3c1e', tokenExpiryMins: 1440, autoRenew: true, status: 'Active', lastRotated: '2026-10-01', expiresAt: '2027-01-12', recentAuthFailures: 7 },
    { id: 'cr-3', label: 'Approved Gov System Key Ref', method: 'API Key', credentialRef: 'key_••••••77bd', tokenExpiryMins: 0, autoRenew: false, status: 'Expiring Soon', lastRotated: '2026-07-02', expiresAt: '2027-01-05', recentAuthFailures: 1 },
    { id: 'cr-4', label: 'ERP Posting OAuth Ref', method: 'OAuth 2.0', credentialRef: 'erp_••••••2a8d', tokenExpiryMins: 45, autoRenew: true, status: 'Active', lastRotated: '2026-12-01', expiresAt: '2027-06-01', recentAuthFailures: 0 },
    { id: 'cr-5', label: 'Legacy Survey Basic Auth', method: 'Basic', credentialRef: 'bsc_••••••00x1', tokenExpiryMins: 0, autoRenew: false, status: 'Revoked', lastRotated: '2025-12-10', expiresAt: '2026-12-01', recentAuthFailures: 14 },
  ],
  versions: [
    { id: 'ver-1', apiName: 'IoT Telemetry Ingestion', currentVersion: 'v2.4', previousVersion: 'v2.3', releaseDate: '2026-11-28', status: 'Active', changeSummary: 'Separated heartbeat freshness from generation telemetry fields.', migrationNote: 'Add optional commChannelStatus property.', compatibility: 'Backward compatible' },
    { id: 'ver-2', apiName: 'School Master Registry Sync', currentVersion: 'v2.2', previousVersion: 'v2.0', releaseDate: '2026-10-14', status: 'Active', changeSummary: 'Strict UDISE uniqueness validation & zone transfer audit refs.', migrationNote: 'Map legacy districtId to TN/AP code.', compatibility: 'Backward compatible' },
    { id: 'ver-3', apiName: 'Legacy CSV Survey Upload', currentVersion: 'v1.0', previousVersion: '—', releaseDate: '2025-04-01', status: 'Deprecated', changeSummary: 'Scheduled sunset Mar 31, 2027; use v2 structured import.', migrationNote: 'Migrate clients to /api/v2/surveys/import.', compatibility: 'Breaking in v2' },
  ],
  webhooks: [
    { id: 'wh-1', webhookId: 'WH-COMM-01', name: 'Commissioning Completed Hook', sourceSystem: 'ENIL Commissioning', destination: 'https://hooks.enil-sim.internal/comm-complete', eventCategory: 'Commissioning completed', trigger: 'On authorised engineer sign-off', method: 'POST', authRef: 'hmac_••••••4f12', status: 'Active', lastExecution: '2026-12-29 09:40', retryPolicy: '3x exp backoff', lastEventRef: 'evt-comm-8821', samplePayload: '{ "eventRef": "evt-comm-8821", "schoolId": "SCH-CBE-009" }', sampleResponse: '{ "received": true, "idempotentKey": "evt-comm-8821" }' },
    { id: 'wh-2', webhookId: 'WH-IOT-02', name: 'Critical Equipment Fault Alert', sourceSystem: 'ENIL IoT Platform', destination: 'https://hooks.enil-sim.internal/cmms-fault', eventCategory: 'Critical equipment fault', trigger: 'Severity = Critical & confirmed', method: 'POST', authRef: 'hmac_••••••8a09', status: 'Active', lastExecution: '2026-12-29 09:22', retryPolicy: '5x exp backoff', lastEventRef: 'evt-flt-3304', samplePayload: '{ "eventRef": "evt-flt-3304", "device": "INV-MDU-005" }', sampleResponse: '{ "ticketCreated": "ENIL-2026-MDU-0102" }' },
    { id: 'wh-3', webhookId: 'WH-FIN-03', name: 'Invoice Approved ERP Trigger', sourceSystem: 'ENIL Commercial', destination: 'https://ext-erp.sim.internal/hooks/invoice', eventCategory: 'Invoice approved', trigger: 'On Finance Manager approval', method: 'POST', authRef: 'hmac_••••••1c55', status: 'Failed', lastExecution: '2026-12-28 21:14', retryPolicy: 'Manual review (non-idempotent)', lastEventRef: 'evt-inv-7120', samplePayload: '{ "eventRef": "evt-inv-7120", "invoiceNo": "SG-INV-2026-084" }', sampleResponse: 'HTTP 504 Gateway Timeout' },
  ],
  webhookLogs: [
    { id: 'wl-1', eventRef: 'evt-comm-8821', webhookName: 'Commissioning Completed Hook', eventCategory: 'Commissioning completed', timestamp: '2026-12-29 09:40', httpCode: 200, status: 'Delivered', attempts: 1, latencyMs: 142 },
    { id: 'wl-2', eventRef: 'evt-flt-3304', webhookName: 'Critical Equipment Fault Alert', eventCategory: 'Critical equipment fault', timestamp: '2026-12-29 09:22', httpCode: 201, status: 'Delivered', attempts: 1, latencyMs: 188 },
    { id: 'wl-3', eventRef: 'evt-inv-7120', webhookName: 'Invoice Approved ERP Trigger', eventCategory: 'Invoice approved', timestamp: '2026-12-28 21:14', httpCode: 504, status: 'Failed', attempts: 1, latencyMs: 12000 },
    { id: 'wl-4', eventRef: 'evt-comm-8821', webhookName: 'Commissioning Completed Hook', eventCategory: 'Commissioning completed', timestamp: '2026-12-29 09:41', httpCode: 409, status: 'Duplicate Blocked', attempts: 1, latencyMs: 18 },
  ],
  mobileProfiles: [
    { platform: 'Android', appId: 'in.enil.solar.field.android', endpointBase: '/api/v2/mobile/android/*', authMethod: 'OAuth 2.0 PKCE + Device Attest', minApiVersion: 'v2.3', syncMode: 'Periodic background queue', health: 'Pending Config', lastCheck: '2026-12-28 14:00' },
    { platform: 'iOS', appId: 'in.enil.solar.field.ios', endpointBase: '/api/v2/mobile/ios/*', authMethod: 'OAuth 2.0 PKCE + AppCheck', minApiVersion: 'v2.3', syncMode: 'Foreground delta sync', health: 'Pending Config', lastCheck: '2026-12-28 14:00' },
  ],
  singleGovSystem: {
    slotType: 'Government',
    systemId: 'GOV-SYS-001',
    systemName: 'Approved State Government Portal (Configured Placeholder)',
    approvalRef: 'GOV-MOU-2026-014',
    endpoint: 'https://gov-exchange.enil-sim.internal/v1',
    authRef: 'key_••••••77bd',
    status: 'Degraded',
    lastSync: '2026-12-28 22:30',
    exchangeCategories: ['School Records', 'Survey Status', 'Installation Progress', 'Commissioning Status', 'Handover Records', 'Approved Financial Reports'],
    failedSyncs: 3,
  },
  singleErpSystem: {
    slotType: 'ERP',
    systemId: 'ERP-SYS-001',
    systemName: 'Approved External ERP & Accounting System (Placeholder)',
    approvalRef: 'FIN-BOARD-2026-09',
    endpoint: 'https://erp-bridge.enil-sim.internal/v1',
    authRef: 'erp_••••••2a8d',
    status: 'Healthy',
    lastSync: '2026-12-29 06:00',
    exchangeCategories: ['Chart of Accounts', 'Cost Centres', 'Budgets', 'Expenses', 'Vendors', 'Purchase Orders', 'Invoices', 'Payments'],
    failedSyncs: 1,
  },
  schoolSyncRows: [
    { id: 'sr-1', externalId: 'EXT-9001', enilSchoolId: 'SCH-CHN-001', udiseCode: '33020101401', schoolName: 'GHSS Saidapet', district: 'Chennai', zone: 'Chennai & North', validationStatus: 'Matched', lastSync: '2026-12-29 06:00' },
    { id: 'sr-2', externalId: 'EXT-9002', enilSchoolId: 'SCH-MDU-005', udiseCode: '33240100908', schoolName: 'GGHSS Tallakulam', district: 'Madurai', zone: 'Madurai & South', validationStatus: 'Duplicate', lastSync: '2026-12-29 06:00' },
    { id: 'sr-3', externalId: 'EXT-9003', enilSchoolId: 'SCH-GNT-012', udiseCode: '28170203106', schoolName: 'ZPHS Tenali', district: 'Guntur', zone: 'Coastal Andhra', validationStatus: 'Missing GPS', lastSync: '2026-12-29 06:00' },
    { id: 'sr-4', externalId: 'EXT-9004', enilSchoolId: 'UNMAPPED', udiseCode: '330X-BAD', schoolName: 'Draft Entry 44', district: 'Vellore', zone: 'Chennai & North', validationStatus: 'Invalid UDISE', lastSync: '2026-12-29 06:00' },
  ],
  commProviders: [
    { channel: 'SMS', provider: 'Configured SMS Gateway (Placeholder)', endpointOrSender: 'Sender: ENILSL', authRef: 'sms_••••••41b0', status: 'Healthy', note: 'Supports OTP, approvals, maintenance & critical alerts.', sentCount: 4210, failedCount: 19, templatesCount: 12 },
    { channel: 'OTP', provider: 'Configured OTP Service (Placeholder)', endpointOrSender: 'Validity: 300s • Max 5 tries', authRef: 'otp_••••••62c9', status: 'Healthy', note: 'Actual OTP values are NEVER logged or displayed.', sentCount: 1180, failedCount: 6, templatesCount: 4 },
    { channel: 'Email', provider: 'Configured SMTP / Email API (Placeholder)', endpointOrSender: 'noreply@enil-solar.example', authRef: 'eml_••••••89a4', status: 'Pending Config', note: 'Not connected to live mail relay in UI prototype.', sentCount: 0, failedCount: 0, templatesCount: 18 },
    { channel: 'WhatsApp', provider: 'WhatsApp Business API (Placeholder)', endpointOrSender: 'WABA Ref: ••••••8102', authRef: 'wba_••••••3d7f', status: 'Pending Config', note: 'Requires approved WhatsApp Business API provider access.', sentCount: 0, failedCount: 0, templatesCount: 8 },
    { channel: 'Push', provider: 'Push Notification Service (Placeholder)', endpointOrSender: 'Android + iOS topic configs', authRef: 'psh_••••••5e1a', status: 'Pending Config', note: 'Configured for future mobile apps; no mobile UI built here.', sentCount: 0, failedCount: 0, templatesCount: 9 },
  ],
  importJobs: [
    { id: 'ij-1', jobId: 'IMP-2026-041', sourceSystem: 'School Master Feed', category: 'School Master Import', fileRef: 'schools_delta_dec29.csv', total: 420, success: 416, failed: 2, duplicates: 2, status: 'Needs Review', importDate: '2026-12-29 06:10' },
    { id: 'ij-2', jobId: 'IMP-2026-040', sourceSystem: 'HR Payroll Export', category: 'Employee Data Import', fileRef: 'employees_q4.xlsx', total: 64, success: 64, failed: 0, duplicates: 0, status: 'Completed', importDate: '2026-12-27 18:30' },
    { id: 'ij-3', jobId: 'IMP-2026-039', sourceSystem: 'OEM Catalog Sheet', category: 'Equipment Master Import', fileRef: 'inverters_v3.csv', total: 128, success: 122, failed: 4, duplicates: 2, status: 'Needs Review', importDate: '2026-12-24 11:20' },
  ],
  errorLogs: [
    { id: 'er-1', errorId: 'ERR-9041', apiName: 'External ERP Invoice Posting', endpoint: '/api/v2/erp/invoices/post', reqRef: 'REQ-ERP-8812', httpCode: 504, category: 'Timeout', description: 'Upstream timeout after 12000ms (auth header: Bearer ••••••).', timestamp: '2026-12-28 21:14', integration: 'ERP & Accounting', retryStatus: 'Manual Review', resolved: false },
    { id: 'er-2', errorId: 'ERR-9040', apiName: 'IoT Telemetry Ingestion', endpoint: '/api/v2/iot/telemetry', reqRef: 'REQ-IOT-3391', httpCode: 429, category: 'Rate Limit', description: 'Gateway burst exceeded 1200 req/min window.', timestamp: '2026-12-29 08:52', integration: 'IoT Platform', retryStatus: 'Retried OK', resolved: true },
    { id: 'er-3', errorId: 'ERR-9039', apiName: 'Government Portal Progress Exchange', endpoint: '/api/v1/gov-exchange/milestones', reqRef: 'REQ-GOV-1044', httpCode: 401, category: 'Auth Failure', description: 'API key ref key_••••••77bd nearing rotation expiry.', timestamp: '2026-12-28 22:30', integration: 'Government System', retryStatus: 'Queued', resolved: false },
    { id: 'er-4', errorId: 'ERR-9038', apiName: 'School Master Registry Sync', endpoint: '/api/v2/schools/sync', reqRef: 'REQ-SCH-5510', httpCode: 422, category: 'Validation', description: 'Invalid UDISE format rejected for row EXT-9004.', timestamp: '2026-12-29 06:02', integration: 'School Master', retryStatus: 'Manual Review', resolved: false },
  ],
  retryQueue: [
    { id: 'rq-1', jobRef: 'JOB-ERP-7120', source: 'ENIL Commercial', destination: 'Approved ERP System', operation: 'POST Invoice SG-INV-2026-084', method: 'POST', idempotent: false, reason: '504 Timeout — posting may have committed remotely', attempts: 1, maxRetries: 3, lastAttempt: '2026-12-28 21:14', nextRetry: 'Held — Manual Review', status: 'Manual Review Required' },
    { id: 'rq-2', jobRef: 'JOB-GOV-1044', source: 'ENIL Executive MIS', destination: 'Approved Gov System', operation: 'PUT Weekly Milestones Batch', method: 'PUT', idempotent: true, reason: 'Temporary 503 during maintenance window', attempts: 1, maxRetries: 5, lastAttempt: '2026-12-28 22:30', nextRetry: '2026-12-29 10:30', status: 'Queued' },
    { id: 'rq-3', jobRef: 'JOB-IOT-3391', source: 'IoT Gateway Edge', destination: 'ENIL Telemetry Store', operation: 'POST Heartbeat (eventId deduped)', method: 'POST', idempotent: true, reason: '429 Rate Limit burst', attempts: 2, maxRetries: 5, lastAttempt: '2026-12-29 08:53', nextRetry: '—', status: 'Retried (Sim)' },
  ],
  tests: [
    { id: 't-1', testId: 'TST-001', integrationName: 'Auth OAuth 2.0', apiRef: 'ENIL-API-AUTH-01', scenario: 'Verify masked token ref & expiry', testType: 'Authentication', environment: 'Staging (Sim)', expected: 'HTTP 200 + masked tokenRef', actual: 'HTTP 200 + masked tokenRef', status: 'Passed', executedAt: '2026-12-29 08:00', tester: 'QA Automation (Sim)' },
    { id: 't-2', testId: 'TST-002', integrationName: 'Webhook Idempotency', apiRef: 'WH-COMM-01', scenario: 'Replay duplicate evt-comm-8821', testType: 'Webhook Delivery', environment: 'Staging (Sim)', expected: 'HTTP 409 Duplicate Blocked', actual: 'HTTP 409 Duplicate Blocked', status: 'Passed', executedAt: '2026-12-29 08:15', tester: 'Integration Admin' },
    { id: 't-3', testId: 'TST-003', integrationName: 'Approved ERP Posting', apiRef: 'ENIL-API-ERP-04', scenario: 'Timeout triggers manual review (no blind retry)', testType: 'Failure Handling', environment: 'Staging (Sim)', expected: 'Held in Manual Review Required', actual: '504 unhandled in dry-run check', status: 'Failed', executedAt: '2026-12-28 21:20', tester: 'Integration Admin' },
    { id: 't-4', testId: 'TST-004', integrationName: 'School Master Sync', apiRef: 'ENIL-API-SCH-02', scenario: 'Reject malformed UDISE codes', testType: 'Request Validation', environment: 'Sandbox (Sim)', expected: 'HTTP 422 Validation Error', actual: 'HTTP 422 Validation Error', status: 'Passed', executedAt: '2026-12-29 06:05', tester: 'Master Data Team' },
  ],
  thirdPartyDocs: [
    { id: 'd-1', name: 'Approved Government System Integration', provider: 'Generic / Approved Agency Placeholder', purpose: 'Authorised milestone & commissioning exchange', owner: 'Governance Office', authMethod: 'API Key (rotation due Jan 05)', version: 'v1.5', revision: 'Rev 3', status: 'Degraded', limitations: 'Exactly one approved system permitted.', escalationContact: 'gov-desk@enil-solar.example' },
    { id: 'd-2', name: 'Approved ERP & Accounting Bridge', provider: 'Generic / Approved ERP Placeholder', purpose: 'Cost centres, invoices & payment reconciliation', owner: 'Finance Systems', authMethod: 'OAuth 2.0', version: 'v1.8', revision: 'Rev 5', status: 'Healthy', limitations: 'Non-idempotent invoice posts require reconciliation before retry.', escalationContact: 'erp-ops@enil-solar.example' },
    { id: 'd-3', name: 'IoT Telemetry Platform Feed', provider: 'Internal / Partner Edge Gateway', purpose: 'Heartbeat, comm channel & simulated generation telemetry', owner: 'IoT Engineering', authMethod: 'Service-to-Service mTLS', version: 'v2.4', revision: 'Rev 7', status: 'Healthy', limitations: 'API connectivity ≠ equipment physical health.', escalationContact: 'iot-noc@enil-solar.example' },
  ],
  auditTrail: [
    { id: 'au-1', time: '2026-12-29 09:41', actor: 'Idempotency Guard', action: 'Blocked duplicate webhook delivery evt-comm-8821 (WH-COMM-01).' },
    { id: 'au-2', time: '2026-12-28 21:14', actor: 'Retry Policy Engine', action: 'Held non-idempotent JOB-ERP-7120 in Manual Review Required.' },
  ],
};
