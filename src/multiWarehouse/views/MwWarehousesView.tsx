import React from 'react';
import { MapPin, Users, Warehouse } from 'lucide-react';
import { MultiWarehouseState } from '../types';

interface Props {
  state: MultiWarehouseState;
  mode: 'warehouses' | 'locations' | 'user-allocation';
  onToggleWarehouseStatus: (id: string) => void;
  onReassignStaff: (staffId: string, warehouseId: string) => void;
}

export const MwWarehousesView: React.FC<Props> = ({ state, mode, onToggleWarehouseStatus, onReassignStaff }) => {
  if (mode === 'locations') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><MapPin className="w-4 h-4 text-emerald-400" />Warehouse Location Master (GPS Map)</h3>
          <p className="text-xs text-slate-400">Verified regional storage facilities mapped across ENIL's four operational zones.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <svg viewBox="0 0 420 280" className="w-full h-72 rounded-xl bg-[#0a0908] border border-[#a39589]/30">
            <rect width="420" height="280" fill="#0a0908" />
            {[1, 2, 3, 4].map((i) => <line key={i} x1="0" y1={i * 56} x2="420" y2={i * 56} stroke="#3a3027" strokeDasharray="4 4" />)}
            {state.warehouses.map((w) => {
              const x = 40 + ((w.lng - 76) / 8) * 340;
              const y = 240 - ((w.lat - 9) / 10) * 200;
              return (
                <g key={w.id}>
                  <circle cx={x} cy={y} r="14" fill="#8ec5e8" fillOpacity="0.2" stroke="#8ec5e8" strokeWidth="2" />
                  <circle cx={x} cy={y} r="4" fill="#8ec5e8" />
                  <text x={x + 16} y={y + 4} fill="#f5efe6" fontSize="10" fontWeight="bold">{w.code} ({w.district})</text>
                </g>
              );
            })}
          </svg>
          <div className="space-y-2.5">
            {state.warehouses.map((w) => (
              <div key={w.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-emerald-300 font-bold">{w.code}</span>
                  <span className="text-cyan-300">{w.verified ? 'GPS Verified' : 'Pending'}</span>
                </div>
                <div className="font-bold text-white">{w.name}</div>
                <div className="text-slate-400">{w.address}</div>
                <div className="text-[10px] font-mono text-slate-500">Lat {w.lat}, Lng {w.lng} • {w.sections.join(' • ')}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'user-allocation') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" />Warehouse User Allocation</h3>
          <p className="text-xs text-slate-400">Assign managers, executives, receiving staff, and inspection personnel with warehouse-level RBAC scoping.</p>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Employee</th><th className="p-3">Role</th><th className="p-3">Permissions</th><th className="p-3">Assigned Warehouse</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.staff.map((st) => (
                <tr key={st.id}>
                  <td className="p-3"><div className="font-semibold text-white">{st.name}</div><div className="text-[10px] font-mono text-slate-400">{st.empId} • {st.designation}</div></td>
                  <td className="p-3 text-cyan-300 font-semibold">{st.role}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-1">{st.permissions.map((p) => <span key={p} className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">{p}</span>)}</div></td>
                  <td className="p-3">
                    <select value={st.warehouseId} onChange={(e) => onReassignStaff(st.id, e.target.value)} className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs">
                      {state.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.district}</option>)}
                    </select>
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
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2"><Warehouse className="w-4 h-4 text-emerald-400" />Four Regional Warehouses Configuration</h3>
        <p className="text-xs text-slate-400">Independent operational control mapped to ENIL's four operational zones.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.warehouses.map((wh) => (
          <div key={wh.id} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[10px] text-emerald-300">{wh.code} • {wh.zone}</div>
                <div className="text-base font-bold text-white">{wh.name}</div>
                <div className="text-[11px] text-slate-400">{wh.address}</div>
              </div>
              <button onClick={() => onToggleWarehouseStatus(wh.id)} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white">
                {wh.status === 'Active' ? 'Set Maintenance' : 'Activate'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {wh.categories.map((c) => <span key={c} className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300">{c}</span>)}
            </div>
            <div className="flex justify-between font-mono text-[11px] pt-2 border-t border-slate-800 text-slate-300">
              <span>Manager: {wh.managerName}</span>
              <span>{wh.usedUnits.toLocaleString('en-IN')} / {wh.capacityUnits.toLocaleString('en-IN')} units</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
