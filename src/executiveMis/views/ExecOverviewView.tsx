import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, Layers, MapPin, SlidersHorizontal, Zap } from 'lucide-react';
import {
  DistrictRollup,
  ExecMisSectionView,
  ExecMisState,
  MisGlobalFilters,
  SchoolSiteRecord,
  ZoneRollup,
} from '../types';
import {
  SITE_STATUS_STYLE,
  computeStateTotals,
  filterVisibleAlerts,
} from '../logic';

interface Props {
  state: ExecMisState;
  view: Extract<ExecMisSectionView, 'exec-state' | 'exec-central' | 'exec-zone' | 'exec-district' | 'exec-school'>;
  filters: MisGlobalFilters;
  zones: ZoneRollup[];
  districts: DistrictRollup[];
  schools: SchoolSiteRecord[];
  onFilterChange: (patch: Partial<MisGlobalFilters>) => void;
  onNavigate: (v: ExecMisSectionView) => void;
  onToggleKpi: (kpiId: string) => void;
}

const KPI_META: Record<string, { label: string; to: ExecMisSectionView; tone: string }> = {
  schools: { label: 'Total Schools', to: 'exec-school', tone: 'text-white' },
  plants: { label: 'Solar Plants', to: 'solar-live', tone: 'text-emerald-300' },
  capacity: { label: 'Total Capacity', to: 'exec-central', tone: 'text-cyan-300' },
  progress: { label: 'Overall Progress', to: 'perf-lifecycle', tone: 'text-teal-300' },
  online: { label: 'Online Devices', to: 'solar-devices', tone: 'text-emerald-400' },
  alerts: { label: 'Open Executive Alerts', to: 'alert-center', tone: 'text-amber-300' },
};

