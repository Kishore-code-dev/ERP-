import React, { useState } from 'react';
import {
  AlertTriangle,
  MapPin,
  Navigation,
  Route,
  Truck,
  Users,
} from 'lucide-react';
import {
  DispatchPriority,
  LogisticsMgmtState,
  LogisticsSectionView,
} from '../types';
import {
  detectTripResourceConflict,
  validateVehicleCapacity,
} from '../logic';

interface Props {
  state: LogisticsMgmtState;
  view: Extract<LogisticsSectionView, 'dashboard' | 'pending-deliveries' | 'planning-schedule' | 'fleet-masters' | 'routes-trips'>;
  onNavigate: (v: LogisticsSectionView) => void;
  onCreateTrip: (warehouseCode: string, vehicleId: string, driverId: string, weightKg: number, priority: DispatchPriority) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const LogisticsOpsPlanningView: React.FC<Props> = ({
  state,
  view,
  onNavigate,
  onCreateTrip,
  onNotify,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | DispatchPriority>('ALL');
  const [newWh, setNewWh] = useState('RW-CHN-01');
  const [newVeh, setNewVeh] = useState(state.vehicles[2]?.id || 'veh-3');
  const [newDrv, setNewDrv] = useState(state.drivers[2]?.id || 'drv-3');
  const [newWeight, setNewWeight] = useState(2400);
  const [newPrio, setNewPrio] = useState<DispatchPriority>('High');

  const allStops = state.trips.flatMap((t) =>
    t.stops.map((st) => ({ ...st, tripRef: t.tripRef, warehouseCode: t.warehouseCode, priority: t.priority, tripStatus: t.status }))
  );

  if (view === 'dashboard') {
    const delayedTrips = state.trips.filter((t) => t.status === 'Delayed').length;
    const partialStops = allStops.filter((s) => s.status === 'Partially Delivered').length;
    const pendingEpod = allStops.filter((s) => !s.ePodSigned).length;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Active / Open Trips', val: state.trips.filter((t) => t.status !== 'Closed').length, sub: `${state.trips.length} total trips`, color: 'text-white', to: 'routes-trips' as LogisticsSectionView },
            { label: 'Pending Deliveries', val: allStops.filter((s) => s.status !== 'Delivered').length, sub: `${partialStops} partial • ${pendingEpod} unsigned ePOD`, color: 'text-cyan-300', to: 'pending-deliveries' as LogisticsSectionView },
            { label: 'Failed / Delayed', val: state.failedDeliveries.length + delayedTrips, sub: `${state.failedDeliveries.length} failed register`, color: 'text-rose-300', to: 'exceptions' as LogisticsSectionView },
            { label: 'Reverse Returns', val: state.reverseLogistics.length, sub: `${state.discrepancies.length} dmg/shortage`, color: 'text-amber-300', to: 'reverse-logistics' as LogisticsSectionView },
          ].map((k) => (
            <button key={k.label} onClick={() => onNavigate(k.to)} className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">{k.label}</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.val}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between">
              <span className="flex items-center gap-2"><Truck className="w-4 h-4 text-emerald-400" /> Active Trips & Stop Progress</span>
              <button onClick={() => onNavigate('trip-closure')} className="text-[11px] font-semibold text-emerald-400">Trip Closure →</button>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Trip / Priority</th>
                  <th className="p-3">Origin / Stops</th>
                  <th className="p-3">Load</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.trips.map((t) => (
                  <tr key={t.id}>
                    <td className="p-3"><div className="font-mono font-bold text-emerald-300">{t.tripRef}</div><div className="text-[10px] text-amber-300">{t.priority}</div></td>
                    <td className="p-3 text-slate-200">{t.warehouseCode} → {t.stops.length} stop(s)<div className="text-[10px] text-slate-400">{t.stops.map((s) => s.schoolName).join(', ')}</div></td>
                    <td className="p-3 font-mono">{t.shipmentWeightKg} kg</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'Closed' ? 'bg-emerald-500/15 text-emerald-300' : t.status === 'Delayed' ? 'bg-rose-500/20 text-rose-300' : 'bg-cyan-500/15 text-cyan-300'}`}>{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" /> Fleet Compliance Alerts</h3>
            <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/30">
              <div className="font-bold text-amber-300">Insurance Renewal Due</div>
              <div className="text-[11px] text-slate-300 mt-0.5">TN-58-AX-9012 expires 2027-01-08</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/30">
              <div className="font-bold text-amber-300">Driver Licence Expiring</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Velu S (DRV-102) expires 2027-01-12</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="font-bold text-slate-200">GPS API Status</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Simulated mock pings only; live API not configured.</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'pending-deliveries' || view === 'planning-schedule') {
    const filtered = priorityFilter === 'ALL' ? allStops : allStops.filter((s) => s.priority === priorityFilter);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <h3 className="text-sm font-bold text-white">Pending Delivery & School-wise Schedule Board</h3>
          <div className="flex gap-1">
            {(['ALL', 'Critical', 'High', 'Medium', 'Normal'] as const).map((p) => (
              <button key={p} onClick={() => setPriorityFilter(p)} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${priorityFilter === p ? 'bg-emerald-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}>{p}</button>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Trip / Priority</th>
                <th className="p-3">School / Zone</th>
                <th className="p-3">Origin</th>
                <th className="p-3">Delivered / Planned</th>
                <th className="p-3">ETA</th>
                <th className="p-3">ePOD</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{s.tripRef}</div><div className="text-[10px] text-amber-300">{s.priority}</div></td>
                  <td className="p-3"><div className="font-semibold text-white">{s.schoolName}</div><div className="text-[10px] text-slate-400">{s.district} • {s.zone}</div></td>
                  <td className="p-3 font-mono text-slate-300">{s.warehouseCode}</td>
                  <td className="p-3 font-mono">{s.deliveredQty}/{s.plannedQty} {s.uom}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-400">{s.eta}</td>
                  <td className="p-3">{s.ePodSigned ? <span className="text-emerald-300 font-bold">Signed</span> : <span className="text-amber-300">Pending</span>}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.status === 'Delivered' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'fleet-masters') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="p-3.5 border-b border-slate-800 text-xs font-bold text-white flex items-center gap-2"><Truck className="w-4 h-4 text-emerald-400" /> Vehicle Master & Capacity</div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-2.5">Reg / Type</th><th className="p-2.5">Max Load</th><th className="p-2.5">Insurance</th><th className="p-2.5">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.vehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="p-2.5"><div className="font-mono font-bold text-white">{v.regNo}</div><div className="text-[10px] text-slate-400">{v.type}</div></td>
                    <td className="p-2.5 font-mono text-emerald-300">{v.maxLoadKg} kg</td>
                    <td className="p-2.5 font-mono text-[10px] text-slate-400">{v.insuranceValidTill}</td>
                    <td className="p-2.5"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-cyan-300 font-bold">{v.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="p-3.5 border-b border-slate-800 text-xs font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-cyan-400" /> Driver Master & Licences</div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-2.5">Driver</th><th className="p-2.5">Licence Valid</th><th className="p-2.5">Trips</th><th className="p-2.5">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.drivers.map((d) => (
                  <tr key={d.id}>
                    <td className="p-2.5"><div className="font-semibold text-white">{d.name}</div><div className="font-mono text-[10px] text-slate-400">{d.empId} • {d.phone}</div></td>
                    <td className="p-2.5 font-mono text-[10px] text-slate-300">{d.licenceValidTill}</td>
                    <td className="p-2.5 font-mono">{d.tripsCompleted}</td>
                    <td className="p-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.status === 'Available' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{d.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // routes-trips
  const selectedVeh = state.vehicles.find((v) => v.id === newVeh) || state.vehicles[0];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Route className="w-4 h-4 text-emerald-400" /> GIS Route Mapping (Simulated Preview)</h3>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">Routing API: Not Configured (Simulated)</span>
          </div>
          <svg viewBox="0 0 420 180" className="w-full h-44 rounded-xl bg-[#0a0908] border border-[#a39589]/30">
            <path d="M50,40 Q150,20 220,75 T360,130" fill="none" stroke="#8ec5e8" strokeWidth="3" strokeDasharray="6 4" />
            <circle cx="50" cy="40" r="8" fill="#8ec5e8" />
            <text x="42" y="68" fill="#f5efe6" fontSize="11">RW-CHN-01 (Origin)</text>
            <circle cx="220" cy="75" r="7" fill="#d6e9f7" />
            <text x="234" y="68" fill="#d6e9f7" fontSize="11">Stop 1: GHSS Saidapet</text>
            <circle cx="360" cy="130" r="7" fill="#f6d48f" />
            <text x="368" y="156" textAnchor="end" fill="#fae6ba" fontSize="11">Stop 2: GHSS Velachery</text>
          </svg>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Navigation className="w-4 h-4 text-cyan-400" /> Create Guarded Trip</h3>
          <select value={newWh} onChange={(e) => setNewWh(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
            <option value="RW-CHN-01">RW-CHN-01 — Chennai</option>
            <option value="RW-MDU-02">RW-MDU-02 — Madurai</option>
            <option value="RW-CBE-03">RW-CBE-03 — Coimbatore</option>
            <option value="RW-VZG-04">RW-VZG-04 — Visakhapatnam</option>
          </select>
          <select value={newVeh} onChange={(e) => setNewVeh(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
            {state.vehicles.map((v) => <option key={v.id} value={v.id}>{v.regNo} (Max {v.maxLoadKg} kg)</option>)}
          </select>
          <select value={newDrv} onChange={(e) => setNewDrv(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
            {state.drivers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.status})</option>)}
          </select>
          <div className="flex gap-2">
            <input type="number" value={newWeight} onChange={(e) => setNewWeight(Number(e.target.value))} className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-white" />
            <select value={newPrio} onChange={(e) => setNewPrio(e.target.value as DispatchPriority)} className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
              <option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Normal">Normal</option>
            </select>
          </div>
          <button
            onClick={() => {
              const cap = validateVehicleCapacity(newWeight, selectedVeh.maxLoadKg);
              if (!cap.allowed) return onNotify(cap.reason, 'err');
              const conf = detectTripResourceConflict(state.trips, newVeh, newDrv);
              if (conf.hasConflict) return onNotify(conf.reason, 'err');
              onCreateTrip(newWh, newVeh, newDrv, newWeight, newPrio);
              onNotify(`Created trip cleanly (${cap.utilizationPct}% load utilized).`);
            }}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
          >
            Validate & Create Trip
          </button>
          <div className="text-[10px] text-slate-400 flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /><span>Blocks over-capacity & conflicting active vehicle/driver assignments.</span></div>
        </div>
      </div>
    </div>
  );
};
