import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, Pause, Play, RefreshCw, MapPin, ShieldAlert } from 'lucide-react';
import {
  ExecMisState,
  SchoolSiteRecord,
  SiteLifecycleStatus,
  ZoneRollup,
} from '../types';
import {
  ALL_SITE_STATUSES,
  SITE_STATUS_STYLE,
  canViewFinancials,
  computeStateTotals,
  filterVisibleAlerts,
} from '../logic';

interface GisProps {
  schools: SchoolSiteRecord[];
  zones: ZoneRollup[];
  mode: 'projects' | 'schools' | 'status';
}

export const ExecGisMapPanel: React.FC<GisProps> = ({ schools, mode }) => {
  const [selected, setSelected] = useState<SchoolSiteRecord | null>(schools[0] || null);
  const [markerType, setMarkerType] = useState<'school' | 'plant'>(mode === 'projects' ? 'plant' : 'school');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const visibleSchools = schools.filter((s) => (statusFilter === 'ALL' ? true : s.status === statusFilter));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Marker Layer:</span>
          <button onClick={() => setMarkerType('school')} className={`px-2.5 py-1 rounded-md font-semibold ${markerType === 'school' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Schools</button>
          <button onClick={() => setMarkerType('plant')} className={`px-2.5 py-1 rounded-md font-semibold ${markerType === 'plant' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Solar Plants</button>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter GIS site status"
          className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200"
        >
          <option value="ALL">All 10 Lifecycle Statuses</option>
          {ALL_SITE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><MapPin className="w-4 h-4 text-emerald-400" /> Interactive Geographic Monitoring Map (Simulated GIS — TN &amp; AP)</h3>
            <span className="text-[10px] text-amber-300">{visibleSchools.length} plotted sites</span>
          </div>

          <div className="relative rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
            <svg viewBox="0 0 100 100" className="w-full h-[380px]">
              {/* Subtle lat/lng grid */}
              {[20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line x1={v} y1="0" x2={v} y2="100" stroke="#1e293b" strokeWidth="0.3" />
                  <line x1="0" y1={v} x2="100" y2={v} stroke="#1e293b" strokeWidth="0.3" />
                </g>
              ))}
              {/* Simplified schematic landmass silhouette (Andhra + Tamil Nadu corridor) */}
              <path
                d="M 56 12 L 87 10 L 85 21 L 72 30 L 67 44 L 66 56 L 60 66 L 52 74 L 52 84 L 35 94 L 28 84 L 21 67 L 23 52 L 38 42 L 49 30 Z"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="0.7"
              />
              {/* Zone labels */}
              <text x="69" y="21" className="fill-slate-500 text-[3px] font-bold">COASTAL ANDHRA</text>
              <text x="50" y="45" className="fill-slate-500 text-[3px] font-bold">CHENNAI &amp; NORTH</text>
              <text x="16" y="59" className="fill-slate-500 text-[3px] font-bold">WEST</text>
              <text x="37" y="83" className="fill-slate-500 text-[3px] font-bold">MADURAI &amp; SOUTH</text>

              {visibleSchools.map((s) => {
                const st = SITE_STATUS_STYLE[s.status];
                const active = selected?.id === s.id;
                return (
                  <g
                    key={s.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.schoolName} (${s.status})`}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => setSelected(s)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(s);
                      }
                    }}
                  >
                    {active && <circle cx={s.mapX} cy={s.mapY} r="4.2" fill="none" stroke={st.hex} strokeWidth="0.6" opacity="0.9" />}
                    {markerType === 'school' ? (
                      <circle cx={s.mapX} cy={s.mapY} r={active ? 2.4 : 1.9} fill={st.hex} stroke="#020617" strokeWidth="0.4">
                        <title>{s.schoolName} ({s.status})</title>
                      </circle>
                    ) : (
                      <rect x={s.mapX - 1.8} y={s.mapY - 1.8} width="3.6" height="3.6" rx="0.6" fill={st.hex} stroke="#020617" strokeWidth="0.4">
                        <title>{s.plantId} • {s.capacityKw} kWp ({s.status})</title>
                      </rect>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* 10 Status Legend */}
          <div className="flex flex-wrap gap-2 pt-1">
            {(Object.keys(SITE_STATUS_STYLE) as SiteLifecycleStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(statusFilter === st ? 'ALL' : st)}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-opacity ${
                  statusFilter !== 'ALL' && statusFilter !== st ? 'opacity-40' : ''
                } ${SITE_STATUS_STYLE[st].badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${SITE_STATUS_STYLE[st].dot}`} />
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 h-fit space-y-3">
          <h4 className="text-sm font-bold text-white">Selected Marker Details</h4>
          {selected ? (
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-bold text-white">{selected.schoolName}</div>
                <div className="text-[11px] text-slate-400 font-mono">{selected.schoolCode} • UDISE {selected.udiseCode}</div>
                <div className="mt-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${SITE_STATUS_STYLE[selected.status].badge}`}>{selected.status}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Plant ID</div><div className="font-mono text-cyan-300 font-semibold mt-0.5">{selected.plantId}</div></div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Capacity</div><div className="font-mono text-white font-semibold mt-0.5">{selected.capacityKw} kWp</div></div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Progress</div><div className="font-mono text-emerald-300 font-semibold mt-0.5">{selected.progressPct}%</div></div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Device</div><div className="font-semibold text-amber-300 mt-0.5">{selected.deviceStatus}</div></div>
              </div>
              <div className="text-[11px] text-slate-400 space-y-0.5">
                <div>Zone: <span className="text-slate-200">{selected.zoneName}</span></div>
                <div>District: <span className="text-slate-200">{selected.districtName}</span></div>
                <div>Coords: <span className="font-mono text-slate-300">{selected.lat.toFixed(4)}° N, {selected.lng.toFixed(4)}° E</span></div>
                <div>Source: <span className="text-emerald-300">{selected.sourceModule}</span></div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Click any marker on the GIS map to inspect site details.</p>
          )}
        </div>
      </div>
    </div>
  );
};

interface ControlRoomProps {
  state: ExecMisState;
  zones: ZoneRollup[];
  schools: SchoolSiteRecord[];
  onClose: () => void;
  onUpdateState: (patch: Partial<ExecMisState>) => void;
}

export const FullScreenControlRoom: React.FC<ControlRoomProps> = ({
  state,
  zones,
  schools,
  onClose,
  onUpdateState,
}) => {
  const totals = computeStateTotals(zones);
  const alerts = filterVisibleAlerts(state.alerts, state.role).filter((a) => !a.acknowledged);
  const showFin = canViewFinancials(state.role);

  const content = (
    <div className="fixed inset-0 z-[9999] bg-[#050811] text-slate-100 overflow-y-auto p-5 lg:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/30 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-xl lg:text-2xl font-extrabold tracking-tight text-white">ENIL Executive Control Room — State Operations Wall</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulated Refresh • Last Snapshot: <span className="font-mono text-emerald-300">{state.lastUpdated}</span> • Role: {state.role} • Demonstration Data
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={state.refreshIntervalSec}
            onChange={(e) => onUpdateState({ refreshIntervalSec: Number(e.target.value) })}
            aria-label="Control Room refresh interval"
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
          >
            <option value={15}>Interval: 15s</option>
            <option value={30}>Interval: 30s</option>
            <option value={60}>Interval: 60s</option>
          </select>
          <button
            onClick={() => onUpdateState({ autoRefreshSim: !state.autoRefreshSim })}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              state.autoRefreshSim ? 'bg-emerald-600/30 border-emerald-500/50 text-emerald-200' : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {state.autoRefreshSim ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {state.autoRefreshSim ? 'Pause Sim' : 'Auto-Refresh'}
          </button>
          <button
            onClick={() => onUpdateState({ lastUpdated: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' IST (Sim)' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-xs font-semibold text-rose-200"
          >
            <Minimize2 className="w-3.5 h-3.5" /> Exit Control Room
          </button>
        </div>
      </div>

      {/* Large Readable KPI Wall */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          { label: 'State Scope', val: totals.schools.toLocaleString('en-IN'), sub: `${totals.districts} districts`, c: 'text-white' },
          { label: 'Capacity', val: `${totals.capacityMw.toFixed(1)} MW`, sub: `${totals.plants.toLocaleString('en-IN')} plants`, c: 'text-cyan-300' },
          { label: 'Install / Comm', val: `${totals.installPct}% / ${totals.commPct}%`, sub: `${totals.handoverPct}% handed over`, c: 'text-emerald-300' },
          { label: 'IoT Online', val: totals.online.toLocaleString('en-IN'), sub: `${totals.commFailures} comm • ${totals.equipFailures} fault`, c: 'text-teal-300' },
          { label: 'Workforce', val: totals.employees, sub: `${totals.teams} deployed teams`, c: 'text-sky-300' },
          { label: 'Critical Alerts', val: alerts.filter((a) => a.severity === 'Critical').length, sub: `${alerts.length} unack total`, c: 'text-rose-300' },
        ].map((k) => (
          <div key={k.label} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
            <div className={`text-2xl lg:text-3xl font-extrabold font-mono mt-1 ${k.c}`}>{k.val}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Zone-Wise Execution</h2>
          {zones.map((z) => (
            <div key={z.id} className="space-y-1">
              <div className="flex justify-between text-xs"><span className="font-semibold text-white">{z.name}</span><span className="font-mono text-emerald-300">{z.installPct}% inst • {z.commPct}% comm</span></div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400" style={{ width: `${z.installPct}%` }} /></div>
            </div>
          ))}
          {showFin ? (
            <div className="pt-3 border-t border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">Budget Utilised (Authorised)</span>
              <span className="font-mono font-bold text-emerald-300">₹{totals.actualCr.toFixed(1)} / ₹{totals.budgetCr.toFixed(1)} Cr</span>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500">Financial figures hidden for role: {state.role}</div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">State GIS Live Wall (Simulated)</h2>
          <svg viewBox="0 0 100 100" className="w-full h-[240px] bg-slate-950 rounded-lg border border-slate-800">
            <path d="M 56 12 L 87 10 L 85 21 L 72 30 L 67 44 L 66 56 L 60 66 L 52 74 L 52 84 L 35 94 L 28 84 L 21 67 L 23 52 L 38 42 L 49 30 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.7" />
            {schools.map((s) => (
              <circle key={s.id} cx={s.mapX} cy={s.mapY} r="2.2" fill={SITE_STATUS_STYLE[s.status].hex}>
                <title>{s.schoolName} — {s.status}</title>
              </circle>
            ))}
          </svg>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 max-h-[360px] overflow-y-auto pr-2">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-400" /> Active Critical Conditions
          </h2>
          {alerts.map((a) => (
            <div key={a.id} className={`p-2.5 rounded-lg border text-xs ${a.severity === 'Critical' ? 'bg-rose-950/40 border-rose-500/40' : 'bg-slate-950 border-slate-800'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{a.title}</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${a.severity === 'Critical' ? 'bg-rose-500/30 text-rose-200' : 'bg-amber-500/20 text-amber-200'}`}>{a.severity}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{a.location} • {a.department}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-[10px] text-slate-500 text-center inline-flex items-center justify-center gap-1 w-full">
        <Maximize2 className="w-3 h-3" /> Designed for large executive display walls • Press Exit Control Room to return to portal navigation.
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
