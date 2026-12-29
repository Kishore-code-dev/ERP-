import React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Navigation,
  Users,
  WifiOff,
  Zap,
} from 'lucide-react';
import { SurveyMgmtState, SurveySectionView } from '../types';
import {
  computeDistrictMis,
  computeSurveyCompletion,
  computeSurveyDashboardStats,
  computeZoneMis,
} from '../logic';

interface Props {
  state: SurveyMgmtState;
  onNavigate: (view: SurveySectionView, surveyId?: string) => void;
}

const ZONE_COORDS: Record<string, { x: number; y: number; color: string }> = {
  'Chennai & North Zone': { x: 215, y: 120, color: '#8ec5e8' },
  'Madurai & South Zone': { x: 165, y: 210, color: '#d6e9f7' },
  'Coimbatore & West Zone': { x: 105, y: 165, color: '#c97834' },
  'Coastal Andhra Zone': { x: 255, y: 55, color: '#f6d48f' },
};

export const SurveyDashboardView: React.FC<Props> = ({ state, onNavigate }) => {
  const stats = computeSurveyDashboardStats(state.surveys, state.teams);
  const zoneMis = computeZoneMis(state.surveys);
  const districtMis = computeDistrictMis(state.surveys);
  const totalTarget = state.targets.reduce((a, t) => a + t.targetCount, 0);
  const totalDone = state.targets.reduce((a, t) => a + t.completedCount, 0);
  const targetPct = totalTarget > 0 ? Math.round((totalDone / totalTarget) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: 'Total Surveys', val: stats.total, sub: `${stats.planned} planned`, color: 'text-white', icon: ClipboardList, to: 'planning' as SurveySectionView },
          { label: 'Scheduled / Active', val: stats.scheduled + stats.ongoing, sub: `${stats.ongoing} in progress`, color: 'text-cyan-300', icon: CalendarClock, to: 'scheduling' as SurveySectionView },
          { label: 'Completed Approved', val: stats.completed, sub: `${stats.totalCapacityKw} kWp feasible`, color: 'text-emerald-300', icon: CheckCircle2, to: 'reports-pdf' as SurveySectionView },
          { label: 'Pending Verification', val: stats.pendingApproval, sub: 'Awaiting review', color: 'text-blue-300', icon: Navigation, to: 'verification' as SurveySectionView },
          { label: 'Overdue / Returned', val: stats.overdue + stats.returned, sub: `${stats.overdue} overdue`, color: 'text-rose-300', icon: AlertTriangle, to: 'delays' as SurveySectionView },
          { label: 'GPS / Sync Alerts', val: stats.gpsMismatchCount + stats.pendingSyncCount, sub: `${stats.gpsMismatchCount} GPS flag`, color: 'text-amber-300', icon: WifiOff, to: 'offline-sync' as SurveySectionView },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              onClick={() => onNavigate(k.to)}
              className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-slate-400">
                <span>{k.label}</span>
                <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.val}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Zone Progress + Geographical Distribution Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Zone-wise Survey Progress & Feasible Capacity</span>
            </h3>
            <button onClick={() => onNavigate('mis')} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
              Open Full MIS →
            </button>
          </div>
          <div className="space-y-3">
            {zoneMis.map((z) => {
              const pct = z.allocated > 0 ? Math.round((z.completed / z.allocated) * 100) : 0;
              return (
                <div key={z.zone} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{z.zone}</span>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-slate-400">{z.completed}/{z.allocated} done</span>
                      <span className="text-emerald-300">{z.capacityKw} kWp</span>
                      {z.overdue > 0 && <span className="text-rose-300">{z.overdue} overdue</span>}
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                    <div className="bg-emerald-500 h-full" style={{ width: `${pct}%` }} />
                    <div className="bg-blue-500 h-full" style={{ width: `${z.allocated > 0 ? Math.round((z.scheduled / z.allocated) * 100) : 0}%` }} />
                    <div className="bg-rose-500 h-full" style={{ width: `${z.allocated > 0 ? Math.round((z.overdue / z.allocated) * 100) : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Daily Target vs Actual */}
          <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Daily Target vs Actual (2026-12-29)</div>
              <div className="text-sm font-bold text-white mt-0.5">
                {totalDone} / {totalTarget} surveys completed today ({targetPct}%)
              </div>
            </div>
            <div className="w-full sm:w-56 h-3 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${targetPct}%` }} />
            </div>
          </div>
        </div>

        {/* Simulated Geographical Map */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Zone Survey Footprint</span>
            </h3>
            <span className="text-[10px] text-slate-400 shrink-0">Simulated Map</span>
          </div>
          <svg viewBox="0 0 320 260" className="w-full flex-1 rounded-xl bg-[#0a0908] border border-[#a39589]/30">
            <path
              d="M235 20 L285 45 L260 95 L235 125 L215 170 L185 235 L140 245 L100 195 L80 145 L120 115 L170 90 L210 55 Z"
              fill="#0f0c0a"
              stroke="#3a3027"
              strokeWidth="1.5"
            />
            {zoneMis.map((z) => {
              const pt = ZONE_COORDS[z.zone];
              if (!pt) return null;
              return (
                <g key={z.zone}>
                  <circle cx={pt.x} cy={pt.y} r={14 + z.allocated * 3} fill={pt.color} fillOpacity="0.18" stroke={pt.color} strokeWidth="1.5" />
                  <circle cx={pt.x} cy={pt.y} r={5} fill={pt.color} />
                  <text x={pt.x} y={pt.y + 22} textAnchor="middle" fill="#dfd7ce" fontSize="9" fontWeight="600">
                    {z.zone.split(' ')[0]} ({z.allocated})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Bottom Row: School-wise completion + Team Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">School-wise Survey Status & Completion</h3>
            <span className="text-[10px] text-slate-400">{districtMis.length} active districts</span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {state.surveys.map((s) => {
              const comp = computeSurveyCompletion(s);
              return (
                <button
                  key={s.id}
                  onClick={() => onNavigate('field-survey', s.id)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{s.schoolName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {s.refNo} • {s.district} • {s.status}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-16 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${comp.percent}%` }} />
                    </div>
                    <span className="font-mono text-[11px] text-emerald-300 w-9 text-right">{comp.percent}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Survey Team Workload & Availability</span>
            </h3>
            <button onClick={() => onNavigate('teams')} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
              Manage Teams →
            </button>
          </div>
          <div className="space-y-2">
            {state.teams.map((tm) => (
              <div key={tm.id} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{tm.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {tm.leaderName} • {tm.district} ({tm.zone.split(' ')[0]})
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-white">
                    {tm.completedToday}/{tm.dailyCapacity} today
                  </div>
                  <span
                    className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                      tm.availability === 'Available'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : tm.availability === 'On Field'
                        ? 'bg-blue-500/15 text-blue-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {tm.availability}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
