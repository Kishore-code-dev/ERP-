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

  const scheduleTone = (st: ProjectForecastRecord['scheduleStatus']) => {
    if (st === 'Early') return 'text-[#d6e9f7]';
    if (st === 'On Schedule') return 'text-[#8ec5e8]';
    if (st === 'Delayed') return 'text-[#f6d48f]';
    return 'text-[#e86a38]';
  };

  if (forecasts.length === 0) {
    return (
      <div className="p-10 rounded-[26px] lg-glass text-center space-y-2.5">
        <CalendarClock className="w-8 h-8 text-[#b5a89c] mx-auto" />
        <div className="text-sm font-bold text-white">No forecasts match the active global filters</div>
        <p className="text-xs text-[#dfd7ce]">
          Reset Zone, District, Project, or Financial Year filters to inspect completion forecasts, or create a new forecast.
        </p>
        <div className="pt-2 flex justify-center gap-2">
          <button
            onClick={() => onFilterChange({ zoneId: 'ALL', districtId: 'ALL', schoolCode: 'ALL', status: 'ALL', financialYear: 'All FY' })}
            className="px-3.5 py-1.5 rounded-xl lg-tile hover:border-[#f6d48f]/45 text-xs font-semibold text-white"
          >
            Show All Scopes
          </button>
          <button
            onClick={() => onNavigate('fc-create')}
            className="px-3.5 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold"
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
        <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[26px] p-4 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#8ec5e8]" /> Geographic Completion Forecasting (State → Zone → District → School)
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">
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
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                  activeTab === t.id
                    ? 'lg-primary-btn border-transparent'
                    : 'lg-tile text-[#dfd7ce] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(activeTab === 'state' || activeTab === 'zone') && (
          <div className="rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#dfd7ce]">
                {activeTab === 'state' ? 'State Portfolio Summary & Zone Comparison' : 'Zone-Wise Completion Forecast Comparison'}
              </h4>
              <span className="text-[11px] text-[#8ec5e8]">
                Overall Forecasted Completion: <strong className="font-mono tabular-nums">{metrics.avgForecastPct}%</strong> (Baseline {metrics.avgBaselinePct}% · Actual {metrics.avgActualPct}%)
              </span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
              <tbody className="divide-y divide-[#a39589]/15">
                {zoneRollups.map((zr) => (
                  <tr key={zr.zone.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-white">
                      {zr.zone.name}
                      <div className="text-[11px] text-[#b5a89c] font-normal">{zr.zone.state} · RM: {zr.zone.regionalManager}</div>
                    </td>
                    <td className="p-3 font-mono tabular-nums text-[#dfd7ce] whitespace-nowrap">{zr.zone.schoolsCount.toLocaleString('en-IN')} schools</td>
                    <td className="p-3 font-mono tabular-nums text-white">{zr.count}</td>
                    <td className="p-3 font-mono tabular-nums text-[#dfd7ce]">{zr.avgBaselinePct}%</td>
                    <td className="p-3 font-mono tabular-nums text-[#d6e9f7]">{zr.avgActualPct}%</td>
                    <td className="p-3 font-mono tabular-nums font-bold text-[#8ec5e8]">{zr.avgForecastPct}%</td>
                    <td className="p-3 font-mono tabular-nums text-[#e86a38] whitespace-nowrap">{zr.delayed} ({zr.attention} attn)</td>
                    <td className="p-3 font-mono tabular-nums text-[#f6d48f]">+{zr.avgDelayDays}d</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          onFilterChange({ zoneId: zr.zone.id, districtId: 'ALL' });
                          onNavigate('fc-geo-district');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5a89ad]/20 border border-[#8ec5e8]/40 text-[#8ec5e8] text-[11px] font-semibold hover:bg-[#5a89ad]/30 whitespace-nowrap"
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
          <div className="rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#dfd7ce]">
                Districts Ranked by Highest Projected Schedule Delay
              </h4>
              <span className="text-[11px] text-[#f6d48f]">Sorted descending by max projected slippage</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
              <tbody className="divide-y divide-[#a39589]/15">
                {districtRollups.map((dr) => (
                  <tr key={dr.district.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-white">
                      {dr.district.name} <span className="text-[11px] font-mono text-[#b5a89c]">({dr.district.code})</span>
                    </td>
                    <td className="p-3 text-[#dfd7ce]">{dr.district.zoneName}</td>
                    <td className="p-3 text-[#dfd7ce]">{dr.district.districtManager}</td>
                    <td className="p-3 font-mono tabular-nums whitespace-nowrap">
                      <span className="text-[#d6e9f7]">{dr.avgActualPct}%</span> → <span className="text-[#8ec5e8] font-bold">{dr.avgForecastPct}%</span>
                    </td>
                    <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                      <span className={dr.maxDelay > 14 ? 'text-[#e86a38]' : dr.maxDelay > 0 ? 'text-[#f6d48f]' : 'text-[#8ec5e8]'}>
                        {dr.maxDelay > 0 ? `+${dr.maxDelay} days` : `${dr.maxDelay} days`}
                      </span>
                    </td>
                    <td className="p-3 font-mono tabular-nums text-[#f6d48f]">{dr.missingUpdates}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          onFilterChange({ zoneId: dr.district.zoneId, districtId: dr.district.id });
                          onNavigate('fc-geo-school');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#d6e9f7]/15 border border-[#d6e9f7]/35 text-[#d6e9f7] text-[11px] font-semibold hover:bg-[#d6e9f7]/25 whitespace-nowrap"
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
          <div className="rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#dfd7ce]">
                School &amp; Project-Level Completion Forecasts ({forecasts.length})
              </h4>
              <span className="text-[11px] text-[#b5a89c]">Distinguishes assumption-driven vs manual estimates</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
              <tbody className="divide-y divide-[#a39589]/15">
                {forecasts.map((f) => {
                  const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                  return (
                    <tr key={f.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3">
                        <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                        <div className="text-[11px] text-[#b5a89c]">{f.projectName} · {site?.districtName}</div>
                      </td>
                      <td className="p-3">
                        <span className={`text-[11px] font-medium whitespace-nowrap ${
                          f.estimationMode === 'Manual Estimate' ? 'text-[#f6d48f]' : 'text-[#d6e9f7]'
                        }`}>
                          {f.estimationMode}
                        </span>
                      </td>
                      <td className="p-3 font-mono tabular-nums text-[#dfd7ce] whitespace-nowrap">{f.baselineCompletionDate}</td>
                      <td className="p-3 font-mono tabular-nums font-bold text-white whitespace-nowrap">{f.expectedCompletionDate}</td>
                      <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                        <span className={f.projectedDelayDays > 3 ? 'text-[#e86a38]' : f.projectedDelayDays < 0 ? 'text-[#d6e9f7]' : 'text-[#8ec5e8]'}>
                          {f.projectedDelayDays > 0 ? `+${f.projectedDelayDays}d` : `${f.projectedDelayDays}d`}
                        </span>
                      </td>
                      <td className="p-3 font-mono tabular-nums text-[11px] text-[#dfd7ce] whitespace-nowrap">
                        {f.baselineCompletionPct}% / <span className="text-[#d6e9f7]">{f.actualCompletionPct}%</span> / <span className="text-[#8ec5e8] font-bold">{f.forecastCompletionPct}%</span>
                      </td>
                      <td className="p-3">
                        <span className={`text-xs font-semibold whitespace-nowrap ${scheduleTone(f.scheduleStatus)}`}>
                          {f.scheduleStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onInspectForecast(f.id)}
                          className="px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 hover:bg-white/25 text-white text-[11px] font-semibold"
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
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Under Forecasting</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{metrics.total}</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Active project forecasts</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">On Schedule</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#8ec5e8] mt-1">{metrics.onSchedule}</div>
          <div className="text-[11px] text-[#8ec5e8]/85 mt-0.5">Within ±3d of baseline</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Forecast Early</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#d6e9f7] mt-1">{metrics.early}</div>
          <div className="text-[11px] text-[#d6e9f7]/85 mt-0.5">≥5 days ahead of plan</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Forecast Delayed</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#f6d48f] mt-1">{metrics.delayed}</div>
          <div className="text-[11px] text-[#f6d48f]/85 mt-0.5">Avg +{metrics.avgDelayDays}d variance</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass border-[#e86a38]/35">
          <div className="text-xs font-medium text-[#f6c4ae]">Mgmt Attention</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#e86a38] mt-1">{metrics.attention}</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">&gt;21d slip or missing sync</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass border-[#8ec5e8]/35">
          <div className="text-xs font-medium text-[#8ec5e8]">Forecasted Completion</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{metrics.avgForecastPct}%</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Base {metrics.avgBaselinePct}% · Act {metrics.avgActualPct}%</div>
        </div>
      </div>

      {/* Baseline vs Forecast Summary & Zone Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="p-5 rounded-[26px] lg-glass space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#8ec5e8]" /> Baseline vs Actual vs Forecast Summary
            </h3>
            <button
              onClick={() => onNavigate('fc-cmp-forecast')}
              className="text-xs font-semibold text-[#d6e9f7] hover:underline whitespace-nowrap"
            >
              View Curves →
            </button>
          </div>
          <div className="space-y-3 pt-1">
            {[
              { label: 'Approved Baseline Target', val: metrics.avgBaselinePct, bar: 'bg-[#d6e9f7]' },
              { label: 'Actual Recorded Progress', val: metrics.avgActualPct, bar: 'bg-[#f6d48f]' },
              { label: 'Forecasted Completion (Period End)', val: metrics.avgForecastPct, bar: 'bg-[#8ec5e8]' },
              { label: 'Progress Data Completeness', val: metrics.avgDataCompletenessPct, bar: 'bg-[#c97834]' },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#dfd7ce]">{row.label}</span>
                  <span className="font-mono tabular-nums font-bold text-white">{row.val}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#0a0908]/70 border border-[#a39589]/20 overflow-hidden">
                  <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.val}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="pt-2.5 border-t border-[#a39589]/25 text-xs text-[#b5a89c] flex flex-wrap items-center justify-between gap-2">
            <span>Forecasts pair configurable team, material &amp; approval assumptions with manual estimates.</span>
            <button
              onClick={() => onNavigate('fc-create')}
              className="px-3 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold whitespace-nowrap shrink-0"
            >
              + New Forecast
            </button>
          </div>
        </div>

        <div className="p-5 rounded-[26px] lg-glass space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#f6d48f]" /> Zone &amp; District Forecast Overview
            </h3>
            <button
              onClick={() => onNavigate('fc-geo-zone')}
              className="text-xs font-semibold text-[#d6e9f7] hover:underline whitespace-nowrap"
            >
              Geo Drill-Down →
            </button>
          </div>
          <div className="space-y-2.5">
            {zoneRollups.map((zr) => (
              <button
                key={zr.zone.id}
                onClick={() => {
                  onFilterChange({ zoneId: zr.zone.id, districtId: 'ALL' });
                  onNavigate('fc-geo-district');
                }}
                className="w-full text-left p-3 rounded-2xl lg-tile hover:border-[#8ec5e8]/50 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{zr.zone.name}</span>
                  <span className="text-xs font-mono tabular-nums text-[#8ec5e8]">
                    Forecast {zr.avgForecastPct}% <span className="text-[#b5a89c]">({zr.count} projects)</span>
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-[#b5a89c]">
                  <span>On Track/Early: <strong className="text-[#d6e9f7]">{zr.onSchedule + zr.early}</strong></span>
                  <span>Delayed/Attn: <strong className="text-[#e86a38]">{zr.delayed}</strong></span>
                  <span>Avg Delay: <strong className="text-[#f6d48f]">+{zr.avgDelayDays}d</strong></span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Milestones & Missing Progress Updates */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#d6e9f7]" /> Upcoming Project Completion Milestones
            </h3>
            <button onClick={() => onNavigate('fc-cmp-milestones')} className="text-xs font-semibold text-[#d6e9f7] hover:underline whitespace-nowrap">
              All Milestones →
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr>
                <th className="p-3">School / Forecast</th>
                <th className="p-3">Milestone Phase</th>
                <th className="p-3">Baseline</th>
                <th className="p-3">Forecast</th>
                <th className="p-3">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {upcomingMilestones.map((um, idx) => (
                <tr key={`${um.forecastId}-${idx}`} className="hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <button onClick={() => onInspectForecast(um.forecastId)} className="font-semibold text-white hover:text-[#f6d48f] text-left">
                      {um.schoolCode} · {um.forecastCode}
                    </button>
                    <div className="text-[11px] text-[#b5a89c]">{um.remainingActivity}</div>
                  </td>
                  <td className="p-3 text-[#dfd7ce]">{um.phaseLabel}</td>
                  <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{um.baselineDate}</td>
                  <td className="p-3 font-mono tabular-nums font-bold text-white whitespace-nowrap">{um.forecastDate}</td>
                  <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                    <span className={um.varianceDays > 3 ? 'text-[#e86a38]' : um.varianceDays < 0 ? 'text-[#d6e9f7]' : 'text-[#8ec5e8]'}>
                      {um.varianceDays > 0 ? `+${um.varianceDays}d` : `${um.varianceDays}d`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[26px] lg-glass p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#f6d48f]" /> Missing Progress Updates ({missingUpdatesList.length})
            </h3>
          </div>
          {missingUpdatesList.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#5a89ad]/15 border border-[#8ec5e8]/35 text-xs text-[#8ec5e8] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> All filtered projects have fresh progress syncs.
            </div>
          ) : (
            <div className="space-y-2.5">
              {missingUpdatesList.map((f) => {
                const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                return (
                  <div key={f.id} className="p-3 rounded-2xl lg-tile border-[#f6d48f]/35 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{site?.schoolName || f.schoolCode}</span>
                      <span className="text-[11px] font-semibold text-[#e86a38] whitespace-nowrap">
                        {f.confidenceLevel} Confidence
                      </span>
                    </div>
                    <div className="text-[11px] text-[#dfd7ce]">
                      Last sync: <span className="font-mono text-[#f6d48f]">{f.lastProgressSync}</span> · Completeness {f.dataCompletenessPct}%
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#b5a89c]">{f.responsibleTeam}</span>
                      <button
                        onClick={() => onInspectForecast(f.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#f6d48f] hover:underline"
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
