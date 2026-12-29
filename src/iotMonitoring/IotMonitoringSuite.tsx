import React, { useEffect, useState } from 'react';
import { CheckCircle2, Radio } from 'lucide-react';
import { IotMonitoringState, IotRolePerspective, IotSectionView } from './types';
import { canAutoCloseTicket, INITIAL_IOT_STATE } from './logic';
import { IotHealthDataView } from './views/IotHealthDataView';
import { IotTicketOpsView } from './views/IotTicketOpsView';
import { LiveSolarPlantMonitor } from './LiveSolarPlantMonitor';

const STORAGE_KEY = 'enil_iot_monitoring_v1';

const TABS: { id: IotSectionView; label: string }[] = [
  { id: 'solar-plants', label: 'Live Solar Plants' },
  { id: 'dashboard', label: 'Device Health' },
  { id: 'offline-dashboard', label: 'Offline Devices' },
  { id: 'ticket-dashboard', label: 'Ticket Status' },
  { id: 'devices', label: 'All Devices' },
  { id: 'connectivity', label: 'Connectivity' },
  { id: 'data-monitoring', label: 'Telemetry Data' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'tickets', label: 'All Tickets' },
  { id: 'assignment', label: 'Assign & Dedup' },
  { id: 'acknowledgment', label: 'Ack Queue' },
  { id: 'escalation', label: 'Escalation Matrix' },
  { id: 'sla-aging', label: 'SLA & Aging' },
  { id: 'recovery-closure', label: 'Recovery & Close' },
  { id: 'recurring-faults', label: 'Recurring Faults' },
  { id: 'reports-mis', label: 'MIS & Reports' },
  { id: 'settings', label: 'Settings' },
];

export const IotMonitoringSuite: React.FC<{ initialView?: IotSectionView; actorName?: string }> = ({
  initialView = 'dashboard',
  actorName = 'V. Aravind',
}) => {
  const [view, setView] = useState<IotSectionView>(initialView);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [state, setState] = useState<IotMonitoringState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as IotMonitoringState;
    } catch {
      // ignore
    }
    return INITIAL_IOT_STATE;
  });

  useEffect(() => {
    setView(initialView);
    setSelectedTicketId(null);
  }, [initialView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 4000);
  };

  const healthViews = ['dashboard', 'offline-dashboard', 'ticket-dashboard', 'devices', 'connectivity', 'data-monitoring', 'alerts'];
  const selectedTicket = state.tickets.find((t) => t.id === selectedTicketId) || null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-400" />
            IoT Monitoring, Device Health & Automated Ticket Operations
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulated heartbeat, telemetry freshness, deduplicated ticketing, zone/district/skill routing, 5-level escalation, SLA tracking & guarded auto-closure.
          </p>
        </div>
        <select
          aria-label="IoT Role Perspective"
          value={state.rolePerspective}
          onChange={(e) => setState((prev) => ({ ...prev, rolePerspective: e.target.value as IotRolePerspective }))}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
        >
          {(['Super Administrator', 'IoT Monitoring Engineer', 'Regional Manager', 'District Manager', 'District Technical Supervisor', 'Field Technician', 'Central Maintenance Authority'] as IotRolePerspective[]).map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {toast && (
        <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${toast.kind === 'err' ? 'bg-rose-500/15 border-rose-500/30 text-rose-200' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'}`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setView(t.id);
              setSelectedTicketId(null);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${view === t.id ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {view === 'solar-plants' ? (
        <LiveSolarPlantMonitor
          portalMode="ops"
          externalTickets={state.tickets}
          onTicketCreated={(ticket) =>
            setState((prev) => ({
              ...prev,
              tickets: [ticket, ...prev.tickets],
            }))
          }
          onNotify={notify}
        />
      ) : healthViews.includes(view) ? (
        <IotHealthDataView
          state={state}
          view={view as any}
          onNavigate={setView}
          onSelectTicket={(id) => {
            setView('tickets');
            setSelectedTicketId(id);
          }}
        />
      ) : (
        <IotTicketOpsView
          state={state}
          view={view as any}
          selectedTicket={selectedTicket}
          onSelectTicket={setSelectedTicketId}
          onAckTicket={(id, status) =>
            setState((prev) => ({
              ...prev,
              tickets: prev.tickets.map((t) =>
                t.id === id
                  ? {
                      ...t,
                      ackStatus: status,
                      status: status === 'Acknowledged' ? 'In Progress' : t.status,
                      activity: [{ id: `ev-${Date.now()}`, time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: actorName, role: prev.rolePerspective, type: 'Acknowledgment', remarks: `Marked ${status}` }, ...t.activity],
                    }
                  : t
              ),
            }))
          }
          onToggleSlaPause={(id) =>
            setState((prev) => ({
              ...prev,
              tickets: prev.tickets.map((t) => (t.id === id ? { ...t, slaPaused: !t.slaPaused, slaPauseReason: !t.slaPaused ? 'Awaiting site access window' : undefined } : t)),
            }))
          }
          onReopenTicket={(id) =>
            setState((prev) => ({
              ...prev,
              tickets: prev.tickets.map((t) => (t.id === id ? { ...t, status: 'Reopened', reopenCount: t.reopenCount + 1 } : t)),
            }))
          }
          onAutoCloseAttempt={(id) => {
            const ticket = state.tickets.find((t) => t.id === id);
            if (!ticket) return;
            const dev = state.devices.find((d) => d.deviceId === ticket.deviceId);
            const res = canAutoCloseTicket(ticket, dev?.stableCommMinutes ?? 0, dev?.freshnessState === 'Fresh', state.autoClosure);
            if (!res.allowed) return notify(res.blockers[0], 'err');
            setState((prev) => ({
              ...prev,
              tickets: prev.tickets.map((t) => (t.id === id ? { ...t, status: 'Closed' } : t)),
            }));
            notify(`Auto-closed eligible ticket ${ticket.ticketRef} cleanly.`);
          }}
          onNotify={notify}
        />
      )}
    </div>
  );
};
