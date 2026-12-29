export type ApiRolePerspective =
  | 'Super Administrator'
  | 'Technical / Integration Administrator'
  | 'IoT Monitoring Engineer'
  | 'Project & Regional Manager'
  | 'Finance Manager'
  | 'Government Authority';

export type ApiSectionView =
  // 1. Integration Dashboard
  | 'dash-overview'
  | 'dash-health'
  | 'dash-activity'
  // 2. API Management
  | 'api-registry'
  | 'api-rest-config'
  | 'api-gateway'
  | 'api-auth'
  | 'api-authz'
  | 'api-versions'
  | 'api-ratelimit'
  | 'api-validation'
  | 'api-response-std'
  // 3. Webhook Management
  | 'wh-registry'
  | 'wh-events'
  | 'wh-history'
  | 'wh-failed'
  // 4. ENIL Application Integration
  | 'app-web'
  | 'app-android'
  | 'app-ios'
  | 'app-iot'
  | 'app-school-master'
  // 5. External System Integration
  | 'ext-gov'
  | 'ext-erp'
  // 6. Location & Tracking Integration
  | 'loc-gis'
  | 'loc-routing'
  | 'loc-gps'
  // 7. Communication Services
  | 'comm-sms'
  | 'comm-otp'
  | 'comm-email'
  | 'comm-whatsapp'
  | 'comm-push'
  // 8. Data Exchange
  | 'dx-export'
  | 'dx-import'
  | 'dx-mapping'
  | 'dx-sync-history'
  // 9. API Monitoring
  | 'mon-errors'
  | 'mon-retry'
  | 'mon-perf'
  | 'mon-health'
  | 'mon-requests'
  // 10. API Documentation
  | 'doc-openapi'
  | 'doc-endpoints'
  | 'doc-third-party'
  // 11. Integration Testing
  | 'test-scenarios'
  | 'test-execution'
  | 'test-results'
  | 'test-failures';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ApiStatus = 'Active' | 'Inactive' | 'Development' | 'Deprecated';
export type HealthStatus = 'Healthy' | 'Degraded' | 'Failed' | 'Pending Config';

export interface ApiRegistryItem {
  id: string;
  apiId: string;
  name: string;
  description: string;
  endpoint: string;
  method: HttpMethod;
  category: string;
  version: string;
  authType: 'OAuth 2.0' | 'JWT' | 'API Key' | 'Service-to-Service' | 'Basic (Legacy)';
  reqFormat: 'JSON' | 'Multipart' | 'CSV';
  resFormat: 'JSON' | 'Binary PDF' | 'CSV';
  owner: string;
  environment: 'Production (Sim)' | 'Staging (Sim)' | 'Sandbox (Sim)';
  status: ApiStatus;
  avgLatencyMs: number;
  errorRatePct: number;
  requests24h: number;
  rateLimitPerMin: number;
  idempotent: boolean;
  sampleRequest: string;
  sampleResponse: string;
}

export interface GatewayConfig {
  id: string;
  gatewayId: string;
  name: string;
  endpoint: string;
  environment: string;
  routeRule: string;
  backendService: string;
  timeoutMs: number;
  trafficBurst: number;
  health: HealthStatus;
}

export interface AuthCredentialRef {
  id: string;
  label: string;
  method: 'API Key' | 'OAuth 2.0' | 'JWT' | 'Basic' | 'Service-to-Service';
  credentialRef: string; // masked reference ONLY
  tokenExpiryMins: number;
  autoRenew: boolean;
  status: 'Active' | 'Expiring Soon' | 'Revoked';
  lastRotated: string;
  expiresAt: string;
  recentAuthFailures: number;
}

export interface ApiVersionEntry {
  id: string;
  apiName: string;
  currentVersion: string;
  previousVersion: string;
  releaseDate: string;
  status: 'Active' | 'Deprecated' | 'Preview';
  changeSummary: string;
  migrationNote: string;
  compatibility: string;
}

export interface WebhookRecord {
  id: string;
  webhookId: string;
  name: string;
  sourceSystem: string;
  destination: string;
  eventCategory: string;
  trigger: string;
  method: 'POST' | 'PUT';
  authRef: string;
  status: 'Active' | 'Failed' | 'Paused';
  lastExecution: string;
  retryPolicy: string;
  lastEventRef: string;
  samplePayload: string;
  sampleResponse: string;
}

