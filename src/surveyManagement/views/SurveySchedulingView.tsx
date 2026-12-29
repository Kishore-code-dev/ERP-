import React, { useState } from 'react';
import { AlertCircle, Calendar, MapPin, RefreshCw, XCircle } from 'lucide-react';
import { SurveyMgmtState, SurveyRecord } from '../types';
import { ENIL_ZONES } from '../logic';

interface Props {
  state: SurveyMgmtState;
  onUpdateSurveyStatus: (id: string, patch: Partial<SurveyRecord>, note: string) => void;
}

export const SurveySchedulingView: React.FC<Props> = ({ state, onUpdateSurveyStatus }) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'map'>('calendar');
  const [cadence, setCadence] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [zoneFilter, setZoneFilter] = useState('ALL');

  const items = state.surveys.filter((s) => zoneFilter === 'ALL' || s.zone === zoneFilter);
  const days = ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'];
  const visibleDays = cadence === 'daily' ? ['2026-12-29'] : days;

  // Conflict detection: same engineer scheduled more than once on same date
  const engDateCounts = new Map<string, number>();
  state.surveys.forEach((s) => {
    const key = `${s.assignedEngineerId}::${s.scheduledDate}`;
    engDateCounts.set(key, (engDateCounts.get(key) || 0) + 1);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Zone & District-wise Survey Scheduling</h3>
          <p className="text-xs text-slate-400">Daily, weekly, and monthly schedule allocation with conflict flags and map view.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white">
            <option value="ALL">All 4 Zones</option>
            {ENIL_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <div className="inline-flex p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
            {(['daily', 'weekly', 'monthly'] as const).map((c) => (
              <button key={c} onClick={() => setCadence(c)} className={`px-2.5 py-1 rounded-md capitalize font-semibold ${cadence === c ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="inline-flex p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
            <button onClick={() => setViewMode('calendar')} className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 ${viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
              <Calendar className="w-3 h-3" /> Calendar
            </button>
            <button onClick={() => setViewMode('map')} className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
              <MapPin className="w-3 h-3" /> Map
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className={`grid gap-3 ${cadence === 'daily' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7'}`}>
          {visibleDays.map((d) => {
            const list = items.filter((s) => s.scheduledDate === d);
            return (
              <div key={d} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2 min-h-[160px]">
                <div className="flex items-center justify-between text-[11px] font-mono border-b border-slate-800 pb-1.5">
                  <span className={d === '2026-12-29' ? 'text-emerald-300 font-bold' : 'text-slate-300'}>{d.slice(5)}</span>
                  <span className="text-slate-500">{list.length}</span>
                </div>
                {list.length === 0 && <div className="text-[10px] text-slate-500 italic pt-3">No scheduled visits</div>}
                {list.map((s) => {
                  const eng = state.engineers.find((e) => e.id === s.assignedEngineerId);
                  const conflict = (engDateCounts.get(`${s.assignedEngineerId}::${s.scheduledDate}`) || 0) > 1;
                  return (
                    <div key={s.id} className={`p-2 rounded-lg border text-[11px] space-y-1 ${conflict ? 'bg-rose-500/10 border-rose-500/40' : 'bg-slate-950 border-slate-800'}`}>
                      <div className="font-semibold text-white leading-tight">{s.schoolName}</div>
                      <div className="text-[10px] text-slate-400">{s.district} • {eng?.name || 'Unassigned'}</div>
                      {conflict && (
                        <div className="text-[9px] text-rose-300 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Conflict Flag
                        </div>
                      )}
                      <div className="flex gap-1 pt-1">
                        <button
                          onClick={() => onUpdateSurveyStatus(s.id, { status: 'Rescheduled', scheduledDate: '2027-01-02' }, 'Rescheduled to 2027-01-02')}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300"
                          title="Reschedule +1 week"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onUpdateSurveyStatus(s.id, { status: 'Cancelled' }, 'Survey cancelled by scheduler')}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-rose-300"
                          title="Cancel Survey"
                        >
                          <XCircle className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 mb-3">Simulated Geographical Proximity Pin Map (Registered School Coordinates)</div>
          <svg viewBox="0 0 640 280" className="w-full h-72 rounded-xl bg-[#0a0908] border border-[#a39589]/30">
            <rect x="0" y="0" width="640" height="280" fill="#0a0908" />
            {[1, 2, 3, 4, 5].map((i) => (
              <line key={`h${i}`} x1="0" y1={i * 48} x2="640" y2={i * 48} stroke="#3a3027" strokeDasharray="4 4" />
            ))}
            {items.map((s) => {
              const x = 60 + ((s.registeredLng - 76) / 8) * 520;
              const y = 250 - ((s.registeredLat - 9) / 9) * 210;
              const color = s.gpsCheck.mismatchFlag ? '#e86a38' : s.status === 'Approved' ? '#8ec5e8' : '#d6e9f7';
              return (
                <g key={s.id}>
                  <circle cx={x} cy={y} r="10" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
                  <circle cx={x} cy={y} r="3.5" fill={color} />
                  <text x={x + 12} y={y + 4} fill="#f5efe6" fontSize="10" fontWeight="600">
                    {s.district}: {s.schoolName.split(',')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Full Scheduled Queue */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2">
        <div className="text-xs font-bold uppercase text-slate-400">Zone & District Workload Summary</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {ENIL_ZONES.map((z) => {
            const zs = state.surveys.filter((s) => s.zone === z);
            return (
              <div key={z} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-semibold text-white">{z}</div>
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>Scheduled: {zs.filter((x) => x.status === 'Scheduled').length}</span>
                  <span>Resched: {zs.filter((x) => x.status === 'Rescheduled').length}</span>
                  <span>Done: {zs.filter((x) => x.status === 'Approved').length}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
