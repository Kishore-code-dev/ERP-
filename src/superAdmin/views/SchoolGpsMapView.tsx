import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  CheckCircle2,
  AlertTriangle,
  Map as MapIcon,
  Table2,
  Edit3,
  X,
} from 'lucide-react';
import { GpsVerificationStatus, SchoolRecord, SuperAdminState } from '../types';
import { computeSchoolStats, detectGpsAnomalies, isWithinProjectBounds } from '../masterDistrictSchoolLogic';
import { projectCoord, unprojectPoint } from './RegionalOfficeMap';

interface Props {
  state: SuperAdminState;
  schools: SchoolRecord[];
  onUpdateSchoolGps: (
    school: SchoolRecord,
    latitude: number | null,
    longitude: number | null,
    status: GpsVerificationStatus,
    note: string
  ) => void;
}

const ZONE_COLORS = ['#3b82f6', '#10b981', '#a855f7', '#f59e0b'];
const GPS_BADGE: Record<GpsVerificationStatus, string> = {
  Verified: 'bg-emerald-500/15 text-emerald-300',
  'Pending Verification': 'bg-blue-500/15 text-blue-300',
  Missing: 'bg-rose-500/15 text-rose-300',
  Duplicate: 'bg-purple-500/15 text-purple-300',
  Suspicious: 'bg-amber-500/15 text-amber-300',
};