export interface WebhookDeliveryLog {
  id: string;
  eventRef: string;
  webhookName: string;
  eventCategory: string;
  timestamp: string;
  httpCode: number;
  status: 'Delivered' | 'Failed' | 'Duplicate Blocked';
  attempts: number;
  latencyMs: number;
}

export interface MobileAppProfile {
  platform: 'Android' | 'iOS';
  appId: string;
  endpointBase: string;
  authMethod: string;
  minApiVersion: string;
  syncMode: string;
  health: HealthStatus;
  lastCheck: string;
}

export interface ExternalSingleSystem {
  slotType: 'Government' | 'ERP';
  systemId: string;
  systemName: string; // generic, never invents vendor/agency identity
  approvalRef: string;
  endpoint: string;
  authRef: string;
  status: HealthStatus;
  lastSync: string;
  exchangeCategories: string[];
  failedSyncs: number;
}

export interface SchoolSyncBatchRow {
  id: string;
  externalId: string;
  enilSchoolId: string;
  udiseCode: string;
  schoolName: string;
  district: string;
  zone: string;
  validationStatus: 'Matched' | 'Duplicate' | 'Missing GPS' | 'Invalid UDISE';
  lastSync: string;
}

export interface CommProviderConfig {
  channel: 'SMS' | 'OTP' | 'Email' | 'WhatsApp' | 'Push';
  provider: string;
  endpointOrSender: string;
  authRef: string;
  status: HealthStatus;
  note: string;
  sentCount: number;
  failedCount: number;
  templatesCount: number;
}

export interface ImportJobRecord {
  id: string;
  jobId: string;
  sourceSystem: string;
  category: string;
  fileRef: string;
  total: number;
  success: number;
  failed: number;
  duplicates: number;
  status: 'Completed' | 'Needs Review' | 'Failed';
  importDate: string;
}

export interface ApiErrorLog {
  id: string;
  errorId: string;
  apiName: string;
  endpoint: string;
  reqRef: string;
  httpCode: number;
  category: 'Timeout' | 'Validation' | 'Auth Failure' | 'Rate Limit' | 'Upstream 5xx';
  description: string; // sensitive fields masked
  timestamp: string;
  integration: string;
  retryStatus: 'Retried OK' | 'Queued' | 'Manual Review';
  resolved: boolean;
}

export interface RetryJobItem {
  id: string;
  jobRef: string;
  source: string;
  destination: string;
  operation: string;
  method: HttpMethod;
  idempotent: boolean;
  reason: string;
  attempts: number;
  maxRetries: number;
  lastAttempt: string;
  nextRetry: string;
  status: 'Queued' | 'Manual Review Required' | 'Retried (Sim)' | 'Exhausted';
}

export interface IntegrationTestCase {
  id: string;
  testId: string;
  integrationName: string;
  apiRef: string;
  scenario: string;
  testType: string;
  environment: string;
  expected: string;
  actual: string;
  status: 'Passed' | 'Failed' | 'Pending';
  executedAt: string;
  tester: string;
}

export interface ThirdPartyDocRecord {
  id: string;
  name: string;
  provider: string;
  purpose: string;
  owner: string;
  authMethod: string;
  version: string;
  revision: string;
  status: HealthStatus;
  limitations: string;
  escalationContact: string;
}

export interface ApiIntegrationState {
  role: ApiRolePerspective;
  apis: ApiRegistryItem[];
  gateways: GatewayConfig[];
  credentials: AuthCredentialRef[];
  versions: ApiVersionEntry[];
  webhooks: WebhookRecord[];
  webhookLogs: WebhookDeliveryLog[];
  mobileProfiles: MobileAppProfile[];
  singleGovSystem: ExternalSingleSystem;
  singleErpSystem: ExternalSingleSystem;
  schoolSyncRows: SchoolSyncBatchRow[];
  commProviders: CommProviderConfig[];
  importJobs: ImportJobRecord[];
  errorLogs: ApiErrorLog[];
  retryQueue: RetryJobItem[];
  tests: IntegrationTestCase[];
  thirdPartyDocs: ThirdPartyDocRecord[];
  auditTrail: { id: string; time: string; actor: string; action: string }[];
}
