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
        <div className="flex flex-wrap items-center justify-between gap-2 lg-glass rounded-2xl px-4 py-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Bell className="w-4 h-4 text-[#f6d48f]" /> Executive Alerts &amp; Notifications ({visible.length})</h3>
          <span className="text-[11px] text-[#b5a89c]">Role-scoped visibility active ({state.role})</span>
        </div>

        {visible.length === 0 ? (
          <div className="p-8 rounded-[26px] lg-glass text-center text-xs text-[#b5a89c]">
            No alerts match this filter for your current role scope.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visible.map((a) => (
              <div key={a.id} className={`p-4 rounded-2xl lg-glass flex flex-col md:flex-row md:items-center justify-between gap-3 ${!a.acknowledged && a.severity === 'Critical' ? 'border-[#e86a38]/45' : ''}`}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[11px] font-bold uppercase ${
                      a.severity === 'Critical' ? 'text-[#e86a38]'
                      : a.severity === 'High' ? 'text-[#f6d48f]'
                      : 'text-[#d6e9f7]'
                    }`}>{a.severity}</span>
                    <span className="text-[#8b8178]">·</span>
                    <span className="text-xs font-bold text-white">{a.title}</span>
                    <span className="text-[11px] text-[#b5a89c]">· {a.category}</span>
                  </div>
                  <p className="text-xs text-[#dfd7ce]">{a.detail}</p>
                  <div className="text-[11px] text-[#b5a89c]">{a.department} · {a.location} · Ref: <span className="font-mono">{a.sourceRef}</span> · {a.timestamp}</div>
                </div>
                <div className="shrink-0">
                  {a.acknowledged ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8ec5e8] whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ack by {a.acknowledgedBy}
                    </span>
                  ) : (
                    <button
                      disabled={!canAck}
                      onClick={() => onAckAlert(a.id)}
                      className="px-3.5 py-1.5 rounded-xl lg-primary-btn disabled:opacity-45 text-xs font-semibold whitespace-nowrap"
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
        <div className="px-4 py-2.5 rounded-2xl lg-glass text-xs text-[#f6d48f] flex items-center gap-2">
          <MailWarning className="w-4 h-4 shrink-0" />
          <span>Automated email distribution is configurable only and <strong className="text-white">not connected</strong> to an active mail service in this UI prototype.</span>
        </div>

        <div className="p-5 rounded-[26px] lg-glass space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-[#8ec5e8]" /> Custom Report Builder</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Template Name</span><input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="e.g., South Zone Weekly MIS" className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white" /></label>
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Group By</span><select value={tplGroup} onChange={(e) => setTplGroup(e.target.value as CustomReportTemplate['groupBy'])} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"><option>State</option><option>Zone</option><option>District</option><option>School</option><option>Status</option></select></label>
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Sort Order</span><select value={tplSort} onChange={(e) => setTplSort(e.target.value as CustomReportTemplate['sortBy'])} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"><option>Progress Desc</option><option>Delay Desc</option><option>Capacity Desc</option><option>Name Asc</option></select></label>
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Layout</span><select value={tplLayout} onChange={(e) => setTplLayout(e.target.value as CustomReportTemplate['layout'])} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"><option>Table + Chart</option><option>Table Only</option><option>Chart Summary</option></select></label>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="text-[#b5a89c] font-semibold">Select Source Modules</div>
            <div className="flex flex-wrap gap-2">
              {modChoices.map((m) => {
                const locked = m === 'Finance' && !showFin;
                const active = tplModules.includes(m);
                return (
                  <button
                    key={m}
                    disabled={locked}
                    onClick={() => setTplModules((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))}
                    className={`px-2.5 py-1 rounded-lg border font-medium whitespace-nowrap ${locked ? 'bg-[#0a0908]/40 border-[#a39589]/20 text-[#8b8178] cursor-not-allowed' : active ? 'bg-[#5a89ad]/30 border-[#8ec5e8]/50 text-[#8ec5e8]' : 'lg-tile text-[#dfd7ce] hover:text-white'}`}
                  >
                    {locked ? 'Locked · ' : active ? '✓ ' : ''}{m}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-3 border-t border-[#a39589]/25">
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Schedule Frequency</span><select value={tplFreq} onChange={(e) => setTplFreq(e.target.value as CustomReportTemplate['scheduleFreq'])} className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white"><option>None</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label>
            <label className="space-y-1"><span className="text-[#b5a89c] font-semibold">Email Recipients (Config Only)</span><input value={tplEmailTo} onChange={(e) => setTplEmailTo(e.target.value)} placeholder="board@enil.example" className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white" /></label>
            <div className="flex items-end gap-2">
              <button onClick={() => setTplEmailOn((v) => !v)} className={`px-3 py-2 rounded-xl border font-semibold whitespace-nowrap ${tplEmailOn ? 'bg-[#f6d48f]/20 border-[#f6d48f]/45 text-[#f6d48f]' : 'lg-tile text-[#b5a89c]'}`}>
                {tplEmailOn ? 'Email: Not Connected' : 'Enable Email Config'}
              </button>
              <button onClick={handleSave} className="px-4 py-2 rounded-xl lg-primary-btn font-semibold whitespace-nowrap">Save Template</button>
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
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">{view === 'rep-scheduled' ? 'Scheduled Reports Configuration' : 'Reusable Custom Report Templates'}</h3>
          <span className="text-[11px] text-[#f6d48f]">Email delivery: Configurable (Not Connected)</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr><th className="p-3">Template</th><th className="p-3">Modules</th><th className="p-3">Group / Layout</th><th className="p-3">Schedule</th><th className="p-3">Email Status</th><th className="p-3 text-right">Export</th></tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {list.map((t) => (
              <tr key={t.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{t.name}<div className="text-[11px] text-[#b5a89c] font-normal">By {t.createdBy} · {t.createdAt}</div></td>
                <td className="p-3 text-[#dfd7ce]">{t.modules.join(', ')}</td>
                <td className="p-3 text-[#dfd7ce]">{t.groupBy} · {t.layout}</td>
                <td className="p-3 font-mono text-[#d6e9f7]">{t.scheduleFreq}</td>
                <td className="p-3"><span className="text-[11px] font-semibold text-[#f6d48f] whitespace-nowrap">Not Connected</span></td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => {
                      exportMisCsv(`${t.id}.csv`, ['Template', 'Modules', 'GroupBy', 'Schedule'], [[t.name, t.modules.join('|'), t.groupBy, t.scheduleFreq]]);
                      onRecordExport(t.name, 'CSV', 26);
                      onNotify(`Exported CSV for "${t.name}".`, 'ok');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white hover:bg-white/25 font-semibold whitespace-nowrap"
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
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25"><h3 className="text-sm font-bold text-white">Report Generation &amp; Distribution History</h3></div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr><th className="p-3">Report</th><th className="p-3">Format</th><th className="p-3">Generated By</th><th className="p-3">Scope</th><th className="p-3">Rows</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {state.reportHistory.map((h) => (
              <tr key={h.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{h.reportName}<div className="text-[11px] text-[#b5a89c] font-mono font-normal">{h.generatedAt}</div></td>
                <td className="p-3 font-mono text-[#d6e9f7]">{h.format}</td>
                <td className="p-3 text-[#dfd7ce]">{h.generatedBy}</td>
                <td className="p-3 text-[#dfd7ce]">{h.scope}</td>
                <td className="p-3 font-mono tabular-nums text-white/90">{h.rows.toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8ec5e8] whitespace-nowrap">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    {h.status}
                  </span>
                </td>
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
          className="px-3.5 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-xs text-white w-full sm:w-72"
        />
        <span className="text-[11px] text-[#b5a89c]">PDF / Excel / CSV export simulation · Respects role permissions</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {reports.map((r) => {
          const locked = r.requiresFinancialAccess && !showFin;
          return (
            <div key={r.id} className="p-4 rounded-2xl lg-glass flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#8ec5e8] font-bold">{r.code} · {r.category}</span>
                  {locked && <Lock className="w-3.5 h-3.5 text-[#e86a38]" />}
                </div>
                <h4 className="text-sm font-bold text-white mt-1">{r.title}</h4>
                <p className="text-[11px] text-[#dfd7ce] mt-1 leading-relaxed">{r.description}</p>
                <div className="text-[11px] text-[#b5a89c] mt-2 font-mono">Rows: {r.rowCount.toLocaleString('en-IN')} · Updated {r.lastGenerated}</div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#a39589]/20">
                <button
                  disabled={locked}
                  onClick={() => setPreviewReport(r)}
                  className="text-xs font-semibold text-[#d6e9f7] hover:text-white disabled:text-[#8b8178]"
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
                    className="p-1.5 rounded-lg lg-tile hover:bg-white/15 disabled:opacity-40 text-[#8ec5e8]"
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
                    className="p-1.5 rounded-lg lg-tile hover:bg-white/15 disabled:opacity-40 text-[#d6e9f7]"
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
                    className="p-1.5 rounded-lg lg-tile hover:bg-white/15 disabled:opacity-40 text-[#f6d48f]"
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
        <div className="fixed inset-0 z-50 bg-[#0a0908]/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreviewReport(null)}>
          <div className="lg-glass rounded-[26px] max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#8ec5e8]">{previewReport.code}</div>
                <h3 className="text-base font-bold text-white">{previewReport.title}</h3>
              </div>
              <button onClick={() => setPreviewReport(null)} className="text-xs text-[#b5a89c] hover:text-white">Close</button>
            </div>
            <p className="text-xs text-[#dfd7ce]">{previewReport.description}</p>
            <div className="p-3.5 rounded-2xl lg-tile text-[11px] text-[#b5a89c] space-y-1">
              <div>Source Modules: <span className="text-white">{previewReport.sourceModules.join(', ')}</span></div>
              <div>Scope Rows: <span className="font-mono text-[#d6e9f7]">{previewReport.rowCount.toLocaleString('en-IN')}</span></div>
              <div>Role Access Check: <span className="text-[#8ec5e8]">Authorised ({state.role})</span></div>
              <div>Last Generated: <span className="font-mono">{previewReport.lastGenerated}</span></div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPreviewReport(null)} className="px-3.5 py-1.5 rounded-xl lg-tile text-xs text-white font-medium">Close</button>
              <button
                onClick={() => {
                  exportMisCsv(`${previewReport.code}.csv`, ['Code', 'Title', 'Rows'], [[previewReport.code, previewReport.title, previewReport.rowCount]]);
                  onRecordExport(previewReport.title, 'CSV', previewReport.rowCount);
                  onNotify(`Exported ${previewReport.code}.csv`, 'ok');
                  setPreviewReport(null);
                }}
                className="px-4 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold"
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
