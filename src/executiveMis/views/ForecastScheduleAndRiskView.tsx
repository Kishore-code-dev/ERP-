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
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                {view === 'fc-cmp-actual'
                  ? 'Baseline vs Actual Completion Curve'
                  : 'Baseline vs Forecast Completion Trajectory'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Cumulative planned curve vs actual recorded progress and assumption-driven / manual forecast projection.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="text-sky-300 font-semibold">— Baseline Planned</span>
              <span className="text-cyan-300 font-semibold">— Actual Recorded</span>
              <span className="text-emerald-300 font-semibold">- - Forecast Trajectory</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[880px] h-auto">
              {[0, 25, 50, 75, 100].map((v) => (
                <g key={v}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">{v}%</text>
                </g>
              ))}
              {SCURVE_SERIES.map((p, i) => (
                <text key={p.period} x={x(i)} y={H - 12} textAnchor="middle" className="fill-slate-400 text-[9px]">{p.period}</text>
              ))}
              <path d={plannedPath} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
              <path d={actualPath} fill="none" stroke="#22d3ee" strokeWidth="3" />
              <path d={forecastPath} fill="none" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
              {SCURVE_SERIES.map((p, i) => (
                <circle key={`pl-${i}`} cx={x(i)} cy={y(p.plannedPct)} r="3" fill="#38bdf8">
                  <title>{p.period}: Baseline {p.plannedPct}%</title>
                </circle>
              ))}
              {forecastPts.map((p, i) => (
                <circle key={`fc-${i}`} cx={x(i + 8)} cy={y(p.forecastPct ?? p.actualPct)} r="3.5" fill="#34d399">
                  <title>{p.period}: Forecast {p.forecastPct ?? p.actualPct}%</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        {/* Baseline vs Forecast Date Table */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Original Baseline vs Revised Forecast Dates ({forecasts.length})
            </h4>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Forecast / School</th>
                <th className="p-3">Baseline Start → End</th>
                <th className="p-3">Actual Start / %</th>
                <th className="p-3">Forecast Completion</th>
                <th className="p-3">Schedule Deviation</th>
                <th className="p-3">Estimation Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {forecasts.map((f) => {
                const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
                return (
                  <tr key={f.id} className="hover:bg-slate-800/40 cursor-pointer" onClick={() => onInspectForecast(f.id)}>
                    <td className="p-3">
                      <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                      <div className="text-[10px] font-mono text-slate-400">{f.forecastCode} • {f.currentVersion}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-300 whitespace-nowrap">{f.baselineStartDate} → {f.baselineCompletionDate}</td>
                    <td className="p-3 font-mono text-sky-300 whitespace-nowrap">{f.actualStartDate} ({f.actualCompletionPct}%)</td>
                    <td className="p-3 font-mono font-bold text-emerald-300 whitespace-nowrap">{f.expectedCompletionDate} ({f.forecastCompletionPct}%)</td>
                    <td className="p-3 font-mono font-bold whitespace-nowrap">
                      <span className={f.projectedDelayDays > 3 ? 'text-rose-300' : f.projectedDelayDays < 0 ? 'text-cyan-300' : 'text-emerald-300'}>
                        {f.projectedDelayDays > 0 ? `+${f.projectedDelayDays} days` : `${f.projectedDelayDays} days`}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] text-slate-300">{f.estimationMode}</td>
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
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" /> Milestone-Wise Baseline vs Forecast &amp; Remaining Durations
            </h3>
            <p className="text-[11px] text-slate-400">Highlights overdue milestones and remaining activities impacting expected completion.</p>
          </div>
          <span className="text-[10px] text-amber-300 font-semibold">{milestoneRows.filter((r) => r.impactingForecast).length} milestones impacting schedule</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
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
          <tbody className="divide-y divide-slate-800/70">
            {milestoneRows.slice(0, 24).map((r, idx) => (
              <tr key={`${r.forecastId}-${r.milestoneId}-${idx}`} className="hover:bg-slate-800/40">
                <td className="p-3">
                  <button onClick={() => onInspectForecast(r.forecastId)} className="font-semibold text-white hover:text-emerald-300 text-left">
                    {r.schoolCode} • {r.forecastCode}
                  </button>
                  <div className="text-[10px] text-slate-400">{r.projectName}</div>
                </td>
                <td className="p-3 text-slate-200">{r.phaseLabel}</td>
                <td className="p-3 font-mono text-slate-400">{r.baselineDate}</td>
                <td className="p-3 font-mono font-bold text-white">{r.forecastDate}</td>
                <td className="p-3 font-mono text-cyan-300">{r.actualOrCurrentPct}%</td>
                <td className="p-3 text-slate-300">
                  {r.remainingActivity}
                  {r.estimatedRemainingDays > 0 && <span className="ml-1 font-mono text-amber-300">(~{r.estimatedRemainingDays}d)</span>}
                </td>
                <td className="p-3 font-mono font-bold">
                  <span className={r.impactingForecast ? 'text-rose-300' : r.varianceDays < 0 ? 'text-cyan-300' : 'text-emerald-300'}>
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
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" /> Baseline vs Forecast Schedule Deviation Gantt
            </h3>
            <p className="text-[11px] text-slate-400">Visualizes original baseline bars against revised/forecasted completion windows.</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-slate-600" /> Baseline Plan</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-emerald-500" /> Forecast On Track</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-amber-500" /> At Risk</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-rose-500" /> Delayed Deviation</span>
          </div>
        </div>

        <div className="min-w-[760px] space-y-3">
          <div className="grid grid-cols-12 pl-[240px] text-[10px] font-bold uppercase text-slate-400 border-b border-slate-800 pb-1.5">
            {months.map((m) => <div key={m} className="text-center">{m}</div>)}
          </div>
          {GANTT_MILESTONES.map((m) => {
            const bLeft = ((m.baselineStart - 1) / 52) * 100;
            const bWidth = ((m.baselineEnd - m.baselineStart + 1) / 52) * 100;
            const aLeft = ((m.actualStart - 1) / 52) * 100;
            const aWidth = ((m.actualEnd - m.actualStart + 1) / 52) * 100;
            const slipWeeks = m.actualEnd - m.baselineEnd;
            const barColor = m.status === 'Delayed' ? 'bg-rose-500' : m.status === 'At Risk' ? 'bg-amber-500' : 'bg-emerald-500';
            return (
              <div key={m.id} className="flex items-center gap-3 py-1.5 border-b border-slate-800/60">
                <div className="w-[228px] shrink-0">
                  <div className="text-xs font-semibold text-white truncate">{m.phase}</div>
                  <div className="text-[10px] text-slate-400">
                    {m.zoneName} • {slipWeeks > 0 ? `+${slipWeeks}w dev` : 'On time'}
                  </div>
                </div>
                <div className="relative flex-1 h-7 rounded bg-slate-950/90 border border-slate-800">
                  <div
                    className="absolute top-1 h-2 rounded-sm bg-slate-600/80"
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/30 space-y-1">
          <div className="text-[10px] font-bold uppercase text-rose-300 flex items-center gap-1.5">
            <PackageX className="w-3.5 h-3.5" /> Material Shortages Impacting Completion
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {forecasts.filter((f) => Boolean(f.materialShortageItem)).length}
          </div>
          <div className="text-[11px] text-slate-400">Projects blocked by mounting rails or inverter dispatch slots.</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 space-y-1">
          <div className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Workforce &amp; Access Constraints
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {forecasts.filter((f) => Boolean(f.workforceConstraintNote)).length}
          </div>
          <div className="text-[11px] text-slate-400">Projects slowed by crew split, onboarding, or exam access blocks.</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/30 space-y-1">
          <div className="text-[10px] font-bold uppercase text-cyan-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Pending Inspections &amp; Approvals
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {forecasts.filter((f) => Boolean(f.pendingInspectionNote)).length}
          </div>
          <div className="text-[11px] text-slate-400">Projects awaiting DISCOM net-meter seal, school ack, or Govt acceptance.</div>
        </div>
      </div>

      {/* Pending Activities by Lifecycle Dependency */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-emerald-400" /> Pending Activities &amp; Stage Dependencies
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              onClick={() => setSelectedRiskCategory('ALL')}
              className={`px-2.5 py-1 rounded-md border ${selectedRiskCategory === 'ALL' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-950 text-slate-300 border-slate-700'}`}
            >
              All Delay Reasons
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedRiskCategory(cat)}
                className={`px-2.5 py-1 rounded-md border ${selectedRiskCategory === cat ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-950 text-slate-300 border-slate-700'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
          {stageCounts.map((sc) => (
            <div key={sc.stage} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">{sc.stage}</div>
              <div className="text-xl font-bold font-mono text-white mt-1">{sc.count}</div>
              <div className="text-[10px] text-rose-300">{sc.delayed} projected delayed</div>
            </div>
          ))}
        </div>
      </div>

      {/* Delayed Projects & Responsible Teams Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> Management Delay &amp; Risk Summary ({riskFiltered.length})
          </h4>
          <span className="text-[10px] text-slate-400">Sorted by highest projected slippage</span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">School / Zone</th>
              <th className="p-3">Pending Stage</th>
              <th className="p-3">Delay Category</th>
              <th className="p-3">Delay</th>
              <th className="p-3">Responsible Dept / Team</th>
              <th className="p-3">Risk Driver Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {riskFiltered.map((f) => {
              const site = SCHOOL_SITES.find((s) => s.schoolCode === f.schoolCode);
              const zone = ZONE_ROLLUPS.find((z) => z.id === f.zoneId);
              return (
                <tr key={f.id} className="hover:bg-slate-800/40 cursor-pointer" onClick={() => onInspectForecast(f.id)}>
                  <td className="p-3">
                    <div className="font-semibold text-white">{site?.schoolName || f.schoolCode}</div>
                    <div className="text-[10px] text-slate-400">{zone?.name} • {f.forecastCode}</div>
                  </td>
                  <td className="p-3 text-cyan-300 font-semibold">{f.pendingStage}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-200 border border-amber-500/30">
                      {f.delayCategory}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-bold text-rose-300">+{f.projectedDelayDays}d</td>
                  <td className="p-3 text-slate-300">
                    {f.responsibleDepartment}
                    <div className="text-[10px] text-slate-400">{f.responsibleTeam}</div>
                  </td>
                  <td className="p-3 text-slate-300 max-w-xs">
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
