import React, { useEffect, useState } from 'react';
import { CheckCircle2, Network } from 'lucide-react';
import { ApiIntegrationState, ApiRegistryItem, ApiRolePerspective, ApiSectionView } from './types';
import { INITIAL_API_STATE, canAutoRetryJob } from './logic';
import { ApiDashRegistryView } from './views/ApiDashRegistryView';
import { ApiWebhooksAppsView } from './views/ApiWebhooksAppsView';
import { ApiCommsDataView } from './views/ApiCommsDataView';
import { ApiMonitorDocsTestView } from './views/ApiMonitorDocsTestView';

const STORAGE_KEY = 'enil_api_integration_v1';

const ROLES: ApiRolePerspective[] = [
  'Super Administrator',
  'Technical / Integration Administrator',
  'IoT Monitoring Engineer',
  'Project & Regional Manager',
  'Finance Manager',
  'Government Authority',
];

const QUICK_TABS: { id: ApiSectionView; label: string }[] = [
  { id: 'dash-overview', label: 'Overview' },
  { id: 'api-registry', label: 'API Registry' },
  { id: 'api-gateway', label: 'Gateway' },
  { id: 'api-auth', label: 'Auth (Masked)' },
  { id: 'api-authz', label: 'RBAC AuthZ' },
  { id: 'api-versions', label: 'Versions' },
  { id: 'api-ratelimit', label: 'Rate Limits' },
  { id: 'api-validation', label: 'Validation' },
  { id: 'api-response-std', label: 'Responses' },
  { id: 'wh-registry', label: 'Webhooks' },
  { id: 'app-android', label: 'Android API' },
  { id: 'app-ios', label: 'iOS API' },
  { id: 'app-iot', label: 'IoT API' },
  { id: 'app-school-master', label: 'School Sync' },
  { id: 'ext-gov', label: 'Gov System (1)' },
  { id: 'ext-erp', label: 'ERP System (1)' },
  { id: 'comm-sms', label: 'Comms: SMS' },
  { id: 'dx-export', label: 'Export' },
  { id: 'dx-import', label: 'Bulk Import' },
  { id: 'mon-errors', label: 'Error Logs' },
  { id: 'mon-retry', label: 'Retry Queue' },
  { id: 'mon-perf', label: 'Performance' },
  { id: 'doc-openapi', label: 'OpenAPI' },
  { id: 'test-scenarios', label: 'Testing' },
];

export const ApiIntegrationSuite: React.FC<{ initialView?: ApiSectionView; actorName?: string }> = ({
  initialView = 'dash-overview',
  actorName = 'Aishvarya S',
}) => {
  const [view, setView] = useState<ApiSectionView>(initialView);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [state, setState] = useState<ApiIntegrationState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ApiIntegrationState;
    } catch {
      // ignore
    }
    return INITIAL_API_STATE;
  });

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 4000);
  };

  const logAudit = (prev: ApiIntegrationState, action: string) => [
    { id: `au-${Date.now()}`, time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: `${actorName} (${prev.role})`, action },
    ...prev.auditTrail,
  ];

  const handleToggleApiStatus = (id: string) => {
    setState((prev) => {
      const target = prev.apis.find((a) => a.id === id);
      if (!target) return prev;
      const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
      return {
        ...prev,
        apis: prev.apis.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)),
        auditTrail: logAudit(prev, `Changed API ${target.apiId} status to ${nextStatus}.`),
      };
    });
    notify('API status updated and logged to immutable audit trail.', 'ok');
  };

  const handleAddApi = (api: ApiRegistryItem) => {
    setState((prev) => ({
      ...prev,
      apis: [api, ...prev.apis],
      auditTrail: logAudit(prev, `Registered mock API ${api.apiId} (${api.endpoint}).`),
    }));
  };

  const handleRetryJob = (jobId: string) => {
    const job = state.retryQueue.find((j) => j.id === jobId);
    if (!job) return;
    const chk = canAutoRetryJob(job);
    if (!chk.allowed) {
      notify(chk.reason, 'err');
      return;
    }
    setState((prev) => ({
      ...prev,
      retryQueue: prev.retryQueue.map((j) => (j.id === jobId ? { ...j, attempts: j.attempts + 1, status: 'Retried (Sim)', nextRetry: '—' } : j)),
      auditTrail: logAudit(prev, `Simulated safe idempotent retry for ${job.jobRef}.`),
    }));
    notify(`Safe retry simulated for ${job.jobRef}.`, 'ok');
  };

  const handleRunTest = (testId: string) => {
    setState((prev) => ({
      ...prev,
      tests: prev.tests.map((t) =>
        t.id === testId
          ? { ...t, status: 'Passed', actual: t.expected, executedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), tester: `${actorName} (Sim)` }
          : t
      ),
      auditTrail: logAudit(prev, `Executed mock integration test ${testId}.`),
    }));
    notify('Mock integration test executed — Passed.', 'ok');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Network className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">Centralized API &amp; Third-Party Integration Management</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-200 border border-amber-500/30">Simulated Status &amp; Mock APIs</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Unified governance for REST APIs, gateway, masked auth, RBAC, webhooks, single approved Gov/ERP slots, comms, data exchange, monitoring &amp; OpenAPI docs.
          </p>
        </div>
        <select
          aria-label="API Integration Role Perspective"
          value={state.role}
          onChange={(e) => setState((prev) => ({ ...prev, role: e.target.value as ApiRolePerspective }))}
          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs font-semibold text-emerald-200"
        >
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {toast && (
        <div className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border ${toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-2">
        {QUICK_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${view === t.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(view.startsWith('dash-') || view.startsWith('api-')) && (
        <ApiDashRegistryView
          state={state}
          view={view as Parameters<typeof ApiDashRegistryView>[0]['view']}
          onToggleApiStatus={handleToggleApiStatus}
          onAddApi={handleAddApi}
          onNotify={notify}
        />
      )}

      {(view.startsWith('wh-') || view.startsWith('app-') || view.startsWith('ext-') || view.startsWith('loc-')) && (
        <ApiWebhooksAppsView
          state={state}
          view={view as Parameters<typeof ApiWebhooksAppsView>[0]['view']}
          onNotify={notify}
        />
      )}

      {(view.startsWith('comm-') || view.startsWith('dx-')) && (
        <ApiCommsDataView
          state={state}
          view={view as Parameters<typeof ApiCommsDataView>[0]['view']}
          onNotify={notify}
        />
      )}

      {(view.startsWith('mon-') || view.startsWith('doc-') || view.startsWith('test-')) && (
        <ApiMonitorDocsTestView
          state={state}
          view={view as Parameters<typeof ApiMonitorDocsTestView>[0]['view']}
          onRetryJob={handleRetryJob}
          onRunTest={handleRunTest}
          onNotify={notify}
        />
      )}
    </div>
  );
};
