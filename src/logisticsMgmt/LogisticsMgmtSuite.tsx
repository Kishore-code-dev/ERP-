import React, { useEffect, useState } from 'react';
import { CheckCircle2, Truck, XCircle } from 'lucide-react';
import {
  DispatchPriority,
  LogRolePerspective,
  LogisticsMgmtState,
  LogisticsSectionView,
} from './types';
import { loadLogisticsState, saveLogisticsState } from './logic';
import { LogisticsOpsPlanningView } from './views/LogisticsOpsPlanningView';
import { LogisticsDeliveryExceptionsView } from './views/LogisticsDeliveryExceptionsView';
import { LogisticsExpensesClosureMisView } from './views/LogisticsExpensesClosureMisView';

interface Props {
  initialView?: LogisticsSectionView;
}

const SUBNAV: Array<{ id: LogisticsSectionView; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'pending-deliveries', label: 'Pending Deliveries' },
  { id: 'planning-schedule', label: 'Scheduling' },
  { id: 'fleet-masters', label: 'Fleet & Drivers' },
  { id: 'routes-trips', label: 'Routes & Trips' },
  { id: 'dispatch-tracking', label: 'GPS Tracking' },
  { id: 'delivery-epod', label: 'ePOD & Verify' },
  { id: 'exceptions', label: 'Failed / Damage' },
  { id: 'reverse-logistics', label: 'Reverse Logistics' },
  { id: 'expenses', label: 'Trip Expenses' },
  { id: 'trip-closure', label: 'Trip Closure' },
  { id: 'reports-mis', label: 'MIS Reports' },
];

export const LogisticsMgmtSuite: React.FC<Props> = ({ initialView = 'dashboard' }) => {
  const [state, setState] = useState<LogisticsMgmtState>(() => loadLogisticsState());
  const [view, setView] = useState<LogisticsSectionView>(initialView);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => { setView(initialView); }, [initialView]);
  useEffect(() => { saveLogisticsState(state); }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-400" />
            <span>Logistics, Transportation & Delivery Management</span>
          </h2>
          <p className="text-xs text-slate-400">
            School-wise scheduling, fleet & capacity guards, GIS routes, ePOD, failed/damage/shortage exceptions, reverse logistics, trip expenses & closure.
          </p>
        </div>
        <select
          aria-label="Logistics Role Perspective"
          value={state.rolePerspective}
          onChange={(e) => setState((p) => ({ ...p, rolePerspective: e.target.value as LogRolePerspective }))}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-emerald-300"
        >
          {(['Super Administrator', 'Logistics Manager', 'Warehouse Manager', 'Finance Manager', 'District Manager', 'Driver'] as const).map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900/80 border border-slate-800">
        {SUBNAV.map((t) => (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${view === t.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {(view === 'dashboard' || view === 'pending-deliveries' || view === 'planning-schedule' || view === 'fleet-masters' || view === 'routes-trips') && (
        <LogisticsOpsPlanningView
          state={state}
          view={view}
          onNavigate={setView}
          onCreateTrip={(warehouseCode, vehicleId, driverId, shipmentWeightKg, priority: DispatchPriority) => {
            const ref = `TRP-2026-0${103 + state.trips.length}`;
            setState((p) => ({
              ...p,
              trips: [
                {
                  id: `trp-${Date.now()}`,
                  tripRef: ref,
                  warehouseCode,
                  issueRef: 'MIR-2026-NEW',
                  challanNo: `DC-${Date.now().toString().slice(-4)}`,
                  priority,
                  transporterId: p.transporters[0].id,
                  vehicleId,
                  driverId,
                  shipmentWeightKg,
                  plannedStart: '2026-12-30 08:00',
                  plannedEnd: '2026-12-30 16:00',
                  distanceKm: 75,
                  status: 'Trip Approved',
                  createdBy: p.rolePerspective,
                  loadingChecked: false,
                  unloadingChecked: false,
                  stops: [{ id: `stp-${Date.now()}`, schoolCode: 'SCH-NEW-01', schoolName: 'Scheduled School Stop', zone: 'Chennai & North Zone', district: 'Chennai', lat: 13.02, lng: 80.22, plannedQty: 20, deliveredQty: 0, uom: 'NOS', eta: '2026-12-30 12:00', status: 'Pending', ePodSigned: false }],
                },
                ...p.trips,
              ],
            }));
          }}
          onNotify={notify}
        />
      )}

      {(view === 'dispatch-tracking' || view === 'delivery-epod' || view === 'exceptions' || view === 'reverse-logistics') && (
        <LogisticsDeliveryExceptionsView
          state={state}
          view={view}
          onSignEpod={(tripId, stopId, repName) =>
            setState((p) => ({
              ...p,
              trips: p.trips.map((t) =>
                t.id === tripId
                  ? {
                      ...t,
                      stops: t.stops.map((s) => (s.id === stopId ? { ...s, ePodSigned: true, status: 'Delivered', deliveredQty: s.plannedQty, gpsVerified: true, repName } : s)),
                    }
                  : t
              ),
            }))
          }
          onRescheduleFailed={(id, nextDate) =>
            setState((p) => ({
              ...p,
              failedDeliveries: p.failedDeliveries.map((f) => (f.id === id ? { ...f, rescheduledDate: nextDate, revisionCount: f.revisionCount + 1, status: 'Rescheduled' } : f)),
            }))
          }
          onNotify={notify}
        />
      )}

      {(view === 'expenses' || view === 'trip-closure' || view === 'reports-mis') && (
        <LogisticsExpensesClosureMisView
          state={state}
          view={view}
          onApproveExpense={(id, approvedAmount) =>
            setState((p) => ({
              ...p,
              expenses: p.expenses.map((e) => (e.id === id ? { ...e, approvedAmount, approvedBy: p.rolePerspective, status: 'Approved' } : e)),
            }))
          }
          onCloseTrip={(tripId) =>
            setState((p) => ({
              ...p,
              trips: p.trips.map((t) => (t.id === tripId ? { ...t, status: 'Closed' } : t)),
            }))
          }
          onNotify={notify}
        />
      )}
    </div>
  );
};
