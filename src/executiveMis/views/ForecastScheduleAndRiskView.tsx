import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  GitBranch,
  PackageX,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ExecMisSectionView } from '../types';
import { GANTT_MILESTONES, SCHOOL_SITES, SCURVE_SERIES, ZONE_ROLLUPS } from '../logic';
import { ProjectForecastRecord } from '../forecastTypes';

interface Props {
  view: Extract<
    ExecMisSectionView,
    | 'fc-cmp-actual'
    | 'fc-cmp-forecast'
    | 'fc-cmp-milestones'
    | 'fc-cmp-gantt'
    | 'fc-risk-delayed'
    | 'fc-risk-pending'
    | 'fc-risk-reasons'
    | 'fc-risk-overview'
  >;
  forecasts: ProjectForecastRecord[];
  onInspectForecast: (forecastId: string) => void;
}

export const ForecastScheduleAndRiskView: React.FC<Props> = ({
  view,
  forecasts,
  onInspectForecast,
}) => {
  const [selectedRiskCategory, setSelectedRiskCategory] = useState<string>('ALL');

  const delayedProjects = forecasts
    .filter((f) => f.projectedDelayDays > 0 || f.missingProgressUpdate)
    .sort((a, b) => b.projectedDelayDays - a.projectedDelayDays);

  // Schedule Comparison: Planned vs Actual vs Forecast S-Curve (`fc-cmp-actual` | `fc-cmp-forecast`)
  if (view === 'fc-cmp-actual' || view === 'fc-cmp-forecast') {
    const W = 720;
    const H = 260;
    const padL = 44;
    const padR = 20;
    const padT = 20;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const x = (i: number) => padL + (i / (SCURVE_SERIES.length - 1)) * plotW;
    const y = (pct: number) => padT + plotH - (pct / 100) * plotH;

    const plannedPath = SCURVE_SERIES.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.plannedPct)}`).join(' ');
    const actualPts = SCURVE_SERIES.slice(0, 9);
    const actualPath = actualPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.actualPct)}`).join(' ');
    const forecastPts = SCURVE_SERIES.slice(8);
    const forecastPath = forecastPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i + 8)} ${y(p.forecastPct ?? p.actualPct)}`).join(' ');

    return (
      <div className="space-y-4">
        <div className="p-5 rounded-[26px] lg-glass space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#8ec5e8]" />
                {view === 'fc-cmp-actual'
                  ? 'Baseline vs Actual Completion Curve'
                  : 'Baseline vs Forecast Completion Trajectory'}
              </h3>
              <p className="text-xs text-[#dfd7ce] mt-0.5">
                Cumulative planned curve vs actual recorded progress and assumption-driven / manual forecast projection.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#d6e9f7] font-semibold">— Baseline Planned</span>
              <span className="text-[#8ec5e8] font-semibold">— Actual Recorded</span>
              <span className="text-[#f6d48f] font-semibold">- - Forecast Trajectory</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[880px] h-auto">
              {[0, 25, 50, 75, 100].map((v) => (
                <g key={v}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="rgba(154,141,129,0.22)" strokeWidth="1" />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-[#b5a89c] text-[10px] font-mono">{v}%</text>
                </g>
              ))}
              {SCURVE_SERIES.map((p, i) => (
                <text key={p.period} x={x(i)} y={H - 12} textAnchor="middle" className="fill-[#b5a89c] text-[9px]">{p.period}</text>
              ))}
              <path d={plannedPath} fill="none" stroke="#d6e9f7" strokeWidth="2.5" />
              <path d={actualPath} fill="none" stroke="#8ec5e8" strokeWidth="3" />
              <path d={forecastPath} fill="none" stroke="#f6d48f" strokeWidth="2.5" strokeDasharray="6 4" />
              {SCURVE_SERIES.map((p, i) => (
                <circle key={`pl-${i}`} cx={x(i)} cy={y(p.plannedPct)} r="3" fill="#d6e9f7">
                  <title>{p.period}: Baseline {p.plannedPct}%</title>
                </circle>
              ))}
              {forecastPts.map((p, i) => (
                <circle key={`fc-${i}`} cx={x(i + 8)} cy={y(p.forecastPct ?? p.actualPct)} r="3.5" fill="#f6d48f">
                  <title>{p.period}: Forecast {p.forecastPct ?? p.actualPct}%</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        {/* Baseline vs Forecast Date Table */}
        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#dfd7ce]">
              Original Baseline vs Revised Forecast Dates ({forecasts.length})
            </h4>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr>
                <th className="p-3">Forecast / School</th>
                <th className="p-3">Baseline Start → End</th>
                <th className="p-3">Actual Start / %</th>
                <th className="p-3">Forecast Completion</th>
                <th className="p-3">Schedule Deviation</th>
                <th className="p-3">Estimation Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {forecasts.map((f) => {
                const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                return (
                  <tr key={f.id} className="hover:bg-white/5 cursor-pointer transition-colors" onClick={() => onInspectForecast(f.id)}>
                    <td className="p-3">
                      <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                      <div className="text-[11px] font-mono text-[#b5a89c]">{f.forecastCode} · {f.currentVersion}</div>
                    </td>
                    <td className="p-3 font-mono tabular-nums text-[#dfd7ce] whitespace-nowrap">{f.baselineStartDate} → {f.baselineCompletionDate}</td>
                    <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{f.actualStartDate} ({f.actualCompletionPct}%)</td>
                    <td className="p-3 font-mono tabular-nums font-bold text-[#8ec5e8] whitespace-nowrap">{f.expectedCompletionDate} ({f.forecastCompletionPct}%)</td>
                    <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                      <span className={f.projectedDelayDays > 3 ? 'text-[#e86a38]' : f.projectedDelayDays < 0 ? 'text-[#d6e9f7]' : 'text-[#8ec5e8]'}>
                        {f.projectedDelayDays > 0 ? `+${f.projectedDelayDays} days` : `${f.projectedDelayDays} days`}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] text-[#dfd7ce]">{f.estimationMode}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Milestone-wise Baseline vs Forecast (`fc-cmp-milestones`)
  if (view === 'fc-cmp-milestones') {
    const milestoneRows = forecasts.flatMap((f) =>
      f.milestones.map((m) => ({
        forecastId: f.id,
        forecastCode: f.forecastCode,
        schoolCode: f.schoolCode,
        projectName: f.projectName,
        ...m,
      }))
    );

    return (
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#8ec5e8]" /> Milestone-Wise Baseline vs Forecast &amp; Remaining Durations
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">Highlights overdue milestones and remaining activities impacting expected completion.</p>
          </div>
          <span className="text-[11px] text-[#f6d48f] font-semibold">{milestoneRows.filter((r) => r.impactingForecast).length} milestones impacting schedule</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              <th className="p-3">School / Forecast</th>
              <th className="p-3">Milestone Phase</th>
              <th className="p-3">Baseline Date</th>
              <th className="p-3">Forecast Date</th>
              <th className="p-3">Done %</th>
              <th className="p-3">Remaining Activity &amp; Est.</th>
              <th className="p-3">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {milestoneRows.slice(0, 24).map((r, idx) => (
              <tr key={`${r.forecastId}-${r.milestoneId}-${idx}`} className="hover:bg-white/5 transition-colors">
                <td className="p-3">
                  <button onClick={() => onInspectForecast(r.forecastId)} className="font-semibold text-white hover:text-[#f6d48f] text-left">
                    {r.schoolCode} · {r.forecastCode}
                  </button>
                  <div className="text-[11px] text-[#b5a89c]">{r.projectName}</div>
                </td>
                <td className="p-3 text-white/90">{r.phaseLabel}</td>
                <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{r.baselineDate}</td>
                <td className="p-3 font-mono tabular-nums font-bold text-white whitespace-nowrap">{r.forecastDate}</td>
                <td className="p-3 font-mono tabular-nums text-[#d6e9f7]">{r.actualOrCurrentPct}%</td>
                <td className="p-3 text-[#dfd7ce]">
                  {r.remainingActivity}
                  {r.estimatedRemainingDays > 0 && <span className="ml-1 font-mono text-[#f6d48f]">(~{r.estimatedRemainingDays}d)</span>}
                </td>
                <td className="p-3 font-mono tabular-nums font-bold whitespace-nowrap">
                  <span className={r.impactingForecast ? 'text-[#e86a38]' : r.varianceDays < 0 ? 'text-[#d6e9f7]' : 'text-[#8ec5e8]'}>
                    {r.varianceDays > 0 ? `+${r.varianceDays}d` : `${r.varianceDays}d`}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Interactive Forecast Deviation Gantt Chart (`fc-cmp-gantt`)
  if (view === 'fc-cmp-gantt') {
    const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    return (
      <div className="p-5 rounded-[26px] lg-glass space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8ec5e8]" /> Baseline vs Forecast Schedule Deviation Gantt
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">Visualizes original baseline bars against revised/forecasted completion windows.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#dfd7ce]">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#a39589]/60" /> Baseline Plan</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#8ec5e8]" /> Forecast On Track</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#f6d48f]" /> At Risk</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#e86a38]" /> Delayed Deviation</span>
          </div>
        </div>

        <div className="min-w-[760px] space-y-3">
          <div className="grid grid-cols-12 pl-[240px] text-[10px] font-bold uppercase text-[#b5a89c] border-b border-[#a39589]/25 pb-1.5">
            {months.map((m) => <div key={m} className="text-center">{m}</div>)}
          </div>
          {GANTT_MILESTONES.map((m) => {
            const bLeft = ((m.baselineStart - 1) / 52) * 100;
            const bWidth = ((m.baselineEnd - m.baselineStart + 1) / 52) * 100;
            const aLeft = ((m.actualStart - 1) / 52) * 100;
            const aWidth = ((m.actualEnd - m.actualStart + 1) / 52) * 100;
            const slipWeeks = m.actualEnd - m.baselineEnd;
            const barColor = m.status === 'Delayed' ? 'bg-[#e86a38]' : m.status === 'At Risk' ? 'bg-[#f6d48f]' : 'bg-[#8ec5e8]';
            return (
              <div key={m.id} className="flex items-center gap-3 py-1.5 border-b border-[#a39589]/15">
                <div className="w-[228px] shrink-0">
                  <div className="text-xs font-semibold text-white truncate">{m.phase}</div>
                  <div className="text-[11px] text-[#b5a89c]">
                    {m.zoneName} · {slipWeeks > 0 ? `+${slipWeeks}w dev` : 'On time'}
                  </div>
                </div>
                <div className="relative flex-1 h-7 rounded-lg bg-[#0a0908]/70 border border-[#a39589]/25">
                  <div
                    className="absolute top-1 h-2 rounded-sm bg-[#a39589]/65"
                    style={{ left: `${bLeft}%`, width: `${bWidth}%` }}
                    title={`Baseline: W${m.baselineStart}–W${m.baselineEnd}`}
                  />
                  <div
                    className={`absolute bottom-1 h-2.5 rounded-sm ${barColor}`}
                    style={{ left: `${aLeft}%`, width: `${Math.min(aWidth, 100 - aLeft)}%` }}
                    title={`Forecast/Actual: W${m.actualStart}–W${m.actualEnd} (+${slipWeeks} wks)`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Delay & Completion Risk Analysis (`fc-risk-*`)
  const stages = ['Survey', 'Material Delivery', 'Installation', 'Commissioning', 'Handover'] as const;
  const stageCounts = stages.map((st) => ({
    stage: st,
    count: forecasts.filter((f) => f.pendingStage === st && f.actualCompletionPct < 100).length,
    delayed: forecasts.filter((f) => f.pendingStage === st && f.projectedDelayDays > 0).length,
  }));

  const categories = Array.from(new Set(forecasts.map((f) => f.delayCategory).filter((c) => c !== 'None')));
  const riskFiltered = delayedProjects.filter((f) =>
    selectedRiskCategory === 'ALL' ? true : f.delayCategory === selectedRiskCategory
  );

  return (
    <div className="space-y-4">
      {/* Dependency & Bottleneck Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl lg-glass border-[#e86a38]/35 space-y-1">
          <div className="text-[11px] font-bold uppercase text-[#f6c4ae] flex items-center gap-1.5">
            <PackageX className="w-3.5 h-3.5" /> Material Shortages Impacting Completion
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {forecasts.filter((f) => Boolean(f.materialShortageItem)).length}
          </div>
          <div className="text-xs text-[#b5a89c]">Projects blocked by mounting rails or inverter dispatch slots.</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass border-[#f6d48f]/35 space-y-1">
          <div className="text-[11px] font-bold uppercase text-[#f6d48f] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Workforce &amp; Access Constraints
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {forecasts.filter((f) => Boolean(f.workforceConstraintNote)).length}
          </div>
          <div className="text-xs text-[#b5a89c]">Projects slowed by crew split, onboarding, or exam access blocks.</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass border-[#d6e9f7]/35 space-y-1">
          <div className="text-[11px] font-bold uppercase text-[#d6e9f7] flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Pending Inspections &amp; Approvals
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {forecasts.filter((f) => Boolean(f.pendingInspectionNote)).length}
          </div>
          <div className="text-xs text-[#b5a89c]">Projects awaiting DISCOM net-meter seal, school ack, or Govt acceptance.</div>
        </div>
      </div>

      {/* Pending Activities by Lifecycle Dependency */}
      <div className="p-5 rounded-[26px] lg-glass space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#8ec5e8]" /> Pending Activities &amp; Stage Dependencies
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              onClick={() => setSelectedRiskCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap ${
                selectedRiskCategory === 'ALL' ? 'lg-primary-btn border-transparent' : 'lg-tile text-[#dfd7ce] hover:text-white'
              }`}
            >
              All Delay Reasons
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedRiskCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap ${
                  selectedRiskCategory === cat
                    ? 'bg-[#f6d48f]/25 text-[#f6d48f] border-[#f6d48f]/50 font-semibold'
                    : 'lg-tile text-[#dfd7ce] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
          {stageCounts.map((sc) => (
            <div key={sc.stage} className="p-3 rounded-2xl lg-tile">
              <div className="text-[11px] font-semibold uppercase text-[#b5a89c]">{sc.stage}</div>
              <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">{sc.count}</div>
              <div className="text-[11px] text-[#e86a38]">{sc.delayed} projected delayed</div>
            </div>
          ))}
        </div>
      </div>

      {/* Delayed Projects & Responsible Teams Table */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#dfd7ce] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#e86a38]" /> Management Delay &amp; Risk Summary ({riskFiltered.length})
          </h4>
          <span className="text-[11px] text-[#b5a89c]">Sorted by highest projected slippage</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr>
              <th className="p-3">School / Zone</th>
              <th className="p-3">Pending Stage</th>
              <th className="p-3">Delay Category</th>
              <th className="p-3">Delay</th>
              <th className="p-3">Responsible Dept / Team</th>
              <th className="p-3">Risk Driver Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {riskFiltered.map((f) => {
              const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
              const zone = ZONE_ROLLUPS.find((z) => z.id === f.zoneId);
              return (
                <tr key={f.id} className="hover:bg-white/5 cursor-pointer transition-colors" onClick={() => onInspectForecast(f.id)}>
                  <td className="p-3">
                    <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                    <div className="text-[11px] text-[#b5a89c]">{zone?.name} · {f.forecastCode}</div>
                  </td>
                  <td className="p-3 text-[#d6e9f7] font-semibold whitespace-nowrap">{f.pendingStage}</td>
                  <td className="p-3">
                    <span className="text-xs font-semibold text-[#f6d48f] whitespace-nowrap">
                      {f.delayCategory}
                    </span>
                  </td>
                  <td className="p-3 font-mono tabular-nums font-bold text-[#e86a38] whitespace-nowrap">+{f.projectedDelayDays}d</td>
                  <td className="p-3 text-[#dfd7ce]">
                    {f.responsibleDepartment}
                    <div className="text-[11px] text-[#b5a89c]">{f.responsibleTeam}</div>
                  </td>
                  <td className="p-3 text-[#dfd7ce] max-w-xs">
                    {f.materialShortageItem || f.workforceConstraintNote || f.pendingInspectionNote || f.remarks}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
