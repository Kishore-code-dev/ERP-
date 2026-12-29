import React, { useState } from 'react';
import { Activity, KeyRound, Plus, ShieldCheck, X } from 'lucide-react';
import { ApiIntegrationState, ApiRegistryItem, ApiSectionView, HealthStatus } from '../types';
import { canConfigureApis, maskSecret } from '../logic';

interface Props {
  state: ApiIntegrationState;
  view: Extract<
    ApiSectionView,
    | 'dash-overview'
    | 'dash-health'
    | 'dash-activity'
    | 'api-registry'
    | 'api-rest-config'
    | 'api-gateway'
    | 'api-auth'
    | 'api-authz'
    | 'api-versions'
    | 'api-ratelimit'
    | 'api-validation'
    | 'api-response-std'
  >;
  onToggleApiStatus: (id: string) => void;
  onAddApi: (api: ApiRegistryItem) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

const HEALTH_BADGE: Record<HealthStatus, string> = {
  Healthy: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Degraded: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Failed: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  'Pending Config': 'bg-slate-700/60 text-slate-300 border-slate-600',
};

export const ApiDashRegistryView: React.FC<Props> = ({ state, view, onToggleApiStatus, onAddApi, onNotify }) => {
  const canCfg = canConfigureApis(state.role);
  const [selectedApi, setSelectedApi] = useState<ApiRegistryItem | null>(null);
  const [testPayload, setTestPayload] = useState('{"schoolId":"SCH-CHN-001","udise":"33020101401"}');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newEndpoint, setNewEndpoint] = useState('/api/v2/custom/sample');

  const totalReq = state.apis.reduce((s, a) => s + a.requests24h, 0);
  const avgLat = Math.round(state.apis.reduce((s, a) => s + a.avgLatencyMs, 0) / (state.apis.length || 1));
  const avgErr = (state.apis.reduce((s, a) => s + a.errorRatePct, 0) / (state.apis.length || 1)).toFixed(2);
  const failedHooks = state.webhooks.filter((w) => w.status === 'Failed').length;

