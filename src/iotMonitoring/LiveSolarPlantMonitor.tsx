import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Flame,
  Gauge,
  Leaf,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  Wrench,
  Zap,
} from 'lucide-react';
import { INITIAL_IOT_STATE, exportIotCsv } from './logic';
import type { IotMonitoringState, IotTicketRecord } from './types';
import {
  DEFAULT_SCHOOL_TARIFF_INR,
  SchoolSolarPlantTelemetry,
  SolarFaultScenario,
  SolarPlantDiagnosticFault,
  buildAutoTicketFromSolarFault,
  diagnoseSolarPlantHealth,
  injectPlantFaultScenario,
  loadLiveSolarPlants,
  pollNextTelemetryTick,
  saveLiveSolarPlants,
} from './solarPlantTelemetryLogic';

const IOT_STORAGE_KEY = 'enil_iot_monitoring_v1';

interface Props {
  /** 'gov' hides contractor internal ops controls and highlights Package O government view; 'ops' enables full O&M simulation & ticketing */
  portalMode?: 'gov' | 'ops';
  /** Optional externally managed IoT state/callback when mounted inside IotMonitoringSuite */
  externalTickets?: IotTicketRecord[];
  onTicketCreated?: (ticket: IotTicketRecord) => void;
  onNotify?: (msg: string, kind?: 'ok' | 'err') => void;
}