export const SchoolGpsMapView: React.FC<Props> = ({ state, schools, onUpdateSchoolGps }) => {
  const [viewMode, setViewMode] = useState<'map' | 'table'>('map');
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | GpsVerificationStatus>('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [editing, setEditing] = useState<SchoolRecord | null>(null);
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [gpsStatusInput, setGpsStatusInput] = useState<GpsVerificationStatus>('Verified');
  const [noteInput, setNoteInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const distMap = useMemo(() => new Map(state.districts.map((d) => [d.id, d])), [state.districts]);
  const zoneColorMap = useMemo(() => new Map(state.zones.map((z, i) => [z.id, ZONE_COLORS[i % ZONE_COLORS.length]])), [state.zones]);
  const stats = useMemo(() => computeSchoolStats(schools), [schools]);
  const anomalies = useMemo(() => detectGpsAnomalies(schools), [schools]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schools.filter((s) => {
      const matchQ = !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.udiseCode.includes(q);
      const matchZ = zoneFilter === 'all' || s.zoneId === zoneFilter;
      const matchD = districtFilter === 'all' || s.districtId === districtFilter;
      const matchS = statusFilter === 'all' || s.gpsStatus === statusFilter;
      return matchQ && matchZ && matchD && matchS;
    });
  }, [schools, search, zoneFilter, districtFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Sample up to 320 coordinates cleanly so SVG map stays super snappy
  const plottedPins = useMemo(() => {
    const withCoords = filtered.filter(
      (s) => s.latitude !== null && s.longitude !== null && isWithinProjectBounds(s.latitude, s.longitude)
    );
    const step = Math.max(1, Math.floor(withCoords.length / 320));
    return withCoords.filter((_, i) => i % step === 0).slice(0, 320);
  }, [filtered]);

  const coastPoints = [
    projectCoord(8.08, 77.54), projectCoord(8.76, 78.13), projectCoord(9.28, 79.31),
    projectCoord(10.30, 79.88), projectCoord(11.94, 79.81), projectCoord(13.08, 80.28),
    projectCoord(14.44, 80.13), projectCoord(15.80, 80.85), projectCoord(16.51, 82.05),
    projectCoord(17.68, 83.30), projectCoord(18.60, 84.35), projectCoord(18.95, 83.10),
    projectCoord(17.50, 81.20), projectCoord(15.90, 79.40), projectCoord(14.00, 78.50),
    projectCoord(12.60, 77.60), projectCoord(11.40, 76.60), projectCoord(10.10, 76.90),
    projectCoord(8.80, 77.15),
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const openEditor = (s: SchoolRecord) => {
    setEditing(s);
    const dist = distMap.get(s.districtId);
    setLatInput(s.latitude !== null ? String(s.latitude) : String(dist?.latitude ?? 13.0827));
    setLngInput(s.longitude !== null ? String(s.longitude) : String(dist?.longitude ?? 80.2707));
    setGpsStatusInput('Verified');
    setNoteInput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">School GPS & Geographical Mapping</h2>
          <p className="text-xs text-slate-400">Coordinate capture, verification, anomaly detection (missing, duplicate & out-of-bounds)</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewMode('map')} className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}><MapIcon className="w-3.5 h-3.5" /> Map View</button>
          <button onClick={() => setViewMode('table')} className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Table2 className="w-3.5 h-3.5" /> Table View</button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
        {[
          { label: 'GPS Completion', value: `${stats.gpsCoveragePct}%`, tone: 'text-emerald-300', status: 'all' as const },
          { label: 'Verified Pins', value: stats.gpsVerified.toLocaleString('en-IN'), tone: 'text-cyan-300', status: 'Verified' as const },
          { label: 'Missing GPS', value: anomalies.missing.length.toLocaleString('en-IN'), tone: 'text-rose-300', status: 'Missing' as const },
          { label: 'Duplicate Coords', value: stats.gpsDuplicate.toLocaleString('en-IN'), tone: 'text-purple-300', status: 'Duplicate' as const },
          { label: 'Suspicious / Out-of-Bounds', value: anomalies.suspicious.length.toLocaleString('en-IN'), tone: 'text-amber-300', status: 'Suspicious' as const },
        ].map((k) => (
          <button
            key={k.label}
            onClick={() => { setStatusFilter(k.status); setPage(1); if (k.status !== 'all') setViewMode('table'); }}
            className="text-left bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-xl p-3"
          >
            <div className="text-[10px] text-slate-400">{k.label}</div>
            <div className={`text-lg font-bold mt-0.5 tabular-nums ${k.tone}`}>{k.value}</div>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Filter schools by name or code..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
        </div>
        <select value={zoneFilter} onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
          <option value="all">All Zones</option>
          {state.zones.map((z) => <option key={z.id} value={z.id}>{z.code}</option>)}
        </select>
        <select value={districtFilter} onChange={(e) => { setDistrictFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[150px] truncate">
          <option value="all">All Districts</option>
          {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | GpsVerificationStatus); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
          <option value="all">All GPS Status</option>
          <option value="Verified">Verified</option>
          <option value="Pending Verification">Pending Verification</option>
          <option value="Missing">Missing</option>
          <option value="Duplicate">Duplicate</option>
          <option value="Suspicious">Suspicious</option>
        </select>
      </div>

      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>Plotted Sample: {plottedPins.length} of {filtered.length.toLocaleString('en-IN')} matching schools</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                {state.zones.map((z, i) => (
                  <span key={z.id} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />{z.code}</span>
                ))}
              </div>
            </div>
            <svg viewBox="0 0 640 320" className="w-full h-80 rounded-xl bg-slate-950 border border-slate-800">
              <polygon points={coastPoints} fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
              <text x="200" y="96" fill="#334155" opacity="0.55" fontSize="10" fontWeight="700" letterSpacing="2" className="pointer-events-none">ANDHRA PRADESH</text>
              <text x="395" y="218" fill="#334155" opacity="0.55" fontSize="10" fontWeight="700" letterSpacing="2" className="pointer-events-none">BAY OF BENGAL</text>
              <text x="315" y="276" fill="#334155" opacity="0.55" fontSize="10" fontWeight="700" letterSpacing="2" className="pointer-events-none">TAMIL NADU</text>
              {plottedPins.map((s) => {
                const p = projectCoord(s.latitude!, s.longitude!);
                const fill = s.gpsStatus === 'Duplicate' ? '#a855f7' : zoneColorMap.get(s.zoneId) || '#3b82f6';
                return (
                  <circle
                    key={s.id}
                    cx={p.x}
                    cy={p.y}
                    r={s.gpsStatus === 'Duplicate' ? 4.2 : 2.3}
                    fill={fill}
                    opacity={s.gpsStatus === 'Verified' ? 0.85 : 0.6}
                    className="cursor-pointer"
                    onClick={() => openEditor(s)}
                  >
                    <title>{`${s.name} (${s.code}) • ${s.latitude}, ${s.longitude} • ${s.gpsStatus}`}</title>
                  </circle>
                );
              })}
            </svg>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Zone-Wise GPS Coverage
            </h3>
            <div className="space-y-3">
              {state.zones.map((z, i) => {
                const zSchools = schools.filter((s) => s.zoneId === z.id);
                const mapped = zSchools.filter((s) => s.gpsStatus !== 'Missing').length;
                const pct = zSchools.length ? Math.round((mapped / zSchools.length) * 1000) / 10 : 0;
                return (
                  <div key={z.id} className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-200 font-semibold">{z.code} • {z.name}</span>
                      <span className="font-mono text-white tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pt-2 border-t border-slate-800 space-y-1.5 text-[11px]">
              <div className="font-bold text-slate-300">Anomaly Quick Review</div>
              {anomalies.suspicious.slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950/70">
                  <div className="min-w-0">
                    <div className="text-white truncate">{s.code}</div>
                    <div className="text-[10px] font-mono text-amber-300">{s.latitude}, {s.longitude}</div>
                  </div>
                  <button onClick={() => openEditor(s)} className="text-[10px] font-bold text-blue-400 hover:underline shrink-0">Fix</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">School</th>
                  <th className="py-2.5 px-3">District</th>
                  <th className="py-2.5 px-3">Coordinates</th>
                  <th className="py-2.5 px-3">GPS Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paged.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="py-2 px-3">
                      <div className="font-semibold text-white truncate max-w-[260px]">{s.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{s.code}</div>
                    </td>
                    <td className="py-2 px-3">{distMap.get(s.districtId)?.name}</td>
                    <td className="py-2 px-3 font-mono text-[11px]">{s.latitude !== null ? `${s.latitude}, ${s.longitude}` : <span className="text-rose-400">Missing</span>}</td>
                    <td className="py-2 px-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${GPS_BADGE[s.gpsStatus]}`}>{s.gpsStatus}</span></td>
                    <td className="py-2 px-3 text-right">
                      <button onClick={() => openEditor(s)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600/20 text-blue-300 text-[11px] font-semibold">
                        <Edit3 className="w-3 h-3" /> Update / Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>Showing {paged.length} of {filtered.length.toLocaleString('en-IN')} schools</span>
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Prev</button>
              <span className="px-2 font-mono text-white">{page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      )}

      {/* GPS UPDATE & VERIFY MODAL (with click-to-pick coordinate map) */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Update & Verify School GPS</h3>
                <div className="text-[11px] text-slate-400">{editing.name} ({editing.code})</div>
              </div>
              <button onClick={() => setEditing(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <svg
              viewBox="0 0 640 320"
              className="w-full h-44 rounded-xl bg-slate-950 border border-slate-800 cursor-crosshair"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 640;
                const y = ((e.clientY - rect.top) / rect.height) * 320;
                const c = unprojectPoint(x, y);
                setLatInput(String(c.lat));
                setLngInput(String(c.lng));
              }}
            >
              <polygon points={coastPoints} fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              {latInput && lngInput && !Number.isNaN(Number(latInput)) && !Number.isNaN(Number(lngInput)) && (() => {
                const p = projectCoord(Number(latInput), Number(lngInput));
                return (
                  <g transform={`translate(${p.x}, ${p.y})`}>
                    <circle r={12} fill="#f43f5e" opacity="0.25" />
                    <circle r={5} fill="#f43f5e" stroke="#fff" strokeWidth="2" />
                  </g>
                );
              })()}
            </svg>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1"><span className="text-slate-400">Latitude</span><input value={latInput} onChange={(e) => setLatInput(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Longitude</span><input value={lngInput} onChange={(e) => setLngInput(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Verification Status</span><select value={gpsStatusInput} onChange={(e) => setGpsStatusInput(e.target.value as GpsVerificationStatus)} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"><option value="Verified">Verified</option><option value="Pending Verification">Pending Verification</option><option value="Suspicious">Suspicious</option></select></label>
              <label className="space-y-1"><span className="text-slate-400">Verification Note</span><input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Field survey confirmed" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
              <button
                onClick={() => {
                  const lat = Number(latInput);
                  const lng = Number(lngInput);
                  if (Number.isNaN(lat) || Number.isNaN(lng)) return;
                  onUpdateSchoolGps(editing, lat, lng, gpsStatusInput, noteInput || 'Updated via School GPS Map');
                  setFeedback(`GPS updated & marked ${gpsStatusInput} for ${editing.code}.`);
                  setEditing(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-white"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Save GPS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
