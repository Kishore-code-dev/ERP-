import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { ExecMisSectionView, MisGlobalFilters } from '../types';
import { SCHOOL_SITES } from '../logic';
import {
  computeDistrictForecastRollups,
  computeForecastDashboardMetrics,
  computeZoneForecastRollups,
} from '../forecastLogic';
import { ProjectForecastRecord } from '../forecastTypes';

interface Props {
  view: Extract<
    ExecMisSectionView,
    'fc-dashboard' | 'fc-geo-state' | 'fc-geo-zone' | 'fc-geo-district' | 'fc-geo-school'
  >;
  forecasts: ProjectForecastRecord[];
  onFilterChange: (patch: Partial<MisGlobalFilters>) => void;
  onNavigate: (view: ExecMisSectionView) => void;
  onInspectForecast: (forecastId: string) => void;
}

export const ForecastDashboardAndGeoView: React.FC<Props> = ({
  view,
  forecasts,
  onFilterChange,
  onNavigate,
  onInspectForecast,
}) => {
  const [geoLevel, setGeoLevel] = useState<'state' | 'zone' | 'district' | 'school'>(
    view === 'fc-geo-zone'
      ? 'zone'
      : view === 'fc-geo-district'
        ? 'district'
        : view === 'fc-geo-school'
          ? 'school'
          : 'state'
  );

  const metrics = computeForecastDashboardMetrics(forecasts);
  const zoneRollups = computeZoneForecastRollups(forecasts).filter((r) => r.count > 0);
  const districtRollups = computeDistrictForecastRollups(forecasts).filter((r) => r.count > 0);

  const upcomingMilestones = forecasts
    .flatMap((f) =>
      f.milestones
        .filter((m) => m.actualOrCurrentPct < 100)
        .map((m) => ({
          forecastId: f.id,
          forecastCode: f.forecastCode,
          schoolCode: f.schoolCode,
          projectName: f.projectName,
          phaseLabel: m.phaseLabel,
          baselineDate: m.baselineDate,
          forecastDate: m.forecastDate,
          varianceDays: m.varianceDays,
          remainingActivity: m.remainingActivity,
        }))
    )
    .sort((a, b) => a.forecastDate.localeCompare(b.forecastDate))
    .slice(0, 6);

  const missingUpdatesList = forecasts.filter((f) => f.missingProgressUpdate);

  const scheduleBadge = (st: ProjectForecastRecord['scheduleStatus']) => {
    if (st === 'Early') return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    if (st === 'On Schedule') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    if (st === 'Delayed') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
  };

  if (forecasts.length === 0) {
    return (
      <div className="p-10 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
        <CalendarClock className="w-8 h-8 text-slate-500 mx-auto" />
        <div className="text-sm font-bold text-white">No forecasts match the active global filters</div>
        <p className="text-xs text-slate-400">
          Reset Zone, District, Project, or Financial Year filters to inspect completion forecasts, or create a new forecast.
        </p>
        <div className="pt-2 flex justify-center gap-2">
          <button
            onClick={() => onFilterChange({ zoneId: 'ALL', districtId: 'ALL', schoolCode: 'ALL', status: 'ALL', financialYear: 'All FY' })}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
          >
            Show All Scopes
          </button>
          <button
            onClick={() => onNavigate('fc-create')}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
          >
            Create Forecast
          </button>
        </div>
      </div>
    );
  }

  // Geographic Forecasting Views
  if (view.startsWith('fc-geo-')) {
    const activeTab =
      view === 'fc-geo-zone'
        ? 'zone'
        : view === 'fc-geo-district'
          ? 'district'
          : view === 'fc-geo-school'
            ? 'school'
            : geoLevel;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" /> Geographic Completion Forecasting (State → Zone → District → School)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Click any zone or district row to drill down into school and project completion forecasts using existing ENIL master locations.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'state', label: 'State-Level', route: 'fc-geo-state' as ExecMisSectionView },
              { id: 'zone', label: 'Zone-Wise', route: 'fc-geo-zone' as ExecMisSectionView },
              { id: 'district', label: 'District-Wise', route: 'fc-geo-district' as ExecMisSectionView },
              { id: 'school', label: 'School / Project', route: 'fc-geo-school' as ExecMisSectionView },
            ]).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setGeoLevel(t.id as typeof geoLevel);
                  onNavigate(t.route);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  activeTab === t.id
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(activeTab === 'state' || activeTab === 'zone') && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {activeTab === 'state' ? 'State Portfolio Summary & Zone Comparison' : 'Zone-Wise Completion Forecast Comparison'}
              </h4>
              <span className="text-[10px] text-emerald-300">
                Overall Forecasted Completion: <strong className="font-mono">{metrics.avgForecastPct}%</strong> (Baseline {metrics.avgBaselinePct}% • Actual {metrics.avgActualPct}%)
              </span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Zone</th>
                  <th className="p-3">Schools / Scope</th>
                  <th className="p-3">Forecasts</th>
                  <th className="p-3">Baseline %</th>
                  <th className="p-3">Actual %</th>
                  <th className="p-3">Forecast %</th>
                  <th className="p-3">Delayed / Attn</th>
                  <th className="p-3">Avg Variance</th>
                  <th className="p-3 text-right">Drill Down</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {zoneRollups.map((zr) => (
                  <tr key={zr.zone.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-white">
                      {zr.zone.name}
                      <div className="text-[10px] text-slate-400 font-normal">{zr.zone.state} • RM: {zr.zone.regionalManager}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-300">{zr.zone.schoolsCount.toLocaleString('en-IN')} schools</td>
                    <td className="p-3 font-mono text-white">{zr.count}</td>
                    <td className="p-3 font-mono text-slate-300">{zr.avgBaselinePct}%</td>
                    <td className="p-3 font-mono text-sky-300">{zr.avgActualPct}%</td>
                    <td className="p-3 font-mono font-bold text-emerald-300">{zr.avgForecastPct}%</td>
                    <td className="p-3 font-mono text-rose-300">{zr.delayed} ({zr.attention} attn)</td>
                    <td className="p-3 font-mono text-amber-300">+{zr.avgDelayDays}d</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          onFilterChange({ zoneId: zr.zone.id, districtId: 'ALL' });
                          onNavigate('fc-geo-district');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold hover:bg-emerald-600/30"
                      >
                        Districts <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(activeTab === 'state' || activeTab === 'district') && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Districts Ranked by Highest Projected Schedule Delay
              </h4>
              <span className="text-[10px] text-amber-300">Sorted descending by max projected slippage</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">District</th>
                  <th className="p-3">Zone</th>
                  <th className="p-3">District Mgr</th>
                  <th className="p-3">Actual vs Forecast</th>
                  <th className="p-3">Max Delay</th>
                  <th className="p-3">Missing Syncs</th>
                  <th className="p-3 text-right">Drill Down</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {districtRollups.map((dr) => (
                  <tr key={dr.district.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-white">
                      {dr.district.name} <span className="text-[10px] font-mono text-slate-400">({dr.district.code})</span>
                    </td>
                    <td className="p-3 text-slate-300">{dr.district.zoneName}</td>
                    <td className="p-3 text-slate-300">{dr.district.districtManager}</td>
                    <td className="p-3 font-mono">
                      <span className="text-sky-300">{dr.avgActualPct}%</span> → <span className="text-emerald-300 font-bold">{dr.avgForecastPct}%</span>
                    </td>
                    <td className="p-3 font-mono font-bold">
                      <span className={dr.maxDelay > 14 ? 'text-rose-300' : dr.maxDelay > 0 ? 'text-amber-300' : 'text-emerald-300'}>
                        {dr.maxDelay > 0 ? `+${dr.maxDelay} days` : `${dr.maxDelay} days`}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-amber-300">{dr.missingUpdates}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          onFilterChange({ zoneId: dr.district.zoneId, districtId: dr.district.id });
                          onNavigate('fc-geo-school');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-600/20 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold hover:bg-cyan-600/30"
                      >
                        Schools <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'school' && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                School &amp; Project-Level Completion Forecasts ({forecasts.length})
              </h4>
              <span className="text-[10px] text-slate-400">Distinguishes assumption-driven vs manual estimates</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">School / Project</th>
                  <th className="p-3">Mode</th>
                  <th className="p-3">Baseline End</th>
                  <th className="p-3">Expected End</th>
                  <th className="p-3">Variance</th>
                  <th className="p-3">Progress (B / A / F)</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {forecasts.map((f) => {
                  const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                  return (
                    <tr key={f.id} className="hover:bg-slate-800/40">
                      <td className="p-3">
                        <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                        <div className="text-[10px] text-slate-400">{f.projectName} • {site?.districtName}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          f.estimationMode === 'Manual Estimate'
                            ? 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                            : 'bg-sky-500/15 text-sky-200 border-sky-500/30'
                        }`}>
                          {f.estimationMode}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-300">{f.baselineCompletionDate}</td>
                      <td className="p-3 font-mono font-bold text-white">{f.expectedCompletionDate}</td>
                      <td className="p-3 font-mono font-bold">
                        <span className={f.projectedDelayDays > 3 ? 'text-rose-300' : f.projectedDelayDays < 0 ? 'text-cyan-300' : 'text-emerald-300'}>
                          {f.projectedDelayDays > 0 ? `+${f.projectedDelayDays}d` : `${f.projectedDelayDays}d`}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-300">
                        {f.baselineCompletionPct}% / <span className="text-sky-300">{f.actualCompletionPct}%</span> / <span className="text-emerald-300 font-bold">{f.forecastCompletionPct}%</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${scheduleBadge(f.scheduleStatus)}`}>
                          {f.scheduleStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onInspectForecast(f.id)}
                          className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Main Completion Forecast Dashboard (`fc-dashboard`)
  return (
    <div className="space-y-4">
      {/* Top 6 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Under Forecasting</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{metrics.total}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Active project forecasts</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">On Schedule</div>
          <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">{metrics.onSchedule}</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5">Within ±3d of baseline</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Forecast Early</div>
          <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{metrics.early}</div>
          <div className="text-[10px] text-cyan-400/80 mt-0.5">≥5 days ahead of plan</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Forecast Delayed</div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-1">{metrics.delayed}</div>
          <div className="text-[10px] text-amber-400/80 mt-0.5">Avg +{metrics.avgDelayDays}d variance</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-rose-500/30">
          <div className="text-[10px] font-bold uppercase text-rose-300">Mgmt Attention</div>
          <div className="text-2xl font-bold font-mono text-rose-300 mt-1">{metrics.attention}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">&gt;21d slip or missing sync</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30">
          <div className="text-[10px] font-bold uppercase text-emerald-300">Forecasted Completion</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{metrics.avgForecastPct}%</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Baseline {metrics.avgBaselinePct}% • Actual {metrics.avgActualPct}%</div>
        </div>
      </div>

      {/* Baseline vs Forecast Summary & Zone Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Baseline vs Actual vs Forecast Summary
            </h3>
            <button
              onClick={() => onNavigate('fc-cmp-forecast')}
              className="text-[11px] font-semibold text-emerald-300 hover:underline"
            >
              View Curves →
            </button>
          </div>
          <div className="space-y-3 pt-1">
            {[
              { label: 'Approved Baseline Target', val: metrics.avgBaselinePct, bar: 'bg-sky-500' },
              { label: 'Actual Recorded Progress', val: metrics.avgActualPct, bar: 'bg-cyan-400' },
              { label: 'Forecasted Completion (Period End)', val: metrics.avgForecastPct, bar: 'bg-emerald-500' },
              { label: 'Progress Data Completeness', val: metrics.avgDataCompletenessPct, bar: 'bg-indigo-400' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{row.label}</span>
                  <span className="font-mono font-bold text-white">{row.val}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.val}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>Forecasts use configurable team, material &amp; approval assumptions alongside manual estimates.</span>
            <button
              onClick={() => onNavigate('fc-create')}
              className="px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold"
            >
              + New Forecast
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" /> Zone &amp; District Forecast Overview
            </h3>
            <button
              onClick={() => onNavigate('fc-geo-zone')}
              className="text-[11px] font-semibold text-emerald-300 hover:underline"
            >
              Geo Drill-Down →
            </button>
          </div>
          <div className="space-y-2">
            {zoneRollups.map((zr) => (
              <button
                key={zr.zone.id}
                onClick={() => {
                  onFilterChange({ zoneId: zr.zone.id, districtId: 'ALL' });
                  onNavigate('fc-geo-district');
                }}
                className="w-full text-left p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{zr.zone.name}</span>
                  <span className="text-[11px] font-mono text-emerald-300">
                    Forecast {zr.avgForecastPct}% <span className="text-slate-500">({zr.count} projects)</span>
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-[10px] text-slate-400">
                  <span>On Track/Early: <strong className="text-cyan-300">{zr.onSchedule + zr.early}</strong></span>
                  <span>Delayed/Attn: <strong className="text-rose-300">{zr.delayed}</strong></span>
                  <span>Avg Delay: <strong className="text-amber-300">+{zr.avgDelayDays}d</strong></span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Milestones & Missing Progress Updates */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" /> Upcoming Project Completion Milestones
            </h3>
            <button onClick={() => onNavigate('fc-cmp-milestones')} className="text-[11px] font-semibold text-emerald-300 hover:underline">
              All Milestones →
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">School / Forecast</th>
                <th className="p-3">Milestone Phase</th>
                <th className="p-3">Baseline</th>
                <th className="p-3">Forecast</th>
                <th className="p-3">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {upcomingMilestones.map((um, idx) => (
                <tr key={`${um.forecastId}-${idx}`} className="hover:bg-slate-800/40">
                  <td className="p-3">
                    <button onClick={() => onInspectForecast(um.forecastId)} className="font-semibold text-white hover:text-emerald-300 text-left">
                      {um.schoolCode} • {um.forecastCode}
                    </button>
                    <div className="text-[10px] text-slate-400">{um.remainingActivity}</div>
                  </td>
                  <td className="p-3 text-slate-300">{um.phaseLabel}</td>
                  <td className="p-3 font-mono text-slate-400">{um.baselineDate}</td>
                  <td className="p-3 font-mono font-bold text-white">{um.forecastDate}</td>
                  <td className="p-3 font-mono font-bold">
                    <span className={um.varianceDays > 3 ? 'text-rose-300' : um.varianceDays < 0 ? 'text-cyan-300' : 'text-emerald-300'}>
                      {um.varianceDays > 0 ? `+${um.varianceDays}d` : `${um.varianceDays}d`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" /> Missing Progress Updates ({missingUpdatesList.length})
            </h3>
          </div>
          {missingUpdatesList.length === 0 ? (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> All filtered projects have fresh progress syncs.
            </div>
          ) : (
            <div className="space-y-2.5">
              {missingUpdatesList.map((f) => {
                const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                return (
                  <div key={f.id} className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{site?.schoolName || f.schoolCode}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                        {f.confidenceLevel} Confidence
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Last sync: <span className="font-mono text-amber-200">{f.lastProgressSync}</span> • Completeness {f.dataCompletenessPct}%
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-slate-400">{f.responsibleTeam}</span>
                      <button
                        onClick={() => onInspectForecast(f.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:underline"
                      >
                        <AlertTriangle className="w-3 h-3" /> Update Forecast
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
