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
  const actualAreaPath = actualHist.length > 1
    ? `${actualPath} L ${x(actualHist.length - 1)} ${padT + plotH} L ${x(0)} ${padT + plotH} Z`
    : '';
  const fcSegment = ENERGY_TREND_SERIES.slice(ENERGY_TREND_SERIES.length - 2);
  const fcPath = fcSegment.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(ENERGY_TREND_SERIES.length - 2 + i)} ${y(p.actualMwh)}`).join(' ');

  return (
    <div className="space-y-4">
      {/* Governance Notice */}
      <div className="px-4 py-2.5 rounded-2xl lg-glass text-xs text-[#dfd7ce] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-[#d6e9f7] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">Analytics Governance:</strong> Estimated savings use the configurable tariff master (not reconciled actual utility bill credits). Performance Ratio &amp; loss breakdown calculate <strong className="text-[#d6e9f7]">only</strong> where irradiance sensors exist.
          </span>
        </div>
        <span className="font-mono font-semibold text-[#8ec5e8] whitespace-nowrap shrink-0">Plant {avgPlantAvail}% vs Comm {avgCommAvail}%</span>
      </div>

      {/* Generation Horizon Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Daily Generation</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">{(totalDailyKwh / 1000).toFixed(1)} MWh</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">{totalDailyKwh.toLocaleString('en-IN')} kWh/day</div>
        </div>
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Monthly Generation</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#d6e9f7] mt-1">{totalMonthlyMwh.toLocaleString('en-IN')} MWh</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Peak {(totalPeakKw / 1000).toFixed(1)} MWp</div>
        </div>
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Annual / Lifetime</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">{(totalAnnualMwh / 1000).toFixed(1)} GWh</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">Lifetime {(totalLifetimeMwh / 1000).toFixed(1)} GWh</div>
        </div>
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#b5a89c]">Yield &amp; CUF</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1 whitespace-nowrap">
            {avgYield} <span className="text-xs font-medium text-[#b5a89c]">kWh/kWp</span>
          </div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">CUF {avgCuf}% · PR {avgPr ? `${avgPr}%` : 'Sensor N/A'}</div>
        </div>
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#f6d48f] flex items-center justify-between">
            <span>Est. Cost Savings</span>
            <Zap className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">₹{totalEstSavingsLakh.toFixed(1)} L</div>
          <div className="text-[11px] text-[#f6d48f] mt-0.5">Est. @ ₹{config.tariffPerKwhInr}/kWh</div>
        </div>
        <div className="p-3.5 rounded-2xl lg-glass">
          <div className="text-xs font-medium text-[#8ec5e8] flex items-center justify-between">
            <span>Est. CO₂ Avoided</span>
            <Leaf className="w-3.5 h-3.5 text-[#8ec5e8] shrink-0" />
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">{totalCo2Tonnes.toLocaleString('en-IN')} t</div>
          <div className="text-[11px] text-[#b5a89c] mt-0.5">@ {config.emissionFactorKgPerKwh} kg CO₂/kWh</div>
        </div>
      </div>

      {/* Historical vs Forecast Generation Chart & Tariff/Emission Config */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 p-5 rounded-[26px] lg-glass space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#f6d48f]" /> Expected vs Actual Generation &amp; Peak Trend (MWh)
              </h3>
              <p className="text-xs text-[#dfd7ce] mt-0.5">Historical generation curve compared against baseline and projection.</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#b5a89c] font-semibold">— Expected</span>
              <span className="text-[#8ec5e8] font-semibold">— Historical Actual</span>
              <span className="text-[#f6d48f] font-semibold">- - Forecast</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[820px] h-auto">
              <defs>
                <linearGradient id="solarActualArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8ec5e8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0a0908" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0, 3000, 6000, 9000].map((v) => (
                <g key={v}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="rgba(154,141,129,0.20)" strokeWidth="1" strokeDasharray={v === 0 ? undefined : '3 3'} />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-[#b5a89c] text-[10px] font-mono">{v}</text>
                </g>
              ))}
              {ENERGY_TREND_SERIES.map((p, i) => (
                <text key={p.period} x={x(i)} y={H - 10} textAnchor="middle" className={`text-[9px] ${p.isForecast ? 'fill-[#f6d48f] font-bold' : 'fill-[#b5a89c]'}`}>
                  {p.period}
                </text>
              ))}
              {actualAreaPath && <path d={actualAreaPath} fill="url(#solarActualArea)" />}
              <path d={expectedPath} fill="none" stroke="rgba(205,232,246,0.55)" strokeWidth="2" />
              <path d={actualPath} fill="none" stroke="#8ec5e8" strokeWidth="2.8" />
              <path d={fcPath} fill="none" stroke="#f6d48f" strokeWidth="2.5" strokeDasharray="5 4" />
              {ENERGY_TREND_SERIES.map((p, i) => (
                <g key={p.period}>
                  {(p.isForecast || i === actualHist.length - 1) && (
                    <circle cx={x(i)} cy={y(p.actualMwh)} r="6.5" fill={p.isForecast ? '#f6d48f' : '#8ec5e8'} fillOpacity="0.28" />
                  )}
                  <circle cx={x(i)} cy={y(p.actualMwh)} r="3.5" fill={p.isForecast ? '#f6d48f' : '#8ec5e8'} stroke="#0a0908" strokeWidth="1.2">
                    <title>{p.period}: Actual/Fc {p.actualMwh} MWh | Expected {p.expectedMwh} MWh | Peak {p.peakKw} kW | CUF {p.cufPct}%</title>
                  </circle>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Configurable Tariff & Emission Factor Master */}
        <div className="p-5 rounded-[26px] lg-glass space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#f6d48f]" /> Tariff &amp; Emission Factor Master
          </h3>
          <p className="text-xs text-[#dfd7ce] leading-relaxed">
            Adjust tariff and grid emission factor to recalculate <strong className="text-white">Estimated Savings</strong> and carbon avoidance immediately.
          </p>
          <label className="block space-y-1.5">
            <span className="text-white/85 font-medium flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-[#f6d48f]" /> Electricity Tariff (₹ / kWh)</span>
            <input
              type="number"
              step="0.1"
              value={tariffInput}
              onChange={(e) => setTariffInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 focus:border-[#f6d48f] text-white font-mono"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-white/85 font-medium flex items-center gap-1.5"><Leaf className="w-3.5 h-3.5 text-[#8ec5e8]" /> Grid Emission Factor (kg CO₂ / kWh)</span>
            <input
              type="number"
              step="0.001"
              value={emissionInput}
              onChange={(e) => setEmissionInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 focus:border-[#f6d48f] text-white font-mono"
            />
          </label>
          <button
            onClick={handleSaveMaster}
            className="w-full py-2.5 rounded-xl lg-primary-btn font-semibold whitespace-nowrap"
          >
            Apply Tariff &amp; Emission Master
          </button>
          <div className="text-[11px] text-[#b5a89c] pt-2 border-t border-[#a39589]/25">
            Active: {config.tariffLabel} · Updated by {config.updatedBy}
          </div>
        </div>
      </div>

      {/* Zone / District / School Comparison & Sensor-Gated PR + Loss Analysis */}
      <div className="rounded-[26px] lg-glass overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-[#f6d48f] shrink-0" />
            <h3 className="text-sm font-bold text-white">Performance Comparison &amp; Sensor-Gated Energy Loss Analysis</h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['zone', 'district', 'school'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-2.5 py-1 rounded-lg font-medium border capitalize transition-colors whitespace-nowrap ${
                  granularity === g ? 'lg-primary-btn border-transparent' : 'lg-tile text-[#dfd7ce] hover:text-white'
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white hover:bg-white/25 font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>
        </div>

        {granularity === 'zone' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
            <tbody className="divide-y divide-[#a39589]/15">
              {zoneMetrics.map((m) => (
                <tr key={m.zoneId} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{m.zoneName}<div className="text-[11px] text-[#b5a89c] font-mono font-normal">{m.capacityKw.toLocaleString('en-IN')} kWp</div></td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{m.monthlyMwh} <span className="text-[#b5a89c]">/ {m.expectedMonthlyMwh}</span></td>
                  <td className="p-3 font-mono tabular-nums text-white/90 whitespace-nowrap">{m.specificYieldKwhPerKwp} kWh/kWp <span className="text-[#b5a89c]">({m.cufPct}%)</span></td>
                  <td className="p-3 font-mono tabular-nums whitespace-nowrap">
                    <span className="text-[#8ec5e8]">{m.solarPlantAvailabilityPct}% plant</span>
                    <span className="text-[#8b8178]"> · </span>
                    <span className="text-[#d6e9f7]">{m.deviceCommAvailabilityPct}% comm</span>
                  </td>
                  <td className="p-3">
                    {m.performanceRatioPct !== null ? (
                      <span className="font-mono tabular-nums text-white whitespace-nowrap">
                        PR {m.performanceRatioPct}% <span className="text-[#b5a89c]">(Loss {m.soilingAndThermalLossPct}%)</span>
                      </span>
                    ) : (
                      <span className="text-[#f6d48f] text-[11px] font-medium whitespace-nowrap">
                        Unavailable — Irradiance Sensor Missing
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-mono tabular-nums text-white whitespace-nowrap">₹{(m.estimatedSavingsInr / 100000).toFixed(2)} L <span className="text-[11px] text-[#f6d48f]">(Est.)</span></td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">{m.estimatedCo2Tonnes} t</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {granularity === 'district' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">District</th><th className="p-3">Zone</th><th className="p-3">Capacity kWp</th><th className="p-3">Est. Monthly Gen</th><th className="p-3">Est. Tariff Savings</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {districts.map((d) => {
                const estMwh = Math.round(d.capacityKw * 0.125);
                const estInrL = (estMwh * 1000 * config.tariffPerKwhInr) / 100000;
                return (
                  <tr key={d.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-white">{d.name}</td>
                    <td className="p-3 text-[#dfd7ce]">{d.zoneName}</td>
                    <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{d.capacityKw.toLocaleString('en-IN')} kW</td>
                    <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">{estMwh} MWh</td>
                    <td className="p-3 font-mono tabular-nums text-white whitespace-nowrap">₹{estInrL.toFixed(2)} L <span className="text-[11px] text-[#f6d48f]">(Est.)</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {granularity === 'school' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
              <tr><th className="p-3">School / Plant</th><th className="p-3">District</th><th className="p-3">Capacity</th><th className="p-3">Daily Yield (Sim)</th><th className="p-3">Device Comm Status</th><th className="p-3">Est. Daily Savings</th></tr>
            </thead>
            <tbody className="divide-y divide-[#a39589]/15">
              {schools.map((s) => (
                <tr key={s.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{s.schoolName}<div className="text-[11px] text-[#b5a89c] font-mono font-normal">{s.plantId}</div></td>
                  <td className="p-3 text-[#dfd7ce]">{s.districtName}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{s.capacityKw} kW</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8] whitespace-nowrap">{s.dailyKwhSim > 0 ? `${s.dailyKwhSim} kWh` : '—'}</td>
                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                      s.deviceStatus === 'Online' ? 'text-[#8ec5e8]'
                      : s.deviceStatus === 'Comm Failure' ? 'text-[#f6d48f]'
                      : s.deviceStatus === 'Equipment Fault' ? 'text-[#e86a38]'
                      : 'text-[#dfd7ce]'
                    }`}>
                      <Activity className="w-3 h-3 shrink-0" />{s.deviceStatus}
                    </span>
                  </td>
                  <td className="p-3 font-mono tabular-nums text-white whitespace-nowrap">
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
