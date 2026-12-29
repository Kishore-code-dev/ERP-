import React, { useState } from 'react';
import {
  Activity,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Info,
} from 'lucide-react';
import { ExecMisSectionView, ExecMisState } from '../types';
import { SCHOOL_SITES, exportMisCsv } from '../logic';
import {
  FORECAST_ACCURACY_HISTORY,
  computeDistrictForecastRollups,
  computeZoneForecastRollups,
} from '../forecastLogic';
import { ProjectForecastRecord } from '../forecastTypes';

interface Props {
  view: Extract<
    ExecMisSectionView,
    'fc-rep-forecast' | 'fc-rep-deviation' | 'fc-rep-accuracy' | 'fc-rep-history'
  >;
  forecasts: ProjectForecastRecord[];
  state: ExecMisState;
  onRecordExport: (reportName: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

interface ForecastReportCatalogItem {
  id: string;
  code: string;
  title: string;
  scopeLabel: string;
  description: string;
  rowCount: number;
  buildCsv: () => { headers: string[]; rows: (string | number)[][] };
}

export const ForecastReportsView: React.FC<Props> = ({
  view,
  forecasts,
  state,
  onRecordExport,
  onNotify,
}) => {
  const [selectedReportId, setSelectedReportId] = useState<string>('fc-rep-1');

  const zoneRollups = computeZoneForecastRollups(forecasts).filter((z) => z.count > 0);
  const districtRollups = computeDistrictForecastRollups(forecasts).filter((d) => d.count > 0);
  const delayed = forecasts.filter((f) => f.projectedDelayDays > 3);
  const upcoming = forecasts
    .filter((f) => f.actualCompletionPct < 100)
    .sort((a, b) => a.expectedCompletionDate.localeCompare(b.expectedCompletionDate));
  const milestoneRows = forecasts.flatMap((f) =>
    f.milestones.map((m) => ({
      forecastCode: f.forecastCode,
      schoolCode: f.schoolCode,
      phaseLabel: m.phaseLabel,
      baselineDate: m.baselineDate,
      forecastDate: m.forecastDate,
      varianceDays: m.varianceDays,
    }))
  );

  const reportCatalog: ForecastReportCatalogItem[] = [
    {
      id: 'fc-rep-1',
      code: 'FC-RPT-STT',
      title: 'State-Level Completion Forecast Report',
      scopeLabel: 'State Portfolio',
      description: 'Consolidated baseline vs actual vs forecasted completion across all active zones.',
      rowCount: zoneRollups.length,
      buildCsv: () => ({
        headers: ['Zone', 'Forecasts', 'Baseline %', 'Actual %', 'Forecast %', 'Avg Delay (d)'],
        rows: zoneRollups.map((z) => [z.zone.name, z.count, z.avgBaselinePct, z.avgActualPct, z.avgForecastPct, z.avgDelayDays]),
      }),
    },
    {
      id: 'fc-rep-2',
      code: 'FC-RPT-ZON',
      title: 'Zone-Wise Completion Forecast Report',
      scopeLabel: '4 Zones',
      description: 'Comparative zone forecast readiness, early vs delayed distribution, and variance.',
      rowCount: zoneRollups.length,
      buildCsv: () => ({
        headers: ['Zone', 'On Schedule', 'Early', 'Delayed', 'Missing Updates', 'Forecast %'],
        rows: zoneRollups.map((z) => [z.zone.name, z.onSchedule, z.early, z.delayed, z.missingUpdates, z.avgForecastPct]),
      }),
    },
    {
      id: 'fc-rep-3',
      code: 'FC-RPT-DST',
      title: 'District-Wise Completion Forecast Report',
      scopeLabel: 'Districts',
      description: 'District ranking by projected delay duration, manager accountability, and forecast %.',
      rowCount: districtRollups.length,
      buildCsv: () => ({
        headers: ['District', 'Zone', 'Manager', 'Actual %', 'Forecast %', 'Max Delay (d)'],
        rows: districtRollups.map((d) => [d.district.name, d.district.zoneName, d.district.districtManager, d.avgActualPct, d.avgForecastPct, d.maxDelay]),
      }),
    },
    {
      id: 'fc-rep-4',
      code: 'FC-RPT-SCH',
      title: 'School-Wise Completion Forecast Report',
      scopeLabel: 'Schools & Plants',
      description: 'Granular school/project forecast dates, mode (calculated vs manual), and approval status.',
      rowCount: forecasts.length,
      buildCsv: () => ({
        headers: ['Forecast Code', 'School Code', 'Project', 'Mode', 'Baseline End', 'Expected End', 'Variance (d)', 'Status'],
        rows: forecasts.map((f) => [f.forecastCode, f.schoolCode, f.projectName, f.estimationMode, f.baselineCompletionDate, f.expectedCompletionDate, f.projectedDelayDays, f.workflowStatus]),
      }),
    },
    {
      id: 'fc-rep-5',
      code: 'FC-RPT-BAF',
      title: 'Baseline vs Actual vs Forecast Report',
      scopeLabel: 'Schedule Comparison',
      description: 'Side-by-side baseline completion %, actual recorded %, and forecast completion %.',
      rowCount: forecasts.length,
      buildCsv: () => ({
        headers: ['Forecast Code', 'School', 'Baseline %', 'Actual %', 'Forecast %', 'Confidence'],
        rows: forecasts.map((f) => [f.forecastCode, f.schoolCode, f.baselineCompletionPct, f.actualCompletionPct, f.forecastCompletionPct, f.confidenceLevel]),
      }),
    },
    {
      id: 'fc-rep-6',
      code: 'FC-RPT-DLY',
      title: 'Delayed Project Forecast Report',
      scopeLabel: 'Risk & Bottlenecks',
      description: 'Projects projected to miss baseline dates with categorized delay reasons and responsible teams.',
      rowCount: delayed.length,
      buildCsv: () => ({
        headers: ['Forecast Code', 'School', 'Pending Stage', 'Delay Category', 'Delay (d)', 'Responsible Team'],
        rows: delayed.map((f) => [f.forecastCode, f.schoolCode, f.pendingStage, f.delayCategory, f.projectedDelayDays, f.responsibleTeam]),
      }),
    },
    {
      id: 'fc-rep-7',
      code: 'FC-RPT-UPC',
      title: 'Upcoming Completion Report',
      scopeLabel: 'Near-Term Handovers',
      description: 'Active installations sorted chronologically by forecasted completion date.',
      rowCount: upcoming.length,
      buildCsv: () => ({
        headers: ['Expected Date', 'Forecast Code', 'School', 'Actual %', 'Forecast %', 'Pending Stage'],
        rows: upcoming.map((f) => [f.expectedCompletionDate, f.forecastCode, f.schoolCode, f.actualCompletionPct, f.forecastCompletionPct, f.pendingStage]),
      }),
    },
    {
      id: 'fc-rep-8',
      code: 'FC-RPT-MIL',
      title: 'Milestone Deviation Report',
      scopeLabel: 'Milestones',
      description: 'Milestone-by-milestone baseline vs forecasted target date variance log.',
      rowCount: milestoneRows.length,
      buildCsv: () => ({
        headers: ['Forecast Code', 'School', 'Milestone', 'Baseline Date', 'Forecast Date', 'Variance (d)'],
        rows: milestoneRows.map((m) => [m.forecastCode, m.schoolCode, m.phaseLabel, m.baselineDate, m.forecastDate, m.varianceDays]),
      }),
    },
    {
      id: 'fc-rep-9',
      code: 'FC-RPT-ACC',
      title: 'Forecast Accuracy History Report',
      scopeLabel: 'Historical Validation',
      description: 'Evaluates prior forecast MAE (days) and on-time hit rate with explicit data-sufficiency flags.',
      rowCount: FORECAST_ACCURACY_HISTORY.length,
      buildCsv: () => ({
        headers: ['Period', 'Zone', 'Forecasts Evaluated', 'MAE (Days)', 'Hit Rate %', 'Data Sufficiency'],
        rows: FORECAST_ACCURACY_HISTORY.map((a) => [a.period, a.zoneName, a.forecastsEvaluated, a.meanAbsErrorDays, a.onTimeHitRatePct, a.dataSufficiency]),
      }),
    },
  ];

  const handleExport = (item: ForecastReportCatalogItem, format: 'PDF' | 'Excel' | 'CSV') => {
    if (format === 'CSV') {
      const { headers, rows } = item.buildCsv();
      exportMisCsv(`${item.code.toLowerCase()}.csv`, headers, rows);
    }
    onRecordExport(item.title, format, item.rowCount);
    onNotify(
      format === 'CSV'
        ? `Downloaded CSV and logged "${item.title}" in Export History.`
        : `Simulated ${format} export generated (UI Demo) and logged in Export History.`,
      'ok'
    );
  };

  // Forecast Accuracy History View (`fc-rep-accuracy`)
  if (view === 'fc-rep-accuracy') {
    return (
      <div className="space-y-4">
        <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            <strong>Data Sufficiency Notice:</strong> Historical accuracy is tracked only where closed school cycles provide verified baseline-to-actual comparisons. Regions marked <em>Limited Historical Data</em> reflect partial-quarter samples.
          </span>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" /> Forecast Accuracy History
            </h3>
            <button
              onClick={() => handleExport(reportCatalog[8], 'CSV')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export Accuracy CSV
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Quarter / Period</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Evaluated</th>
                <th className="p-3">Mean Abs Error</th>
                <th className="p-3">On-Time Hit Rate</th>
                <th className="p-3">Data Sufficiency</th>
                <th className="p-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {FORECAST_ACCURACY_HISTORY.map((row) => (
                <tr key={row.id}>
                  <td className="p-3 font-semibold text-white">{row.period}</td>
                  <td className="p-3 text-slate-300">{row.zoneName}</td>
                  <td className="p-3 font-mono text-slate-200">{row.forecastsEvaluated}</td>
                  <td className="p-3 font-mono text-cyan-300">±{row.meanAbsErrorDays} days</td>
                  <td className="p-3 font-mono font-bold text-emerald-300">{row.onTimeHitRatePct}%</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      row.dataSufficiency === 'Verified Sample'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      {row.dataSufficiency}
                    </span>
                  </td>
                  <td className="p-3 text-slate-400">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Export History View (`fc-rep-history`)
  if (view === 'fc-rep-history') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" /> Forecast &amp; MIS Report Export History ({state.reportHistory.length})
          </h3>
          <span className="text-[10px] text-slate-400">PDF/Excel simulated locally • CSV downloads real tabular data</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Report Name</th>
              <th className="p-3">Format</th>
              <th className="p-3">Generated By</th>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Scope &amp; Rows</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.reportHistory.map((h) => (
              <tr key={h.id}>
                <td className="p-3 font-semibold text-white">{h.reportName}</td>
                <td className="p-3 font-mono text-cyan-300">{h.format}</td>
                <td className="p-3 text-slate-300">{h.generatedBy}</td>
                <td className="p-3 font-mono text-slate-400">{h.generatedAt}</td>
                <td className="p-3 text-slate-300">{h.scope} ({h.rows} rows)</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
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

  // Forecast & Schedule Deviation Reports Hub (`fc-rep-forecast` | `fc-rep-deviation`)
  const displayedCatalog =
    view === 'fc-rep-deviation'
      ? reportCatalog.filter((r) => ['fc-rep-5', 'fc-rep-6', 'fc-rep-8'].includes(r.id))
      : reportCatalog;
  const activeReport =
    displayedCatalog.find((r) => r.id === selectedReportId) || displayedCatalog[0];
  const preview = activeReport.buildCsv();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {displayedCatalog.map((r) => {
          const active = r.id === activeReport.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedReportId(r.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-colors space-y-2 ${
                active
                  ? 'bg-emerald-950/25 border-emerald-500/50'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300">
                  {r.code}
                </span>
                <span className="text-[10px] text-slate-400">{r.scopeLabel} • {r.rowCount} rows</span>
              </div>
              <div className="text-xs font-bold text-white">{r.title}</div>
              <p className="text-[11px] text-slate-400">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'PDF');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950 border border-slate-700 hover:border-slate-500 text-[10px] font-semibold text-slate-200"
                >
                  <FileText className="w-3 h-3 text-rose-300" /> PDF (Sim)
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'Excel');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950 border border-slate-700 hover:border-slate-500 text-[10px] font-semibold text-slate-200"
                >
                  <FileSpreadsheet className="w-3 h-3 text-emerald-300" /> Excel (Sim)
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'CSV');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-[10px] font-semibold text-emerald-300"
                >
                  <Download className="w-3 h-3" /> CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Report Table Preview */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Live Preview: {activeReport.title}
            </h4>
            <div className="text-[10px] text-slate-400">
              Showing {preview.rows.length} filtered rows sourced from authoritative MIS &amp; Forecast rollups ({SCHOOL_SITES.length} representative sites)
            </div>
          </div>
          <button
            onClick={() => handleExport(activeReport, 'CSV')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              {preview.headers.map((h) => <th key={h} className="p-3">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {preview.rows.slice(0, 12).map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="p-3 text-slate-200 font-mono text-[11px]">
                    {String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
