import React, { useMemo, useState } from 'react';
import {
  School,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  SunMedium,
  Search,
  Download,
  Plus,
  Eye,
  Edit3,
  Upload,
  X,
  Building2,
} from 'lucide-react';
import {
  SchoolBuildingRecord,
  SchoolDelta,
  SchoolRecord,
  SuperAdminState,
  UdiseStatus,
} from '../types';
import { computeSchoolStats, exportToCsv, isValidUdiseFormat } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  schools: SchoolRecord[];
  onCreateSchool: (school: SchoolRecord) => void;
  onUpdateSchoolDelta: (schoolId: string, schoolCode: string, delta: SchoolDelta, summary: string) => void;
  onNavigateSection: (section: 'org-udise-mapping' | 'org-school-gps') => void;
}

type TabKey = 'dashboard' | 'directory' | 'register' | 'bulk';

const UDISE_BADGE: Record<UdiseStatus, string> = {
  Verified: 'bg-emerald-500/15 text-emerald-300',
  Mapped: 'bg-blue-500/15 text-blue-300',
  'Pending Verification': 'bg-amber-500/15 text-amber-300',
  Unmapped: 'bg-slate-700/60 text-slate-300',
  Duplicate: 'bg-purple-500/15 text-purple-300',
  Invalid: 'bg-rose-500/15 text-rose-300',
};

