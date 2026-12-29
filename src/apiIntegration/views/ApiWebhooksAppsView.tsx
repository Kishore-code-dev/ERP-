import React, { useState } from 'react';
import { Globe, Landmark, Lock, MapPin, Radio, Webhook } from 'lucide-react';
import { ApiIntegrationState, ApiSectionView } from '../types';
import {
  canViewFinanceIntegration,
  canViewGovIntegration,
  checkSingleApprovedExternalSystem,
  checkWebhookIdempotency,
  summarizeSchoolSyncBatch,
} from '../logic';

interface Props {
  state: ApiIntegrationState;
  view: Extract<
    ApiSectionView,
    | 'wh-registry'
    | 'wh-events'
    | 'wh-history'
    | 'wh-failed'
    | 'app-web'
    | 'app-android'
    | 'app-ios'
    | 'app-iot'
    | 'app-school-master'
    | 'ext-gov'
    | 'ext-erp'
    | 'loc-gis'
    | 'loc-routing'
    | 'loc-gps'
  >;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

const WEBHOOK_CATEGORIES = [
  'Survey submitted', 'Survey approved', 'Material dispatched', 'Material delivered',
  'Installation completed', 'Commissioning completed', 'IoT device offline',
  'Critical equipment fault', 'Maintenance ticket generated', 'Maintenance completed',
  'Invoice submitted', 'Invoice approved', 'Payment recorded',
];

export const ApiWebhooksAppsView: React.FC<Props> = ({ state, view, onNotify }) => {
  const [testEvtRef, setTestEvtRef] = useState('evt-comm-8821');
  const [dedupResult, setDedupResult] = useState<string | null>(null);
  const [secondSysMsg, setSecondSysMsg] = useState<string | null>(null);

  // Webhooks
  if (view.startsWith('wh-')) {
    if (view === 'wh-events') {
      return (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Webhook className="w-4 h-4 text-emerald-400" /> Supported Webhook Event Categories (13)</h3>
          <div className="flex flex-wrap gap-2">
            {WEBHOOK_CATEGORIES.map((cat) => (
              <span key={cat} className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200">{cat}</span>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs">
            <input value={testEvtRef} onChange={(e) => setTestEvtRef(e.target.value)} placeholder="eventRef" className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-cyan-300" />
            <button
              onClick={() => {
                const res = checkWebhookIdempotency(state.webhookLogs, testEvtRef);
                setDedupResult(res.reason);
                onNotify(res.reason, res.duplicate ? 'err' : 'ok');
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
            >
              Test Idempotency Guard
            </button>
            {dedupResult && <span className={`font-semibold ${dedupResult.includes('Duplicate') ? 'text-rose-300' : 'text-emerald-300'}`}>{dedupResult}</span>}
          </div>
        </div>
      );
    }

    if (view === 'wh-history' || view === 'wh-failed') {
      const logs = view === 'wh-failed' ? state.webhookLogs.filter((l) => l.status === 'Failed' || l.status === 'Duplicate Blocked') : state.webhookLogs;
      return (
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Event Ref</th><th className="p-3">Webhook</th><th className="p-3">Category</th><th className="p-3">HTTP</th><th className="p-3">Status</th><th className="p-3">Latency</th><th className="p-3">Time</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 font-mono text-cyan-300">{l.eventRef}</td>
                  <td className="p-3 font-semibold text-white">{l.webhookName}</td>
                  <td className="p-3 text-slate-300">{l.eventCategory}</td>
                  <td className="p-3 font-mono text-slate-200">{l.httpCode}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${l.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : l.status === 'Duplicate Blocked' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{l.status}</span></td>
                  <td className="p-3 font-mono text-slate-400">{l.latencyMs}ms</td>
                  <td className="p-3 font-mono text-slate-400">{l.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {state.webhooks.map((w) => (
          <div key={w.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white text-sm">{w.name} <span className="font-mono text-cyan-300 text-xs ml-1">{w.webhookId}</span></div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${w.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{w.status}</span>
            </div>
            <div className="text-slate-300">{w.sourceSystem} → <span className="font-mono text-sky-300">{w.destination}</span></div>
            <div className="text-[11px] text-slate-400">Event: {w.eventCategory} • Auth: <span className="font-mono text-amber-300">{w.authRef}</span> • Policy: {w.retryPolicy}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
              <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-sky-200 overflow-x-auto">{w.samplePayload}</pre>
              <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-emerald-200 overflow-x-auto">{w.sampleResponse}</pre>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Web App APIs
  if (view === 'app-web') {
    const modules = ['User Auth', 'User Profile', 'Employee Mgmt', 'School Mgmt', 'Survey Mgmt', 'Project Mgmt', 'Inventory', 'Logistics', 'Installation', 'Commissioning', 'IoT Monitoring', 'Maintenance', 'Finance', 'Reporting'];
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800"><h3 className="text-sm font-bold text-white">Web Application API Integration Mappings (14 Modules)</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Module</th><th className="p-3">API Ref</th><th className="p-3">Status</th><th className="p-3">Last Success (Sim)</th><th className="p-3">Config</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {modules.map((m, i) => (
              <tr key={m}>
                <td className="p-3 font-semibold text-white">{m}</td>
                <td className="p-3 font-mono text-cyan-300">/api/v2/{m.toLowerCase().replace(/[^a-z]+/g, '-')}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Simulated OK</span></td>
                <td className="p-3 font-mono text-slate-400">2026-12-29 10:{String(10 + i).padStart(2, '0')}</td>
                <td className="p-3 text-slate-300">Mock Mapped</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Separate Android & iOS configuration profiles (NO mobile previews)
  if (view === 'app-android' || view === 'app-ios') {
    const target = view === 'app-android' ? 'Android' : 'iOS';
    const profile = state.mobileProfiles.find((p) => p.platform === target)!;
    return (
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs max-w-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{target} Application API Profile (Admin Config Only)</h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-500/40">{profile.health}</span>
        </div>
        <p className="text-slate-400">Separate configuration profile reserved for future {target} app integration. No mobile application or mobile preview is built inside this portal.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">App Identifier</div><div className="font-mono text-cyan-300 mt-1">{profile.appId}</div></div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Base Endpoint</div><div className="font-mono text-white mt-1">{profile.endpointBase}</div></div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Authentication</div><div className="text-slate-200 mt-1">{profile.authMethod}</div></div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Min API Version &amp; Sync</div><div className="text-emerald-300 font-mono mt-1">{profile.minApiVersion} • {profile.syncMode}</div></div>
        </div>
      </div>
    );
  }

  // IoT Platform Integration
  if (view === 'app-iot') {
    return (
      <div className="space-y-4">
        <div className="px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-center gap-2">
          <Radio className="w-4 h-4 shrink-0" />
          API Connectivity ≠ Actual Equipment Health. A healthy telemetry API does not imply every field inverter is operational.
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {['Device Registration API', 'Device Heartbeat API', 'Telemetry Ingestion API', 'Inverter Monitoring', 'Energy Meter Monitoring', 'IoT Gateway & Sensors'].map((item, idx) => (
            <div key={item} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between"><span className="font-bold text-white">{item}</span><span className={`px-2 py-0.5 rounded-full text-[10px] border ${idx === 5 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'}`}>{idx === 5 ? 'Degraded' : 'Healthy'}</span></div>
              <div className="font-mono text-[11px] text-cyan-300">/api/v2/iot/{item.toLowerCase().split(' ')[0]}</div>
              <div className="text-[10px] text-slate-400">Auth: mTLS Service-to-Service • Simulated Feed</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // School Master Integration
  if (view === 'app-school-master') {
    const sum = summarizeSchoolSyncBatch(state.schoolSyncRows);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Batch Rows</div><div className="text-xl font-bold font-mono text-white">{sum.total}</div></div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Matched</div><div className="text-xl font-bold font-mono text-emerald-300">{sum.matched}</div></div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Duplicates</div><div className="text-xl font-bold font-mono text-amber-300">{sum.duplicates}</div></div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Missing GPS</div><div className="text-xl font-bold font-mono text-orange-300">{sum.missingGps}</div></div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Invalid UDISE</div><div className="text-xl font-bold font-mono text-rose-300">{sum.invalidUdise}</div></div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">External ID</th><th className="p-3">ENIL School ID (Ref)</th><th className="p-3">UDISE</th><th className="p-3">School</th><th className="p-3">District / Zone</th><th className="p-3">Validation</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.schoolSyncRows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono text-slate-300">{r.externalId}</td>
                  <td className="p-3 font-mono text-cyan-300">{r.enilSchoolId}</td>
                  <td className="p-3 font-mono text-slate-200">{r.udiseCode}</td>
                  <td className="p-3 font-semibold text-white">{r.schoolName}</td>
                  <td className="p-3 text-slate-300">{r.district} • {r.zone}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${r.validationStatus === 'Matched' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{r.validationStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Single Approved Government System or Single Approved ERP System
  if (view === 'ext-gov' || view === 'ext-erp') {
    const isGov = view === 'ext-gov';
    const allowed = isGov ? canViewGovIntegration(state.role) : canViewFinanceIntegration(state.role);
    if (!allowed) {
      return (
        <div className="p-10 rounded-xl bg-slate-900 border border-rose-500/30 text-center space-y-2">
          <Lock className="w-8 h-8 text-rose-300 mx-auto" />
          <h3 className="text-sm font-bold text-white">Restricted External Integration</h3>
          <p className="text-xs text-slate-400">Your active role ({state.role}) is not authorised to access {isGov ? 'Government System' : 'ERP & Accounting'} integration details.</p>
        </div>
      );
    }
    const sys = isGov ? state.singleGovSystem : state.singleErpSystem;
    return (
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2"><Landmark className="w-4 h-4 text-emerald-400" /><h3 className="text-base font-bold text-white">{sys.systemName}</h3></div>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5">{sys.systemId} • Approval Ref: {sys.approvalRef} • Exactly ONE approved slot enforced</div>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${sys.status === 'Healthy' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>{sys.status}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Endpoint (Mock)</div><div className="font-mono text-cyan-300 mt-1 break-all">{sys.endpoint}</div></div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Auth Ref &amp; Last Sync</div><div className="font-mono text-amber-300 mt-1">{sys.authRef} • {sys.lastSync}</div></div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Authorised Data Exchange Categories</div>
          <div className="flex flex-wrap gap-1.5">{sys.exchangeCategories.map((c) => <span key={c} className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-200">{c}</span>)}</div>
        </div>
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const chk = checkSingleApprovedExternalSystem(sys, isGov ? 'GOV-SYS-002' : 'ERP-SYS-002');
              setSecondSysMsg(chk.reason);
              onNotify(chk.reason, chk.allowed ? 'ok' : 'err');
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-200 font-semibold"
          >
            Test Adding Second {isGov ? 'Gov' : 'ERP'} System (Should Block)
          </button>
          {secondSysMsg && <span className="text-rose-300 font-medium">{secondSysMsg}</span>}
        </div>
      </div>
    );
  }

  // Location & Tracking Integration (GIS, Routing, GPS)
  const locCard = view === 'loc-gis'
    ? { title: 'GIS Map API Configuration', note: 'Supports zone/district boundaries, schools, solar plants & warehouses. Live GIS provider not connected (schematic map used in MIS).', ep: '/api/v2/gis/layers', interval: 'On-demand vector fetch (WGS84)' }
    : view === 'loc-routing'
      ? { title: 'Routing API Configuration (Linked to Logistics)', note: 'Distinguishes configured external routing provider from simulated route previews shown in Logistics Management.', ep: '/api/v2/logistics/routes', interval: 'Simulated corridor calculation' }
      : { title: 'GPS Tracking API Configuration', note: 'Configured for periodic location updates (every 5 minutes) — NOT continuous real-time tracking.', ep: '/api/v2/gps/locations', interval: 'Periodic 5 min update interval' };

  return (
    <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white flex items-center gap-2">{view === 'loc-gis' ? <Globe className="w-4 h-4 text-emerald-400" /> : <MapPin className="w-4 h-4 text-cyan-400" />}{locCard.title}</h3>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-500/40">Simulated / Pending Provider</span>
      </div>
      <p className="text-slate-300">{locCard.note}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Endpoint</div><div className="font-mono text-cyan-300 mt-1">{locCard.ep}</div></div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Update Mode</div><div className="text-white mt-1">{locCard.interval}</div></div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400 uppercase">Auth Reference</div><div className="font-mono text-amber-300 mt-1">geo_••••••4c91</div></div>
      </div>
    </div>
  );
};