export const ExecOverviewView: React.FC<Props> = ({
  state,
  view,
  filters,
  zones,
  districts,
  schools,
  onFilterChange,
  onNavigate,
  onToggleKpi,
}) => {
  const [configOpen, setConfigOpen] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<SchoolSiteRecord | null>(null);
  const totals = computeStateTotals(zones);
  const visibleAlerts = filterVisibleAlerts(state.alerts, state.role).filter((a) => !a.acknowledged);

  const kpiValue = (id: string) => {
    switch (id) {
      case 'schools':
        return { v: totals.schools.toLocaleString('en-IN'), sub: `${totals.zonesCount} zones • ${totals.districts} districts` };
      case 'plants':
        return { v: totals.plants.toLocaleString('en-IN'), sub: `${totals.handoverPct}% handed over avg` };
      case 'capacity':
        return { v: `${totals.capacityMw.toFixed(1)} MWp`, sub: `${totals.capacityKw.toLocaleString('en-IN')} kWp total scope` };
      case 'progress':
        return { v: `${totals.overallPct}%`, sub: `${totals.delayed} delayed schools` };
      case 'online':
        return { v: totals.online.toLocaleString('en-IN'), sub: `${totals.commFailures} comm • ${totals.equipFailures} equip fault` };
      case 'alerts':
        return { v: visibleAlerts.length, sub: `${visibleAlerts.filter((a) => a.severity === 'Critical').length} critical` };
      default:
        return { v: '—', sub: '' };
    }
  };

  // Interactive drill-down breadcrumb State -> Zone -> District -> School -> Plant
  const activeZoneName = filters.zoneId === 'ALL' ? null : zones.find((z) => z.id === filters.zoneId)?.name;
  const activeDistName = filters.districtId === 'ALL' ? null : districts.find((d) => d.id === filters.districtId)?.name;

  const lifecycleStages = [
    { label: 'Survey', pct: totals.surveyPct, color: 'bg-sky-500', to: 'perf-survey' as ExecMisSectionView },
    { label: 'Material Delivery', pct: totals.deliveryPct, color: 'bg-indigo-500', to: 'perf-warehouse' as ExecMisSectionView },
    { label: 'Installation', pct: totals.installPct, color: 'bg-blue-500', to: 'perf-installation' as ExecMisSectionView },
    { label: 'Commissioning', pct: totals.commPct, color: 'bg-teal-500', to: 'perf-commissioning' as ExecMisSectionView },
    { label: 'Handover', pct: totals.handoverPct, color: 'bg-emerald-500', to: 'perf-handover' as ExecMisSectionView },
  ];

  return (
    <div className="space-y-4">
      {/* Drill-down Breadcrumb + KPI Customizer */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-xl px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-semibold mr-1">Drill-Down:</span>
          <button
            onClick={() => {
              onFilterChange({ zoneId: 'ALL', districtId: 'ALL', schoolCode: 'ALL' });
              onNavigate('exec-state');
            }}
            className={`px-2 py-0.5 rounded font-semibold ${!activeZoneName ? 'bg-emerald-600/25 text-emerald-300' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            State (TN + AP)
          </button>
          {activeZoneName && (
            <>
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <button
                onClick={() => {
                  onFilterChange({ districtId: 'ALL', schoolCode: 'ALL' });
                  onNavigate('exec-district');
                }}
                className={`px-2 py-0.5 rounded font-semibold ${!activeDistName ? 'bg-emerald-600/25 text-emerald-300' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                {activeZoneName}
              </button>
            </>
          )}
          {activeDistName && (
            <>
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <button
                onClick={() => onNavigate('exec-school')}
                className="px-2 py-0.5 rounded font-semibold bg-emerald-600/25 text-emerald-300"
              >
                {activeDistName}
              </button>
            </>
          )}
          {selectedPlant && (
            <>
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <span className="px-2 py-0.5 rounded font-semibold bg-cyan-500/20 text-cyan-200">{selectedPlant.plantId}</span>
            </>
          )}
        </div>
        <button
          onClick={() => setConfigOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Configure KPI Cards
        </button>
      </div>

      {configOpen && (
        <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300 font-semibold mr-2">Visible KPIs:</span>
          {state.kpiOrder.map((id) => {
            const checked = state.visibleKpis.includes(id);
            return (
              <button
                key={id}
                onClick={() => onToggleKpi(id)}
                className={`px-2.5 py-1 rounded-md border font-medium transition-colors ${
                  checked
                    ? 'bg-emerald-600/25 border-emerald-500/50 text-emerald-200'
                    : 'bg-slate-950 border-slate-700 text-slate-400'
                }`}
              >
                {checked ? '✓ ' : ''}{KPI_META[id]?.label || id}
              </button>
            );
          })}
        </div>
      )}

      {/* Configurable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {state.kpiOrder
          .filter((id) => state.visibleKpis.includes(id))
          .map((id) => {
            const meta = KPI_META[id];
            const data = kpiValue(id);
            return (
              <button
                key={id}
                onClick={() => onNavigate(meta.to)}
                className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{meta.label}</div>
                <div className={`text-2xl font-bold font-mono mt-1 ${meta.tone}`}>{data.v}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{data.sub}</div>
              </button>
            );
          })}
      </div>

      {/* State & Central Overview Panels */}
      {(view === 'exec-state' || view === 'exec-central') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" /> Project Lifecycle Completion
              </h3>
              <span className="text-[10px] text-slate-400">Click stage to drill in</span>
            </div>
            <div className="space-y-2.5">
              {lifecycleStages.map((s) => (
                <button
                  key={s.label}
                  onClick={() => onNavigate(s.to)}
                  className="w-full text-left group"
                >
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-200 group-hover:text-emerald-300 font-medium">{s.label}</span>
                    <span className="font-mono font-bold text-slate-100">{s.pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${s.color} transition-all`} style={{ width: `${s.pct}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" /> Zone Performance Drill-Down
              </h3>
              <span className="text-[10px] text-slate-400">Click bar to filter districts</span>
            </div>
            <div className="space-y-2.5">
              {zones.map((z) => {
                const avg = Math.round((z.surveyPct + z.installPct + z.commPct + z.handoverPct) / 4);
                return (
                  <button
                    key={z.id}
                    onClick={() => {
                      onFilterChange({ zoneId: z.id, districtId: 'ALL' });
                      onNavigate('exec-district');
                    }}
                    className="w-full p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-emerald-500/40 text-left transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{z.name}</span>
                      <span className="font-mono text-emerald-300 font-bold">{avg}% avg</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex justify-between">
                      <span>{z.schoolsCount.toLocaleString('en-IN')} schools • {(z.capacityKw / 1000).toFixed(1)} MWp</span>
                      <span className="text-rose-300">{z.delayedSchools} delayed</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 mt-2">
                      <div className="h-1.5 rounded bg-slate-800 overflow-hidden" title={`Survey ${z.surveyPct}%`}><div className="h-full bg-sky-400" style={{ width: `${z.surveyPct}%` }} /></div>
                      <div className="h-1.5 rounded bg-slate-800 overflow-hidden" title={`Install ${z.installPct}%`}><div className="h-full bg-blue-400" style={{ width: `${z.installPct}%` }} /></div>
                      <div className="h-1.5 rounded bg-slate-800 overflow-hidden" title={`Comm ${z.commPct}%`}><div className="h-full bg-teal-400" style={{ width: `${z.commPct}%` }} /></div>
                      <div className="h-1.5 rounded bg-slate-800 overflow-hidden" title={`Handover ${z.handoverPct}%`}><div className="h-full bg-emerald-400" style={{ width: `${z.handoverPct}%` }} /></div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-sky-400" /> Survey</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-400" /> Install</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-teal-400" /> Comm</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-400" /> Handover</span>
            </div>
          </div>
        </div>
      )}

      {/* Zone-wise Table */}
      {view === 'exec-zone' && (
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Zone</th>
                <th className="p-3">Regional Mgr</th>
                <th className="p-3">Districts</th>
                <th className="p-3">Schools</th>
                <th className="p-3">Capacity</th>
                <th className="p-3">Survey</th>
                <th className="p-3">Install</th>
                <th className="p-3">Comm</th>
                <th className="p-3">Handover</th>
                <th className="p-3">Delayed</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {zones.map((z) => (
                <tr key={z.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-white">{z.name}<div className="text-[10px] text-slate-400 font-normal">{z.code} • {z.state}</div></td>
                  <td className="p-3 text-slate-300">{z.regionalManager}</td>
                  <td className="p-3 font-mono text-slate-200">{z.districtsCount}</td>
                  <td className="p-3 font-mono text-slate-200">{z.schoolsCount.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-cyan-300">{(z.capacityKw / 1000).toFixed(1)} MWp</td>
                  <td className="p-3 font-mono text-sky-300">{z.surveyPct}%</td>
                  <td className="p-3 font-mono text-blue-300">{z.installPct}%</td>
                  <td className="p-3 font-mono text-teal-300">{z.commPct}%</td>
                  <td className="p-3 font-mono text-emerald-300">{z.handoverPct}%</td>
                  <td className="p-3 font-mono text-rose-300">{z.delayedSchools}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        onFilterChange({ zoneId: z.id, districtId: 'ALL' });
                        onNavigate('exec-district');
                      }}
                      className="px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold hover:bg-emerald-600/30"
                    >
                      Districts
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* District-wise Table */}
      {view === 'exec-district' && (
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">District-Wise Project Rollup ({districts.length} representative districts shown)</h3>
            <span className="text-[10px] text-slate-400">26 project districts total across 4 zones</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">District</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Manager</th>
                <th className="p-3">Schools</th>
                <th className="p-3">Plants</th>
                <th className="p-3">Capacity</th>
                <th className="p-3">Survey</th>
                <th className="p-3">Install</th>
                <th className="p-3">Comm</th>
                <th className="p-3">Handover</th>
                <th className="p-3">Delayed</th>
                <th className="p-3 text-right">Drill-Down</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {districts.map((d) => (
                <tr key={d.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-white">{d.name}<div className="text-[10px] text-slate-400 font-normal">{d.code}</div></td>
                  <td className="p-3 text-slate-300">{d.zoneName}</td>
                  <td className="p-3 text-slate-300">{d.districtManager}</td>
                  <td className="p-3 font-mono text-slate-200">{d.schoolsCount}</td>
                  <td className="p-3 font-mono text-slate-200">{d.plantsCount}</td>
                  <td className="p-3 font-mono text-cyan-300">{d.capacityKw.toLocaleString('en-IN')} kWp</td>
                  <td className="p-3 font-mono text-sky-300">{d.surveyPct}%</td>
                  <td className="p-3 font-mono text-blue-300">{d.installPct}%</td>
                  <td className="p-3 font-mono text-teal-300">{d.commPct}%</td>
                  <td className="p-3 font-mono text-emerald-300">{d.handoverPct}%</td>
                  <td className="p-3 font-mono text-rose-300">{d.delayedSchools}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        onFilterChange({ zoneId: d.zoneId, districtId: d.id });
                        onNavigate('exec-school');
                      }}
                      className="px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold hover:bg-emerald-600/30"
                    >
                      Schools
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* School & Solar Plant Drill-Down */}
      {view === 'exec-school' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">School-Wise Project Directory ({schools.length} matched)</h3>
              <span className="text-[10px] text-amber-300">Linked to School Master &amp; UDISE</span>
            </div>
            {schools.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No schools match the active global filters. Clear filters to view portfolio sites.</div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">School / UDISE</th>
                    <th className="p-3">District</th>
                    <th className="p-3">Plant / kWp</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Progress</th>
                    <th className="p-3">Delay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {schools.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedPlant(s)}
                      className={`cursor-pointer hover:bg-slate-800/50 ${selectedPlant?.id === s.id ? 'bg-emerald-950/30' : ''}`}
                    >
                      <td className="p-3 font-semibold text-white">
                        {s.schoolName}
                        <div className="text-[10px] font-mono text-slate-400 font-normal">{s.schoolCode} • {s.udiseCode}</div>
                      </td>
                      <td className="p-3 text-slate-300">{s.districtName}</td>
                      <td className="p-3 font-mono text-cyan-300">{s.plantId}<div className="text-[10px] text-slate-400">{s.capacityKw} kWp</div></td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${SITE_STATUS_STYLE[s.status].badge}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-100">{s.progressPct}%</td>
                      <td className="p-3 font-mono">{s.delayedDays > 0 ? <span className="text-rose-300">{s.delayedDays}d</span> : <span className="text-emerald-400">On time</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 h-fit space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" /> Solar Plant Detail Card
            </h4>
            {selectedPlant ? (
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="font-bold text-white">{selectedPlant.schoolName}</div>
                  <div className="text-[11px] font-mono text-emerald-300 mt-0.5">{selectedPlant.plantId} • {selectedPlant.capacityKw} kWp</div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedPlant.lat.toFixed(3)}, {selectedPlant.lng.toFixed(3)} • {selectedPlant.districtName}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Device Health</div>
                    <div className={`font-semibold mt-0.5 ${selectedPlant.deviceStatus === 'Online' ? 'text-emerald-300' : selectedPlant.deviceStatus === 'Comm Failure' ? 'text-amber-300' : selectedPlant.deviceStatus === 'Equipment Fault' ? 'text-rose-300' : 'text-slate-400'}`}>
                      {selectedPlant.deviceStatus}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Gen Today (Demo)</div>
                    <div className="font-mono font-bold text-cyan-300 mt-0.5">{selectedPlant.dailyKwhSim.toFixed(1)} kWh</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase text-slate-400 font-semibold">Traceability</div>
                  <div className="text-slate-300">Contractor: <span className="text-white">{selectedPlant.contractor}</span></div>
                  <div className="text-slate-300">Source Module: <span className="text-emerald-300">{selectedPlant.sourceModule}</span></div>
                  <div className="text-slate-300">Updated: <span className="font-mono text-slate-400">{selectedPlant.lastUpdated}</span></div>
                  {selectedPlant.delayReason && <div className="text-rose-300 pt-1">Delay Note: {selectedPlant.delayReason}</div>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[['Survey', selectedPlant.surveyDone], ['Material', selectedPlant.materialDelivered], ['Install', selectedPlant.installDone], ['Comm', selectedPlant.commissioned], ['Handover', selectedPlant.handedOver]].map(([lbl, done]) => (
                    <span key={String(lbl)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${done ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      <CheckCircle2 className="w-3 h-3" /> {lbl}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-700 rounded-lg">
                Select any school row to inspect its Solar Plant status, telemetry health, and source module traceability.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