export const SchoolMasterView: React.FC<Props> = ({
  state,
  schools,
  onCreateSchool,
  onUpdateSchoolDelta,
  onNavigateSection,
}) => {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [udiseFilter, setUdiseFilter] = useState<'all' | UdiseStatus>('all');
  const [gpsFilter, setGpsFilter] = useState<'all' | 'Verified' | 'Missing' | 'Duplicate' | 'Suspicious'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [selected, setSelected] = useState<SchoolRecord | null>(null);
  const [editing, setEditing] = useState<SchoolRecord | null>(null);
  const [bulkText, setBulkText] = useState('schoolName,districtCode,udiseCode,principal,capacityKw\nGovt HSS Sample,DT-CHN,33020190011,Dr. Kavitha R,30\nZPHS Example,DT-VZG,28130190022,Mr. Prasad,25');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [form, setForm] = useState({
    name: '',
    code: '',
    udiseCode: '',
    category: 'Government HSS' as SchoolRecord['category'],
    schoolType: 'Government' as SchoolRecord['schoolType'],
    educationLevel: 'Higher Secondary' as SchoolRecord['educationLevel'],
    districtId: state.districts[0]?.id || 'dt-chn',
    address: '',
    pinCode: '600001',
    principalName: '',
    principalPhone: '',
    phone: '',
    email: '',
    latitude: '13.0827',
    longitude: '80.2707',
    buildingCount: 1,
    floorCount: 2,
    roofAreaSqFt: 2400,
    solarCapacityKw: 25,
    contractorId: state.contractorProfiles?.[0]?.id || 'ctr-1',
    projectCode: 'ENIL-TN-P1',
  });

  const districtMap = useMemo(() => new Map(state.districts.map((d) => [d.id, d])), [state.districts]);
  const zoneMap = useMemo(() => new Map(state.zones.map((z) => [z.id, z])), [state.zones]);
  const ctrMap = useMemo(() => new Map((state.contractorProfiles || []).map((c) => [c.id, c])), [state.contractorProfiles]);
  const stats = useMemo(() => computeSchoolStats(schools), [schools]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schools.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.schoolId.toLowerCase().includes(q) ||
        s.udiseCode.toLowerCase().includes(q) ||
        s.principalName.toLowerCase().includes(q);
      const matchZ = zoneFilter === 'all' || s.zoneId === zoneFilter;
      const matchD = districtFilter === 'all' || s.districtId === districtFilter;
      const matchU = udiseFilter === 'all' || s.udiseStatus === udiseFilter;
      const matchG = gpsFilter === 'all' || s.gpsStatus === gpsFilter;
      return matchQ && matchZ && matchD && matchU && matchG;
    });
  }, [schools, search, zoneFilter, districtFilter, udiseFilter, gpsFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openEdit = (s: SchoolRecord) => {
    setEditing(s);
    setForm({
      name: s.name,
      code: s.code,
      udiseCode: s.udiseCode,
      category: s.category,
      schoolType: s.schoolType,
      educationLevel: s.educationLevel,
      districtId: s.districtId,
      address: s.address,
      pinCode: s.pinCode,
      principalName: s.principalName,
      principalPhone: s.principalPhone,
      phone: s.phone,
      email: s.email,
      latitude: s.latitude === null ? '' : String(s.latitude),
      longitude: s.longitude === null ? '' : String(s.longitude),
      buildingCount: s.buildingCount,
      floorCount: s.floorCount,
      roofAreaSqFt: s.roofAreaSqFt,
      solarCapacityKw: s.solarCapacityKw,
      contractorId: s.contractorId,
      projectCode: s.projectCode,
    });
    setTab('register');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const dist = districtMap.get(form.districtId) || state.districts[0];
    const cleanUdise = form.udiseCode.trim();
    const udiseStatus: UdiseStatus = !cleanUdise
      ? 'Unmapped'
      : isValidUdiseFormat(cleanUdise)
      ? 'Pending Verification'
      : 'Invalid';
    const lat = form.latitude === '' ? null : Number(form.latitude);
    const lng = form.longitude === '' ? null : Number(form.longitude);

    if (editing) {
      onUpdateSchoolDelta(
        editing.id,
        editing.code,
        {
          name: form.name.trim(),
          udiseCode: cleanUdise,
          udiseStatus: cleanUdise === editing.udiseCode ? editing.udiseStatus : udiseStatus,
          districtId: dist.id,
          zoneId: dist.zoneId,
          regionalOfficeId: dist.regionalOfficeId || editing.regionalOfficeId,
          address: form.address,
          pinCode: form.pinCode,
          principalName: form.principalName,
          principalPhone: form.principalPhone,
          phone: form.phone,
          email: form.email,
          latitude: lat,
          longitude: lng,
          gpsStatus: lat === null || lng === null ? 'Missing' : editing.gpsStatus,
          buildingCount: form.buildingCount,
          floorCount: form.floorCount,
          roofAreaSqFt: form.roofAreaSqFt,
          solarCapacityKw: form.solarCapacityKw,
          contractorId: form.contractorId,
          projectCode: form.projectCode,
        },
        `Updated profile for ${form.name.trim()}`
      );
      setFeedback({ type: 'ok', msg: `School ${editing.code} updated and persisted.` });
    } else {
      const id = `sch-custom-${Date.now()}`;
      const code = form.code.trim().toUpperCase() || `${dist.code.replace('DT-', 'SCH-')}-${Math.floor(500 + Math.random() * 499)}`;
      const buildings: SchoolBuildingRecord[] = Array.from({ length: Math.max(1, form.buildingCount) }, (_, i) => ({
        id: `${id}-b${i + 1}`,
        name: `Block ${String.fromCharCode(65 + i)}`,
        floors: form.floorCount,
        roofAreaSqFt: Math.round(form.roofAreaSqFt / Math.max(1, form.buildingCount)),
        roofCondition: 'Good',
        electricalCapacityKw: Math.round(form.solarCapacityKw / Math.max(1, form.buildingCount)) + 10,
        solarPlantCount: 1,
        totalPlantKw: Math.round(form.solarCapacityKw / Math.max(1, form.buildingCount)),
        status: 'Survey Pending',
      }));
      onCreateSchool({
        id,
        schoolId: `ENIL-SCH-${String(schools.length + 1).padStart(5, '0')}`,
        code,
        name: form.name.trim(),
        udiseCode: cleanUdise,
        udiseStatus,
        registrationNo: `EDU-${Date.now().toString().slice(-6)}`,
        category: form.category,
        schoolType: form.schoolType,
        managementType: 'State Dept of Education',
        educationLevel: form.educationLevel,
        enabled: true,
        zoneId: dist.zoneId,
        regionalOfficeId: dist.regionalOfficeId || 'ro-chn',
        districtId: dist.id,
        blockOrMandal: dist.headquarters || dist.name,
        villageOrTown: dist.name,
        address: form.address,
        pinCode: form.pinCode,
        latitude: lat,
        longitude: lng,
        gpsStatus: lat === null || lng === null ? 'Missing' : 'Pending Verification',
        phone: form.phone,
        email: form.email,
        principalName: form.principalName,
        principalPhone: form.principalPhone,
        adminOfficer: form.principalName,
        emergencyContact: form.principalPhone,
        buildingCount: form.buildingCount,
        floorCount: form.floorCount,
        roofAreaSqFt: form.roofAreaSqFt,
        electricalPhase: 'Three Phase',
        sanctionedLoadKw: form.solarCapacityKw + 10,
        solarCapacityKw: form.solarCapacityKw,
        plantCount: buildings.length,
        plantStatus: 'Survey Pending',
        projectCode: form.projectCode,
        contractorId: form.contractorId,
        subcontractorId: 'sub-1',
        buildings,
        documents: [],
        photosCount: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
        history: [{ id: `sh-${Date.now()}`, time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Aishvarya S', category: 'Registration', summary: 'New school registered via School Master' }],
      });
      setFeedback({ type: 'ok', msg: `Registered new school ${form.name.trim()} (${code}).` });
    }
    setEditing(null);
    setTab('directory');
  };

  const bulkPreview = useMemo(() => {
    const lines = bulkText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const start = lines[0]?.toLowerCase().includes('school') ? 1 : 0;
    return lines.slice(start).map((line, i) => {
      const [name = '', distCode = '', udise = '', principal = '', kw = '25'] = line.split(',').map((c) => c.trim());
      const dist = state.districts.find((d) => d.code.toUpperCase() === distCode.toUpperCase());
      const errs: string[] = [];
      if (!name) errs.push('Name required');
      if (!dist) errs.push(`Unknown district ${distCode}`);
      if (udise && !isValidUdiseFormat(udise)) errs.push('UDISE must be 11 digits');
      return { row: i + 1, name, distCode, udise, principal, kw: Number(kw) || 25, valid: errs.length === 0, errs };
    });
  }, [bulkText, state.districts]);

  const handleExportSample = () => {
    const slice = filtered.slice(0, 500);
    exportToCsv(
      'ENIL_Schools_Export.csv',
      ['School ID', 'Code', 'Name', 'UDISE', 'UDISE Status', 'District', 'Zone', 'Principal', 'Solar kW', 'GPS Status', 'Status'],
      slice.map((s) => [
        s.schoolId, s.code, s.name, s.udiseCode, s.udiseStatus,
        districtMap.get(s.districtId)?.name || s.districtId,
        zoneMap.get(s.zoneId)?.code || s.zoneId,
        s.principalName, s.solarCapacityKw, s.gpsStatus,
        s.enabled ? 'Active' : 'Inactive',
      ])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">School Master — {stats.total.toLocaleString('en-IN')} Schools</h2>
          <p className="text-xs text-slate-400">Multi-building school registry with UDISE, GPS, project & contractor mapping</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['dashboard', 'Dashboard'],
            ['directory', 'Directory'],
            ['register', editing ? 'Edit School' : 'Register'],
            ['bulk', 'Bulk Import'],
          ] as [TabKey, string][]).map(([k, label]) => (
            <button
              key={k}
              onClick={() => { if (k !== 'register') setEditing(null); setTab(k); }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                tab === k ? 'bg-blue-600 text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between ${
          feedback.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total Schools', value: stats.total.toLocaleString('en-IN'), icon: School, tone: 'text-blue-400' },
              { label: 'Active Schools', value: stats.active.toLocaleString('en-IN'), icon: CheckCircle2, tone: 'text-emerald-400' },
              { label: 'UDISE Mapped %', value: `${stats.udiseCoveragePct}%`, icon: CheckCircle2, tone: 'text-cyan-400' },
              { label: 'UDISE Exceptions', value: (stats.udiseDuplicate + stats.udiseInvalid + stats.udiseUnmapped).toLocaleString('en-IN'), icon: AlertTriangle, tone: 'text-amber-400' },
              { label: 'GPS Captured %', value: `${stats.gpsCoveragePct}%`, icon: MapPin, tone: 'text-indigo-400' },
              { label: 'Missing GPS', value: stats.gpsMissing.toLocaleString('en-IN'), icon: AlertTriangle, tone: 'text-rose-400' },
              { label: 'Total Solar Plants', value: stats.totalPlants.toLocaleString('en-IN'), icon: SunMedium, tone: 'text-amber-300' },
              { label: 'Total Capacity', value: `${stats.totalMw} MW`, icon: Building2, tone: 'text-teal-400' },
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white">UDISE Status Breakdown</h3>
                <button onClick={() => onNavigateSection('org-udise-mapping')} className="text-[11px] text-blue-400 hover:underline">Open UDISE Console →</button>
              </div>
              {([
                ['Verified', stats.udiseVerified, 'bg-emerald-500'],
                ['Mapped', stats.udiseMapped - stats.udiseVerified, 'bg-blue-500'],
                ['Pending Verification', stats.udisePending, 'bg-amber-500'],
                ['Unmapped', stats.udiseUnmapped, 'bg-slate-500'],
                ['Invalid', stats.udiseInvalid, 'bg-rose-500'],
                ['Duplicate', stats.udiseDuplicate, 'bg-purple-500'],
              ] as [string, number, string][]).map(([label, val, bar]) => (
                <div key={label} className="flex items-center gap-3 text-[11px]">
                  <span className="w-32 text-slate-300">{label}</span>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${bar} rounded-full`} style={{ width: `${Math.max(1, (val / stats.total) * 100)}%` }} />
                  </div>
                  <span className="w-12 text-right font-mono text-white tabular-nums">{val}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white">GPS Verification Breakdown</h3>
                <button onClick={() => onNavigateSection('org-school-gps')} className="text-[11px] text-blue-400 hover:underline">Open GPS Map →</button>
              </div>
              {([
                ['Verified Coordinates', stats.gpsVerified, 'bg-emerald-500'],
                ['Pending Verification', stats.total - stats.gpsVerified - stats.gpsMissing - stats.gpsDuplicate - stats.gpsSuspicious, 'bg-blue-500'],
                ['Missing GPS', stats.gpsMissing, 'bg-rose-500'],
                ['Duplicate Coords', stats.gpsDuplicate, 'bg-purple-500'],
                ['Suspicious / Out-of-bounds', stats.gpsSuspicious, 'bg-amber-500'],
              ] as [string, number, string][]).map(([label, val, bar]) => (
                <div key={label} className="flex items-center gap-3 text-[11px]">
                  <span className="w-40 truncate text-slate-300">{label}</span>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${bar} rounded-full`} style={{ width: `${Math.max(1, (val / stats.total) * 100)}%` }} />
                  </div>
                  <span className="w-12 text-right font-mono text-white tabular-nums">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search 9,500 schools by name, code, UDISE..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <select value={zoneFilter} onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[130px] truncate">
              <option value="all">All Zones</option>
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.code}</option>)}
            </select>
            <select value={districtFilter} onChange={(e) => { setDistrictFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[140px] truncate">
              <option value="all">All Districts</option>
              {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={udiseFilter} onChange={(e) => { setUdiseFilter(e.target.value as 'all' | UdiseStatus); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
              <option value="all">UDISE: All</option>
              <option value="Verified">Verified</option>
              <option value="Mapped">Mapped</option>
              <option value="Pending Verification">Pending</option>
              <option value="Unmapped">Unmapped</option>
              <option value="Duplicate">Duplicate</option>
              <option value="Invalid">Invalid</option>
            </select>
            <select value={gpsFilter} onChange={(e) => { setGpsFilter(e.target.value as typeof gpsFilter); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
              <option value="all">GPS: All</option>
              <option value="Verified">Verified</option>
              <option value="Missing">Missing</option>
              <option value="Duplicate">Duplicate</option>
              <option value="Suspicious">Suspicious</option>
            </select>
            <button onClick={handleExportSample} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={() => { setEditing(null); setTab('register'); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[11px] font-bold text-white whitespace-nowrap">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">School</th>
                  <th className="py-2.5 px-3">District / Zone</th>
                  <th className="py-2.5 px-3">UDISE Code</th>
                  <th className="py-2.5 px-3">GPS Status</th>
                  <th className="py-2.5 px-3 text-right">Solar kW</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paged.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="py-2 px-3">
                      <div className="font-semibold text-white truncate max-w-[260px]">{s.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{s.code} • {s.schoolId}</div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="text-slate-200">{districtMap.get(s.districtId)?.name}</div>
                      <div className="text-[10px] text-slate-400">{zoneMap.get(s.zoneId)?.code} • {s.projectCode}</div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="font-mono text-[11px] text-slate-200">{s.udiseCode || '—'}</div>
                      <span className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold ${UDISE_BADGE[s.udiseStatus]}`}>{s.udiseStatus}</span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="text-[11px] text-slate-200">{s.gpsStatus}</div>
                      <div className="text-[10px] font-mono text-slate-400">{s.latitude !== null ? `${s.latitude}, ${s.longitude}` : 'Not captured'}</div>
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-amber-300 tabular-nums">{s.solarCapacityKw} kW</td>
                    <td className="py-2 px-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setSelected(s)} className="p-1 rounded hover:bg-slate-700 text-slate-300" title="View"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => openEdit(s)} className="p-1 rounded hover:bg-slate-700 text-blue-300" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>Showing {paged.length} of {filtered.length.toLocaleString('en-IN')} schools (CSV exports first 500 filtered rows)</span>
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Prev</button>
              <span className="px-2 font-mono text-white">{page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'register' && (
        <form onSubmit={handleSave} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white">{editing ? `Edit School: ${editing.code}` : 'Register New School'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="space-y-1 md:col-span-2"><span className="text-slate-400">School Name *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">School Code</span><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Auto-generated" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
            <label className="space-y-1"><span className="text-slate-400">UDISE Code (11 digits)</span><input value={form.udiseCode} onChange={(e) => setForm({ ...form, udiseCode: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
            <label className="space-y-1"><span className="text-slate-400">District</span><select value={form.districtId} onChange={(e) => setForm({ ...form, districtId: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{state.districts.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}</select></label>
            <label className="space-y-1"><span className="text-slate-400">Category</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as SchoolRecord['category'] })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{['Government HSS', 'Government HS', 'Primary School', 'Model School', 'ZPHS', 'Aided / Private'].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
            <label className="space-y-1"><span className="text-slate-400">Principal Name</span><input value={form.principalName} onChange={(e) => setForm({ ...form, principalName: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">Principal Phone</span><input value={form.principalPhone} onChange={(e) => setForm({ ...form, principalPhone: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">Contractor</span><select value={form.contractorId} onChange={(e) => setForm({ ...form, contractorId: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{(state.contractorProfiles || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="space-y-1"><span className="text-slate-400">Buildings</span><input type="number" min={1} max={10} value={form.buildingCount} onChange={(e) => setForm({ ...form, buildingCount: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">Roof Area (sq.ft)</span><input type="number" value={form.roofAreaSqFt} onChange={(e) => setForm({ ...form, roofAreaSqFt: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">Solar Capacity (kW)</span><input type="number" value={form.solarCapacityKw} onChange={(e) => setForm({ ...form, solarCapacityKw: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
            <label className="space-y-1"><span className="text-slate-400">Latitude</span><input value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
            <label className="space-y-1"><span className="text-slate-400">Longitude</span><input value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
            <label className="space-y-1"><span className="text-slate-400">Project Code</span><input value={form.projectCode} onChange={(e) => setForm({ ...form, projectCode: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold">{editing ? 'Save Changes' : 'Register School'}</button>
          </div>
        </form>
      )}

      {tab === 'bulk' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-white"><Upload className="w-4 h-4 text-blue-400" /> Bulk School CSV Import Preview</div>
          <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 font-mono text-[11px] text-slate-200" />
          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr><th className="py-2 px-3">Row</th><th className="py-2 px-3">School Name</th><th className="py-2 px-3">District</th><th className="py-2 px-3">UDISE</th><th className="py-2 px-3">Validation</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bulkPreview.map((r) => (
                  <tr key={r.row}>
                    <td className="py-2 px-3 font-mono">{r.row}</td>
                    <td className="py-2 px-3 text-white">{r.name}</td>
                    <td className="py-2 px-3 font-mono">{r.distCode}</td>
                    <td className="py-2 px-3 font-mono">{r.udise || '—'}</td>
                    <td className="py-2 px-3">{r.valid ? <span className="text-emerald-300 font-semibold">Valid</span> : <span className="text-rose-300">{r.errs.join('; ')}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => {
                const valids = bulkPreview.filter((r) => r.valid);
                valids.forEach((r, idx) => {
                  const dist = state.districts.find((d) => d.code.toUpperCase() === r.distCode.toUpperCase()) || state.districts[0];
                  onCreateSchool({
                    id: `sch-bulk-${Date.now()}-${idx}`,
                    schoolId: `ENIL-SCH-${String(schools.length + idx + 1).padStart(5, '0')}`,
                    code: `${dist.code.replace('DT-', 'SCH-')}-B${idx + 1}`,
                    name: r.name,
                    udiseCode: r.udise,
                    udiseStatus: r.udise ? 'Mapped' : 'Unmapped',
                    registrationNo: `BULK-${idx + 1}`,
                    category: 'Government HSS',
                    schoolType: 'Government',
                    managementType: 'State Dept of Education',
                    educationLevel: 'Higher Secondary',
                    enabled: true,
                    zoneId: dist.zoneId,
                    regionalOfficeId: dist.regionalOfficeId || 'ro-chn',
                    districtId: dist.id,
                    blockOrMandal: dist.name,
                    villageOrTown: dist.name,
                    address: dist.name,
                    pinCode: dist.pinCode || '600001',
                    latitude: dist.latitude ?? null,
                    longitude: dist.longitude ?? null,
                    gpsStatus: 'Pending Verification',
                    phone: '',
                    email: '',
                    principalName: r.principal || 'Assigned Principal',
                    principalPhone: '',
                    adminOfficer: '',
                    emergencyContact: '',
                    buildingCount: 1,
                    floorCount: 2,
                    roofAreaSqFt: 2200,
                    electricalPhase: 'Three Phase',
                    sanctionedLoadKw: r.kw + 10,
                    solarCapacityKw: r.kw,
                    plantCount: 1,
                    plantStatus: 'Survey Pending',
                    projectCode: 'ENIL-TN-P1',
                    contractorId: 'ctr-1',
                    subcontractorId: 'sub-1',
                    buildings: [],
                    documents: [],
                    photosCount: 0,
                    updatedAt: new Date().toISOString().slice(0, 10),
                    history: [{ id: `bh-${idx}`, time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Aishvarya S', category: 'Registration', summary: 'Bulk CSV import' }],
                  });
                });
                setFeedback({ type: 'ok', msg: `Imported ${valids.length} valid school record(s).` });
                setTab('directory');
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold"
            >
              Import Valid Rows ({bulkPreview.filter((r) => r.valid).length})
            </button>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 space-y-3 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">{selected.name}</h3>
                <div className="text-xs font-mono text-blue-300">{selected.code} • {selected.schoolId} • UDISE: {selected.udiseCode || 'Unmapped'}</div>
              </div>
              <button onClick={() => setSelected(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 text-xs bg-slate-950/70 p-3 rounded-xl">
              <div><div className="text-slate-400">District</div><div className="text-white font-semibold">{districtMap.get(selected.districtId)?.name}</div></div>
              <div><div className="text-slate-400">Zone</div><div className="text-white font-semibold">{zoneMap.get(selected.zoneId)?.name}</div></div>
              <div><div className="text-slate-400">Principal</div><div className="text-white font-semibold">{selected.principalName}</div></div>
              <div><div className="text-slate-400">Project</div><div className="text-cyan-300 font-mono">{selected.projectCode}</div></div>
              <div><div className="text-slate-400">Contractor</div><div className="text-white">{ctrMap.get(selected.contractorId)?.name || '—'}</div></div>
              <div><div className="text-slate-400">GPS</div><div className="text-emerald-300 font-mono">{selected.latitude !== null ? `${selected.latitude}, ${selected.longitude}` : 'Missing'}</div></div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-white">Buildings & Solar Plants ({selected.buildings.length})</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selected.buildings.map((b) => (
                  <div key={b.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px]">
                    <div className="font-semibold text-white">{b.name}</div>
                    <div className="text-slate-400">{b.floors} floors • {b.roofAreaSqFt} sq.ft • Roof: {b.roofCondition}</div>
                    <div className="text-amber-300 font-mono mt-0.5">{b.solarPlantCount} plant(s) • {b.totalPlantKw} kW • {b.status}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => { openEdit(selected); setSelected(null); }} className="px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white">Edit School</button>
              <button onClick={() => setSelected(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
