import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Download,
  Lock,
  Radio,
  SlidersHorizontal,
  Users,
  Wrench,
} from 'lucide-react';
import { MisRolePerspective, ZoneRollup } from '../types';
import { canViewFinancials, exportMisCsv } from '../logic';
import {
  EQUIPMENT_EVENT_HISTORY,
  MAINTENANCE_ZONE_SUMMARIES,
  RECURRING_FAILURE_ANALYSIS,
  TECHNICIAN_PERFORMANCE_ROWS,
  TELEMETRY_HISTORY_SERIES,
} from '../analyticsLogic';
import { IotWidgetId } from '../analyticsTypes';

interface Props {
  mode: 'iot' | 'maint';
  role: MisRolePerspective;
  zones: ZoneRollup[];
  visibleWidgets: IotWidgetId[];
  onToggleWidget: (id: IotWidgetId) => void;
  onRecordExport: (name: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const AdvIotAndMaintView: React.FC<Props> = ({
  mode,
  role,
  zones,
  visibleWidgets,
  onToggleWidget,
  onRecordExport,
  onNotify,
}) => {
  const [dateFrom, setDateFrom] = useState('2026-12-16');
  const [dateTo, setDateTo] = useState('2026-12-29');
  const [eventFilter, setEventFilter] = useState<string>('ALL');

  const zoneIds = new Set(zones.map((z) => z.id));
  const showFinancials = canViewFinancials(role);

  // Advanced IoT & Equipment Analytics (Section 15)
  if (mode === 'iot') {
    const filteredTelemetry = TELEMETRY_HISTORY_SERIES.filter(
      (p) => p.date >= dateFrom && p.date <= dateTo
    );
    const filteredEvents = EQUIPMENT_EVENT_HISTORY.filter((e) => {
      if (!zoneIds.has(e.zoneId)) return false;
      if (eventFilter !== 'ALL' && e.category !== eventFilter) return false;
      return true;
    });

    const W = 680;
    const H = 200;
    const padL = 44;
    const padR = 20;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const x = (i: number) =>
      filteredTelemetry.length <= 1
        ? padL + plotW / 2
        : padL + (i / (filteredTelemetry.length - 1)) * plotW;
    const yComm = (v: number) => padT + plotH - ((v - 85) / 15) * plotH;
    const commPath = filteredTelemetry
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${yComm(p.commUptimePct)}`)
      .join(' ');

    return (
      <div className="space-y-4">
        {/* Widget Configuration & Date Range Toolbar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Widgets:
            </span>
            {([
              { id: 'telemetry-trend', label: 'Telemetry Trend' },
              { id: 'inverter-summary', label: 'Inverter Faults' },
              { id: 'alarm-history', label: 'Alarm & Event History' },
              { id: 'equipment-perf', label: 'Equipment Performance' },
            ] as { id: IotWidgetId; label: string }[]).map((w) => {
              const on = visibleWidgets.includes(w.id);
              return (
                <button
                  key={w.id}
                  onClick={() => onToggleWidget(w.id)}
                  className={`px-2.5 py-1 rounded-md border font-semibold ${
                    on
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950 border-slate-700 text-slate-500'
                  }`}
                >
                  {on ? '✓ ' : ''}{w.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono" />
            <span className="text-slate-400">to</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono" />
            <button
              onClick={() => {
                exportMisCsv(
                  'enil-iot-telemetry-history.csv',
                  ['Date', 'DC Voltage Avg (V)', 'AC Output (kW)', 'Comm Uptime %', 'Alarms'],
                  filteredTelemetry.map((p) => [p.date, p.dcVoltageAvg, p.acOutputKw, p.commUptimePct, p.alarmsCount])
                );
                onRecordExport('IoT Telemetry Data Export', 'CSV', filteredTelemetry.length);
                onNotify('Exported custom date-range IoT telemetry CSV.', 'ok');
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
            >
              <Download className="w-3 h-3" /> Export Telemetry CSV
            </button>
          </div>
        </div>

        {visibleWidgets.includes('telemetry-trend') && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400" /> Historical Telemetry Trend (Gateway Uptime % &amp; AC Output)
              </h3>
              <span className="text-[10px] text-amber-300">Demonstration Telemetry ({filteredTelemetry.length} intervals)</span>
            </div>
            <div className="overflow-x-auto">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[820px] h-auto">
                {[85, 90, 95, 100].map((v) => (
                  <g key={v}>
                    <line x1={padL} y1={yComm(v)} x2={W - padR} y2={yComm(v)} stroke="#1e293b" strokeWidth="1" />
                    <text x={padL - 8} y={yComm(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">{v}%</text>
                  </g>
                ))}
                {filteredTelemetry.map((p, i) => (
                  <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">{p.date.slice(5)}</text>
                ))}
                {filteredTelemetry.length > 1 && <path d={commPath} fill="none" stroke="#34d399" strokeWidth="2.5" />}
                {filteredTelemetry.map((p, i) => (
                  <circle key={p.date} cx={x(i)} cy={yComm(p.commUptimePct)} r="3.5" fill="#38bdf8">
                    <title>{p.date}: Comm {p.commUptimePct}% | AC {p.acOutputKw} kW | DC {p.dcVoltageAvg} V | Alarms {p.alarmsCount}</title>
                  </circle>
                ))}
              </svg>
            </div>
          </div>
        )}

        {visibleWidgets.includes('inverter-summary') && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Inverter Hardware Faults</div>
              <div className="text-2xl font-bold font-mono text-rose-300 mt-1">
                {zones.reduce((s, z) => s + z.equipFailures, 0)}
              </div>
              <div className="text-[10px] text-slate-400">IGBT, SPD &amp; DC arc faults</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Comm-Only Gateway Alarms</div>
              <div className="text-2xl font-bold font-mono text-amber-300 mt-1">
                {zones.reduce((s, z) => s + z.commFailures, 0)}
              </div>
              <div className="text-[10px] text-slate-400">Does not indicate plant trip</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Avg DC Bus Voltage</div>
              <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">
                {filteredTelemetry.length ? filteredTelemetry[filteredTelemetry.length - 1].dcVoltageAvg : 645} V
              </div>
              <div className="text-[10px] text-slate-400">Nominal 620–680 V DC</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Active Critical Alarms</div>
              <div className="text-2xl font-bold font-mono text-white mt-1">
                {filteredEvents.filter((e) => e.status === 'Active').length}
              </div>
              <div className="text-[10px] text-slate-400">In selected zone &amp; category</div>
            </div>
          </div>
        )}

        {visibleWidgets.includes('alarm-history') && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" /> Alarm &amp; Equipment Event History ({filteredEvents.length})
              </h3>
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              >
                <option value="ALL">All Event Categories</option>
                <option>Inverter Fault</option>
                <option>Grid Trip</option>
                <option>String Undervoltage</option>
                <option>Gateway Offline</option>
                <option>Firmware Reset</option>
              </select>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-3">Timestamp</th><th className="p-3">Equipment / School</th><th className="p-3">Category</th><th className="p-3">Duration</th><th className="p-3">Status</th><th className="p-3">Event Detail</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="p-3 font-mono text-slate-400 whitespace-nowrap">{ev.timestamp}</td>
                    <td className="p-3 font-semibold text-white">{ev.equipmentTag}<div className="text-[10px] text-slate-400 font-mono">{ev.schoolCode}</div></td>
                    <td className="p-3 text-cyan-300">{ev.category}</td>
                    <td className="p-3 font-mono text-slate-300">{ev.durationMins}m</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        ev.status === 'Active' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}>{ev.status}</span>
                    </td>
                    <td className="p-3 text-slate-300">{ev.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {visibleWidgets.includes('equipment-perf') && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-cyan-400" /> Equipment Performance Report</h3>
              <span className="text-[10px] text-slate-400">Zone-filtered asset health &amp; fleet uptime</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-3">Zone</th><th className="p-3">Registered Plants</th><th className="p-3">Online Loggers</th><th className="p-3">Offline Loggers</th><th className="p-3">Hardware Faults</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {zones.map((z) => (
                  <tr key={z.id}>
                    <td className="p-3 font-semibold text-white">{z.name}</td>
                    <td className="p-3 font-mono text-slate-200">{z.plantsCount.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-mono text-emerald-300">{z.onlineDevices.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-mono text-amber-300">{z.offlineDevices}</td>
                    <td className="p-3 font-mono text-rose-300">{z.equipFailures}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Advanced Maintenance & Ticketing Analytics (Section 16)
  const zoneMaint = MAINTENANCE_ZONE_SUMMARIES.filter((m) => zoneIds.has(m.zoneId));
  const techPerf = TECHNICIAN_PERFORMANCE_ROWS.filter((t) => zoneIds.has(t.zoneId));
  const totalPmSched = zoneMaint.reduce((s, m) => s + m.pmScheduled, 0);
  const totalPmDone = zoneMaint.reduce((s, m) => s + m.pmCompleted, 0);
  const pmPct = totalPmSched ? Math.round((totalPmDone / totalPmSched) * 100) : 0;
  const totalBreakdowns = zoneMaint.reduce((s, m) => s + m.breakdownCount, 0);
  const totalDowntimeHrs = zoneMaint.reduce((s, m) => s + m.downtimeHrs, 0);
  const avgSla = zoneMaint.length
    ? Math.round(zoneMaint.reduce((s, m) => s + m.slaCompliancePct, 0) / zoneMaint.length)
    : 0;
  const totalMaintCost = zoneMaint.reduce((s, m) => s + m.maintenanceCostLakh, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">PM Compliance</div>
          <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">{pmPct}%</div>
          <div className="text-[10px] text-slate-400">{totalPmDone} / {totalPmSched} visits done</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Breakdown Maintenance</div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-1">{totalBreakdowns}</div>
          <div className="text-[10px] text-slate-400">Corrective work orders (90d)</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">SLA Compliance</div>
          <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{avgSla}%</div>
          <div className="text-[10px] text-slate-400">Across P1–P3 tickets</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Equipment Downtime</div>
          <div className="text-2xl font-bold font-mono text-rose-300 mt-1">{totalDowntimeHrs} hrs</div>
          <div className="text-[10px] text-slate-400">Excludes telemetry-only drops</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Maintenance Cost</div>
          {showFinancials ? (
            <>
              <div className="text-2xl font-bold font-mono text-white mt-1">₹{totalMaintCost.toFixed(1)} L</div>
              <div className="text-[10px] text-emerald-300">Role-authorised cost view</div>
            </>
          ) : (
            <div className="text-xs text-amber-300 mt-2 flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> Restricted</div>
          )}
        </div>
      </div>

      {/* Zone-wise Maintenance & Technician Performance */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Wrench className="w-4 h-4 text-emerald-400" /> Zone Maintenance &amp; SLA Report</h3>
            <button
              onClick={() => {
                exportMisCsv(
                  'enil-maintenance-analytics.csv',
                  ['Zone', 'PM Scheduled', 'PM Completed', 'PM %', 'Breakdowns', 'SLA %', 'Downtime Hrs'],
                  zoneMaint.map((m) => [m.zoneName, m.pmScheduled, m.pmCompleted, m.pmCompliancePct, m.breakdownCount, m.slaCompliancePct, m.downtimeHrs])
                );
                onRecordExport('Maintenance & SLA Zone Report', 'CSV', zoneMaint.length);
                onNotify('Exported Maintenance Analytics CSV.', 'ok');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold"
            >
              <Download className="w-3 h-3" /> CSV
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Zone</th><th className="p-3">PM %</th><th className="p-3">Breakdowns</th><th className="p-3">SLA %</th><th className="p-3">Downtime</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {zoneMaint.map((m) => (
                <tr key={m.zoneId}>
                  <td className="p-3 font-semibold text-white">{m.zoneName}</td>
                  <td className="p-3 font-mono text-emerald-300 whitespace-nowrap">{m.pmCompliancePct}%</td>
                  <td className="p-3 font-mono text-amber-300 whitespace-nowrap">{m.breakdownCount}</td>
                  <td className="p-3 font-mono text-cyan-300 whitespace-nowrap">{m.slaCompliancePct}%</td>
                  <td className="p-3 font-mono text-rose-300 whitespace-nowrap">{m.downtimeHrs} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Technician Performance Summary</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Technician</th><th className="p-3">Tickets (On-Time)</th><th className="p-3">Avg MTTR</th><th className="p-3">PM Visits</th><th className="p-3">SLA %</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {techPerf.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-semibold text-white">{t.name}<div className="text-[10px] text-slate-400">{t.zoneName}</div></td>
                  <td className="p-3 font-mono text-slate-200 whitespace-nowrap">{t.resolvedOnTime} / {t.assignedTickets}</td>
                  <td className="p-3 font-mono text-cyan-300 whitespace-nowrap">{t.avgMttrHrs} hrs</td>
                  <td className="p-3 font-mono text-emerald-300 whitespace-nowrap">{t.pmVisitsDone}</td>
                  <td className="p-3 font-mono font-bold text-white whitespace-nowrap">{t.slaCompliancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recurring Equipment Failure Analysis */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Recurring Equipment Failure &amp; Downtime Root-Cause Analysis</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Equipment Type</th><th className="p-3">Fault Code</th><th className="p-3">90d Events</th><th className="p-3">Downtime</th><th className="p-3">Affected Zones</th><th className="p-3">Root Cause &amp; Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {RECURRING_FAILURE_ANALYSIS.map((r) => (
              <tr key={r.id}>
                <td className="p-3 font-semibold text-white">{r.equipmentType}</td>
                <td className="p-3 font-mono text-amber-300">{r.faultCode}</td>
                <td className="p-3 font-mono text-white">{r.occurrences90d}</td>
                <td className="p-3 font-mono text-rose-300">{r.totalDowntimeHrs} hrs</td>
                <td className="p-3 text-slate-300">{r.affectedZones}</td>
                <td className="p-3 text-slate-300">{r.primaryCause}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
