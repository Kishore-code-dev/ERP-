import React, { useState } from 'react';
import {
  Activity,
  Download,
  Info,
  Leaf,
  Settings,
  Sun,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { DistrictRollup, SchoolSiteRecord, ZoneRollup } from '../types';
import { exportMisCsv } from '../logic';
import { ENERGY_TREND_SERIES, buildZoneEnergyMetrics } from '../analyticsLogic';
import { TariffAndEmissionConfig } from '../analyticsTypes';

interface Props {
  zones: ZoneRollup[];
  districts: DistrictRollup[];
  schools: SchoolSiteRecord[];
  config: TariffAndEmissionConfig;
  actorName: string;
  onUpdateConfig: (next: TariffAndEmissionConfig) => void;
  onRecordExport: (name: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const AdvSolarEnergyView: React.FC<Props> = ({
  zones,
  districts,
  schools,
  config,
  actorName,
  onUpdateConfig,
  onRecordExport,
  onNotify,
}) => {
  const [granularity, setGranularity] = useState<'zone' | 'district' | 'school'>('zone');
  const [tariffInput, setTariffInput] = useState(String(config.tariffPerKwhInr));
  const [emissionInput, setEmissionInput] = useState(String(config.emissionFactorKgPerKwh));

  const zoneMetrics = buildZoneEnergyMetrics(
    zones.map((z) => z.id),
    config
  );

  const totalDailyKwh = zoneMetrics.reduce((s, m) => s + m.dailyKwh, 0);
  const totalMonthlyMwh = zoneMetrics.reduce((s, m) => s + m.monthlyMwh, 0);
  const totalAnnualMwh = zoneMetrics.reduce((s, m) => s + m.annualMwh, 0);
  const totalLifetimeMwh = zoneMetrics.reduce((s, m) => s + m.lifetimeMwh, 0);
  const totalPeakKw = zoneMetrics.reduce((s, m) => s + m.peakKw, 0);
  const totalCapacityKw = zoneMetrics.reduce((s, m) => s + m.capacityKw, 0);
  const totalEstSavingsLakh = zoneMetrics.reduce((s, m) => s + m.estimatedSavingsInr, 0) / 100000;
  const totalCo2Tonnes = zoneMetrics.reduce((s, m) => s + m.estimatedCo2Tonnes, 0);

  const avgPlantAvail = zoneMetrics.length
    ? (zoneMetrics.reduce((s, m) => s + m.solarPlantAvailabilityPct, 0) / zoneMetrics.length).toFixed(1)
    : '0.0';
  const avgCommAvail = zoneMetrics.length
    ? (zoneMetrics.reduce((s, m) => s + m.deviceCommAvailabilityPct, 0) / zoneMetrics.length).toFixed(1)
    : '0.0';
  const avgCuf = zoneMetrics.length
    ? (zoneMetrics.reduce((s, m) => s + m.cufPct, 0) / zoneMetrics.length).toFixed(1)
    : '0.0';
  const avgYield = totalCapacityKw
    ? Math.round(((totalMonthlyMwh * 1000) / totalCapacityKw) * 10) / 10
    : 0;

  const sensorCapableZones = zoneMetrics.filter((z) => z.performanceRatioPct !== null);
  const avgPr = sensorCapableZones.length
    ? (
        sensorCapableZones.reduce((s, z) => s + (z.performanceRatioPct || 0), 0) /
        sensorCapableZones.length
      ).toFixed(1)
    : null;

  const handleSaveMaster = () => {
    const tVal = parseFloat(tariffInput);
    const eVal = parseFloat(emissionInput);
    if (isNaN(tVal) || tVal <= 0 || tVal > 30) {
      onNotify('Enter a valid Electricity Tariff between ₹0.1 and ₹30.0 / kWh.', 'err');
      return;
    }
    if (isNaN(eVal) || eVal <= 0 || eVal > 2) {
      onNotify('Enter a valid Emission Factor between 0.01 and 2.0 kg CO₂/kWh.', 'err');
      return;
    }
    onUpdateConfig({
      ...config,
      tariffPerKwhInr: Math.round(tVal * 100) / 100,
      emissionFactorKgPerKwh: Math.round(eVal * 1000) / 1000,
      updatedBy: actorName,
    });
    onNotify(`Updated Tariff (₹${tVal.toFixed(2)}/kWh) & Emission Factor (${eVal.toFixed(3)} kg CO₂/kWh).`, 'ok');
  };

  // SVG Expected vs Actual Generation Chart
  const W = 700;
  const H = 220;
  const padL = 48;
  const padR = 38;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = 11000;
  const x = (i: number) => padL + (i / (ENERGY_TREND_SERIES.length - 1)) * plotW;
  const y = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const expectedPath = ENERGY_TREND_SERIES.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.expectedMwh)}`).join(' ');
  const actualHist = ENERGY_TREND_SERIES.filter((p) => !p.isForecast);
  const actualPath = actualHist.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.actualMwh)}`).join(' ');
  const fcSegment = ENERGY_TREND_SERIES.slice(ENERGY_TREND_SERIES.length - 2);
  const fcPath = fcSegment.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(ENERGY_TREND_SERIES.length - 2 + i)} ${y(p.actualMwh)}`).join(' ');

  return (
    <div className="space-y-4">
      {/* Governance Notice */}
      <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Analytics Governance:</strong> Estimated cost savings use the configurable tariff master (not reconciled actual utility bill credits). Performance Ratio &amp; loss breakdown calculate <strong>only</strong> where irradiance sensors exist.
          </span>
        </div>
        <span className="font-semibold text-cyan-300 whitespace-nowrap">Plant Availability ({avgPlantAvail}%) ≠ Comm Availability ({avgCommAvail}%)</span>
      </div>

      {/* Generation Horizon Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Daily Generation</div>
          <div className="text-xl font-bold font-mono text-white mt-1">{(totalDailyKwh / 1000).toFixed(1)} MWh</div>
          <div className="text-[10px] text-slate-400">{totalDailyKwh.toLocaleString('en-IN')} kWh/day</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Monthly Generation</div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-1">{totalMonthlyMwh.toLocaleString('en-IN')} MWh</div>
          <div className="text-[10px] text-slate-400">Peak {(totalPeakKw / 1000).toFixed(1)} MWp</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Annual / Lifetime</div>
          <div className="text-xl font-bold font-mono text-cyan-300 mt-1">{(totalAnnualMwh / 1000).toFixed(1)} GWh</div>
          <div className="text-[10px] text-slate-400">Lifetime {(totalLifetimeMwh / 1000).toFixed(1)} GWh</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Yield &amp; CUF</div>
          <div className="text-xl font-bold font-mono text-sky-300 mt-1">{avgYield} kWh/kWp</div>
          <div className="text-[10px] text-slate-400">CUF: {avgCuf}% • PR: {avgPr ? `${avgPr}%` : 'Sensor N/A'}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30">
          <div className="text-[10px] font-bold uppercase text-emerald-300">Est. Cost Savings</div>
          <div className="text-xl font-bold font-mono text-white mt-1">₹{totalEstSavingsLakh.toFixed(1)} L</div>
          <div className="text-[10px] text-amber-300">Estimated @ ₹{config.tariffPerKwhInr}/kWh</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-teal-500/30">
          <div className="text-[10px] font-bold uppercase text-teal-300">Est. CO₂ Avoided</div>
          <div className="text-xl font-bold font-mono text-white mt-1">{totalCo2Tonnes.toLocaleString('en-IN')} t</div>
          <div className="text-[10px] text-slate-400">@ {config.emissionFactorKgPerKwh} kg CO₂/kWh</div>
        </div>
      </div>

      {/* Historical vs Forecast Generation Chart & Tariff/Emission Config */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Expected vs Actual Generation &amp; Peak Trend (MWh)
              </h3>
              <p className="text-[11px] text-slate-400">Historical generation (solid emerald) visually distinguished from forecast projection (dashed amber).</p>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="text-sky-300 font-semibold">— Expected</span>
              <span className="text-emerald-300 font-semibold">— Historical Actual</span>
              <span className="text-amber-300 font-semibold">- - Forecast</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[820px] h-auto">
              {[0, 3000, 6000, 9000].map((v) => (
                <g key={v}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">{v}</text>
                </g>
              ))}
              {ENERGY_TREND_SERIES.map((p, i) => (
                <text key={p.period} x={x(i)} y={H - 10} textAnchor="middle" className={`text-[9px] ${p.isForecast ? 'fill-amber-300 font-bold' : 'fill-slate-400'}`}>
                  {p.period}
                </text>
              ))}
              <path d={expectedPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
              <path d={actualPath} fill="none" stroke="#34d399" strokeWidth="3" />
              <path d={fcPath} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 4" />
              {ENERGY_TREND_SERIES.map((p, i) => (
                <circle key={p.period} cx={x(i)} cy={y(p.actualMwh)} r="3.5" fill={p.isForecast ? '#fbbf24' : '#34d399'}>
                  <title>{p.period}: Actual/Fc {p.actualMwh} MWh | Expected {p.expectedMwh} MWh | Peak {p.peakKw} kW | CUF {p.cufPct}%</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        {/* Configurable Tariff & Emission Factor Master */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-emerald-400" /> Tariff &amp; Emission Factor Master
          </h3>
          <p className="text-[11px] text-slate-400">
            Adjust tariff and grid emission factor to recalculate <strong>Estimated Savings</strong> and carbon avoidance immediately.
          </p>
          <label className="block space-y-1">
            <span className="text-slate-300 font-semibold flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-300" /> Electricity Tariff (₹ / kWh)</span>
            <input
              type="number"
              step="0.1"
              value={tariffInput}
              onChange={(e) => setTariffInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-300 font-semibold flex items-center gap-1"><Leaf className="w-3.5 h-3.5 text-emerald-300" /> Grid Emission Factor (kg CO₂ / kWh)</span>
            <input
              type="number"
              step="0.001"
              value={emissionInput}
              onChange={(e) => setEmissionInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
            />
          </label>
          <button
            onClick={handleSaveMaster}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
          >
            Apply Tariff &amp; Emission Master
          </button>
          <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
            Active: {config.tariffLabel} • Updated by {config.updatedBy}
          </div>
        </div>
      </div>

      {/* Zone / District / School Comparison & Sensor-Gated PR + Loss Analysis */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Performance Comparison &amp; Sensor-Gated Energy Loss Analysis</h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['zone', 'district', 'school'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-2.5 py-1 rounded-md font-semibold border capitalize ${
                  granularity === g ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-950 text-slate-300 border-slate-700'
                }`}
              >
                {g}-wise
              </button>
            ))}
            <button
              onClick={() => {
                exportMisCsv(
                  'enil-solar-energy-analytics.csv',
                  ['Zone', 'Monthly MWh', 'Specific Yield', 'CUF %', 'Plant Avail %', 'Comm Avail %', 'PR %', 'Est Savings INR'],
                  zoneMetrics.map((m) => [m.zoneName, m.monthlyMwh, m.specificYieldKwhPerKwp, m.cufPct, m.solarPlantAvailabilityPct, m.deviceCommAvailabilityPct, m.performanceRatioPct ?? 'N/A (No Sensor)', m.estimatedSavingsInr])
                );
                onRecordExport('Solar Energy Performance Analytics', 'CSV', zoneMetrics.length);
                onNotify('Exported Solar Energy Analytics CSV.', 'ok');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold"
            >
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>
        </div>

        {granularity === 'zone' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Zone</th>
                <th className="p-3">Actual vs Exp (MWh)</th>
                <th className="p-3">Specific Yield / CUF</th>
                <th className="p-3">Plant Avail vs Comm Avail</th>
                <th className="p-3">Perf. Ratio &amp; Losses</th>
                <th className="p-3">Est. Savings (Month)</th>
                <th className="p-3">CO₂ Avoided</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {zoneMetrics.map((m) => (
                <tr key={m.zoneId}>
                  <td className="p-3 font-semibold text-white">{m.zoneName}<div className="text-[10px] text-slate-400 font-mono">{m.capacityKw.toLocaleString('en-IN')} kWp</div></td>
                  <td className="p-3 font-mono text-emerald-300">{m.monthlyMwh} <span className="text-slate-500">/ {m.expectedMonthlyMwh}</span></td>
                  <td className="p-3 font-mono text-sky-300">{m.specificYieldKwhPerKwp} kWh/kWp <span className="text-slate-400">({m.cufPct}%)</span></td>
                  <td className="p-3 font-mono">
                    <span className="text-emerald-300">{m.solarPlantAvailabilityPct}% plant</span>
                    <span className="text-slate-500"> • </span>
                    <span className="text-amber-300">{m.deviceCommAvailabilityPct}% comm</span>
                  </td>
                  <td className="p-3">
                    {m.performanceRatioPct !== null ? (
                      <span className="font-mono text-cyan-300">
                        PR {m.performanceRatioPct}% <span className="text-slate-400">(Loss {m.soilingAndThermalLossPct}%)</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-semibold">
                        Unavailable — Irradiance Sensor Missing
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-mono text-white">₹{(m.estimatedSavingsInr / 100000).toFixed(2)} L <span className="text-[10px] text-amber-300">(Est.)</span></td>
                  <td className="p-3 font-mono text-teal-300">{m.estimatedCo2Tonnes} t</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {granularity === 'district' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">District</th><th className="p-3">Zone</th><th className="p-3">Capacity kWp</th><th className="p-3">Est. Monthly Gen</th><th className="p-3">Est. Tariff Savings</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {districts.map((d) => {
                const estMwh = Math.round(d.capacityKw * 0.125);
                const estInrL = (estMwh * 1000 * config.tariffPerKwhInr) / 100000;
                return (
                  <tr key={d.id}>
                    <td className="p-3 font-semibold text-white">{d.name}</td>
                    <td className="p-3 text-slate-300">{d.zoneName}</td>
                    <td className="p-3 font-mono text-cyan-300">{d.capacityKw.toLocaleString('en-IN')} kW</td>
                    <td className="p-3 font-mono text-emerald-300">{estMwh} MWh</td>
                    <td className="p-3 font-mono text-white">₹{estInrL.toFixed(2)} L <span className="text-[10px] text-amber-300">(Est.)</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {granularity === 'school' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">School / Plant</th><th className="p-3">District</th><th className="p-3">Capacity</th><th className="p-3">Daily Yield (Sim)</th><th className="p-3">Device Comm Status</th><th className="p-3">Est. Daily Savings</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {schools.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-semibold text-white">{s.schoolName}<div className="text-[10px] text-slate-400 font-mono">{s.plantId}</div></td>
                  <td className="p-3 text-slate-300">{s.districtName}</td>
                  <td className="p-3 font-mono text-cyan-300">{s.capacityKw} kW</td>
                  <td className="p-3 font-mono text-emerald-300">{s.dailyKwhSim > 0 ? `${s.dailyKwhSim} kWh` : '—'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      s.deviceStatus === 'Online' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : s.deviceStatus === 'Comm Failure' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : s.deviceStatus === 'Equipment Fault' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      <Activity className="w-2.5 h-2.5 inline mr-1" />{s.deviceStatus}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-white">
                    {s.dailyKwhSim > 0 ? `₹${Math.round(s.dailyKwhSim * config.tariffPerKwhInr)} (Est.)` : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
