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
        <div className="px-4 py-3 rounded-2xl lg-glass border-[#f6d48f]/35 text-xs text-[#dfd7ce] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#f6d48f] shrink-0" />
          <span>
            <strong className="text-[#f6d48f]">Data Sufficiency Notice:</strong> Historical accuracy is tracked only where closed school cycles provide verified baseline-to-actual comparisons. Regions marked <em>Limited Historical Data</em> reflect partial-quarter samples.
          </span>
        </div>

        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#8ec5e8]" /> Forecast Accuracy History
            </h3>
            <button
              onClick={() => handleExport(reportCatalog[8], 'CSV')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" /> Export Accuracy CSV
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
            <tbody className="divide-y divide-[#a39589]/15">
              {FORECAST_ACCURACY_HISTORY.map((row) => (
                <tr key={row.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{row.period}</td>
                  <td className="p-3 text-[#dfd7ce]">{row.zoneName}</td>
                  <td className="p-3 font-mono tabular-nums text-white/90">{row.forecastsEvaluated}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">±{row.meanAbsErrorDays} days</td>
                  <td className="p-3 font-mono tabular-nums font-bold text-[#8ec5e8]">{row.onTimeHitRatePct}%</td>
                  <td className="p-3">
                    <span className={`text-xs font-semibold whitespace-nowrap ${
                      row.dataSufficiency === 'Verified Sample' ? 'text-[#8ec5e8]' : 'text-[#f6d48f]'
                    }`}>
                      {row.dataSufficiency}
                    </span>
                  </td>
                  <td className="p-3 text-[#b5a89c]">{row.notes}</td>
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
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#8ec5e8]" /> Forecast &amp; MIS Report Export History ({state.reportHistory.length})
          </h3>
          <span className="text-[11px] text-[#b5a89c]">PDF/Excel simulated locally · CSV downloads real tabular data</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              <th className="p-3">Report Name</th>
              <th className="p-3">Format</th>
              <th className="p-3">Generated By</th>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Scope &amp; Rows</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {state.reportHistory.map((h) => (
              <tr key={h.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{h.reportName}</td>
                <td className="p-3 font-mono text-[#d6e9f7]">{h.format}</td>
                <td className="p-3 text-[#dfd7ce]">{h.generatedBy}</td>
                <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{h.generatedAt}</td>
                <td className="p-3 text-[#dfd7ce]">{h.scope} ({h.rows} rows)</td>
                <td className="p-3">
                  <span className="text-xs font-semibold text-[#8ec5e8] whitespace-nowrap">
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {displayedCatalog.map((r) => {
          const active = r.id === activeReport.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedReportId(r.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-colors space-y-2 ${
                active
                  ? 'lg-glass border-[#8ec5e8]/55'
                  : 'lg-glass hover:border-[#f6d48f]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-[#d6e9f7]">
                  {r.code}
                </span>
                <span className="text-[11px] text-[#b5a89c]">{r.scopeLabel} · {r.rowCount} rows</span>
              </div>
              <div className="text-xs font-bold text-white">{r.title}</div>
              <p className="text-[11px] text-[#dfd7ce]">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'PDF');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg lg-tile hover:border-[#e86a38]/45 text-[11px] font-semibold text-white"
                >
                  <FileText className="w-3 h-3 text-[#e86a38]" /> PDF (Sim)
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'Excel');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg lg-tile hover:border-[#8ec5e8]/45 text-[11px] font-semibold text-white"
                >
                  <FileSpreadsheet className="w-3 h-3 text-[#8ec5e8]" /> Excel (Sim)
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport(r, 'CSV');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5a89ad]/25 border border-[#8ec5e8]/45 text-[11px] font-semibold text-[#8ec5e8] hover:bg-[#5a89ad]/35"
                >
                  <Download className="w-3 h-3" /> CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Report Table Preview */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Live Preview: {activeReport.title}
            </h4>
            <div className="text-[11px] text-[#b5a89c]">
              Showing {preview.rows.length} filtered rows sourced from authoritative MIS &amp; Forecast rollups ({SCHOOL_SITES.length} representative sites)
            </div>
          </div>
          <button
            onClick={() => handleExport(activeReport, 'CSV')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              {preview.headers.map((h) => <th key={h} className="p-3">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {preview.rows.slice(0, 12).map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="p-3 text-white/90 font-mono text-[11px]">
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
