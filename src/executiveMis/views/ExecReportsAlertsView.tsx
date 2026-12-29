import React, { useState } from 'react';
import { Bell, CheckCircle2, Download, FileSpreadsheet, FileText, Lock, MailWarning, Plus } from 'lucide-react';
import {
  CustomReportTemplate,
  ExecMisSectionView,
  ExecMisState,
  StandardReportDef,
} from '../types';
import {
  STANDARD_REPORTS,
  canAcknowledgeAlert,
  canViewFinancials,
  exportMisCsv,
  filterVisibleAlerts,
} from '../logic';

interface Props {
  state: ExecMisState;
  view: Extract<
    ExecMisSectionView,
    | 'rep-daily'
    | 'rep-weekly'
    | 'rep-monthly'
    | 'rep-annual'
    | 'rep-school'
    | 'rep-district'
    | 'rep-zone'
    | 'rep-builder'
    | 'rep-templates'
    | 'rep-scheduled'
    | 'rep-history'
    | 'alert-center'
    | 'alert-critical'
    | 'alert-delays'
    | 'alert-approvals'
    | 'alert-escalations'
  >;
  actorName: string;
  onSaveTemplate: (tpl: CustomReportTemplate) => void;
  onRecordExport: (name: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => void;
  onAckAlert: (alertId: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const ExecReportsAlertsView: React.FC<Props> = ({
  state,
  view,
  actorName,
  onSaveTemplate,
  onRecordExport,
  onAckAlert,
  onNotify,
}) => {
  const showFin = canViewFinancials(state.role);
  const canAck = canAcknowledgeAlert(state.role);
  const [previewReport, setPreviewReport] = useState<StandardReportDef | null>(null);
  const [search, setSearch] = useState('');

  // Custom report builder state
  const [tplName, setTplName] = useState('');
  const [tplGroup, setTplGroup] = useState<CustomReportTemplate['groupBy']>('Zone');
  const [tplSort, setTplSort] = useState<CustomReportTemplate['sortBy']>('Progress Desc');
  const [tplLayout, setTplLayout] = useState<CustomReportTemplate['layout']>('Table + Chart');
  const [tplFreq, setTplFreq] = useState<CustomReportTemplate['scheduleFreq']>('Weekly');
  const [tplModules, setTplModules] = useState<string[]>(['Installation', 'Commissioning']);
  const [tplEmailOn, setTplEmailOn] = useState(false);
  const [tplEmailTo, setTplEmailTo] = useState('');

  // Alerts Center
  if (view.startsWith('alert-')) {
    const visible = filterVisibleAlerts(state.alerts, state.role).filter((a) => {
      if (view === 'alert-critical') return a.severity === 'Critical';
      if (view === 'alert-delays') return ['Project Delay', 'Milestone Missed', 'Survey Backlog', 'Delivery Delay', 'Handover Delay'].includes(a.category);
      if (view === 'alert-approvals') return a.category === 'Financial Approval' || a.category === 'Handover Delay';
      if (view === 'alert-escalations') return a.category === 'Ticket Escalation' || a.severity === 'Critical';
      return true;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Bell className="w-4 h-4 text-amber-400" /> Executive Alerts &amp; Notifications ({visible.length})</h3>
          <span className="text-[10px] text-slate-400">Role-scoped visibility active ({state.role})</span>
        </div>

        {visible.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-400">
            No alerts match this filter for your current role scope.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visible.map((a) => (
              <div key={a.id} className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${a.acknowledged ? 'bg-slate-900/60 border-slate-800' : a.severity === 'Critical' ? 'bg-rose-950/25 border-rose-500/40' : 'bg-slate-900 border-slate-800'}`}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      a.severity === 'Critical' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : a.severity === 'High' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    }`}>{a.severity}</span>
                    <span className="text-xs font-bold text-white">{a.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{a.category}</span>
                  </div>
                  <p className="text-xs text-slate-300">{a.detail}</p>
                  <div className="text-[10px] text-slate-400">{a.department} • {a.location} • Ref: <span className="font-mono">{a.sourceRef}</span> • {a.timestamp}</div>
                </div>
                <div className="shrink-0">
                  {a.acknowledged ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ack by {a.acknowledgedBy}
                    </span>
                  ) : (
                    <button
                      disabled={!canAck}
                      onClick={() => onAckAlert(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Custom Report Builder
  if (view === 'rep-builder') {
    const modChoices = ['Survey', 'Warehouse', 'Logistics', 'Installation', 'Commissioning', 'IoT Monitoring', 'CMMS', 'Workforce', 'Finance'];
    const handleSave = () => {
      if (!tplName.trim()) {
        onNotify('Enter a report template name first.', 'err');
        return;
      }
      if (tplModules.includes('Finance') && !showFin) {
        onNotify('Your role cannot include confidential Finance module fields.', 'err');
        return;
      }
      const next: CustomReportTemplate = {
        id: `tpl-${Date.now()}`,
        name: tplName.trim(),
        modules: tplModules,
        fields: ['Zone', 'District', 'School', 'Status', 'Completion %'],
        kpis: ['Capacity MWp', 'Delayed Schools'],
        groupBy: tplGroup,
        sortBy: tplSort,
        layout: tplLayout,
        dateRange: 'Last 30 Days',
        zoneFilter: 'ALL',
        emailScheduleEnabled: tplEmailOn,
        emailRecipients: tplEmailTo || 'configured-later@enil-solar.example',
        scheduleFreq: tplFreq,
        createdBy: actorName,
        createdAt: '2026-12-29',
      };
      onSaveTemplate(next);
      setTplName('');
      onNotify(`Saved reusable template "${next.name}".`, 'ok');
    };

    return (
      <div className="space-y-4">
        <div className="px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-center gap-2">
          <MailWarning className="w-4 h-4 shrink-0" />
          Automated email distribution is configurable only and <strong>not connected</strong> to an active mail service in this UI prototype.
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-emerald-400" /> Custom Report Builder</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Template Name</span><input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="e.g., South Zone Weekly MIS" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Group By</span><select value={tplGroup} onChange={(e) => setTplGroup(e.target.value as CustomReportTemplate['groupBy'])} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"><option>State</option><option>Zone</option><option>District</option><option>School</option><option>Status</option></select></label>
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Sort Order</span><select value={tplSort} onChange={(e) => setTplSort(e.target.value as CustomReportTemplate['sortBy'])} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"><option>Progress Desc</option><option>Delay Desc</option><option>Capacity Desc</option><option>Name Asc</option></select></label>
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Layout</span><select value={tplLayout} onChange={(e) => setTplLayout(e.target.value as CustomReportTemplate['layout'])} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"><option>Table + Chart</option><option>Table Only</option><option>Chart Summary</option></select></label>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="text-slate-400 font-semibold">Select Source Modules</div>
            <div className="flex flex-wrap gap-2">
              {modChoices.map((m) => {
                const locked = m === 'Finance' && !showFin;
                const active = tplModules.includes(m);
                return (
                  <button
                    key={m}
                    disabled={locked}
                    onClick={() => setTplModules((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))}
                    className={`px-2.5 py-1 rounded-md border font-medium ${locked ? 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed' : active ? 'bg-emerald-600/25 border-emerald-500/50 text-emerald-200' : 'bg-slate-950 border-slate-700 text-slate-300'}`}
                  >
                    {locked ? '🔒 ' : active ? '✓ ' : ''}{m}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-800">
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Schedule Frequency</span><select value={tplFreq} onChange={(e) => setTplFreq(e.target.value as CustomReportTemplate['scheduleFreq'])} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"><option>None</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label>
            <label className="space-y-1"><span className="text-slate-400 font-semibold">Email Recipients (Config Only)</span><input value={tplEmailTo} onChange={(e) => setTplEmailTo(e.target.value)} placeholder="board@enil.example" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <div className="flex items-end gap-2">
              <button onClick={() => setTplEmailOn((v) => !v)} className={`px-3 py-2 rounded-lg border font-semibold ${tplEmailOn ? 'bg-amber-500/20 border-amber-500/40 text-amber-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>
                {tplEmailOn ? 'Email: Not Connected' : 'Enable Email Config'}
              </button>
              <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">Save Template</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Saved Templates & Scheduled Reports
  if (view === 'rep-templates' || view === 'rep-scheduled') {
    const list = view === 'rep-scheduled' ? state.templates.filter((t) => t.scheduleFreq !== 'None') : state.templates;
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">{view === 'rep-scheduled' ? 'Scheduled Reports Configuration' : 'Reusable Custom Report Templates'}</h3>
          <span className="text-[10px] text-amber-300">Email delivery: Configurable (Not Connected)</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Template</th><th className="p-3">Modules</th><th className="p-3">Group / Layout</th><th className="p-3">Schedule</th><th className="p-3">Email Status</th><th className="p-3 text-right">Export</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {list.map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-semibold text-white">{t.name}<div className="text-[10px] text-slate-400 font-normal">By {t.createdBy} • {t.createdAt}</div></td>
                <td className="p-3 text-slate-300">{t.modules.join(', ')}</td>
                <td className="p-3 text-slate-300">{t.groupBy} • {t.layout}</td>
                <td className="p-3 font-mono text-cyan-300">{t.scheduleFreq}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-200 border border-amber-500/30">Not Connected</span></td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => {
                      exportMisCsv(`${t.id}.csv`, ['Template', 'Modules', 'GroupBy', 'Schedule'], [[t.name, t.modules.join('|'), t.groupBy, t.scheduleFreq]]);
                      onRecordExport(t.name, 'CSV', 26);
                      onNotify(`Exported CSV for "${t.name}".`, 'ok');
                    }}
                    className="px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold"
                  >
                    Export CSV
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Report History
  if (view === 'rep-history') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800"><h3 className="text-sm font-bold text-white">Report Generation &amp; Distribution History</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Report</th><th className="p-3">Format</th><th className="p-3">Generated By</th><th className="p-3">Scope</th><th className="p-3">Rows</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.reportHistory.map((h) => (
              <tr key={h.id}>
                <td className="p-3 font-semibold text-white">{h.reportName}<div className="text-[10px] text-slate-400 font-mono font-normal">{h.generatedAt}</div></td>
                <td className="p-3 font-mono text-cyan-300">{h.format}</td>
                <td className="p-3 text-slate-300">{h.generatedBy}</td>
                <td className="p-3 text-slate-300">{h.scope}</td>
                <td className="p-3 font-mono text-slate-200">{h.rows.toLocaleString('en-IN')}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-emerald-300 border border-slate-700">{h.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Standard Reports Directory (17 reports)
  const catMap: Partial<Record<ExecMisSectionView, StandardReportDef['category']>> = {
    'rep-daily': 'Daily',
    'rep-weekly': 'Weekly',
    'rep-monthly': 'Monthly',
    'rep-annual': 'Annual',
    'rep-school': 'School',
    'rep-district': 'District',
    'rep-zone': 'Zone',
  };
  const catFilter = catMap[view];
  const reports = STANDARD_REPORTS.filter((r) => {
    if (catFilter && r.category !== catFilter && r.category !== 'Module' && r.category !== 'State') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search 17 standard MIS reports..."
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white w-full sm:w-72"
        />
        <span className="text-[11px] text-slate-400">PDF / Excel / CSV export simulation • Respects role permissions</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {reports.map((r) => {
          const locked = r.requiresFinancialAccess && !showFin;
          return (
            <div key={r.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-emerald-300 font-bold">{r.code} • {r.category}</span>
                  {locked && <Lock className="w-3.5 h-3.5 text-rose-300" />}
                </div>
                <h4 className="text-sm font-bold text-white mt-1">{r.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1">{r.description}</p>
                <div className="text-[10px] text-slate-500 mt-2">Rows: {r.rowCount.toLocaleString('en-IN')} • Updated {r.lastGenerated}</div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <button
                  disabled={locked}
                  onClick={() => setPreviewReport(r)}
                  className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 disabled:text-slate-600"
                >
                  {locked ? 'Restricted' : 'Preview'}
                </button>
                <div className="flex gap-1.5">
                  <button
                    disabled={locked}
                    onClick={() => {
                      exportMisCsv(`${r.code}.csv`, ['Code', 'Report', 'SourceModules', 'Rows'], [[r.code, r.title, r.sourceModules.join('|'), r.rowCount]]);
                      onRecordExport(r.title, 'CSV', r.rowCount);
                      onNotify(`Downloaded ${r.code}.csv`, 'ok');
                    }}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-emerald-300"
                    title="Export CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={locked}
                    onClick={() => {
                      onRecordExport(r.title, 'Excel', r.rowCount);
                      onNotify(`Excel snapshot queued (demo) for ${r.title}.`, 'ok');
                    }}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300"
                    title="Export Excel (Demo)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={locked}
                    onClick={() => {
                      onRecordExport(r.title, 'PDF', r.rowCount);
                      onNotify(`PDF snapshot queued (demo) for ${r.title}.`, 'ok');
                    }}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300"
                    title="Export PDF (Demo)"
                  >
                    <FileText className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {previewReport && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setPreviewReport(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-mono text-emerald-300">{previewReport.code}</div>
                <h3 className="text-base font-bold text-white">{previewReport.title}</h3>
              </div>
              <button onClick={() => setPreviewReport(null)} className="text-xs text-slate-400 hover:text-white">Close</button>
            </div>
            <p className="text-xs text-slate-300">{previewReport.description}</p>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div>Source Modules: <span className="text-slate-200">{previewReport.sourceModules.join(', ')}</span></div>
              <div>Scope Rows: <span className="font-mono text-cyan-300">{previewReport.rowCount.toLocaleString('en-IN')}</span></div>
              <div>Role Access Check: <span className="text-emerald-300">Authorised ({state.role})</span></div>
              <div>Last Generated: <span className="font-mono">{previewReport.lastGenerated}</span></div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPreviewReport(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Close</button>
              <button
                onClick={() => {
                  exportMisCsv(`${previewReport.code}.csv`, ['Code', 'Title', 'Rows'], [[previewReport.code, previewReport.title, previewReport.rowCount]]);
                  onRecordExport(previewReport.title, 'CSV', previewReport.rowCount);
                  onNotify(`Exported ${previewReport.code}.csv`, 'ok');
                  setPreviewReport(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs text-white font-semibold"
              >
                Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
