import React from 'react';
import { AlertTriangle, Calendar, Clock, PackageCheck, TrendingUp } from 'lucide-react';
import { ExecMisSectionView, SchoolSiteRecord, ZoneRollup } from '../types';
import { GANTT_MILESTONES, SCURVE_SERIES, computeStateTotals } from '../logic';

interface Props {
  view: Extract<
    ExecMisSectionView,
    | 'perf-lifecycle'
    | 'perf-survey'
    | 'perf-warehouse'
    | 'perf-installation'
    | 'perf-commissioning'
    | 'perf-handover'
    | 'perf-milestones'
    | 'perf-gantt'
    | 'perf-scurve'
  >;
  zones: ZoneRollup[];
  schools: SchoolSiteRecord[];
}

export const ExecProgressView: React.FC<Props> = ({ view, zones, schools }) => {
  const totals = computeStateTotals(zones);
  const delayedSchools = schools.filter((s) => s.delayedDays > 0).sort((a, b) => b.delayedDays - a.delayedDays);

  const stageConfig: Record<string, { title: string; pct: number; note: string; metric: (z: ZoneRollup) => number; color: string }> = {
    'perf-survey': { title: 'Site Survey Progress Dashboard', pct: totals.surveyPct, note: 'Consolidated from Survey Management (UDISE & GPS verified).', metric: (z) => z.surveyPct, color: 'bg-sky-500' },
    'perf-warehouse': { title: 'Warehouse Stock & Material Delivery Dashboard', pct: totals.deliveryPct, note: 'Consolidated from Multi-Warehouse Mgmt & Logistics ePOD.', metric: (z) => z.deliveryPct, color: 'bg-indigo-500' },
    'perf-installation': { title: 'Installation Progress Dashboard', pct: totals.installPct, note: 'Consolidated from 19-stage Installation Execution.', metric: (z) => z.installPct, color: 'bg-blue-500' },
    'perf-commissioning': { title: 'Commissioning Progress Dashboard', pct: totals.commPct, note: 'Consolidated from Pre-Comm, DC/AC Tests & Grid Sync.', metric: (z) => z.commPct, color: 'bg-teal-500' },
    'perf-handover': { title: 'Final Handover Progress Dashboard', pct: totals.handoverPct, note: 'Distinguishes School Ack from Government Authority Acceptance.', metric: (z) => z.handoverPct, color: 'bg-emerald-500' },
  };

  if (stageConfig[view]) {
    const cfg = stageConfig[view];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">State Completion</div>
            <div className="text-3xl font-bold font-mono text-white mt-1">{cfg.pct}%</div>
            <div className="text-[11px] text-slate-400 mt-1">{cfg.note}</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Total Scope</div>
            <div className="text-3xl font-bold font-mono text-cyan-300 mt-1">{totals.schools.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-slate-400 mt-1">Schools across {totals.zonesCount} zones</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">Pending / Delayed</div>
            <div className="text-3xl font-bold font-mono text-rose-300 mt-1">{totals.delayed}</div>
            <div className="text-[11px] text-slate-400 mt-1">Flagged overdue against baseline</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-emerald-400" /> {cfg.title}
          </h3>
          {zones.map((z) => {
            const val = cfg.metric(z);
            return (
              <div key={z.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-200">{z.name} <span className="text-slate-500">({z.schoolsCount.toLocaleString('en-IN')} schools)</span></span>
                  <span className="font-mono font-bold text-white">{val}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${cfg.color}`} style={{ width: `${val}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Gantt Chart View
  if (view === 'perf-gantt') {
    const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    return (
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" /> Project Baseline vs Actual Gantt Schedule (FY 2026–27)
            </h3>
            <p className="text-[11px] text-slate-400">Weeks 1–52 comparison across major execution phases (Demonstration Data).</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-slate-600" /> Baseline Plan</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-emerald-500" /> Actual / Forecast</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-rose-500" /> Delayed</span>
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
            const barColor = m.status === 'Delayed' ? 'bg-rose-500' : m.status === 'At Risk' ? 'bg-amber-500' : 'bg-emerald-500';
            return (
              <div key={m.id} className="flex items-center gap-3 py-1.5 border-b border-slate-800/60">
                <div className="w-[228px] shrink-0">
                  <div className="text-xs font-semibold text-white truncate">{m.phase}</div>
                  <div className="text-[10px] text-slate-400">{m.zoneName} • {m.owner} • {m.completionPct}%</div>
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
                    title={`Actual/Forecast: W${m.actualStart}–W${m.actualEnd} (${m.status})`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // S-Curve & Delay Analysis
  if (view === 'perf-scurve') {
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
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Project S-Curve (Cumulative Planned vs Actual)
              </h3>
              <p className="text-[11px] text-slate-400">Variance as of Dec 2026: Planned 94% vs Actual 76% (−18% slippage). Forecast shown dashed.</p>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="text-sky-300 font-semibold">— Planned</span>
              <span className="text-emerald-300 font-semibold">— Actual</span>
              <span className="text-amber-300 font-semibold">- - Forecast</span>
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
              <path d={actualPath} fill="none" stroke="#34d399" strokeWidth="3" />
              <path d={forecastPath} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="5 4" />
              {SCURVE_SERIES.map((p, i) => (
                <circle key={`p-${i}`} cx={x(i)} cy={y(p.plannedPct)} r="3" fill="#38bdf8">
                  <title>{p.period}: Planned {p.plannedPct}%</title>
                </circle>
              ))}
              {actualPts.map((p, i) => (
                <circle key={`a-${i}`} cx={x(i)} cy={y(p.actualPct)} r="3.5" fill="#34d399">
                  <title>{p.period}: Actual {p.actualPct}%</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-rose-400" /> Delayed &amp; Overdue Schools (Representative Sample)</h3>
            <span className="text-[10px] text-rose-300 font-semibold">{totals.delayed} total delayed state-wide</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">School</th><th className="p-3">District</th><th className="p-3">Stage</th><th className="p-3">Delay</th><th className="p-3">Root Cause</th><th className="p-3">Source</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {delayedSchools.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-semibold text-white">{s.schoolName}<div className="text-[10px] text-slate-400 font-mono font-normal">{s.schoolCode}</div></td>
                  <td className="p-3 text-slate-300">{s.districtName}</td>
                  <td className="p-3 text-amber-300">{s.status}</td>
                  <td className="p-3 font-mono font-bold text-rose-300">+{s.delayedDays} days</td>
                  <td className="p-3 text-slate-300">{s.delayReason || 'Schedule slippage'}</td>
                  <td className="p-3 text-[11px] text-slate-400">{s.sourceModule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Lifecycle & Milestone Tracking fallback
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Survey Done', pct: totals.surveyPct, color: 'text-sky-300' },
          { label: 'Delivered', pct: totals.deliveryPct, color: 'text-indigo-300' },
          { label: 'Installed', pct: totals.installPct, color: 'text-blue-300' },
          { label: 'Commissioned', pct: totals.commPct, color: 'text-teal-300' },
          { label: 'Handed Over', pct: totals.handoverPct, color: 'text-emerald-300' },
        ].map((st) => (
          <div key={st.label} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase text-slate-400">{st.label}</div>
            <div className={`text-2xl font-bold font-mono mt-1 ${st.color}`}>{st.pct}%</div>
            <div className="h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
              <div className="h-full bg-emerald-400" style={{ width: `${st.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Milestone Tracking &amp; Traceability</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Phase / Milestone</th><th className="p-3">Scope</th><th className="p-3">Baseline</th><th className="p-3">Actual / Est.</th><th className="p-3">Completion</th><th className="p-3">Status</th><th className="p-3">Source Module</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {GANTT_MILESTONES.map((m) => (
              <tr key={m.id}>
                <td className="p-3 font-semibold text-white">{m.phase}</td>
                <td className="p-3 text-slate-300">{m.zoneName}</td>
                <td className="p-3 font-mono text-slate-400">W{m.baselineStart}–W{m.baselineEnd}</td>
                <td className="p-3 font-mono text-slate-200">W{m.actualStart}–W{m.actualEnd}</td>
                <td className="p-3 font-mono font-bold text-white">{m.completionPct}%</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    m.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : m.status === 'On Track' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : m.status === 'At Risk' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  }`}>{m.status}</span>
                </td>
                <td className="p-3 text-slate-400">{m.sourceRef}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
