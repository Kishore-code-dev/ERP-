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
    const commAreaPath =
      filteredTelemetry.length > 1
        ? `${commPath} L ${x(filteredTelemetry.length - 1)} ${padT + plotH} L ${x(0)} ${padT + plotH} Z`
        : '';

    return (
      <div className="space-y-4">
        {/* Widget Configuration & Date Range Toolbar */}
        <div className="lg-glass rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#f6d48f]">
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
                  className={`px-2.5 py-1 rounded-lg border font-medium transition-colors whitespace-nowrap ${
                    on
                      ? 'bg-[#5a89ad]/30 border-[#8ec5e8]/50 text-white'
                      : 'lg-tile text-[#dfd7ce] hover:text-white'
                  }`}
                >
                  {on ? '✓ ' : ''}{w.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
            <span className="text-[#b5a89c]">to</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white font-mono" />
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl lg-primary-btn font-semibold whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" /> Export Telemetry CSV
            </button>
          </div>
        </div>

        {visibleWidgets.includes('telemetry-trend') && (
          <div className="p-5 rounded-[26px] lg-glass space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#8ec5e8]" /> Historical Telemetry Trend (Gateway Uptime % &amp; AC Output)
              </h3>
              <span className="text-[11px] text-[#d6e9f7] font-mono">Demonstration Telemetry · {filteredTelemetry.length} intervals</span>
            </div>
            {filteredTelemetry.length === 0 ? (
              <div className="p-6 rounded-2xl lg-tile border-dashed text-center space-y-2">
                <div className="text-xs text-[#dfd7ce]">No telemetry points match the selected date range ({dateFrom} to {dateTo}).</div>
                <button
                  onClick={() => {
                    setDateFrom('2026-12-16');
                    setDateTo('2026-12-29');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/15 border border-[#a39589]/35 text-white text-xs font-semibold hover:bg-white/25"
                >
                  Reset Date Range
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[820px] h-auto">
                  <defs>
                    <linearGradient id="iotCommArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d6e9f7" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#0a0908" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {[85, 90, 95, 100].map((v) => (
                    <g key={v}>
                      <line x1={padL} y1={yComm(v)} x2={W - padR} y2={yComm(v)} stroke="rgba(154,141,129,0.20)" strokeWidth="1" strokeDasharray={v === 85 ? undefined : '3 3'} />
                      <text x={padL - 8} y={yComm(v) + 4} textAnchor="end" className="fill-[#b5a89c] text-[10px] font-mono">{v}%</text>
                    </g>
                  ))}
                  {filteredTelemetry.map((p, i) => (
                    <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle" className="fill-[#b5a89c] text-[9px] font-mono">{p.date.slice(5)}</text>
                  ))}
                  {commAreaPath && <path d={commAreaPath} fill="url(#iotCommArea)" />}
                  {filteredTelemetry.length > 1 && <path d={commPath} fill="none" stroke="#d6e9f7" strokeWidth="2.5" />}
                  {filteredTelemetry.map((p, i) => (
                    <circle key={p.date} cx={x(i)} cy={yComm(p.commUptimePct)} r="3.5" fill="#f6d48f" stroke="#0a0908" strokeWidth="1.5">
                      <title>{p.date}: Comm {p.commUptimePct}% | AC {p.acOutputKw} kW | DC {p.dcVoltageAvg} V | Alarms {p.alarmsCount}</title>
                    </circle>
                  ))}
                </svg>
              </div>
            )}
          </div>
        )}

        {visibleWidgets.includes('inverter-summary') && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl lg-glass">
              <div className="text-xs font-medium text-[#b5a89c]">Inverter Hardware Faults</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#e86a38] mt-1">
                {zones.reduce((s, z) => s + z.equipFailures, 0)}
              </div>
              <div className="text-[11px] text-[#b5a89c] mt-0.5">IGBT, SPD &amp; DC arc faults</div>
            </div>
            <div className="p-4 rounded-2xl lg-glass">
              <div className="text-xs font-medium text-[#b5a89c]">Comm-Only Gateway Alarms</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#d6e9f7] mt-1">
                {zones.reduce((s, z) => s + z.commFailures, 0)}
              </div>
              <div className="text-[11px] text-[#b5a89c] mt-0.5">Does not indicate plant trip</div>
            </div>
            <div className="p-4 rounded-2xl lg-glass">
              <div className="text-xs font-medium text-[#b5a89c]">Avg DC Bus Voltage</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#8ec5e8] mt-1">
                {filteredTelemetry.length ? filteredTelemetry[filteredTelemetry.length - 1].dcVoltageAvg : 645} V
              </div>
              <div className="text-[11px] text-[#b5a89c] mt-0.5">Nominal 620–680 V DC</div>
            </div>
            <div className="p-4 rounded-2xl lg-glass">
              <div className="text-xs font-medium text-[#b5a89c]">Active Critical Alarms</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#f6d48f] mt-1">
                {filteredEvents.filter((e) => e.status === 'Active').length}
              </div>
              <div className="text-[11px] text-[#b5a89c] mt-0.5">In selected zone &amp; category</div>
            </div>
          </div>
        )}

        {visibleWidgets.includes('alarm-history') && (
          <div className="rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#d6e9f7]" /> Alarm &amp; Equipment Event History ({filteredEvents.length})
              </h3>
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-xs text-white"
              >
                <option value="ALL">All Event Categories</option>
                <option>Inverter Fault</option>
                <option>Grid Trip</option>
                <option>String Undervoltage</option>
                <option>Gateway Offline</option>
                <option>Firmware Reset</option>
              </select>
            </div>
            {filteredEvents.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <div className="text-xs text-[#dfd7ce]">No events match the selected zone and event category.</div>
                {eventFilter !== 'ALL' && (
                  <button
                    onClick={() => setEventFilter('ALL')}
                    className="px-3 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white text-xs font-semibold"
                  >
                    Show All Categories
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
                  <tr><th className="p-3">Timestamp</th><th className="p-3">Equipment / School</th><th className="p-3">Category</th><th className="p-3">Duration</th><th className="p-3">Status</th><th className="p-3">Event Detail</th></tr>
                </thead>
                <tbody className="divide-y divide-[#a39589]/15">
                  {filteredEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-mono tabular-nums text-[#b5a89c] whitespace-nowrap">{ev.timestamp}</td>
                      <td className="p-3 font-semibold text-white">{ev.equipmentTag}<div className="text-[11px] text-[#b5a89c] font-mono font-normal">{ev.schoolCode}</div></td>
                      <td className="p-3 text-[#d6e9f7] whitespace-nowrap">{ev.category}</td>
                      <td className="p-3 font-mono tabular-nums text-white/85 whitespace-nowrap">{ev.durationMins}m</td>
                      <td className="p-3">
                        <span className={`text-xs font-semibold whitespace-nowrap ${
                          ev.status === 'Active' ? 'text-[#e86a38]' : 'text-[#8ec5e8]'
                        }`}>{ev.status}</span>
                      </td>
                      <td className="p-3 text-[#dfd7ce]">{ev.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {visibleWidgets.includes('equipment-perf') && (
          <div className="rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-[#8ec5e8]" /> Equipment Performance Report</h3>
              <span className="text-[11px] text-[#b5a89c]">Zone-filtered asset health &amp; fleet uptime</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
                <tr><th className="p-3">Zone</th><th className="p-3">Registered Plants</th><th className="p-3">Online Loggers</th><th className="p-3">Offline Loggers</th><th className="p-3">Hardware Faults</th></tr>
              </thead>
              <tbody className="divide-y divide-[#a39589]/15">
                {zones.map((z) => (
                  <tr key={z.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-white">{z.name}</td>
                    <td className="p-3 font-mono tabular-nums text-white/90">{z.plantsCount.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-mono tabular-nums text-[#8ec5e8]">{z.onlineDevices.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-mono tabular-nums text-[#d6e9f7]">{z.offlineDevices}</td>
                    <td className="p-3 font-mono tabular-nums text-[#e86a38]">{z.equipFailures}</td>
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
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">PM Compliance</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#8ec5e8] mt-1">{pmPct}%</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">{totalPmDone} / {totalPmSched} visits done</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Breakdown Maintenance</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#d6e9f7] mt-1">{totalBreakdowns}</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Corrective work orders (90d)</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">SLA Compliance</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{avgSla}%</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Across P1–P3 tickets</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Equipment Downtime</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#e86a38] mt-1">{totalDowntimeHrs} hrs</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Excludes telemetry-only drops</div>
        </div>
        <div className="p-4 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Maintenance Cost</div>
          {showFinancials ? (
            <>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#f6d48f] mt-1">₹{totalMaintCost.toFixed(1)} L</div>
              <div className="text-[11px] text-[#8ec5e8] mt-0.5">Role-authorised cost view</div>
            </>
          ) : (
            <div className="text-xs text-[#f6d48f] mt-2 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Restricted</div>
          )}
        </div>
      </div>

      {/* Zone-wise Maintenance & Technician Performance */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Wrench className="w-4 h-4 text-[#c97834]" /> Zone Maintenance &amp; SLA Report</h3>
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white hover:bg-white/25 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3 h-3" /> CSV
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">Zone</th><th className="p-3">PM %</th><th className="p-3">Breakdowns</th><th className="p-3">SLA %</th><th className="p-3">Downtime</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {zoneMaint.map((m) => (
                <tr key={m.zoneId} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{m.zoneName}</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">{m.pmCompliancePct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{m.breakdownCount}</td>
                  <td className="p-3 font-mono tabular-nums text-white whitespace-nowrap">{m.slaCompliancePct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#e86a38] whitespace-nowrap">{m.downtimeHrs} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#f6d48f]" />
            <h3 className="text-sm font-bold text-white">Technician Performance Summary</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">Technician</th><th className="p-3">Tickets (On-Time)</th><th className="p-3">Avg MTTR</th><th className="p-3">PM Visits</th><th className="p-3">SLA %</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {techPerf.map((t) => (
                <tr key={t.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{t.name}<div className="text-[11px] text-[#b5a89c] font-normal">{t.zoneName}</div></td>
                  <td className="p-3 font-mono tabular-nums text-white/90 whitespace-nowrap">{t.resolvedOnTime} / {t.assignedTickets}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{t.avgMttrHrs} hrs</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">{t.pmVisitsDone}</td>
                  <td className="p-3 font-mono tabular-nums font-bold text-white whitespace-nowrap">{t.slaCompliancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recurring Equipment Failure Analysis */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#e86a38]" />
          <h3 className="text-sm font-bold text-white">Recurring Equipment Failure &amp; Downtime Root-Cause Analysis</h3>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
            <tr><th className="p-3">Equipment Type</th><th className="p-3">Fault Code</th><th className="p-3">90d Events</th><th className="p-3">Downtime</th><th className="p-3">Affected Zones</th><th className="p-3">Root Cause &amp; Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[#a39589]/15">
            {RECURRING_FAILURE_ANALYSIS.map((r) => (
              <tr key={r.id} className="hover:bg-white/5 transition-colors">
                <td className="p-3 font-semibold text-white">{r.equipmentType}</td>
                <td className="p-3 font-mono text-[#d6e9f7] whitespace-nowrap">{r.faultCode}</td>
                <td className="p-3 font-mono tabular-nums text-white">{r.occurrences90d}</td>
                <td className="p-3 font-mono tabular-nums text-[#e86a38] whitespace-nowrap">{r.totalDowntimeHrs} hrs</td>
                <td className="p-3 text-[#dfd7ce]">{r.affectedZones}</td>
                <td className="p-3 text-[#dfd7ce]">{r.primaryCause}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
