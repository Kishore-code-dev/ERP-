import React, { useMemo, useState } from 'react';
import {
  MapPin,
  LayoutGrid,
  List,
  Plus,
  Search,
  Download,
  Eye,
  Edit3,
  ArrowRightLeft,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  X,
  Users,
  School,
  SunMedium,
  Building2,
  History,
} from 'lucide-react';
import { District, SchoolRecord, SuperAdminState } from '../types';
import { canDeactivateDistrict, computeDistrictStats, exportToCsv } from '../masterDistrictSchoolLogic';
import { projectCoord } from './RegionalOfficeMap';

interface Props {
  state: SuperAdminState;
  schools: SchoolRecord[];
  onAddDistrict: (district: District) => void;
  onUpdateDistrict: (district: District, note: string) => void;
  onToggleDistrictStatus: (districtId: string, enable: boolean, reason: string) => void;
  onTransferDistrict: (districtId: string, toZoneId: string, toOfficeId: string, reason: string) => void;
}

type TabKey = 'dashboard' | 'directory' | 'register' | 'map' | 'audit';
const ZONE_COLORS = ['#d6e9f7', '#8ec5e8', '#c97834', '#f6d48f'];

export const DistrictMasterView: React.FC<Props> = ({
  state,
  schools,
  onAddDistrict,
  onUpdateDistrict,
  onToggleDistrictStatus,
  onTransferDistrict,
}) => {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'schools' | 'survey'>('name');
  const [layout, setLayout] = useState<'table' | 'cards'>('table');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [editingDistrict, setEditingDistrict] = useState<District | null>(null);
  const [statusTarget, setStatusTarget] = useState<District | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [transferTarget, setTransferTarget] = useState<District | null>(null);
  const [transferZoneId, setTransferZoneId] = useState('');
  const [transferOfficeId, setTransferOfficeId] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Registration / Edit form state
  const emptyForm = {
    name: '',
    code: '',
    districtNumber: `DIST-${String(state.districts.length + 1).padStart(2, '0')}`,
    zoneId: state.zones[0]?.id || 'z-north',
    regionalOfficeId: state.regionalOffices?.[0]?.id || 'ro-chn',
    headquarters: '',
    state: 'Tamil Nadu',
    address: '',
    pinCode: '',
    contactPhone: '',
    contactEmail: '',
    districtManager: '',
    latitude: 12.5,
    longitude: 79.5,
    enabled: true,
  };
  const [form, setForm] = useState(emptyForm);

  const offices = state.regionalOffices || [];
  const zoneMap = useMemo(() => new Map(state.zones.map((z, i) => [z.id, { z, color: ZONE_COLORS[i % ZONE_COLORS.length] }])), [state.zones]);
  const officeMap = useMemo(() => new Map(offices.map((o) => [o.id, o])), [offices]);
  const stats = useMemo(() => computeDistrictStats(state.districts, schools), [state.districts, schools]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.districts]
      .filter((d) => {
        const matchQ =
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          (d.headquarters || '').toLowerCase().includes(q) ||
          d.districtManager.toLowerCase().includes(q);
        const matchZone = zoneFilter === 'all' || d.zoneId === zoneFilter;
        const matchStatus =
          statusFilter === 'all' || (statusFilter === 'active' ? d.enabled !== false : d.enabled === false);
        return matchQ && matchZone && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'code') return a.code.localeCompare(b.code);
        if (sortBy === 'schools') return (stats.schoolsByDistrict.get(b.id) || 0) - (stats.schoolsByDistrict.get(a.id) || 0);
        if (sortBy === 'survey') return (b.surveyProgressPct || 0) - (a.surveyProgressPct || 0);
        return a.name.localeCompare(b.name);
      });
  }, [state.districts, search, zoneFilter, statusFilter, sortBy, stats]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openEdit = (d: District) => {
    setEditingDistrict(d);
    setForm({
      name: d.name,
      code: d.code,
      districtNumber: d.districtNumber || '',
      zoneId: d.zoneId,
      regionalOfficeId: d.regionalOfficeId || offices.find((o) => o.zoneId === d.zoneId)?.id || '',
      headquarters: d.headquarters || d.name,
      state: d.state || 'Tamil Nadu',
      address: d.address || '',
      pinCode: d.pinCode || '',
      contactPhone: d.contactPhone || '',
      contactEmail: d.contactEmail || '',
      districtManager: d.districtManager,
      latitude: d.latitude ?? 12.5,
      longitude: d.longitude ?? 79.5,
      enabled: d.enabled !== false,
    });
    setTab('register');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase();
    if (!form.name.trim() || !cleanCode) {
      setFeedback({ type: 'err', msg: 'District Name and unique District Code are required.' });
      return;
    }
    const dupe = state.districts.find(
      (d) => d.code.toUpperCase() === cleanCode && d.id !== editingDistrict?.id
    );
    if (dupe) {
      setFeedback({ type: 'err', msg: `Duplicate District Code "${cleanCode}" already exists (${dupe.name}).` });
      return;
    }
    const now = new Date().toISOString().slice(0, 10);
    if (editingDistrict) {
      onUpdateDistrict(
        { ...editingDistrict, ...form, code: cleanCode, updatedAt: now },
        `Updated district profile for ${form.name} (${cleanCode})`
      );
      setFeedback({ type: 'ok', msg: `District ${form.name} updated successfully.` });
    } else {
      const next: District = {
        id: `dt-${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString().slice(-3)}`,
        ...form,
        code: cleanCode,
        surveyProgressPct: 0,
        installProgressPct: 0,
        commissionedPlants: 0,
        activeProjects: 0,
        maintenanceRequests: 0,
        employeeCount: 0,
        historicalTransactions: 0,
        createdAt: now,
        updatedAt: now,
      };
      onAddDistrict(next);
      setFeedback({ type: 'ok', msg: `Registered new district ${next.name} (${next.code}).` });
    }
    setEditingDistrict(null);
    setForm(emptyForm);
    setTab('directory');
  };

  const handleExport = () => {
    exportToCsv(
      'ENIL_Districts_Master_26.csv',
      ['Code', 'ID No', 'Name', 'Zone', 'Regional Office', 'HQ', 'State', 'District Manager', 'Schools', 'Survey %', 'Install %', 'Plants', 'Status'],
      filtered.map((d) => [
        d.code,
        d.districtNumber || '',
        d.name,
        zoneMap.get(d.zoneId)?.z.code || d.zoneId,
        officeMap.get(d.regionalOfficeId || '')?.code || '',
        d.headquarters || '',
        d.state || '',
        d.districtManager,
        stats.schoolsByDistrict.get(d.id) || 0,
        d.surveyProgressPct ?? 0,
        d.installProgressPct ?? 0,
        d.commissionedPlants ?? 0,
        d.enabled !== false ? 'Active' : 'Inactive',
      ])
    );
  };

  // Stylized coastline polyline matching RegionalOfficeMap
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

  return (
    <div className="space-y-4">
      {/* Header + single-row tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">District Master — {state.districts.length} Districts</h2>
          <p className="text-xs text-slate-400">Centralised jurisdiction mapping across 4 zones, regional offices, schools & projects</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['dashboard', 'Dashboard'],
            ['directory', 'Directory'],
            ['register', editingDistrict ? 'Edit District' : 'Register'],
            ['map', 'Geo Map'],
            ['audit', 'Audit Log'],
          ] as [TabKey, string][]).map(([k, label]) => (
            <button
              key={k}
              onClick={() => {
                if (k !== 'register') setEditingDistrict(null);
                setTab(k);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                tab === k
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between ${
          feedback.type === 'ok'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* DASHBOARD TAB */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total Districts', value: stats.totalDistricts, icon: MapPin, tone: 'text-blue-400' },
              { label: 'Active Districts', value: stats.activeDistricts, icon: CheckCircle2, tone: 'text-emerald-400' },
              { label: 'Inactive Districts', value: stats.inactiveDistricts, icon: XCircle, tone: 'text-rose-400' },
              { label: 'Unassigned Managers', value: stats.unassignedManagers, icon: ShieldAlert, tone: 'text-amber-400' },
              { label: 'Mapped Schools', value: schools.length.toLocaleString('en-IN'), icon: School, tone: 'text-cyan-400' },
              { label: 'Assigned Employees', value: stats.totalEmployees, icon: Users, tone: 'text-indigo-400' },
              { label: 'Avg Survey Completion', value: `${stats.avgSurveyPct}%`, icon: Building2, tone: 'text-teal-400' },
              { label: 'Commissioned Plants', value: stats.totalPlants.toLocaleString('en-IN'), icon: SunMedium, tone: 'text-amber-300' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400">{k.label}</div>
                    <div className="text-xl font-bold text-white mt-0.5 tabular-nums">{k.value}</div>
                  </div>
                  <Icon className={`w-5 h-5 ${k.tone} opacity-80`} />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
              <h3 className="text-xs font-bold text-white mb-3">Zone-Wise District & School Distribution</h3>
              <div className="space-y-3">
                {state.zones.map((z, idx) => {
                  const zDists = state.districts.filter((d) => d.zoneId === z.id);
                  const zSchools = zDists.reduce((acc, d) => acc + (stats.schoolsByDistrict.get(d.id) || 0), 0);
                  const pct = schools.length ? Math.round((zSchools / schools.length) * 100) : 0;
                  return (
                    <div key={z.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-200">{z.code} • {z.name}</span>
                        <span className="text-slate-400 tabular-nums">{zDists.length} districts • {zSchools.toLocaleString('en-IN')} schools ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: ZONE_COLORS[idx % ZONE_COLORS.length] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-white">Top Districts by Installation Progress</h3>
                <button onClick={() => setTab('directory')} className="text-[11px] text-blue-400 hover:underline">View all 26</button>
              </div>
              <div className="space-y-2.5">
                {[...state.districts]
                  .sort((a, b) => (b.installProgressPct || 0) - (a.installProgressPct || 0))
                  .slice(0, 6)
                  .map((d) => (
                    <div key={d.id} className="flex items-center gap-3 text-[11px]">
                      <span className="w-28 truncate text-slate-200 font-medium">{d.name}</span>
                      <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${d.installProgressPct || 0}%` }} />
                      </div>
                      <span className="w-10 text-right font-mono text-emerald-300 tabular-nums">{d.installProgressPct || 0}%</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIRECTORY TAB */}
      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search district, code, HQ or manager..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <select
              value={zoneFilter}
              onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }}
              className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[150px] truncate"
            >
              <option value="all">All Zones</option>
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.code} — {z.name}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as 'all' | 'active' | 'inactive'); setPage(1); }}
              className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'code' | 'schools' | 'survey')}
              className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200"
            >
              <option value="name">Sort: Name</option>
              <option value="code">Sort: Code</option>
              <option value="schools">Sort: Schools</option>
              <option value="survey">Sort: Survey %</option>
            </select>
            <button onClick={handleExport} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <div className="flex items-center border border-slate-700 rounded-lg overflow-hidden shrink-0">
              <button onClick={() => setLayout('table')} className={`p-1.5 ${layout === 'table' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400'}`} title="Table"><List className="w-3.5 h-3.5" /></button>
              <button onClick={() => setLayout('cards')} className={`p-1.5 ${layout === 'cards' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400'}`} title="Cards"><LayoutGrid className="w-3.5 h-3.5" /></button>
            </div>
            <button onClick={() => { setEditingDistrict(null); setForm(emptyForm); setTab('register'); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[11px] font-bold text-white whitespace-nowrap shrink-0">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {layout === 'table' ? (
            <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">District</th>
                    <th className="py-2.5 px-3">Zone / Office</th>
                    <th className="py-2.5 px-3">District Manager</th>
                    <th className="py-2.5 px-3 text-right">Schools</th>
                    <th className="py-2.5 px-3 text-right">Survey</th>
                    <th className="py-2.5 px-3 text-right">Install</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {paged.map((d) => {
                    const zInfo = zoneMap.get(d.zoneId);
                    const office = officeMap.get(d.regionalOfficeId || '');
                    const sCount = stats.schoolsByDistrict.get(d.id) || 0;
                    return (
                      <tr key={d.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-white">{d.name}</div>
                          <div className="text-[10px] font-mono text-blue-300">{d.code} • {d.headquarters || d.name}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-slate-200 font-medium">{zInfo?.z.code || d.zoneId}</div>
                          <div className="text-[10px] text-slate-400">{office?.code || 'Unmapped'}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={d.districtManager === 'Unassigned' ? 'text-amber-300 font-semibold' : 'text-slate-200'}>
                            {d.districtManager || 'Unassigned'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">{sCount.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-cyan-300">{d.surveyProgressPct ?? 0}%</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-300">{d.installProgressPct ?? 0}%</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.enabled !== false ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                            {d.enabled !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => setSelectedDistrict(d)} className="p-1 rounded hover:bg-slate-700 text-slate-300" title="View"><Eye className="w-3.5 h-3.5" /></button>
                            <button onClick={() => openEdit(d)} className="p-1 rounded hover:bg-slate-700 text-blue-300" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                            <button onClick={() => { setTransferTarget(d); setTransferZoneId(d.zoneId); setTransferOfficeId(d.regionalOfficeId || ''); setTransferReason(''); }} className="p-1 rounded hover:bg-slate-700 text-[#e39a4b]" title="Transfer"><ArrowRightLeft className="w-3.5 h-3.5" /></button>
                            <button onClick={() => { setStatusTarget(d); setStatusReason(''); }} className="p-1 rounded hover:bg-slate-700 text-amber-300" title="Status"><ShieldAlert className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {paged.map((d) => (
                <div key={d.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{d.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{d.code} • {d.state}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.enabled !== false ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {d.enabled !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-950/60 p-2 rounded-lg">
                    <div><div className="text-slate-400">Schools</div><div className="font-bold text-white tabular-nums">{stats.schoolsByDistrict.get(d.id) || 0}</div></div>
                    <div><div className="text-slate-400">Survey</div><div className="font-bold text-cyan-300 tabular-nums">{d.surveyProgressPct ?? 0}%</div></div>
                    <div><div className="text-slate-400">Install</div><div className="font-bold text-emerald-300 tabular-nums">{d.installProgressPct ?? 0}%</div></div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">Mgr: <strong className="text-slate-200">{d.districtManager}</strong></span>
                    <div className="flex gap-1">
                      <button onClick={() => setSelectedDistrict(d)} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200">View</button>
                      <button onClick={() => openEdit(d)} className="px-2 py-1 rounded bg-blue-600/20 text-blue-300">Edit</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>Showing {paged.length} of {filtered.length} districts</span>
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Prev</button>
              <span className="px-2 font-mono text-white">{page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      )}

      {/* REGISTER / EDIT TAB */}
      {tab === 'register' && (
        <form onSubmit={handleSave} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">{editingDistrict ? `Edit District: ${editingDistrict.name}` : 'Register New Project District'}</h3>
            {editingDistrict && <button type="button" onClick={() => { setEditingDistrict(null); setForm(emptyForm); }} className="text-xs text-slate-400 hover:text-white">Cancel Edit</button>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400">District Name *</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Unique District Code *</span>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="DT-XXX" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">District Identification No.</span>
              <input value={form.districtNumber} onChange={(e) => setForm({ ...form, districtNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Associated Zone</span>
              <select value={form.zoneId} onChange={(e) => setForm({ ...form, zoneId: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                {state.zones.map((z) => <option key={z.id} value={z.id}>{z.code} — {z.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Associated Regional Office</span>
              <select value={form.regionalOfficeId} onChange={(e) => setForm({ ...form, regionalOfficeId: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                {offices.map((o) => <option key={o.id} value={o.id}>{o.code} — {o.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Assigned District Manager</span>
              <input value={form.districtManager} onChange={(e) => setForm({ ...form, districtManager: e.target.value })} placeholder="Full name or Unassigned" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">District Headquarters</span>
              <input value={form.headquarters} onChange={(e) => setForm({ ...form, headquarters: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">State</span>
              <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Puducherry">Puducherry</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">PIN Code</span>
              <input value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-slate-400">District Office Address</span>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Contact Number</span>
              <input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Official Email</span>
              <input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Latitude</span>
              <input type="number" step="0.0001" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Longitude</span>
              <input type="number" step="0.0001" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white">
              {editingDistrict ? 'Save Changes' : 'Register District'}
            </button>
          </div>
        </form>
      )}

      {/* INTERACTIVE 26-DISTRICT MAP TAB */}
      {tab === 'map' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Geographical Mapping — All {state.districts.length} Project Districts</h3>
              <p className="text-[11px] text-slate-400">Click any district pin to inspect schools, solar capacity, survey & installation status</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
              {state.zones.map((z, i) => (
                <span key={z.id} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                  {z.code}
                </span>
              ))}
            </div>
          </div>
          <svg viewBox="0 0 640 320" className="w-full h-80 rounded-xl bg-[#0a0908] border border-[#a39589]/30">
            <polygon points={coastPoints} fill="#0f0c0a" stroke="#3a3027" strokeWidth="1.5" />
            <text x="260" y="100" fill="#241e19" fontSize="11" fontWeight="700" letterSpacing="2">ANDHRA PRADESH</text>
            <text x="200" y="255" fill="#241e19" fontSize="11" fontWeight="700" letterSpacing="2">TAMIL NADU</text>
            {state.districts
              .filter((d) => typeof d.latitude === 'number' && typeof d.longitude === 'number')
              .map((d) => {
                const p = projectCoord(d.latitude!, d.longitude!);
                const color = d.enabled === false ? '#8b8178' : zoneMap.get(d.zoneId)?.color || '#d6e9f7';
                const sCount = stats.schoolsByDistrict.get(d.id) || 0;
                const r = Math.max(4, Math.min(8.5, sCount / 55));
                return (
                  <g key={d.id} transform={`translate(${p.x}, ${p.y})`} className="cursor-pointer" onClick={() => setSelectedDistrict(d)}>
                    <circle r={r + 4} fill={color} opacity="0.2" />
                    <circle r={r} fill={color} stroke="#ffffff" strokeWidth="1.2" />
                    <title>{`${d.name} (${d.code}) • ${sCount} schools • Survey ${d.surveyProgressPct}% • Install ${d.installProgressPct}%`}</title>
                  </g>
                );
              })}
          </svg>
        </div>
      )}

      {/* AUDIT TAB */}
      {tab === 'audit' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <History className="w-4 h-4 text-blue-400" />
            <span>District Mapping & Change History</span>
          </div>
          <div className="divide-y divide-slate-800 text-xs">
            {(state.districtMappingHistory || []).slice(0, 20).map((h) => (
              <div key={h.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-white">{h.districtName}</span>
                  <span className="text-slate-400"> • {h.action}: {h.fromValue} → </span>
                  <span className="text-blue-300 font-medium">{h.toValue}</span>
                  <div className="text-[11px] text-slate-500">{h.reason}</div>
                </div>
                <div className="text-right text-[10px] text-slate-400 font-mono">
                  <div>{h.actor}</div>
                  <div>{h.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedDistrict && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelectedDistrict(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-base font-bold text-white">{selectedDistrict.name}</div>
                <div className="text-xs font-mono text-blue-300">{selectedDistrict.code} • {selectedDistrict.districtNumber}</div>
              </div>
              <button onClick={() => setSelectedDistrict(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-950/70 rounded-xl p-3">
              <div><div className="text-slate-400">Zone</div><div className="text-white font-semibold">{zoneMap.get(selectedDistrict.zoneId)?.z.name}</div></div>
              <div><div className="text-slate-400">Regional Office</div><div className="text-white font-semibold">{officeMap.get(selectedDistrict.regionalOfficeId || '')?.name || '—'}</div></div>
              <div><div className="text-slate-400">District Manager</div><div className="text-white font-semibold">{selectedDistrict.districtManager}</div></div>
              <div><div className="text-slate-400">Schools Mapped</div><div className="text-cyan-300 font-bold tabular-nums">{(stats.schoolsByDistrict.get(selectedDistrict.id) || 0).toLocaleString('en-IN')}</div></div>
              <div><div className="text-slate-400">Survey / Install</div><div className="text-emerald-300 font-bold tabular-nums">{selectedDistrict.surveyProgressPct}% / {selectedDistrict.installProgressPct}%</div></div>
              <div><div className="text-slate-400">Plants / Maint.</div><div className="text-white tabular-nums">{selectedDistrict.commissionedPlants} / {selectedDistrict.maintenanceRequests} open</div></div>
              <div className="col-span-2"><div className="text-slate-400">Address</div><div className="text-slate-200">{selectedDistrict.address || selectedDistrict.headquarters}, {selectedDistrict.state} - {selectedDistrict.pinCode}</div></div>
              <div><div className="text-slate-400">Contact</div><div className="text-slate-200">{selectedDistrict.contactPhone}</div></div>
              <div><div className="text-slate-400">Email</div><div className="text-slate-200 truncate">{selectedDistrict.contactEmail}</div></div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => { openEdit(selectedDistrict); setSelectedDistrict(null); }} className="px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white">Edit District</button>
              <button onClick={() => setSelectedDistrict(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* TRANSFER MODAL */}
      {transferTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setTransferTarget(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold text-white">Transfer District: {transferTarget.name}</h3>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Target Zone</span>
              <select value={transferZoneId} onChange={(e) => setTransferZoneId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                {state.zones.map((z) => <option key={z.id} value={z.id}>{z.code} — {z.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Target Regional Office</span>
              <select value={transferOfficeId} onChange={(e) => setTransferOfficeId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                {offices.map((o) => <option key={o.id} value={o.id}>{o.code} — {o.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Reason *</span>
              <input value={transferReason} onChange={(e) => setTransferReason(e.target.value)} placeholder="Administrative realignment reason..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <div className="flex justify-end gap-2">
              <button onClick={() => setTransferTarget(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
              <button
                onClick={() => {
                  if (transferReason.trim().length < 4) {
                    setFeedback({ type: 'err', msg: 'Provide a transfer reason (min 4 chars).' });
                    return;
                  }
                  onTransferDistrict(transferTarget.id, transferZoneId, transferOfficeId, transferReason.trim());
                  setTransferTarget(null);
                  setFeedback({ type: 'ok', msg: `District ${transferTarget.name} transferred and audited.` });
                }}
                className="px-3 py-1.5 rounded-lg bg-[#c97834] text-xs font-bold text-white"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS & DEPENDENCY GUARD MODAL */}
      {statusTarget && (() => {
        const sCount = stats.schoolsByDistrict.get(statusTarget.id) || 0;
        const guard = canDeactivateDistrict(statusTarget, sCount);
        const willDeactivate = statusTarget.enabled !== false;
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setStatusTarget(null)}>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-sm font-bold text-white">{willDeactivate ? 'Deactivate' : 'Activate'} District: {statusTarget.name}</h3>
              {willDeactivate && !guard.allowed && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-200 space-y-1">
                  <div className="font-bold">Dependency Guard Active</div>
                  {guard.blockers.map((b) => <div key={b}>• {b}</div>)}
                </div>
              )}
              {guard.warning && <div className="text-[11px] text-amber-300">{guard.warning}</div>}
              <label className="block space-y-1 text-xs">
                <span className="text-slate-400">Audit Reason *</span>
                <input value={statusReason} onChange={(e) => setStatusReason(e.target.value)} placeholder="State reason for status update..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
              </label>
              <div className="flex justify-end gap-2">
                <button onClick={() => setStatusTarget(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
                <button
                  disabled={willDeactivate && !guard.allowed}
                  onClick={() => {
                    if (statusReason.trim().length < 4) return;
                    onToggleDistrictStatus(statusTarget.id, !willDeactivate, statusReason.trim());
                    setStatusTarget(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 disabled:opacity-40 text-xs font-bold text-white"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