export const LiveSolarPlantMonitor: React.FC<Props> = ({
  portalMode = 'ops',
  externalTickets,
  onTicketCreated,
  onNotify,
}) => {
  const [plants, setPlants] = useState<SchoolSolarPlantTelemetry[]>(() => loadLiveSolarPlants());
  const [tickCount, setTickCount] = useState(1);
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'FAULTS' | 'OPTIMAL'>('ALL');
  const [selectedPlantId, setSelectedPlantId] = useState<string>(plants[0]?.plantId || 'PLT-CHN-001');
  const [autoPoll, setAutoPoll] = useState(false);
  const [localToast, setLocalToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [createdTicketRefs, setCreatedTicketRefs] = useState<Record<string, string>>({});

  useEffect(() => {
    saveLiveSolarPlants(plants);
  }, [plants]);

  useEffect(() => {
    if (!autoPoll) return;
    const timer = window.setInterval(() => {
      setTickCount((c) => {
        const next = c + 1;
        setPlants((prev) => pollNextTelemetryTick(prev, next));
        return next;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoPoll]);

  const showToast = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    if (onNotify) {
      onNotify(msg, kind);
      return;
    }
    setLocalToast({ kind, msg });
    window.setTimeout(() => setLocalToast(null), 4500);
  };

  const diagnosed = useMemo(
    () =>
      plants.map((plant) => ({
        plant,
        diagnosis: diagnoseSolarPlantHealth(plant, DEFAULT_SCHOOL_TARIFF_INR),
      })),
    [plants]
  );

  const zones = useMemo(
    () => Array.from(new Set(plants.map((p) => p.zone))).sort(),
    [plants]
  );

  const filtered = useMemo(() => {
    return diagnosed.filter(({ plant, diagnosis }) => {
      if (zoneFilter !== 'ALL' && plant.zone !== zoneFilter) return false;
      if (statusFilter === 'FAULTS' && diagnosis.faults.length === 0) return false;
      if (statusFilter === 'OPTIMAL' && diagnosis.overallStatus !== 'Optimal') return false;
      return true;
    });
  }, [diagnosed, zoneFilter, statusFilter]);

  const totals = useMemo(() => {
    const activeKw = diagnosed.reduce((s, d) => s + d.plant.acPowerKw, 0);
    const totalCapKw = diagnosed.reduce((s, d) => s + d.plant.capacityKw, 0);
    const todayKwh = diagnosed.reduce((s, d) => s + d.plant.todayEnergyKwh, 0);
    const dailySavingsInr = diagnosed.reduce((s, d) => s + d.diagnosis.metrics.dailySavingsInr, 0);
    const lifetimeCo2T = diagnosed.reduce((s, d) => s + d.diagnosis.metrics.lifetimeCo2SavedTonnes, 0);
    const avgPr =
      diagnosed.length > 0
        ? diagnosed.reduce((s, d) => s + d.diagnosis.metrics.performanceRatioPct, 0) / diagnosed.length
        : 0;
    const faultCount = diagnosed.reduce((s, d) => s + d.diagnosis.faults.length, 0);
    const cleaningCount = diagnosed.filter((d) => d.diagnosis.cleaningRecommended).length;
    return {
      activeKw: Number(activeKw.toFixed(1)),
      totalCapKw,
      todayKwh: Number(todayKwh.toFixed(1)),
      dailySavingsInr,
      lifetimeCo2T: Number(lifetimeCo2T.toFixed(1)),
      avgPr: Number(avgPr.toFixed(1)),
      faultCount,
      cleaningCount,
    };
  }, [diagnosed]);

  const selectedEntry =
    diagnosed.find((d) => d.plant.plantId === selectedPlantId) || filtered[0] || diagnosed[0];

  const handlePollFresh = () => {
    const nextTick = tickCount + 1;
    setTickCount(nextTick);
    setPlants((prev) => pollNextTelemetryTick(prev, nextTick));
    showToast(`Polled fresh Modbus/MQTT inverter & string packets across ${plants.length} school solar plants.`);
  };

  const handleInjectScenario = (plantId: string, scenario: SolarFaultScenario) => {
    setPlants((prev) =>
      prev.map((p) => (p.plantId === plantId ? injectPlantFaultScenario(p, scenario) : p))
    );
    const labels: Record<SolarFaultScenario, string> = {
      'string-drop': 'Simulated String MPPT panel drop (-46% current) to test imbalance diagnostics.',
      'grid-overvoltage': 'Simulated rural EB feeder overvoltage (263.8V > 253V limit).',
      'dust-soiling': 'Simulated rooftop dust soiling (PR < 72%) triggering Package J.07 cleaning alert.',
      'zero-gen-trip': 'Simulated daytime zero-generation inverter trip under 820 W/m² sun.',
      'thermal-derating': 'Simulated inverter cabinet overheating (71.4°C thermal derating).',
      'restore-healthy': 'Restored school solar plant to healthy balanced string generation.',
    };
    showToast(labels[scenario], scenario === 'restore-healthy' ? 'ok' : 'err');
  };

  const handleAutoCreateTicket = (plant: SchoolSolarPlantTelemetry, fault: SolarPlantDiagnosticFault) => {
    // Load shared IoT state so tickets persist into SA-00 IoT Monitoring & prevent duplicates (I.13)
    let iotState: IotMonitoringState = INITIAL_IOT_STATE;
    try {
      const saved = localStorage.getItem(IOT_STORAGE_KEY);
      if (saved) iotState = JSON.parse(saved) as IotMonitoringState;
    } catch {
      // fallback to initial
    }
    const ticketPool = externalTickets || iotState.tickets;
    const res = buildAutoTicketFromSolarFault(
      plant,
      fault,
      ticketPool,
      iotState.technicians,
      iotState.ticketNumberPattern
    );

    if (!res.created || !res.ticket) {
      if (res.existingTicketRef) {
        setCreatedTicketRefs((prev) => ({ ...prev, [`${plant.plantId}:${fault.code}`]: res.existingTicketRef! }));
      }
      showToast(res.message, 'err');
      return;
    }

    const updatedIot: IotMonitoringState = {
      ...iotState,
      tickets: [res.ticket, ...iotState.tickets],
    };
    try {
      localStorage.setItem(IOT_STORAGE_KEY, JSON.stringify(updatedIot));
    } catch {
      // ignore storage quota errors
    }
    onTicketCreated?.(res.ticket);
    setCreatedTicketRefs((prev) => ({ ...prev, [`${plant.plantId}:${fault.code}`]: res.ticket!.ticketRef }));
    showToast(res.message, 'ok');
  };

  const handleExportCsv = () => {
    exportIotCsv(
      'enil-school-solar-live-telemetry.csv',
      [
        'Plant ID',
        'School',
        'Zone',
        'District',
        'Capacity (kWp)',
        'Live AC Power (kW)',
        'Irradiance (W/m2)',
        'PR (%)',
        'Today Energy (kWh)',
        'Daily EB Savings (INR)',
        'Lifetime CO2 Offset (t)',
        'Grid Voltage (V)',
        'Inverter Temp (C)',
        'Health Status',
        'Active Faults',
      ],
      diagnosed.map(({ plant, diagnosis }) => [
        plant.plantId,
        plant.schoolName,
        plant.zone,
        plant.district,
        plant.capacityKw,
        plant.acPowerKw,
        plant.irradianceWm2,
        diagnosis.metrics.performanceRatioPct,
        plant.todayEnergyKwh,
        diagnosis.metrics.dailySavingsInr,
        diagnosis.metrics.lifetimeCo2SavedTonnes,
        plant.acVoltageV,
        plant.inverterTempC,
        diagnosis.overallStatus,
        diagnosis.faults.map((f) => f.title).join('; ') || 'None',
      ])
    );
    showToast('Exported school solar plant telemetry & savings register CSV.');
  };

  const statusTone = (status: string) => {
    if (status === 'Optimal') return 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300';
    if (status === 'Critical Fault' || status === 'Offline') return 'bg-rose-500/15 border-rose-400/40 text-rose-200';
    if (status === 'Standby (Night)') return 'bg-slate-700/40 border-white/15 text-slate-300';
    return 'bg-amber-500/15 border-amber-400/40 text-amber-200';
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-[24px] lg-glass p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#f6d48f]">
            <Sun className="w-4 h-4" />
            <span>Post-Installation Solar Panel, MPPT String &amp; Inverter Telemetry (Package H / I / J)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Live Government School Solar Plant Performance &amp; Fault Intelligence
          </h2>
          <p className="text-xs text-[#cdc3b6] max-w-3xl">
            Monitors every commissioned rooftop solar plant string-by-string: DC voltage/current imbalance, EB grid overvoltage/frequency protection, Performance Ratio (PR%), dust soiling cleaning alerts, school electricity bill savings (₹7.50/kWh), and one-click deduplicated O&amp;M ticketing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePollFresh}
            className="px-3.5 py-2 rounded-full lg-primary-btn text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Poll Fresh Telemetry</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoPoll((v) => !v)}
            className={`px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
              autoPoll
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'lg-tool text-[#efe8de]'
            }`}
          >
            {autoPoll ? 'Auto-Poll: ON (5s)' : 'Auto-Poll: OFF'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#f6d48f]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {portalMode === 'gov' && (
        <div className="px-4 py-2.5 rounded-2xl bg-[#f3cd82]/10 border border-[#f3cd82]/30 text-[11px] text-[#f3e7d5] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#f6d48f] shrink-0" />
          <span>
            <strong>Government Transparency View (H.60–H.63 · Package O):</strong> Real-time solar generation, string health, school EB bill savings, and CO₂ offset are visible to Government Authorities while contractor internal procurement costs remain strictly isolated.
          </span>
        </div>
      )}

      {localToast && (
        <div
          className={`px-4 py-2.5 rounded-2xl border text-xs flex items-center gap-2 ${
            localToast.kind === 'err'
              ? 'bg-rose-500/15 border-rose-400/35 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
          }`}
        >
          {localToast.kind === 'err' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{localToast.msg}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#f6d48f]" /> Live Solar Output
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">{totals.activeKw} kW</div>
          <div className="text-[10px] text-[#b8ae9f]">of {totals.totalCapKw} kWp installed</div>
        </div>
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <Sun className="w-3 h-3 text-[#f6d48f]" /> Today&apos;s Generation
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-1">{totals.todayKwh} kWh</div>
          <div className="text-[10px] text-[#b8ae9f]">{plants.length} commissioned schools</div>
        </div>
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <Gauge className="w-3 h-3 text-[#f6d48f]" /> Avg Perf. Ratio
          </div>
          <div className="text-xl font-bold font-mono text-[#f6d48f] mt-1">{totals.avgPr}%</div>
          <div className="text-[10px] text-[#b8ae9f]">Target PR ≥ 78%</div>
        </div>
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#f6d48f]" /> School EB Savings
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-1">
            ₹{totals.dailySavingsInr.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#b8ae9f]">Today @ ₹{DEFAULT_SCHOOL_TARIFF_INR}/kWh</div>
        </div>
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <Leaf className="w-3 h-3 text-emerald-300" /> CO₂ Avoided
          </div>
          <div className="text-xl font-bold font-mono text-emerald-200 mt-1">{totals.lifetimeCo2T} t</div>
          <div className="text-[10px] text-[#b8ae9f]">Lifetime CEA 0.82 kg/kWh</div>
        </div>
        <div className="p-3.5 rounded-[20px] lg-glass">
          <div className="text-[10px] uppercase tracking-wider text-[#cdc3b6] flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-300" /> Active Diagnostics
          </div>
          <div className={`text-xl font-bold font-mono mt-1 ${totals.faultCount > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
            {totals.faultCount}
          </div>
          <div className="text-[10px] text-[#b8ae9f]">{totals.cleaningCount} cleaning alert(s)</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl lg-glass text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter solar plants by zone"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#14110f] border border-white/18 text-white text-xs"
          >
            <option value="ALL">All Zones ({plants.length} Plants)</option>
            {zones.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
          <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/10">
            {(['ALL', 'FAULTS', 'OPTIMAL'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  statusFilter === f ? 'bg-[#f6d48f] text-[#17120e]' : 'text-[#cdc3b6] hover:text-white'
                }`}
              >
                {f === 'ALL' ? 'All Plants' : f === 'FAULTS' ? 'Needs Attention' : 'Optimal'}
              </button>
            ))}
          </div>
        </div>
        <div className="text-[11px] text-[#cdc3b6] font-mono">
          Modbus / MQTT Validation: <span className="text-emerald-300 font-bold">Active (H.18–H.22)</span>
        </div>
      </div>

      {/* Main Split: Left School Plant Cards + Right Detailed String/Inverter & Fault Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Plant Fleet List */}
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.map(({ plant, diagnosis }) => {
            const isSelected = selectedEntry?.plant.plantId === plant.plantId;
            return (
              <button
                key={plant.plantId}
                type="button"
                onClick={() => setSelectedPlantId(plant.plantId)}
                className={`w-full text-left p-3.5 rounded-[20px] border transition-all ${
                  isSelected
                    ? 'bg-[#f6d48f]/12 border-[#f6d48f]/60 shadow-lg'
                    : 'lg-glass border-white/12 hover:border-white/28'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">{plant.schoolName}</div>
                    <div className="text-[10.5px] text-[#cdc3b6]">
                      {plant.district} · {plant.capacityKw} kWp · <span className="font-mono">{plant.inverterId}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${statusTone(diagnosis.overallStatus)}`}>
                    {diagnosis.overallStatus}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-2.5 pt-2.5 border-t border-white/10 text-[11px] font-mono">
                  <div>
                    <div className="text-[9.5px] text-[#b8ae9f]">Power</div>
                    <div className="font-bold text-white">{plant.acPowerKw} kW</div>
                  </div>
                  <div>
                    <div className="text-[9.5px] text-[#b8ae9f]">PR %</div>
                    <div className={`font-bold ${diagnosis.metrics.performanceRatioPct < 72 ? 'text-amber-300' : 'text-emerald-300'}`}>
                      {diagnosis.metrics.performanceRatioPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] text-[#b8ae9f]">Grid V</div>
                    <div className={`font-bold ${plant.acVoltageV > 253 || plant.acVoltageV < 207 ? 'text-rose-300' : 'text-white'}`}>
                      {plant.acVoltageV}V
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] text-[#b8ae9f]">Savings</div>
                    <div className="font-bold text-[#f6d48f]">₹{diagnosis.metrics.dailySavingsInr}</div>
                  </div>
                </div>

                {diagnosis.faults.length > 0 && (
                  <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-rose-500/12 border border-rose-400/30 text-[10.5px] text-rose-200 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{diagnosis.faults[0].title}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Detailed Panel String & Fault Diagnostics Console */}
        {selectedEntry && (
          <div className="xl:col-span-7 rounded-[24px] lg-glass p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-white">{selectedEntry.plant.schoolName}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusTone(selectedEntry.diagnosis.overallStatus)}`}>
                    {selectedEntry.diagnosis.overallStatus}
                  </span>
                </div>
                <div className="text-[11px] text-[#cdc3b6] mt-0.5">
                  {selectedEntry.plant.zone} · {selectedEntry.plant.district} · {selectedEntry.plant.inverterModel} ({selectedEntry.plant.inverterId}) · Gateway {selectedEntry.plant.gatewayId}
                </div>
              </div>
              <div className="text-right font-mono text-[10.5px] text-[#cdc3b6]">
                <div>Packet Age: <span className="text-emerald-300 font-bold">{selectedEntry.plant.packetAgeMins} min</span></div>
                <div>Irradiance: <span className="text-[#f6d48f] font-bold">{selectedEntry.plant.irradianceWm2} W/m²</span></div>
              </div>
            </div>

            {/* Live Inverter & Grid Electrical Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                <div className="text-[10px] text-[#b8ae9f]">Actual vs Expected AC</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {selectedEntry.plant.acPowerKw} / {selectedEntry.diagnosis.metrics.expectedPowerKw} kW
                </div>
                <div className="text-[10px] text-emerald-300 font-mono">
                  PR: {selectedEntry.diagnosis.metrics.performanceRatioPct}%
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                <div className="text-[10px] text-[#b8ae9f]">EB Grid Voltage / Freq</div>
                <div className={`font-mono font-bold mt-0.5 ${selectedEntry.plant.acVoltageV > 253 || selectedEntry.plant.acVoltageV < 207 ? 'text-rose-300' : 'text-white'}`}>
                  {selectedEntry.plant.acVoltageV}V · {selectedEntry.plant.gridFrequencyHz}Hz
                </div>
                <div className="text-[10px] text-[#cdc3b6] font-mono">PF {selectedEntry.plant.powerFactor}</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                <div className="text-[10px] text-[#b8ae9f] flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-300" /> Inverter Temp
                </div>
                <div className={`font-mono font-bold mt-0.5 ${selectedEntry.plant.inverterTempC >= 65 ? 'text-rose-300' : 'text-white'}`}>
                  {selectedEntry.plant.inverterTempC}°C
                </div>
                <div className="text-[10px] text-[#cdc3b6]">Ambient {selectedEntry.plant.ambientTempC}°C</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                <div className="text-[10px] text-[#b8ae9f]">Self-Use vs Grid Export</div>
                <div className="font-mono font-bold text-[#f6d48f] mt-0.5">
                  {selectedEntry.diagnosis.metrics.selfConsumptionPct}% School Use
                </div>
                <div className="text-[10px] text-[#cdc3b6] font-mono">
                  Export: {selectedEntry.plant.todayExportKwh} kWh
                </div>
              </div>
            </div>

            {/* Per-String MPPT Panel Health Table (H.39) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#f6d48f]" />
                  Rooftop Panel String &amp; MPPT Telemetry (H.39)
                </span>
                <span className="text-[10.5px] text-[#cdc3b6]">Flags any string lagging ≥18% behind sibling</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {selectedEntry.diagnosis.metrics.stringAnalysis.map((st) => (
                  <div
                    key={st.stringId}
                    className={`p-3 rounded-2xl border text-xs space-y-1.5 ${
                      st.status === 'Fault'
                        ? 'bg-rose-500/12 border-rose-400/45'
                        : st.status === 'Warning'
                          ? 'bg-amber-500/12 border-amber-400/40'
                          : 'bg-black/30 border-white/12'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        String {st.stringId} <span className="text-[10px] font-mono text-[#cdc3b6]">(MPPT {st.mpptChannel})</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                          st.status === 'Fault'
                            ? 'bg-rose-500/25 text-rose-200'
                            : st.status === 'Warning'
                              ? 'bg-amber-500/25 text-amber-200'
                              : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {st.status === 'Healthy' ? 'Balanced' : `-${st.imbalancePct}% Drop`}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#cdc3b6]">{st.panelCount} × 545Wp Panels</div>
                    <div className="flex items-center justify-between font-mono text-[11px] pt-1 border-t border-white/10">
                      <span className="text-white">{st.dcVoltageV}V · {st.dcCurrentA}A</span>
                      <span className="font-bold text-[#f6d48f]">{st.powerKw} kW</span>
                    </div>
                    <div className="text-[10px] font-mono text-[#b8ae9f]">{st.wattsPerPanel} W/panel avg</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Fault Diagnostics + One-Click Auto O&M Ticket Creation */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-[#f6d48f]" />
                  Automated Diagnostics &amp; Maintenance Triggers ({selectedEntry.diagnosis.faults.length})
                </span>
                {selectedEntry.diagnosis.estimatedDailyLossInr > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 font-mono text-[10.5px] font-bold">
                    Est. Loss: ₹{selectedEntry.diagnosis.estimatedDailyLossInr}/day
                  </span>
                )}
              </div>

              {selectedEntry.diagnosis.faults.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    All panel strings balanced, EB grid voltage/frequency nominal, and inverter temperature within limits. Lifetime savings: <strong>₹{selectedEntry.diagnosis.metrics.lifetimeSavingsInr.toLocaleString('en-IN')}</strong>.
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedEntry.diagnosis.faults.map((fault) => {
                    const existingRef = createdTicketRefs[`${selectedEntry.plant.plantId}:${fault.code}`];
                    return (
                      <div
                        key={fault.code}
                        className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-400/35 text-xs space-y-2"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white flex flex-wrap items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 font-mono text-[10px]">
                                {fault.code}
                              </span>
                              <span>{fault.title}</span>
                              <span className="px-2 py-0.5 rounded-full bg-black/35 text-[10px] text-amber-200">
                                {fault.severity}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#efe8de] mt-1">{fault.detail}</p>
                            <p className="text-[11px] text-[#f6d48f] mt-1">
                              <strong>Action:</strong> {fault.recommendedAction}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAutoCreateTicket(selectedEntry.plant, fault)}
                            className="px-3 py-1.5 rounded-full lg-primary-btn font-bold text-[11px] inline-flex items-center gap-1.5 shrink-0"
                          >
                            <Ticket className="w-3.5 h-3.5" />
                            <span>{existingRef ? `Ticket ${existingRef}` : 'Auto-Create O&M Ticket'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Field Fault Stress-Test Controls (for validating reliability live) */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#cdc3b6]">
                Test Real-World Field Fault Detection on {selectedEntry.plant.schoolName}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleInjectScenario(selectedEntry.plant.plantId, 'string-drop')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] text-white font-semibold"
                >
                  Inject String Panel Drop
                </button>
                <button
                  type="button"
                  onClick={() => handleInjectScenario(selectedEntry.plant.plantId, 'grid-overvoltage')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] text-white font-semibold"
                >
                  Inject EB Overvoltage (264V)
                </button>
                <button
                  type="button"
                  onClick={() => handleInjectScenario(selectedEntry.plant.plantId, 'dust-soiling')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] text-white font-semibold"
                >
                  Inject Dust Soiling (J.07)
                </button>
                <button
                  type="button"
                  onClick={() => handleInjectScenario(selectedEntry.plant.plantId, 'zero-gen-trip')}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] text-rose-200 font-semibold"
                >
                  Inject Daytime Zero-Gen Trip
                </button>
                <button
                  type="button"
                  onClick={() => handleInjectScenario(selectedEntry.plant.plantId, 'restore-healthy')}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] text-emerald-200 font-semibold"
                >
                  Restore Healthy Plant
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
