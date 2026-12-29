import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Code2, Download, FlaskConical, Play, RefreshCw, ShieldAlert } from 'lucide-react';
import { ApiIntegrationState, ApiSectionView } from '../types';
import { canAutoRetryJob, exportOpenApiJson } from '../logic';

interface Props {
  state: ApiIntegrationState;
  view: Extract<
    ApiSectionView,
    | 'mon-errors'
    | 'mon-retry'
    | 'mon-perf'
    | 'mon-health'
    | 'mon-requests'
    | 'doc-openapi'
    | 'doc-endpoints'
    | 'doc-third-party'
    | 'test-scenarios'
    | 'test-execution'
    | 'test-results'
    | 'test-failures'
  >;
  onRetryJob: (jobId: string) => void;
  onRunTest: (testId: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const ApiMonitorDocsTestView: React.FC<Props> = ({ state, view, onRetryJob, onRunTest, onNotify }) => {
  const [perfWindow, setPerfWindow] = useState<'Hourly' | 'Daily' | 'Weekly' | 'Monthly'>('Daily');

  // Error Logs
  if (view === 'mon-errors') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between"><h3 className="text-sm font-bold text-white flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-rose-400" /> API Error Logs (Sensitive Data Masked)</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Error ID</th><th className="p-3">API / Endpoint</th><th className="p-3">HTTP</th><th className="p-3">Category</th><th className="p-3">Description (Masked)</th><th className="p-3">Retry</th></tr></thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.errorLogs.map((e) => (
              <tr key={e.id}>
                <td className="p-3 font-mono text-rose-300">{e.errorId}<div className="text-[10px] text-slate-500">{e.timestamp}</div></td>
                <td className="p-3 font-semibold text-white">{e.apiName}<div className="text-[10px] font-mono text-cyan-300 font-normal">{e.endpoint}</div></td>
                <td className="p-3 font-mono text-amber-300">{e.httpCode}</td>
                <td className="p-3 text-slate-300">{e.category}</td>
                <td className="p-3 text-slate-300 max-w-xs">{e.description}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${e.retryStatus === 'Retried OK' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>{e.retryStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Retry Management (Non-idempotent blind retry guard)
  if (view === 'mon-retry') {
    return (
      <div className="space-y-3">
        <div className="px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
          Retry Guard: Non-idempotent operations (e.g., ERP invoice POSTs) are blocked from blind automatic retry and require reconciliation / manual review.
        </div>
        {state.retryQueue.map((job) => {
          const check = canAutoRetryJob(job);
          return (
            <div key={job.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-cyan-300 font-bold">{job.jobRef}</span>
                  <span className="text-white font-semibold">{job.operation}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${job.idempotent ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/15 text-rose-300 border-rose-500/30'}`}>{job.idempotent ? 'Idempotent' : 'Non-Idempotent'}</span>
                </div>
                <div className="text-slate-400">{job.source} → {job.destination} • Reason: {job.reason}</div>
                <div className="text-[10px] text-slate-500">Attempts: {job.attempts}/{job.maxRetries} • Next: {job.nextRetry} • {check.reason}</div>
              </div>
              <button
                onClick={() => onRetryJob(job.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 ${check.allowed ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-800 text-rose-300 border border-rose-500/40'}`}
              >
                <RefreshCw className="w-3.5 h-3.5" /> {check.allowed ? 'Retry Job (Sim)' : 'Test Blind Retry'}
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  // API Performance
  if (view === 'mon-perf' || view === 'mon-health' || view === 'mon-requests') {
    const pts = perfWindow === 'Hourly' ? [110, 142, 168, 155, 220, 198, 174] : perfWindow === 'Weekly' ? [160, 175, 192, 188, 210, 184, 176] : perfWindow === 'Monthly' ? [190, 205, 198, 172, 165, 170, 162] : [140, 152, 188, 240, 215, 178, 164];
    const maxV = Math.max(...pts) + 20;
    return (
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">API Response Latency Trend (Mock Data — ms)</h3>
          <div className="flex gap-1">
            {(['Hourly', 'Daily', 'Weekly', 'Monthly'] as const).map((w) => (
              <button key={w} onClick={() => setPerfWindow(w)} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${perfWindow === w ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}>{w}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-3 items-end h-44 px-2 pt-4 bg-slate-950 rounded-xl border border-slate-800">
          {pts.map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-1 h-full justify-end pb-2">
              <span className="text-[10px] font-mono text-cyan-300">{v}ms</span>
              <div className="w-full max-w-[44px] rounded-t bg-gradient-to-t from-emerald-600 to-cyan-400" style={{ height: `${Math.round((v / maxV) * 100)}%` }} />
              <span className="text-[10px] text-slate-500">T-{6 - i}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // OpenAPI / Swagger Documentation
  if (view === 'doc-openapi' || view === 'doc-endpoints') {
    const spec = exportOpenApiJson(state);
    const downloadJson = () => {
      const blob = new Blob([spec], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'enil-openapi-mock-v2.4.json';
      a.click();
      URL.revokeObjectURL(url);
      onNotify('Exported illustrative OpenAPI 3.1 JSON preview.', 'ok');
    };
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white"><Code2 className="w-4 h-4 text-emerald-400" /> OpenAPI 3.1 / Swagger Documentation Preview (Mock Schemas)</div>
          <button onClick={downloadJson} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Export JSON</button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-200 max-h-[420px] overflow-auto">{spec}</pre>
      </div>
    );
  }

  // Third-Party Docs
  if (view === 'doc-third-party') {
    return (
      <div className="space-y-3">
        {state.thirdPartyDocs.map((d) => (
          <div key={d.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white text-sm flex items-center gap-2"><BookOpen className="w-4 h-4 text-cyan-400" />{d.name}</div>
              <span className="font-mono text-[10px] text-emerald-300">{d.version} • {d.revision}</span>
            </div>
            <div className="text-slate-300">{d.purpose} • Provider: {d.provider}</div>
            <div className="text-[11px] text-amber-200">Known Limitation: {d.limitations}</div>
            <div className="text-[10px] text-slate-400">Owner: {d.owner} • Auth: {d.authMethod} • Escalation: {d.escalationContact}</div>
          </div>
        ))}
      </div>
    );
  }

  // Integration Testing
  const testsList = view === 'test-failures' ? state.tests.filter((t) => t.status === 'Failed') : state.tests;
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-emerald-400" /><h3 className="text-sm font-bold text-white">Integration Testing &amp; Execution Simulator</h3></div>
      <table className="w-full text-xs text-left">
        <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Test ID</th><th className="p-3">Scenario / API</th><th className="p-3">Category</th><th className="p-3">Expected</th><th className="p-3">Actual</th><th className="p-3">Status</th><th className="p-3 text-right">Run</th></tr></thead>
        <tbody className="divide-y divide-slate-800/70">
          {testsList.map((t) => (
            <tr key={t.id}>
              <td className="p-3 font-mono text-cyan-300">{t.testId}</td>
              <td className="p-3 font-semibold text-white">{t.scenario}<div className="text-[10px] font-mono text-slate-400 font-normal">{t.apiRef}</div></td>
              <td className="p-3 text-slate-300">{t.testType}</td>
              <td className="p-3 text-slate-300">{t.expected}</td>
              <td className="p-3 text-slate-300">{t.actual}</td>
              <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${t.status === 'Passed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}`}>{t.status}</span></td>
              <td className="p-3 text-right">
                <button onClick={() => onRunTest(t.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold">
                  {t.status === 'Passed' ? <CheckCircle2 className="w-3 h-3" /> : <Play className="w-3 h-3" />} Re-run
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
