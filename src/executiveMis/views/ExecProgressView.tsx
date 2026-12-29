import React from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Clock, PackageCheck, TrendingUp } from 'lucide-react';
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
    'perf-survey': { title: 'Site Survey Progress Dashboard', pct: totals.surveyPct, note: 'Consolidated from Survey Management (UDISE & GPS verified).', metric: (z) => z.surveyPct, color: 'bg-[#d6e9f7]' },
    'perf-warehouse': { title: 'Warehouse Stock & Material Delivery Dashboard', pct: totals.deliveryPct, note: 'Consolidated from Multi-Warehouse Mgmt & Logistics ePOD.', metric: (z) => z.deliveryPct, color: 'bg-[#a3c8e3]' },
    'perf-installation': { title: 'Installation Progress Dashboard', pct: totals.installPct, note: 'Consolidated from 19-stage Installation Execution.', metric: (z) => z.installPct, color: 'bg-[#f6d48f]' },
    'perf-commissioning': { title: 'Commissioning Progress Dashboard', pct: totals.commPct, note: 'Consolidated from Pre-Comm, DC/AC Tests & Grid Sync.', metric: (z) => z.commPct, color: 'bg-[#c97834]' },
    'perf-handover': { title: 'Final Handover Progress Dashboard', pct: totals.handoverPct, note: 'Distinguishes School Ack from Government Authority Acceptance.', metric: (z) => z.handoverPct, color: 'bg-[#8ec5e8]' },
  };

  if (stageConfig[view]) {
    const cfg = stageConfig[view];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-2xl lg-glass">
            <div className="text-xs font-medium text-[#b5a89c]">State Completion</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-white mt-1">{cfg.pct}%</div>
            <div className="text-[11px] text-[#dfd7ce] mt-1">{cfg.note}</div>
          </div>
          <div className="p-4 rounded-2xl lg-glass">
            <div className="text-xs font-medium text-[#b5a89c]">Total Scope</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#d6e9f7] mt-1">{totals.schools.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-[#dfd7ce] mt-1">Schools across {totals.zonesCount} zones</div>
          </div>
          <div className="p-4 rounded-2xl lg-glass">
            <div className="text-xs font-medium text-[#b5a89c]">Pending / Delayed</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#e86a38] mt-1">{totals.delayed}</div>
            <div className="text-[11px] text-[#dfd7ce] mt-1">Flagged overdue against baseline</div>
          </div>
        </div>

        <div className="p-5 rounded-[26px] lg-glass space-y-3.5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#8ec5e8]" /> {cfg.title}
          </h3>
          {zones.map((z) => {
            const val = cfg.metric(z);
            return (
              <div key={z.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-white">{z.name} <span className="text-[#b5a89c]">({z.schoolsCount.toLocaleString('en-IN')} schools)</span></span>
                  <span className="font-mono tabular-nums font-bold text-white">{val}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#0a0908]/55 overflow-hidden">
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
      <div className="p-5 rounded-[26px] lg-glass space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8ec5e8]" /> Project Baseline vs Actual Gantt Schedule (FY 2026–27)
            </h3>
            <p className="text-xs text-[#dfd7ce] mt-0.5">Weeks 1–52 comparison across major execution phases (Demonstration Data).</p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#dfd7ce]">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#8b8178]" /> Baseline Plan</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#8ec5e8]" /> Actual / Forecast</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[#e86a38]" /> Delayed</span>
          </div>
        </div>

        <div className="min-w-[760px] space-y-3">
          <div className="grid grid-cols-12 pl-[240px] text-[11px] font-semibold uppercase text-[#b5a89c] border-b border-[#a39589]/25 pb-1.5">
            {months.map((m) => <div key={m} className="text-center">{m}</div>)}
          </div>
          {GANTT_MILESTONES.map((m) => {
            const bLeft = ((m.baselineStart - 1) / 52) * 100;
            const bWidth = ((m.baselineEnd - m.baselineStart + 1) / 52) * 100;
            const aLeft = ((m.actualStart - 1) / 52) * 100;
            const aWidth = ((m.actualEnd - m.actualStart + 1) / 52) * 100;
            const barColor = m.status === 'Delayed' ? 'bg-[#e86a38]' : m.status === 'At Risk' ? 'bg-[#f6d48f]' : 'bg-[#8ec5e8]';
            return (
              <div key={m.id} className="flex items-center gap-3 py-1.5 border-b border-[#a39589]/18">
                <div className="w-[228px] shrink-0">
                  <div className="text-xs font-semibold text-white truncate">{m.phase}</div>
                  <div className="text-[11px] text-[#b5a89c]">{m.zoneName} · {m.owner} · {m.completionPct}%</div>
                </div>
                <div className="relative flex-1 h-7 rounded-lg bg-[#0a0908]/60 border border-[#a39589]/25">
                  <div
                    className="absolute top-1 h-2 rounded-sm bg-[#8b8178]/80"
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
        <div className="p-5 rounded-[26px] lg-glass space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#8ec5e8]" /> Project S-Curve (Cumulative Planned vs Actual)
              </h3>
              <p className="text-xs text-[#dfd7ce] mt-0.5">Variance as of Dec 2026: Planned 94% vs Actual 76% (−18% slippage). Forecast shown dashed.</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#d6e9f7] font-semibold">— Planned</span>
              <span className="text-[#8ec5e8] font-semibold">— Actual</span>
              <span className="text-[#f6d48f] font-semibold">- - Forecast</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[880px] h-auto">
              {[0, 25, 50, 75, 100].map((v) => (
                <g key={v}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="rgba(154,141,129,0.22)" strokeWidth="1" strokeDasharray={v === 0 ? undefined : '3 3'} />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-[#b5a89c] text-[10px] font-mono">{v}%</text>
                </g>
              ))}
              {SCURVE_SERIES.map((p, i) => (
                <text key={p.period} x={x(i)} y={H - 12} textAnchor="middle" className="fill-[#b5a89c] text-[9px]">{p.period}</text>
              ))}
              <path d={plannedPath} fill="none" stroke="#d6e9f7" strokeWidth="2.5" />
              <path d={actualPath} fill="none" stroke="#8ec5e8" strokeWidth="3" />
              <path d={forecastPath} fill="none" stroke="#f6d48f" strokeWidth="2.2" strokeDasharray="5 4" />
              {SCURVE_SERIES.map((p, i) => (
                <circle key={`p-${i}`} cx={x(i)} cy={y(p.plannedPct)} r="3" fill="#d6e9f7">
                  <title>{p.period}: Planned {p.plannedPct}%</title>
                </circle>
              ))}
              {actualPts.map((p, i) => (
                <circle key={`a-${i}`} cx={x(i)} cy={y(p.actualPct)} r="3.5" fill="#8ec5e8">
                  <title>{p.period}: Actual {p.actualPct}%</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#e86a38]" /> Delayed &amp; Overdue Schools (Representative Sample)</h3>
            <span className="text-[11px] text-[#e86a38] font-semibold font-mono">{totals.delayed} total delayed state-wide</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">School</th><th className="p-3">District</th><th className="p-3">Stage</th><th className="p-3">Delay</th><th className="p-3">Root Cause</th><th className="p-3">Source</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {delayedSchools.map((s) => (
                <tr key={s.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{s.schoolName}<div className="text-[11px] text-[#b5a89c] font-mono font-normal">{s.schoolCode}</div></td>
                  <td className="p-3 text-[#dfd7ce]">{s.districtName}</td>
                  <td className="p-3 text-[#f6d48f]">{s.status}</td>
                  <td className="p-3 font-mono tabular-nums font-bold text-[#e86a38] whitespace-nowrap">+{s.delayedDays} days</td>
                  <td className="p-3 text-[#dfd7ce]">{s.delayReason || 'Schedule slippage'}</td>
                  <td className="p-3 text-[11px] text-[#b5a89c]">{s.sourceModule}</td>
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
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[
          { label: 'Survey Done', pct: totals.surveyPct, color: 'text-white', bar: 'bg-white' },
          { label: 'Delivered', pct: totals.deliveryPct, color: 'text-[#d6e9f7]', bar: 'bg-[#d6e9f7]' },
          { label: 'Installed', pct: totals.installPct, color: 'text-[#f6d48f]', bar: 'bg-[#f6d48f]' },
          { label: 'Commissioned', pct: totals.commPct, color: 'text-[#c97834]', bar: 'bg-[#c97834]' },
          { label: 'Handed Over', pct: totals.handoverPct, color: 'text-[#8ec5e8]', bar: 'bg-[#8ec5e8]' },
        ].map((st) => (
          <div key={st.label} className="p-4 rounded-2xl lg-glass">
            <div className="text-xs font-medium text-[#b5a89c]">{st.label}</div>
            <div className={`text-2xl font-bold font-mono tabular-nums mt-1 ${st.color}`}>{st.pct}%</div>
            <div className="h-1.5 rounded-full bg-[#0a0908]/55 mt-2.5 overflow-hidden">
              <div className={`h-full rounded-full ${st.bar}`} style={{ width: `${st.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#8ec5e8]" />
          <h3 className="text-sm font-bold text-white">Milestone Tracking &amp; Traceability</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr><th className="p-3">Phase / Milestone</th><th className="p-3">Scope</th><th className="p-3">Baseline</th><th className="p-3">Actual / Est.</th><th className="p-3">Completion</th><th className="p-3">Status</th><th className="p-3">Source Module</th></tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {GANTT_MILESTONES.map((m) => (
              <tr key={m.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{m.phase}</td>
                <td className="p-3 text-[#dfd7ce]">{m.zoneName}</td>
                <td className="p-3 font-mono tabular-nums text-[#b5a89c]">W{m.baselineStart}–W{m.baselineEnd}</td>
                <td className="p-3 font-mono tabular-nums text-white/90">W{m.actualStart}–W{m.actualEnd}</td>
                <td className="p-3 font-mono tabular-nums font-bold text-white">{m.completionPct}%</td>
                <td className="p-3">
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap ${
                    m.status === 'Completed' ? 'text-[#8ec5e8]'
                    : m.status === 'On Track' ? 'text-[#d6e9f7]'
                    : m.status === 'At Risk' ? 'text-[#f6d48f]'
                    : 'text-[#e86a38]'
                  }`}>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    {m.status}
                  </span>
                </td>
                <td className="p-3 text-[#b5a89c]">{m.sourceRef}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