  // 1. Integration Dashboard
  if (view.startsWith('dash-')) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Registered APIs</div><div className="text-2xl font-bold font-mono text-white mt-1">{state.apis.length}</div><div className="text-[11px] text-slate-400 mt-0.5">{state.apis.filter((a) => a.status === 'Active').length} active • {state.apis.filter((a) => a.status === 'Development').length} dev</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">24h Requests (Mock)</div><div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{totalReq.toLocaleString('en-IN')}</div><div className="text-[11px] text-slate-400 mt-0.5">Avg latency {avgLat} ms</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Avg Error Rate</div><div className="text-2xl font-bold font-mono text-amber-300 mt-1">{avgErr}%</div><div className="text-[11px] text-slate-400 mt-0.5">{state.errorLogs.filter((e) => !e.resolved).length} open error logs</div></div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] font-bold uppercase text-slate-400">Webhooks &amp; Creds</div><div className="text-2xl font-bold font-mono text-rose-300 mt-1">{failedHooks} failed</div><div className="text-[11px] text-slate-400 mt-0.5">{state.credentials.filter((c) => c.status === 'Expiring Soon').length} credential expiring soon</div></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> External Integration Health Matrix</h3>
            {[
              { name: 'IoT Telemetry Platform', status: 'Healthy' as HealthStatus, note: 'API connectivity OK (distinct from device faults)' },
              { name: state.singleGovSystem.systemName, status: state.singleGovSystem.status, note: `Single approved slot • ${state.singleGovSystem.failedSyncs} failed syncs` },
              { name: state.singleErpSystem.systemName, status: state.singleErpSystem.status, note: `Single approved slot • ${state.singleErpSystem.failedSyncs} failed sync` },
              { name: 'SMS & OTP Services', status: 'Healthy' as HealthStatus, note: 'Mock active • secrets masked' },
              { name: 'Email / WhatsApp / Push', status: 'Pending Config' as HealthStatus, note: 'Not connected to live providers' },
            ].map((row) => (
              <div key={row.name} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-white">{row.name}</div>
                  <div className="text-[10px] text-slate-400">{row.note}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${HEALTH_BADGE[row.status]}`}>{row.status}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <h3 className="text-sm font-bold text-white">Recent Integration Activity &amp; Audit Trail</h3>
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {state.auditTrail.map((a) => (
                <div key={a.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                  <div className="text-slate-200">{a.action}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{a.actor} • <span className="font-mono">{a.time}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // API Registry & REST Config (with Endpoint Detail Drawer)
  if (view === 'api-registry' || view === 'api-rest-config') {
    const handleRegister = () => {
      if (!canCfg) {
        onNotify('Only Super Administrator or Technical / Integration Administrator can register APIs.', 'err');
        return;
      }
      if (!newName.trim() || !newEndpoint.trim().startsWith('/')) {
        onNotify('Provide a valid API name and endpoint starting with /.', 'err');
        return;
      }
      onAddApi({
        id: `api-${Date.now()}`,
        apiId: `ENIL-API-CUS-${Math.floor(10 + Math.random() * 89)}`,
        name: newName.trim(),
        description: 'Registered mock API configuration entry.',
        endpoint: newEndpoint.trim(),
        method: 'GET',
        category: 'Custom',
        version: 'v2.4',
        authType: 'JWT',
        reqFormat: 'JSON',
        resFormat: 'JSON',
        owner: state.role,
        environment: 'Sandbox (Sim)',
        status: 'Development',
        avgLatencyMs: 0,
        errorRatePct: 0,
        requests24h: 0,
        rateLimitPerMin: 60,
        idempotent: true,
        sampleRequest: `GET ${newEndpoint.trim()}`,
        sampleResponse: '{ "status": "mock", "data": [] }',
      });
      setNewName('');
      onNotify('Registered new mock API entry in centralized registry.', 'ok');
    };

    return (
      <div className="space-y-4">
        {canCfg && (
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-2 text-xs">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New API name (e.g., Warranty Claim Read)" className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white flex-1 min-w-[200px]" />
            <input value={newEndpoint} onChange={(e) => setNewEndpoint(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-mono w-56" />
            <button onClick={handleRegister} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"><Plus className="w-3.5 h-3.5" /> Register API</button>
          </div>
        )}

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">API Name / ID</th><th className="p-3">Method &amp; Endpoint</th><th className="p-3">Ver</th><th className="p-3">Auth</th><th className="p-3">Latency / Err</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.apis.map((api) => (
                <tr key={api.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-white">{api.name}<div className="text-[10px] font-mono text-slate-400 font-normal">{api.apiId} • {api.category}</div></td>
                  <td className="p-3 font-mono text-[11px]"><span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 mr-1.5 font-bold">{api.method}</span><span className="text-slate-300">{api.endpoint}</span></td>
                  <td className="p-3 font-mono text-slate-300">{api.version}</td>
                  <td className="p-3 text-slate-300">{api.authType}</td>
                  <td className="p-3 font-mono text-slate-300">{api.avgLatencyMs}ms • <span className={api.errorRatePct > 2 ? 'text-rose-300' : 'text-emerald-300'}>{api.errorRatePct}%</span></td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${api.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : api.status === 'Deprecated' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>{api.status}</span></td>
                  <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                    <button onClick={() => setSelectedApi(api)} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold">Inspect</button>
                    {canCfg && api.status !== 'Deprecated' && (
                      <button onClick={() => onToggleApiStatus(api.id)} className="px-2 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold">
                        {api.status === 'Active' ? 'Pause' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail Drawer */}
        {selectedApi && (
          <div className="fixed inset-0 z-50 bg-black/60 flex justify-end" onClick={() => setSelectedApi(null)}>
            <div className="w-full max-w-md bg-slate-900 border-l border-slate-700 h-full overflow-y-auto p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-emerald-300">{selectedApi.apiId} • {selectedApi.version}</span>
                  <h3 className="text-base font-bold text-white mt-0.5">{selectedApi.name}</h3>
                </div>
                <button onClick={() => setSelectedApi(null)} className="p-1 text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <p className="text-xs text-slate-300">{selectedApi.description}</p>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                <div>Endpoint: <span className="font-mono text-cyan-300">{selectedApi.method} {selectedApi.endpoint}</span></div>
                <div>Owner: <span className="text-white">{selectedApi.owner}</span> • Env: <span className="text-amber-300">{selectedApi.environment}</span></div>
                <div>Auth: <span className="text-white">{selectedApi.authType}</span> • Rate Limit: <span className="font-mono">{selectedApi.rateLimitPerMin}/min</span></div>
                <div>Idempotent: <span className={selectedApi.idempotent ? 'text-emerald-300' : 'text-rose-300'}>{selectedApi.idempotent ? 'Yes (Safe Retry)' : 'No (Manual Review Required)'}</span></div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Mock Sample Request</div>
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-sky-200 overflow-x-auto">{selectedApi.sampleRequest}</pre>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Mock Sample Response</div>
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-200 overflow-x-auto">{selectedApi.sampleResponse}</pre>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Gateway Config
  if (view === 'api-gateway') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {state.gateways.map((gw) => (
          <div key={gw.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-cyan-300">{gw.gatewayId}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${HEALTH_BADGE[gw.health]}`}>{gw.health}</span>
            </div>
            <h4 className="text-sm font-bold text-white">{gw.name}</h4>
            <div className="font-mono text-[11px] text-slate-300 break-all">{gw.endpoint}</div>
            <div className="pt-2 border-t border-slate-800 space-y-1 text-slate-400">
              <div>Route: <span className="text-slate-200 font-mono">{gw.routeRule}</span></div>
              <div>Backend: <span className="text-slate-200 font-mono">{gw.backendService}</span></div>
              <div>Timeout: <span className="text-white font-mono">{gw.timeoutMs} ms</span> • Burst: <span className="text-white font-mono">{gw.trafficBurst}/s</span></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Auth (strictly masked credentials)
  if (view === 'api-auth') {
    return (
      <div className="space-y-3">
        <div className="px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-200 flex items-center gap-2">
          <KeyRound className="w-4 h-4 shrink-0" /> Security Policy: Raw API secrets, passwords, private keys, and tokens are never stored or displayed. Only masked credential references appear below.
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Credential Label</th><th className="p-3">Method</th><th className="p-3">Masked Reference</th><th className="p-3">Expiry</th><th className="p-3">Last Rotated</th><th className="p-3">Auth Failures</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.credentials.map((c) => (
                <tr key={c.id}>
                  <td className="p-3 font-semibold text-white">{c.label}</td>
                  <td className="p-3 text-slate-300">{c.method}</td>
                  <td className="p-3 font-mono text-amber-300">{maskSecret(c.credentialRef)}</td>
                  <td className="p-3 font-mono text-slate-300">{c.tokenExpiryMins ? `${c.tokenExpiryMins}m` : 'Static'} {c.autoRenew ? '(Auto)' : ''}</td>
                  <td className="p-3 font-mono text-slate-400">{c.lastRotated}</td>
                  <td className="p-3 font-mono text-rose-300">{c.recentAuthFailures}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${c.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : c.status === 'Expiring Soon' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Authorization (RBAC matrix)
  if (view === 'api-authz') {
    const matrix = [
      { role: 'Super Administrator', read: true, write: true, exportData: true, finance: false, scope: 'Platform Config (No Business Approvals)' },
      { role: 'Technical / Integration Admin', read: true, write: true, exportData: true, finance: true, scope: 'Assigned APIs, Webhooks & Docs' },
      { role: 'IoT Monitoring Engineer', read: true, write: false, exportData: false, finance: false, scope: 'IoT Telemetry & Device Health APIs' },
      { role: 'Finance Manager', read: true, write: false, exportData: true, finance: true, scope: 'Approved ERP/Accounting Bridge Only' },
      { role: 'Government Authority', read: true, write: false, exportData: true, finance: false, scope: 'Approved Gov Exchange Reports Only' },
    ];
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /><h3 className="text-sm font-bold text-white">Endpoint Authorization Matrix (Separate from Authentication)</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">ENIL Role</th><th className="p-3">Read</th><th className="p-3">Config/Write</th><th className="p-3">Export</th><th className="p-3">ERP/Finance</th><th className="p-3">Scope</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {matrix.map((m) => (
              <tr key={m.role}>
                <td className="p-3 font-semibold text-white">{m.role}</td>
                <td className="p-3 text-emerald-300 font-bold">{m.read ? '✓' : '—'}</td>
                <td className="p-3 font-bold">{m.write ? <span className="text-emerald-300">✓</span> : <span className="text-slate-600">—</span>}</td>
                <td className="p-3 font-bold">{m.exportData ? <span className="text-emerald-300">✓</span> : <span className="text-slate-600">—</span>}</td>
                <td className="p-3 font-bold">{m.finance ? <span className="text-emerald-300">✓</span> : <span className="text-slate-600">—</span>}</td>
                <td className="p-3 text-slate-300">{m.scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Versions
  if (view === 'api-versions') {
    return (
      <div className="space-y-3">
        {state.versions.map((v) => (
          <div key={v.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white text-sm">{v.apiName} <span className="font-mono text-cyan-300 ml-1">{v.currentVersion}</span> <span className="text-slate-500 text-xs font-normal">(prev: {v.previousVersion})</span></div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${v.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{v.status}</span>
            </div>
            <div className="text-slate-300">{v.changeSummary}</div>
            <div className="text-[11px] text-amber-200">Migration Note: {v.migrationNote}</div>
            <div className="text-[10px] text-slate-400">Released: {v.releaseDate} • Compatibility: {v.compatibility}</div>
          </div>
        ))}
      </div>
    );
  }

  // Rate Limiting
  if (view === 'api-ratelimit') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800"><h3 className="text-sm font-bold text-white">API Rate Limits &amp; Simulated Usage</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Endpoint</th><th className="p-3">Limit / Min</th><th className="p-3">Current Usage (Sim)</th><th className="p-3">429 Events</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.apis.map((a, idx) => {
              const util = [42, 31, 88, 19, 24, 14, 5][idx] ?? 22;
              return (
                <tr key={a.id}>
                  <td className="p-3 font-mono text-cyan-300">{a.endpoint}</td>
                  <td className="p-3 font-mono text-white">{a.rateLimitPerMin}/min</td>
                  <td className="p-3 w-48"><div className="flex items-center gap-2"><div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden"><div className={`h-full ${util > 80 ? 'bg-rose-500' : 'bg-emerald-400'}`} style={{ width: `${util}%` }} /></div><span className="font-mono text-slate-200">{util}%</span></div></td>
                  <td className="p-3 font-mono text-amber-300">{util > 80 ? 12 : 0}</td>
                  <td className="p-3 text-slate-300">{util > 80 ? 'Near Threshold' : 'Normal'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  // Request Validation
  if (view === 'api-validation') {
    const runValidation = () => {
      try {
        const parsed = JSON.parse(testPayload) as Record<string, unknown>;
        const missing = ['schoolId', 'udise'].filter((k) => !parsed[k]);
        if (missing.length) {
          setValidationMsg(`HTTP 422 Validation Failed: Missing required field(s): ${missing.join(', ')}`);
        } else if (!/^\d{11}$/.test(String(parsed.udise))) {
          setValidationMsg('HTTP 422 Validation Failed: udise must be an 11-digit numeric string.');
        } else {
          setValidationMsg('HTTP 200 Validation Passed: Payload conforms to ENIL School Sync schema.');
        }
      } catch {
        setValidationMsg('HTTP 400 Invalid JSON syntax.');
      }
    };
    return (
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
        <h3 className="text-sm font-bold text-white">Request Schema Validation Preview</h3>
        <textarea value={testPayload} onChange={(e) => setTestPayload(e.target.value)} rows={5} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sky-200" />
        <button onClick={runValidation} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">Test Payload Validation (Mock)</button>
        {validationMsg && <div className={`p-3 rounded-lg font-mono border ${validationMsg.startsWith('HTTP 200') ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>{validationMsg}</div>}
      </div>
    );
  }

  // Response Standardization
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <h3 className="text-sm font-bold text-emerald-300">Standard Success Envelope</h3>
        <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-200 overflow-x-auto">{`{
  "status": "success",
  "code": 200,
  "message": "Records retrieved",
  "timestamp": "2026-12-29T10:15:00Z",
  "traceId": "tr-enil-99402",
  "meta": { "page": 1, "pageSize": 50, "total": 9500 },
  "data": [ ... ]
}`}</pre>
      </div>
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <h3 className="text-sm font-bold text-rose-300">Standard Error Envelope</h3>
        <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-rose-200 overflow-x-auto">{`{
  "status": "error",
  "code": 422,
  "errorCode": "VAL_UDISE_INVALID",
  "message": "Validation failed for 1 field",
  "timestamp": "2026-12-29T10:15:00Z",
  "traceId": "tr-enil-99403",
  "errors": [{ "field": "udise", "reason": "Must be 11 digits" }]
}`}</pre>
      </div>
    </div>
  );
};
