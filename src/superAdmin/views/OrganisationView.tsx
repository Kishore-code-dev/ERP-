import React, { useState } from 'react';
import {
  Building2,
  ChevronRight,
  Sun,
  Plus,
  Network,
  Table2,
  Power,
  Users,
  ArrowLeftRight,
} from 'lucide-react';
import {
  Department,
  Designation,
  District,
  School,
  SuperAdminSection,
  SuperAdminState,
  Zone,
} from '../types';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onAddZone: (z: Zone) => void;
  onAddDistrict: (d: District) => void;
  onAddSchool: (s: School) => void;
  onAddDepartment: (d: Department) => void;
  onAddDesignation: (d: Designation) => void;
  onToggleUnitEnabled: (type: 'zones' | 'districts' | 'schools' | 'departments' | 'designations', id: string) => void;
  onTransferUser: (
    userId: string,
    next: { zoneIds: string[]; districtIds: string[]; schoolIds: string[]; projects: string[] },
    reason: string
  ) => string | null;
}

export const OrganisationView: React.FC<Props> = ({
  state,
  section,
  onAddZone,
  onAddDistrict,
  onAddSchool,
  onAddDepartment,
  onAddDesignation,
  onToggleUnitEnabled,
  onTransferUser,
}) => {
  const [viewMode, setViewMode] = useState<'tree' | 'table'>('tree');

  // Forms
  const [zoneName, setZoneName] = useState('');
  const [zoneCode, setZoneCode] = useState('');
  const [zoneState, setZoneState] = useState('Tamil Nadu');
  const [zoneMgr, setZoneMgr] = useState('');

  const [distCode, setDistCode] = useState('');
  const [distName, setDistName] = useState('');
  const [distZoneId, setDistZoneId] = useState(state.zones[0]?.id || '');
  const [distMgr, setDistMgr] = useState('');

  const [schCode, setSchCode] = useState('');
  const [schName, setSchName] = useState('');
  const [schDistId, setSchDistId] = useState(state.districts[0]?.id || '');
  const [schPrincipal, setSchPrincipal] = useState('');
  const [schCap, setSchCap] = useState('35');

  const [depCode, setDepCode] = useState('');
  const [depName, setDepName] = useState('');
  const [depHead, setDepHead] = useState('');

  const [desCode, setDesCode] = useState('');
  const [desName, setDesName] = useState('');
  const [desLevel, setDesLevel] = useState('L3 - District');
  const [desDepId, setDesDepId] = useState(state.departments[0]?.id || '');

  // Transfer user form
  const [trUserId, setTrUserId] = useState(state.users[1]?.id || state.users[0]?.id || '');
  const [trZoneId, setTrZoneId] = useState(state.zones[0]?.id || '');
  const [trDistId, setTrDistId] = useState(state.districts[0]?.id || '');
  const [trSchoolId, setTrSchoolId] = useState(state.schools[0]?.id || '');
  const [trProject, setTrProject] = useState('ENIL-TN-P1');
  const [trReason, setTrReason] = useState('');
  const [trMsg, setTrMsg] = useState<string | null>(null);

  const countZoneUsers = (zId: string) => state.users.filter((u) => u.zoneIds.includes(zId) || u.zoneIds.includes('ALL')).length;
  const countDistUsers = (dId: string) => state.users.filter((u) => u.districtIds.includes(dId) || u.districtIds.includes('ALL')).length;
  const countSchoolUsers = (sId: string) => state.users.filter((u) => u.schoolIds.includes(sId) || u.schoolIds.includes('ALL')).length;

  if (section === 'org-details') {
    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{state.org.name}</h2>
                <p className="text-xs text-slate-400">{state.org.programName}</p>
              </div>
            </div>
            <div className="flex gap-1.5 text-xs">
              <button onClick={() => setViewMode('tree')} className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 border ${viewMode === 'tree' ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                <Network className="w-3.5 h-3.5" /> Tree View
              </button>
              <button onClick={() => setViewMode('table')} className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 border ${viewMode === 'table' ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                <Table2 className="w-3.5 h-3.5" /> Table View
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Org Code</span><span className="font-mono text-white font-bold">{state.org.code}</span></div>
            <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Registration No.</span><span className="font-mono text-white">{state.org.registrationNo}</span></div>
            <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Contact</span><span className="text-white">{state.org.email}</span></div>
            <div className="p-3 rounded-lg bg-slate-800/60"><span className="text-slate-400 text-[10px] block">Total Mapped Users</span><span className="font-mono text-emerald-400 font-bold">{state.users.length}</span></div>
          </div>
        </div>

        {/* Transfer User Between Organisational Units */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="font-bold text-white flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
            <span>Transfer User Between Organisational Units</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <select value={trUserId} onChange={(e) => setTrUserId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.empId})</option>)}
            </select>
            <select value={trZoneId} onChange={(e) => setTrZoneId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
            <select value={trDistId} onChange={(e) => setTrDistId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={trSchoolId} onChange={(e) => setTrSchoolId(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {state.schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input value={trReason} onChange={(e) => setTrReason(e.target.value)} placeholder="Transfer reason *" className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            <button
              onClick={() => {
                const err = onTransferUser(
                  trUserId,
                  { zoneIds: [trZoneId], districtIds: [trDistId], schoolIds: [trSchoolId], projects: [trProject] },
                  trReason
                );
                setTrMsg(err || 'User transferred and logged to immutable audit trail.');
                if (!err) setTrReason('');
              }}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
            >
              Transfer & Log
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-400">Project Scope: <input value={trProject} onChange={(e) => setTrProject(e.target.value)} className="ml-1 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono w-32" /></span>
            {trMsg && <span className="text-amber-300 font-semibold">{trMsg}</span>}
          </div>
        </div>

        {/* Interactive Hierarchy Tree vs Table */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white">
            Organisation → Zones / Regions → Districts → Schools → Buildings → Solar Plants
          </h3>

          {viewMode === 'tree' ? (
            <div className="space-y-3 text-xs">
              {state.zones.map((z) => {
                const dists = state.districts.filter((d) => d.zoneId === z.id);
                return (
                  <div key={z.id} className={`p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/70 space-y-2 ${z.enabled === false ? 'opacity-60' : ''}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-blue-300 flex items-center gap-1.5">
                        <span>{z.code} • {z.name}</span>
                        <span className="text-[10px] text-slate-400 font-normal">(RM: {z.regionalManager})</span>
                        {z.enabled === false && <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">DISABLED</span>}
                      </div>
                      <span className="text-[10px] font-mono text-emerald-300 flex items-center gap-1"><Users className="w-3 h-3" /> {countZoneUsers(z.id)} users</span>
                    </div>
                    <div className="ml-4 space-y-2 border-l border-slate-700 pl-3">
                      {dists.map((d) => {
                        const schools = state.schools.filter((s) => s.districtId === d.id);
                        return (
                          <div key={d.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-semibold text-cyan-300 flex items-center gap-1">
                                <ChevronRight className="w-3.5 h-3.5" />
                                <span>{d.code} • {d.name}</span>
                                <span className="text-[10px] text-slate-400 font-normal">(DM: {d.districtManager})</span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400">{countDistUsers(d.id)} users</span>
                            </div>
                            <div className="ml-5 space-y-1.5">
                              {schools.map((s) => (
                                <div key={s.id} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-white">{s.name} ({s.code})</span>
                                    <div className="flex items-center gap-2 text-[10px] font-mono">
                                      <span className="text-cyan-300">{countSchoolUsers(s.id)} users</span>
                                      <span className="text-emerald-400">{s.totalCapacityKw} kWp</span>
                                    </div>
                                  </div>
                                  {s.buildings.map((b) => (
                                    <div key={b.id} className="ml-3 text-[11px] text-slate-300 space-y-0.5">
                                      <div>Building: <strong className="text-slate-200">{b.name}</strong> ({b.roofAreaSqFt} sq.ft)</div>
                                      <div className="flex flex-wrap gap-1.5 mt-1">
                                        {b.solarPlants.map((sp) => (
                                          <span key={sp.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-200 text-[10px] font-mono">
                                            <Sun className="w-3 h-3" /> {sp.name} • {sp.capacityKw}kW ({sp.status})
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="py-2 px-3">Zone</th>
                    <th className="py-2 px-3">District</th>
                    <th className="py-2 px-3">School Unit</th>
                    <th className="py-2 px-3">Manager / Principal</th>
                    <th className="py-2 px-3">Capacity</th>
                    <th className="py-2 px-3">Users</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {state.schools.map((s) => {
                    const z = state.zones.find((item) => item.id === s.zoneId);
                    const d = state.districts.find((item) => item.id === s.districtId);
                    return (
                      <tr key={s.id}>
                        <td className="py-2 px-3 font-mono text-blue-300">{z?.name || '—'}</td>
                        <td className="py-2 px-3 text-cyan-300">{d?.name || '—'}</td>
                        <td className="py-2 px-3 font-semibold text-white">{s.name} ({s.code})</td>
                        <td className="py-2 px-3">{s.principal}</td>
                        <td className="py-2 px-3 font-mono text-emerald-400">{s.totalCapacityKw} kWp</td>
                        <td className="py-2 px-3 font-mono">{countSchoolUsers(s.id)}</td>
                        <td className="py-2 px-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                            {s.enabled === false ? 'Disabled' : 'Enabled'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (section === 'org-zones') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Zone / Region Management ({state.zones.length})</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!zoneName.trim() || !zoneCode.trim()) return;
            onAddZone({ id: `z-${Date.now()}`, code: zoneCode.trim().toUpperCase(), name: zoneName.trim(), state: zoneState, regionalManager: zoneMgr.trim() || 'Unassigned', enabled: true, reportsTo: state.org.name });
            setZoneName(''); setZoneCode(''); setZoneMgr('');
          }}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs"
        >
          <input required value={zoneCode} onChange={(e) => setZoneCode(e.target.value)} placeholder="Code (ZN-04)" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <input required value={zoneName} onChange={(e) => setZoneName(e.target.value)} placeholder="Zone Name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input value={zoneState} onChange={(e) => setZoneState(e.target.value)} placeholder="State" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input value={zoneMgr} onChange={(e) => setZoneMgr(e.target.value)} placeholder="Regional Manager" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add Zone</button>
        </form>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">Zone Name</th><th className="py-2.5 px-3">State</th><th className="py-2.5 px-3">Regional Manager</th><th className="py-2.5 px-3">Users</th><th className="py-2.5 px-3 text-right">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.zones.map((z) => (
                <tr key={z.id}>
                  <td className="py-2.5 px-3 font-mono text-blue-300">{z.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{z.name}</td>
                  <td className="py-2.5 px-3">{z.state}</td>
                  <td className="py-2.5 px-3">{z.regionalManager}</td>
                  <td className="py-2.5 px-3 font-mono">{countZoneUsers(z.id)}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button onClick={() => onToggleUnitEnabled('zones', z.id)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${z.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      <Power className="w-3 h-3" /> {z.enabled === false ? 'Disabled' : 'Enabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'org-districts') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">District Management ({state.districts.length})</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!distCode.trim() || !distName.trim()) return;
            onAddDistrict({ id: `dt-${Date.now()}`, code: distCode.trim().toUpperCase(), name: distName.trim(), zoneId: distZoneId || state.zones[0].id, districtManager: distMgr.trim() || 'Unassigned', enabled: true });
            setDistCode(''); setDistName(''); setDistMgr('');
          }}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs"
        >
          <input required value={distCode} onChange={(e) => setDistCode(e.target.value)} placeholder="Code (DT-CBE)" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <input required value={distName} onChange={(e) => setDistName(e.target.value)} placeholder="District Name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <select value={distZoneId} onChange={(e) => setDistZoneId(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          <input value={distMgr} onChange={(e) => setDistMgr(e.target.value)} placeholder="District Manager" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add District</button>
        </form>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">District</th><th className="py-2.5 px-3">Zone</th><th className="py-2.5 px-3">Manager</th><th className="py-2.5 px-3">Users</th><th className="py-2.5 px-3 text-right">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.districts.map((d) => (
                <tr key={d.id}>
                  <td className="py-2.5 px-3 font-mono text-cyan-300">{d.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{d.name}</td>
                  <td className="py-2.5 px-3">{state.zones.find((z) => z.id === d.zoneId)?.name}</td>
                  <td className="py-2.5 px-3">{d.districtManager}</td>
                  <td className="py-2.5 px-3 font-mono">{countDistUsers(d.id)}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button onClick={() => onToggleUnitEnabled('districts', d.id)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${d.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      <Power className="w-3 h-3" /> {d.enabled === false ? 'Disabled' : 'Enabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'org-schools') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">School Management ({state.schools.length})</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!schCode.trim() || !schName.trim()) return;
            const dist = state.districts.find((d) => d.id === schDistId) || state.districts[0];
            onAddSchool({
              id: `sch-${Date.now()}`,
              code: schCode.trim().toUpperCase(),
              name: schName.trim(),
              districtId: dist.id,
              zoneId: dist.zoneId,
              principal: schPrincipal.trim() || 'Headmaster',
              totalCapacityKw: Number(schCap) || 25,
              buildings: [{ id: `bld-${Date.now()}`, name: 'Main Block', floors: 2, roofAreaSqFt: 2500, solarPlants: [] }],
              enabled: true,
            });
            setSchCode(''); setSchName(''); setSchPrincipal('');
          }}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-6 gap-2 text-xs"
        >
          <input required value={schCode} onChange={(e) => setSchCode(e.target.value)} placeholder="Code" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <input required value={schName} onChange={(e) => setSchName(e.target.value)} placeholder="School Name" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <select value={schDistId} onChange={(e) => setSchDistId(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input value={schPrincipal} onChange={(e) => setSchPrincipal(e.target.value)} placeholder="Principal" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input type="number" value={schCap} onChange={(e) => setSchCap(e.target.value)} placeholder="kWp" className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add</button>
        </form>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">School</th><th className="py-2.5 px-3">District</th><th className="py-2.5 px-3">Principal</th><th className="py-2.5 px-3">Capacity</th><th className="py-2.5 px-3">Users</th><th className="py-2.5 px-3 text-right">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.schools.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-3 font-mono text-blue-300">{s.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{s.name}</td>
                  <td className="py-2.5 px-3">{state.districts.find((d) => d.id === s.districtId)?.name}</td>
                  <td className="py-2.5 px-3">{s.principal}</td>
                  <td className="py-2.5 px-3 font-mono text-emerald-400">{s.totalCapacityKw} kWp</td>
                  <td className="py-2.5 px-3 font-mono">{countSchoolUsers(s.id)}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button onClick={() => onToggleUnitEnabled('schools', s.id)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${s.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      <Power className="w-3 h-3" /> {s.enabled === false ? 'Disabled' : 'Enabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'org-departments') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Department Management ({state.departments.length})</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!depCode.trim() || !depName.trim()) return;
            onAddDepartment({ id: `dep-${Date.now()}`, code: depCode.trim().toUpperCase(), name: depName.trim(), head: depHead.trim() || 'TBD', enabled: true });
            setDepCode(''); setDepName(''); setDepHead('');
          }}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs"
        >
          <input required value={depCode} onChange={(e) => setDepCode(e.target.value)} placeholder="Code (DEP-LOG)" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <input required value={depName} onChange={(e) => setDepName(e.target.value)} placeholder="Department Name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input value={depHead} onChange={(e) => setDepHead(e.target.value)} placeholder="Department Head" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add Department</button>
        </form>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">Department</th><th className="py-2.5 px-3">Head</th><th className="py-2.5 px-3">Users</th><th className="py-2.5 px-3 text-right">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.departments.map((d) => (
                <tr key={d.id}>
                  <td className="py-2.5 px-3 font-mono text-blue-300">{d.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">{d.name}</td>
                  <td className="py-2.5 px-3">{d.head}</td>
                  <td className="py-2.5 px-3 font-mono">{state.users.filter((u) => u.departmentId === d.id).length}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button onClick={() => onToggleUnitEnabled('departments', d.id)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${d.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      <Power className="w-3 h-3" /> {d.enabled === false ? 'Disabled' : 'Enabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-white">Designation Management ({state.designations.length})</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!desCode.trim() || !desName.trim()) return;
          onAddDesignation({ id: `dg-${Date.now()}`, code: desCode.trim().toUpperCase(), name: desName.trim(), level: desLevel, departmentId: desDepId || state.departments[0].id, enabled: true });
          setDesCode(''); setDesName('');
        }}
        className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs"
      >
        <input required value={desCode} onChange={(e) => setDesCode(e.target.value)} placeholder="Code (DES-07)" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
        <input required value={desName} onChange={(e) => setDesName(e.target.value)} placeholder="Designation Name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        <input value={desLevel} onChange={(e) => setDesLevel(e.target.value)} placeholder="Level" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        <select value={desDepId} onChange={(e) => setDesDepId(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
          {state.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add</button>
      </form>
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">Designation</th><th className="py-2.5 px-3">Level</th><th className="py-2.5 px-3">Department</th><th className="py-2.5 px-3 text-right">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.designations.map((d) => (
              <tr key={d.id}>
                <td className="py-2.5 px-3 font-mono text-blue-300">{d.code}</td>
                <td className="py-2.5 px-3 font-semibold text-white">{d.name}</td>
                <td className="py-2.5 px-3">{d.level}</td>
                <td className="py-2.5 px-3">{state.departments.find((dp) => dp.id === d.departmentId)?.name}</td>
                <td className="py-2.5 px-3 text-right">
                  <button onClick={() => onToggleUnitEnabled('designations', d.id)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${d.enabled === false ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                    <Power className="w-3 h-3" /> {d.enabled === false ? 'Disabled' : 'Enabled'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
