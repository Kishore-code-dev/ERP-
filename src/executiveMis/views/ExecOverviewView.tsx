import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Layers,
  MapPin,
  Radio,
  SlidersHorizontal,
  Users,
  Zap,
} from 'lucide-react';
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
  plants: { label: 'Solar Plants', to: 'solar-live', tone: 'text-[#d6e9f7]' },
  capacity: { label: 'Total Capacity', to: 'exec-central', tone: 'text-[#f6d48f]' },
  progress: { label: 'Overall Progress', to: 'perf-lifecycle', tone: 'text-[#8ec5e8]' },
  online: { label: 'Online Devices', to: 'solar-devices', tone: 'text-[#8ec5e8]' },
  alerts: { label: 'Open Executive Alerts', to: 'alert-center', tone: 'text-[#e86a38]' },
};

const MONTHLY_SOLAR_OUTPUT = [
  { month: 'Jan', mwh: 2240, avail: 94.2 },
  { month: 'Feb', mwh: 2480, avail: 95.1 },
  { month: 'Mar', mwh: 2790, avail: 96.4 },
  { month: 'Apr', mwh: 2940, avail: 96.8 },
  { month: 'May', mwh: 2860, avail: 95.7 },
  { month: 'Jun', mwh: 2510, avail: 94.8 },
  { month: 'Jul', mwh: 2430, avail: 93.9 },
  { month: 'Aug', mwh: 2620, avail: 95.4 },
  { month: 'Sep', mwh: 2840, avail: 96.2 },
  { month: 'Oct', mwh: 2990, avail: 96.9 },
  { month: 'Nov', mwh: 2710, avail: 95.8 },
  { month: 'Dec', mwh: 2890, avail: 96.3 },
];

type WeatherGlyphKind = 'sun' | 'cloud' | 'dual-cloud' | 'storm' | 'rain';

const DAY_FORECASTS: {
  day: string;
  tag: string;
  headline: string;
  summary: string;
  windKmh: number;
  cloudRiskPct: number;
  wavePath: string;
  areaPath: string;
  hourly: { time: string; tempC: number; irradiance: string; glyph: WeatherGlyphKind }[];
}[] = [
  {
    day: 'Sunday',
    tag: 'High Clear Irradiance · TN + AP Grid',
    headline: 'Bright Morning Solar Surge',
    summary: 'High-altitude clear skies sustain 94% DC inverter efficiency across Northern & Central school clusters.',
    windKmh: 12,
    cloudRiskPct: 14,
    wavePath: 'M -8 158 C 75 152, 130 98, 225 96 C 320 94, 375 128, 465 110 C 555 92, 625 56, 715 72 C 770 82, 815 118, 845 122',
    areaPath: 'M -8 158 C 75 152, 130 98, 225 96 C 320 94, 375 128, 465 110 C 555 92, 625 56, 715 72 C 770 82, 815 118, 845 122 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 27, irradiance: '480 W/m²', glyph: 'sun' },
      { time: '10h', tempC: 30, irradiance: '760 W/m²', glyph: 'sun' },
      { time: '12h', tempC: 33, irradiance: '920 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 32, irradiance: '845 W/m²', glyph: 'dual-cloud' },
      { time: '16h', tempC: 29, irradiance: '590 W/m²', glyph: 'cloud' },
      { time: '18h', tempC: 26, irradiance: '190 W/m²', glyph: 'cloud' },
    ],
  },
  {
    day: 'Monday',
    tag: 'Coastal Breeze · East Corridor',
    headline: 'Partly Cloudy with Stable Output',
    summary: 'Coastal thermal winds cool roof-mounted arrays across Chennai & Nellore, preventing thermal derating.',
    windKmh: 16,
    cloudRiskPct: 24,
    wavePath: 'M -8 166 C 85 138, 145 116, 235 124 C 330 132, 390 78, 485 84 C 575 90, 635 128, 725 104 C 780 90, 815 108, 845 114',
    areaPath: 'M -8 166 C 85 138, 145 116, 235 124 C 330 132, 390 78, 485 84 C 575 90, 635 128, 725 104 C 780 90, 815 108, 845 114 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 26, irradiance: '430 W/m²', glyph: 'dual-cloud' },
      { time: '10h', tempC: 29, irradiance: '710 W/m²', glyph: 'sun' },
      { time: '12h', tempC: 31, irradiance: '860 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 30, irradiance: '790 W/m²', glyph: 'cloud' },
      { time: '16h', tempC: 28, irradiance: '520 W/m²', glyph: 'dual-cloud' },
      { time: '18h', tempC: 25, irradiance: '160 W/m²', glyph: 'cloud' },
    ],
  },
  {
    day: 'Tuesday',
    tag: 'Peak Grid Load · 9,500 Schools',
    headline: 'Gusty Trade Winds & High Yield',
    summary: 'Rapid cloud clearing through midday lifts net-metered feed-in across Western & Southern zones.',
    windKmh: 21,
    cloudRiskPct: 28,
    wavePath: 'M -8 152 C 70 112, 140 84, 230 106 C 325 128, 395 148, 480 96 C 565 44, 645 64, 730 92 C 785 110, 815 96, 845 88',
    areaPath: 'M -8 152 C 70 112, 140 84, 230 106 C 325 128, 395 148, 480 96 C 565 44, 645 64, 730 92 C 785 110, 815 96, 845 88 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 25, irradiance: '450 W/m²', glyph: 'cloud' },
      { time: '10h', tempC: 28, irradiance: '690 W/m²', glyph: 'dual-cloud' },
      { time: '12h', tempC: 32, irradiance: '895 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 31, irradiance: '820 W/m²', glyph: 'sun' },
      { time: '16h', tempC: 28, irradiance: '540 W/m²', glyph: 'dual-cloud' },
      { time: '18h', tempC: 24, irradiance: '150 W/m²', glyph: 'rain' },
    ],
  },
  {
    day: 'Wednesday',
    tag: 'Live Telemetry Window · Central TN',
    headline: 'Scattered Storms & Grid Balance',
    summary: 'Monsoon squall cells cross coastal districts mid-afternoon; automatic string protection & field crews are staged.',
    windKmh: 19,
    cloudRiskPct: 40,
    wavePath: 'M -8 172 C 72 164, 128 88, 224 102 C 318 116, 376 154, 468 92 C 560 30, 632 58, 718 114 C 772 148, 814 102, 845 94',
    areaPath: 'M -8 172 C 72 164, 128 88, 224 102 C 318 116, 376 154, 468 92 C 560 30, 632 58, 718 114 C 772 148, 814 102, 845 94 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 26, irradiance: '410 W/m²', glyph: 'dual-cloud' },
      { time: '10h', tempC: 29, irradiance: '735 W/m²', glyph: 'sun' },
      { time: '12h', tempC: 31, irradiance: '880 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 27, irradiance: '490 W/m²', glyph: 'storm' },
      { time: '16h', tempC: 25, irradiance: '320 W/m²', glyph: 'rain' },
      { time: '18h', tempC: 24, irradiance: '130 W/m²', glyph: 'cloud' },
    ],
  },
  {
    day: 'Thursday',
    tag: 'Post-Front Recovery · Statewide',
    headline: 'Crisp Post-Rain Array Efficiency',
    summary: 'Natural rainfall washed module glass across 26 districts, boosting morning irradiance conversion by +4.6%.',
    windKmh: 14,
    cloudRiskPct: 18,
    wavePath: 'M -8 164 C 82 146, 148 112, 240 88 C 332 64, 398 92, 488 76 C 578 60, 646 98, 734 86 C 788 78, 816 94, 845 102',
    areaPath: 'M -8 164 C 82 146, 148 112, 240 88 C 332 64, 398 92, 488 76 C 578 60, 646 98, 734 86 C 788 78, 816 94, 845 102 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 25, irradiance: '510 W/m²', glyph: 'sun' },
      { time: '10h', tempC: 28, irradiance: '790 W/m²', glyph: 'sun' },
      { time: '12h', tempC: 31, irradiance: '940 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 30, irradiance: '860 W/m²', glyph: 'dual-cloud' },
      { time: '16h', tempC: 28, irradiance: '610 W/m²', glyph: 'sun' },
      { time: '18h', tempC: 25, irradiance: '185 W/m²', glyph: 'cloud' },
    ],
  },
  {
    day: 'Friday',
    tag: 'Peak Capacity Forecast · All Zones',
    headline: 'Sustained Clear Sky Window',
    summary: 'Favorable irradiance profile supports full Block 07 commissioning and uninterrupted school load coverage.',
    windKmh: 11,
    cloudRiskPct: 10,
    wavePath: 'M -8 156 C 78 134, 145 78, 238 74 C 330 70, 392 104, 484 78 C 576 52, 644 46, 732 68 C 786 82, 816 106, 845 112',
    areaPath: 'M -8 156 C 78 134, 145 78, 238 74 C 330 70, 392 104, 484 78 C 576 52, 644 46, 732 68 C 786 82, 816 106, 845 112 L 845 230 L -8 230 Z',
    hourly: [
      { time: '08h', tempC: 27, irradiance: '520 W/m²', glyph: 'sun' },
      { time: '10h', tempC: 30, irradiance: '810 W/m²', glyph: 'sun' },
      { time: '12h', tempC: 33, irradiance: '960 W/m²', glyph: 'sun' },
      { time: '14h', tempC: 32, irradiance: '890 W/m²', glyph: 'sun' },
      { time: '16h', tempC: 29, irradiance: '640 W/m²', glyph: 'dual-cloud' },
      { time: '18h', tempC: 26, irradiance: '210 W/m²', glyph: 'cloud' },
    ],
  },
];

const CORRIDOR_BLOCKS = [
  {
    id: 'blk-03',
    label: 'Block 03 · North Cluster',
    zone: 'Zone 1 North',
    schoolsReady: 42,
    yieldKw: '382 kWp active',
  },
  {
    id: 'blk-05',
    label: 'Block 05 · Western Plateau',
    zone: 'Zone 2 West + AP',
    schoolsReady: 31,
    yieldKw: '295 kWp active',
  },
  {
    id: 'blk-07',
    label: 'Block 07 · Commissioning Ready',
    zone: 'Zone 4 Central Corridor',
    schoolsReady: 28,
    yieldKw: '264 kWp staged',
  },
];

const ZONE_WEATHER_CONDITIONS: Record<string, { sky: string; tempC: number; glyph: WeatherGlyphKind }> = {
  'z-chennai': { sky: 'Coastal Clouds', tempC: 29, glyph: 'dual-cloud' },
  'z-madurai': { sky: 'Peak Solar', tempC: 33, glyph: 'sun' },
  'z-coimbatore': { sky: 'Breezy Clear', tempC: 28, glyph: 'cloud' },
  'z-vizag': { sky: 'Light Showers', tempC: 27, glyph: 'rain' },
};

// Crisp white Aurora Weather SVG vector glyphs
const WeatherGlyph: React.FC<{ kind: WeatherGlyphKind; className?: string }> = ({ kind, className = 'w-6 h-6' }) => {
  switch (kind) {
    case 'sun':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      );
    case 'dual-cloud':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 19h8.5a3.5 3.5 0 0 0 .4-6.98A4.8 4.8 0 0 0 7.6 10.5a3.8 3.8 0 0 0 .4 8.5Z" />
          <path d="M14.5 9.2a3.3 3.3 0 0 1 6 1.6" />
        </svg>
      );
    case 'storm':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6.5 16H17a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.6-1.2A3.7 3.7 0 0 0 6.5 16Z" />
          <path d="m12.8 13-2.3 4h3l-1.8 4" />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6.5 15.5H17a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.6-1.2A3.7 3.7 0 0 0 6.5 15.5Z" />
          <path d="M9 18.5l-.8 2M13 18.5l-.8 2M17 18.5l-.8 2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6.5 18H17a3.8 3.8 0 0 0 .4-7.58A5 5 0 0 0 7.7 8.8 4 4 0 0 0 6.5 18Z" />
        </svg>
      );
  }
};

// 34-tick radial semicircle SVG gauge (Field Green & Pastel Ice Blue over Taupe ticks)
const RadialAvailabilityGauge: React.FC<{ valuePct: number }> = ({ valuePct }) => {
  const ticks = 34;
  const filledTicks = Math.round((Math.min(100, Math.max(0, valuePct)) / 100) * ticks);
  const cx = 92;
  const cy = 86;
  const innerR = 54;
  const outerR = 68;

  return (
    <svg viewBox="0 0 184 98" className="w-full max-w-[175px] h-auto mx-auto overflow-visible">
      {Array.from({ length: ticks }).map((_, idx) => {
        const angle = Math.PI + (idx / (ticks - 1)) * Math.PI;
        const x1 = cx + innerR * Math.cos(angle);
        const y1 = cy + innerR * Math.sin(angle);
        const x2 = cx + outerR * Math.cos(angle);
        const y2 = cy + outerR * Math.sin(angle);
        const active = idx < filledTicks;
        const tickStroke = active
          ? idx > ticks * 0.72
            ? '#f6d48f'
            : '#8ec5e8'
          : 'rgba(154,141,129,0.28)';
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={tickStroke}
            strokeWidth={active ? 2.4 : 1.7}
            strokeLinecap="round"
          />
        );
      })}
      <text
        x={cx}
        y={cy - 12}
        textAnchor="middle"
        className="fill-white text-[20px] font-bold font-mono tabular-nums"
      >
        {valuePct.toFixed(1)}%
      </text>
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        className="fill-[#d6e9f7] text-[10px]"
      >
        Uptime Score
      </text>
    </svg>
  );
};

// Concentric 270-degree zone capacity rings SVG (Field Green, Sand Yellow, Copper)
const ConcentricCapacityRings: React.FC<{ zones: ZoneRollup[]; totalMw: number }> = ({ zones, totalMw }) => {
  const size = 156;
  const cx = size / 2;
  const cy = size / 2;
  const radii = [64, 49, 34];
  const colors = ['#8ec5e8', '#f6d48f', '#c97834'];
  const slices = zones.slice(0, 3);
  const sumKw = Math.max(1, slices.reduce((s, z) => s + z.capacityKw, 0));

  return (
    <div className="flex flex-col gap-3.5 items-center w-full">
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-[135deg]">
          {radii.map((r, idx) => {
            const circ = 2 * Math.PI * r;
            const maxArc = circ * 0.75;
            const z = slices[idx];
            const ratio = z ? Math.min(1, 0.35 + (z.capacityKw / sumKw) * 0.85) : 0.65;
            const activeArc = maxArc * ratio;
            return (
              <g key={r}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke="rgba(154,141,129,0.22)"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={`${maxArc} ${circ}`}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke={colors[idx]}
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={`${activeArc} ${circ}`}
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-lg font-bold font-mono tabular-nums text-white">
            {totalMw.toFixed(1)}
          </div>
          <div className="text-[10px] font-medium text-[#d6e9f7]">MWp Scope</div>
        </div>
      </div>

      <div className="w-full space-y-1.5 text-xs">
        {slices.map((z, idx) => (
          <div key={z.id} className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl lg-tile">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colors[idx] }} />
              <span className="text-white/90 font-medium truncate">{z.name}</span>
            </div>
            <span className="font-mono tabular-nums font-bold text-white shrink-0 text-[11px]">
              {(z.capacityKw / 1000).toFixed(1)} MWp
            </span>
          </div>
        ))}
      </div>
    </div>
  );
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
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(3); // Wednesday default highlight
  const [selectedBlockId, setSelectedBlockId] = useState<string>('blk-07');
  const [crewDispatched, setCrewDispatched] = useState(false);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number>(9); // October default highlight

  const totals = computeStateTotals(zones);
  const visibleAlerts = filterVisibleAlerts(state.alerts, state.role).filter((a) => !a.acknowledged);
  const selectedBlock = CORRIDOR_BLOCKS.find((b) => b.id === selectedBlockId) || CORRIDOR_BLOCKS[2];
  const dayForecast = DAY_FORECASTS[selectedDayIdx];

  const kpiValue = (id: string) => {
    switch (id) {
      case 'schools':
        return { v: totals.schools.toLocaleString('en-IN'), sub: `${totals.zonesCount} zones · ${totals.districts} districts` };
      case 'plants':
        return { v: totals.plants.toLocaleString('en-IN'), sub: `${totals.handoverPct}% handed over avg` };
      case 'capacity':
        return { v: `${totals.capacityMw.toFixed(1)} MWp`, sub: `${totals.capacityKw.toLocaleString('en-IN')} kWp total scope` };
      case 'progress':
        return { v: `${totals.overallPct}%`, sub: `${totals.delayed} delayed schools` };
      case 'online':
        return { v: totals.online.toLocaleString('en-IN'), sub: `${totals.commFailures} comm · ${totals.equipFailures} equip fault` };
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
    { label: 'Survey', pct: totals.surveyPct, color: 'bg-white', to: 'perf-survey' as ExecMisSectionView },
    { label: 'Material Delivery', pct: totals.deliveryPct, color: 'bg-[#d6e9f7]', to: 'perf-warehouse' as ExecMisSectionView },
    { label: 'Installation', pct: totals.installPct, color: 'bg-[#f6d48f]', to: 'perf-installation' as ExecMisSectionView },
    { label: 'Commissioning', pct: totals.commPct, color: 'bg-[#c97834]', to: 'perf-commissioning' as ExecMisSectionView },
    { label: 'Handover', pct: totals.handoverPct, color: 'bg-[#8ec5e8]', to: 'perf-handover' as ExecMisSectionView },
  ];

  // Live metrics reactive to Crew Dispatch demo action
  const activeCrews = crewDispatched ? 15 : 14;
  const generationGwh = crewDispatched ? '31.8' : '29.4';
  const todayOutputMwh = crewDispatched ? '334.6' : '311.2';
  const availScore = crewDispatched ? 96.8 : 95.9;
  const workOrderSegmentsDone = crewDispatched ? 3 : 1; // 75% vs 25%
  const barMax = Math.max(...MONTHLY_SOLAR_OUTPUT.map((m) => m.mwh));

  return (
    <div className="space-y-5">
      {/* Drill-down Breadcrumb + KPI Customizer */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg-glass rounded-2xl px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-white/65 font-medium mr-1">Hierarchy:</span>
          <button
            onClick={() => {
              onFilterChange({ zoneId: 'ALL', districtId: 'ALL', schoolCode: 'ALL' });
              onNavigate('exec-state');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap ${
              !activeZoneName ? 'bg-white/20 text-white border border-white/30' : 'text-white/75 hover:bg-white/10'
            }`}
          >
            State (TN + AP)
          </button>
          {activeZoneName && (
            <>
              <ArrowRight className="w-3 h-3 text-white/50" />
              <button
                onClick={() => {
                  onFilterChange({ districtId: 'ALL', schoolCode: 'ALL' });
                  onNavigate('exec-district');
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                  !activeDistName ? 'bg-white/20 text-white border border-white/30' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                {activeZoneName}
              </button>
            </>
          )}
          {activeDistName && (
            <>
              <ArrowRight className="w-3 h-3 text-white/50" />
              <button
                onClick={() => onNavigate('exec-school')}
                className="px-2.5 py-1 rounded-lg font-semibold bg-white/20 text-white border border-white/30 whitespace-nowrap"
              >
                {activeDistName}
              </button>
            </>
          )}
          {selectedPlant && (
            <>
              <ArrowRight className="w-3 h-3 text-[#a39589]" />
              <span className="px-2.5 py-1 rounded-lg font-mono font-semibold bg-[#8ec5e8]/18 text-[#8ec5e8] whitespace-nowrap">
                {selectedPlant.plantId}
              </span>
            </>
          )}
        </div>
        <button
          onClick={() => setConfigOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl lg-tile hover:border-[#f6d48f]/45 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#f6d48f]" /> Configure KPI Cards
        </button>
      </div>

      {configOpen && (
        <div className="p-3.5 rounded-2xl lg-glass flex flex-wrap items-center gap-2 text-xs">
          <span className="text-white/85 font-semibold mr-1">Visible KPIs:</span>
          {state.kpiOrder.map((id) => {
            const checked = state.visibleKpis.includes(id);
            return (
              <button
                key={id}
                onClick={() => onToggleKpi(id)}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-colors whitespace-nowrap ${
                  checked
                    ? 'bg-white/20 border-white/35 text-white'
                    : 'lg-tile text-white/70 hover:text-white'
                }`}
              >
                {checked ? '✓ ' : ''}{KPI_META[id]?.label || id}
              </button>
            );
          })}
        </div>
      )}

      {/* Configurable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        {state.kpiOrder
          .filter((id) => state.visibleKpis.includes(id))
          .map((id) => {
            const meta = KPI_META[id];
            const data = kpiValue(id);
            return (
              <button
                key={id}
                onClick={() => onNavigate(meta.to)}
                className="text-left p-4 rounded-2xl lg-glass hover:border-white/35 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white/70 group-hover:text-white">{meta.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-colors" />
                </div>
                <div className={`text-2xl font-bold font-mono tabular-nums tracking-tight mt-1.5 ${meta.tone}`}>
                  {data.v}
                </div>
                <div className="text-[11px] text-white/65 mt-1">{data.sub}</div>
              </button>
            );
          })}
      </div>

      {/* Aurora Weather / Liquid-Glass Solar Showcase */}
      {(view === 'exec-state' || view === 'exec-central') && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left Stage: Atmospheric Irradiance Forecast & Pen-Drawn Wave Chart */}
            <div className="xl:col-span-8 lg-glass lg-sheen rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f6d48f]">
                    <WeatherGlyph kind={crewDispatched ? 'sun' : dayForecast.hourly[3].glyph} className="w-4 h-4" />
                    <span>Weather &amp; Solar Forecast · {dayForecast.tag}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#d6e9f7] whitespace-nowrap">
                    <Radio className="w-3.5 h-3.5 text-[#8ec5e8]" /> Live Sim Telemetry
                  </span>
                </div>

                <div>
                  <h3 className="lg-display text-2xl sm:text-[32px] leading-[1.08] text-white overflow-hidden">
                    <span key={`${selectedDayIdx}-${crewDispatched}`} className="lg-lineup">
                      {crewDispatched ? 'Clear Sky Window · Block 07 Sync' : dayForecast.headline}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#dfd7ce] mt-2 max-w-2xl leading-relaxed">
                    {dayForecast.summary}
                  </p>
                </div>
              </div>

              {/* 6-Slot Hourly Temp & Solar Irradiance Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {dayForecast.hourly.map((slot) => {
                  const glyphColor =
                    slot.glyph === 'sun'
                      ? 'text-[#f6d48f]'
                      : slot.glyph === 'storm'
                      ? 'text-[#e86a38]'
                      : 'text-[#d6e9f7]';
                  return (
                    <div key={slot.time} className="lg-tile rounded-2xl p-2.5 text-center space-y-1">
                      <div className="text-[11px] font-mono text-[#b5a89c]">{slot.time}</div>
                      <div className={`flex justify-center py-0.5 ${glyphColor}`}>
                        <WeatherGlyph kind={slot.glyph} className="w-5 h-5" />
                      </div>
                      <div className="text-base font-semibold tabular-nums text-white">{slot.tempC}°C</div>
                      <div className="text-[10px] font-mono text-[#d6e9f7] whitespace-nowrap">{slot.irradiance}</div>
                    </div>
                  );
                })}
              </div>

              {/* Signature Pen-Drawn & Wipe-Filled Cubic Wave Chart */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between text-[11px] text-[#dfd7ce]">
                  <span>Diurnal Fleet Irradiance &amp; MWp Delivery Curve</span>
                  <span className="font-mono text-[#f6d48f]">{dayForecast.day} · {todayOutputMwh} MWh target</span>
                </div>
                <div className="relative w-full overflow-hidden rounded-2xl bg-[#0a0908]/45 border border-[#a39589]/25 px-2 pt-3 pb-1">
                  <svg
                    key={selectedDayIdx}
                    viewBox="0 0 835 230"
                    className="w-full h-44 sm:h-48 overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#d6e9f7" />
                        <stop offset="35%" stopColor="#ffffff" />
                        <stop offset="72%" stopColor="#f6d48f" />
                        <stop offset="100%" stopColor="#e86a38" />
                      </linearGradient>
                      <linearGradient id="wf" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="rgba(77,193,124,0.24)" />
                        <stop offset="65%" stopColor="rgba(205,232,246,0.12)" />
                        <stop offset="100%" stopColor="rgba(9,12,11,0)" />
                      </linearGradient>
                    </defs>

                    <path d={dayForecast.areaPath} fill="url(#wf)" className="lg-wfill" />
                    <path d={dayForecast.wavePath} fill="none" stroke="url(#wg)" strokeOpacity="0.17" strokeWidth="9" pathLength={1} className="lg-wline" />
                    <path d={dayForecast.wavePath} fill="none" stroke="url(#wg)" strokeOpacity="0.26" strokeWidth="4.5" pathLength={1} className="lg-wline" />
                    <path d={dayForecast.wavePath} fill="none" stroke="url(#wg)" strokeWidth="2.2" strokeLinecap="round" pathLength={1} className="lg-wline" />
                  </svg>
                </div>

                {/* Day Selector Footer */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                  {DAY_FORECASTS.map((df, idx) => {
                    const active = idx === selectedDayIdx;
                    return (
                      <button
                        key={df.day}
                        type="button"
                        onClick={() => setSelectedDayIdx(idx)}
                        className={`relative py-2 px-2 rounded-xl text-xs transition-all text-center whitespace-nowrap ${
                          active
                            ? 'bg-white/18 text-white font-semibold border border-[#f6d48f]/45'
                            : 'text-[#dfd7ce] hover:text-white hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        {active && (
                          <span className="lg-pip absolute left-1/2 -translate-x-1/2 -top-1 w-5 h-[3px] rounded-full" />
                        )}
                        {df.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Liquid-Glass Hub & Zone Weather Rail */}
            <div className="xl:col-span-4 flex flex-col gap-4 justify-between">
              {/* Primary Regional Hub & Live Dispatch Card */}
              <div className="lg-glass lg-sheen rounded-[26px] p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#dfd7ce]">
                      <MapPin className="w-3.5 h-3.5 text-[#c97834]" /> Central Tamil Nadu · Hub
                    </div>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <span className="lg-display text-4xl sm:text-[44px] leading-none text-white tabular-nums">
                        {totals.capacityMw.toFixed(1)}
                      </span>
                      <span className="text-sm italic text-[#f6d48f] font-medium">MWp</span>
                    </div>
                    <div className="text-xs text-[#dfd7ce] mt-1">
                      Today output: <span className="font-mono font-semibold text-white">{todayOutputMwh} MWh</span>
                    </div>
                  </div>
                  <div className="lg-tile rounded-2xl px-3 py-2 text-right">
                    <div className="text-[10px] font-medium text-[#b5a89c]">Field Crews</div>
                    <div className="text-base font-bold font-mono tabular-nums text-white">{activeCrews} / 20</div>
                  </div>
                </div>

                {/* 3 Translucent Micro-Metrics */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="lg-tile rounded-xl p-2">
                    <div className="text-[10px] text-[#b5a89c]">Wind</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-white mt-0.5">{dayForecast.windKmh} km/h</div>
                  </div>
                  <div className="lg-tile rounded-xl p-2">
                    <div className="text-[10px] text-[#b5a89c]">Cloud Risk</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-[#d6e9f7] mt-0.5">{dayForecast.cloudRiskPct}%</div>
                  </div>
                  <div className="lg-tile rounded-xl p-2">
                    <div className="text-[10px] text-[#b5a89c]">Uptime</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-[#8ec5e8] mt-0.5">{availScore.toFixed(1)}%</div>
                  </div>
                </div>

                {/* Block Selector & Live Dispatch Crew 3 CTA */}
                <div className="lg-tile rounded-2xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label="Corridor Dispatch Block"
                      value={selectedBlockId}
                      onChange={(e) => setSelectedBlockId(e.target.value)}
                      className="min-w-0 flex-1 bg-[#0a0908]/75 border border-[#a39589]/35 rounded-lg px-2 py-1 text-xs font-medium text-white"
                    >
                      {CORRIDOR_BLOCKS.map((blk) => (
                        <option key={blk.id} value={blk.id}>{blk.label}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setCrewDispatched((d) => !d)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                        crewDispatched
                          ? 'bg-[#3e6787]/40 text-[#8ec5e8] border border-[#8ec5e8]/55'
                          : 'lg-primary-btn'
                      }`}
                    >
                      {crewDispatched ? 'Crew 3 En Route ✓' : 'Dispatch Crew 3'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#dfd7ce]">
                    <span className="truncate flex items-center gap-1">
                      <Activity className="w-3 h-3 text-[#f6d48f] shrink-0" />
                      {selectedBlock.schoolsReady} schools · {selectedBlock.yieldKw}
                    </span>
                    <span className="font-mono font-bold text-white shrink-0">{workOrderSegmentsDone * 25}%</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Stage Check', 'Crews', 'Grid Sync', 'Handover'].map((stage, i) => {
                      const active = i < workOrderSegmentsDone;
                      return (
                        <div key={stage} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full transition-all ${
                              active ? 'bg-gradient-to-r from-[#c97834] via-[#e86a38] to-[#f6d48f]' : 'bg-[#a39589]/25'
                            }`}
                          />
                          <div className={`text-[10px] truncate ${active ? 'text-white' : 'text-[#b5a89c]'}`}>{stage}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Clickable Zonal Solar & Weather Rail Cards */}
              <div className="space-y-2.5">
                {zones.slice(0, 3).map((z) => {
                  const wx = ZONE_WEATHER_CONDITIONS[z.id] || { sky: 'Clear Sky', tempC: 30, glyph: 'sun' as WeatherGlyphKind };
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        onFilterChange({ zoneId: z.id, districtId: 'ALL' });
                        onNavigate('exec-district');
                      }}
                      className="w-full text-left lg-glass lg-sheen rounded-[22px] px-4 py-3 flex items-center justify-between gap-3 hover:border-[#f6d48f]/45 transition-all group"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white group-hover:text-[#f6d48f] transition-colors truncate">
                          {z.name}
                        </div>
                        <div className="text-[11px] text-[#dfd7ce] mt-0.5 truncate">
                          {wx.sky} · {z.onlineDevices.toLocaleString('en-IN')} online
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono tabular-nums text-white">{wx.tempC}°C</div>
                          <div className="text-[10px] font-mono text-[#d6e9f7]">{(z.capacityKw / 1000).toFixed(1)} MWp</div>
                        </div>
                        <div className={`w-9 h-9 rounded-full lg-tile flex items-center justify-center ${wx.glyph === 'sun' ? 'text-[#f6d48f]' : 'text-[#d6e9f7]'}`}>
                          <WeatherGlyph kind={wx.glyph} className="w-5 h-5" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Second Row: Plant Availability + Concentric Zone Rings & Monthly Solar Crystal Bars */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-6 lg-glass rounded-[26px] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Fleet Capacity &amp; Availability Mix</h3>
                  <p className="text-xs text-[#dfd7ce]">Zone allocation &amp; statewide plant uptime score</p>
                </div>
                <span className="text-xs font-mono text-[#8ec5e8] whitespace-nowrap">{generationGwh} GWh (30d)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 lg-tile rounded-2xl p-4 text-center">
                  <RadialAvailabilityGauge valuePct={availScore} />
                </div>
                <div className="sm:col-span-7">
                  <ConcentricCapacityRings zones={zones} totalMw={totals.capacityMw} />
                </div>
              </div>

              <div className="pt-2 border-t border-[#a39589]/25">
                <div className="lg-tile rounded-xl p-2.5 text-xs flex items-center justify-between gap-2">
                  <span className="text-white/90 truncate flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#c97834] shrink-0" />
                    {crewDispatched
                      ? 'Crew 3 · Checking Block 07 inverter telemetry & earth pit values'
                      : 'Crew 2 · Completed Block 03 net-metering photo audit'}
                  </span>
                  <span className="text-[10px] font-mono text-[#f6d48f] shrink-0">
                    {crewDispatched ? 'Just now' : '12m ago'}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive 12-Month Solar Generation Crystal Pillar Chart */}
            <div className="xl:col-span-6 lg-glass rounded-[26px] p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Monthly Fleet Solar Generation (MWh)</h3>
                  <p className="text-xs text-[#dfd7ce]">Hover or select any month to inspect fleet yield &amp; availability</p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#0a0908]/55 border border-[#f6d48f]/35 text-xs font-mono text-[#f6d48f] whitespace-nowrap">
                  {MONTHLY_SOLAR_OUTPUT[hoveredBarIdx].month}: {MONTHLY_SOLAR_OUTPUT[hoveredBarIdx].mwh.toLocaleString('en-IN')} MWh · {MONTHLY_SOLAR_OUTPUT[hoveredBarIdx].avail}% avail
                </div>
              </div>

              <div className="grid grid-cols-12 items-end gap-2 sm:gap-2.5 h-48 pt-6 px-1">
                {MONTHLY_SOLAR_OUTPUT.map((item, idx) => {
                  const pctH = Math.max(18, Math.round((item.mwh / barMax) * 100));
                  const isActive = idx === hoveredBarIdx;
                  return (
                    <button
                      key={item.month}
                      type="button"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onClick={() => setHoveredBarIdx(idx)}
                      className="flex flex-col items-center justify-end h-full gap-2 group focus:outline-none"
                    >
                      <div className="relative w-full flex-1 flex items-end justify-center">
                        <div
                          style={{ height: `${pctH}%` }}
                          className={`relative w-full max-w-[26px] rounded-t-xl transition-all duration-300 ${
                            isActive
                              ? 'bg-gradient-to-b from-white to-[#d6e9f7] shadow-lg shadow-white/20'
                              : 'bg-[#a39589]/25 group-hover:bg-[#a39589]/45'
                          }`}
                        >
                          {isActive && (
                            <span className="lg-pip absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full" />
                          )}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono ${
                          isActive ? 'text-white font-bold' : 'text-[#b5a89c]'
                        }`}
                      >
                        {item.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* State & Central Lifecycle & Zone Drill-Down Panels */}
      {(view === 'exec-state' || view === 'exec-central') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-[26px] lg-glass space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#d6e9f7]" /> Project Lifecycle Completion
              </h3>
              <span className="text-[11px] text-[#b5a89c]">Select stage to drill in</span>
            </div>
            <div className="space-y-3">
              {lifecycleStages.map((s) => (
                <button
                  key={s.label}
                  onClick={() => onNavigate(s.to)}
                  className="w-full text-left group"
                >
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/85 group-hover:text-white font-medium transition-colors">{s.label}</span>
                    <span className="font-mono tabular-nums font-bold text-white">{s.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0a0908]/45 overflow-hidden">
                    <div className={`h-full rounded-full ${s.color} transition-all`} style={{ width: `${s.pct}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-[26px] lg-glass space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#f6d48f]" /> Zone Performance Drill-Down
              </h3>
              <span className="text-[11px] text-[#b5a89c]">Select zone to filter districts</span>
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
                    className="w-full p-3 rounded-2xl lg-tile hover:border-[#f6d48f]/45 text-left transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{z.name}</span>
                      <span className="font-mono tabular-nums text-[#d6e9f7] font-bold">{avg}% avg</span>
                    </div>
                    <div className="text-[11px] text-[#dfd7ce] mt-1 flex justify-between">
                      <span>{z.schoolsCount.toLocaleString('en-IN')} schools · {(z.capacityKw / 1000).toFixed(1)} MWp</span>
                      <span className="text-[#e86a38] font-mono tabular-nums">{z.delayedSchools} delayed</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mt-2">
                      <div className="h-1.5 rounded-full bg-[#0a0908]/45 overflow-hidden" title={`Survey ${z.surveyPct}%`}><div className="h-full bg-white" style={{ width: `${z.surveyPct}%` }} /></div>
                      <div className="h-1.5 rounded-full bg-[#0a0908]/45 overflow-hidden" title={`Install ${z.installPct}%`}><div className="h-full bg-[#f6d48f]" style={{ width: `${z.installPct}%` }} /></div>
                      <div className="h-1.5 rounded-full bg-[#0a0908]/45 overflow-hidden" title={`Comm ${z.commPct}%`}><div className="h-full bg-[#c97834]" style={{ width: `${z.commPct}%` }} /></div>
                      <div className="h-1.5 rounded-full bg-[#0a0908]/45 overflow-hidden" title={`Handover ${z.handoverPct}%`}><div className="h-full bg-[#8ec5e8]" style={{ width: `${z.handoverPct}%` }} /></div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-[#dfd7ce] pt-1">
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-white" /> Survey</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-[#f6d48f]" /> Install</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-[#c97834]" /> Comm</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-[#8ec5e8]" /> Handover</span>
            </div>
          </div>
        </div>
      )}

      {/* Zone-wise Table */}
      {view === 'exec-zone' && (
        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
            <tbody className="divide-y divide-[#a39589]/15">
              {zones.map((z) => (
                <tr key={z.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{z.name}<div className="text-[11px] text-[#b5a89c] font-normal">{z.code} · {z.state}</div></td>
                  <td className="p-3 text-[#dfd7ce]">{z.regionalManager}</td>
                  <td className="p-3 font-mono tabular-nums text-white/90">{z.districtsCount}</td>
                  <td className="p-3 font-mono tabular-nums text-white/90">{z.schoolsCount.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{(z.capacityKw / 1000).toFixed(1)} MWp</td>
                  <td className="p-3 font-mono tabular-nums text-white">{z.surveyPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#f6d48f]">{z.installPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#c97834]">{z.commPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8]">{z.handoverPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#e86a38]">{z.delayedSchools}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        onFilterChange({ zoneId: z.id, districtId: 'ALL' });
                        onNavigate('exec-district');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white font-semibold hover:bg-white/25 whitespace-nowrap"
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
        <div className="rounded-[26px] lg-glass overflow-x-auto">
          <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">District-Wise Project Rollup ({districts.length} representative districts)</h3>
            <span className="text-[11px] text-[#b5a89c]">26 project districts total across 4 zones</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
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
            <tbody className="divide-y divide-[#a39589]/15">
              {districts.map((d) => (
                <tr key={d.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-semibold text-white">{d.name}<div className="text-[11px] text-[#b5a89c] font-normal font-mono">{d.code}</div></td>
                  <td className="p-3 text-[#dfd7ce]">{d.zoneName}</td>
                  <td className="p-3 text-[#dfd7ce]">{d.districtManager}</td>
                  <td className="p-3 font-mono tabular-nums text-white/90">{d.schoolsCount}</td>
                  <td className="p-3 font-mono tabular-nums text-white/90">{d.plantsCount}</td>
                  <td className="p-3 font-mono tabular-nums text-[#d6e9f7] whitespace-nowrap">{d.capacityKw.toLocaleString('en-IN')} kWp</td>
                  <td className="p-3 font-mono tabular-nums text-white">{d.surveyPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#f6d48f]">{d.installPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#c97834]">{d.commPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#8ec5e8]">{d.handoverPct}%</td>
                  <td className="p-3 font-mono tabular-nums text-[#e86a38]">{d.delayedSchools}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        onFilterChange({ zoneId: d.zoneId, districtId: d.id });
                        onNavigate('exec-school');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/15 border border-[#a39589]/35 text-white font-semibold hover:bg-white/25 whitespace-nowrap"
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
          <div className="xl:col-span-2 rounded-[26px] lg-glass overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#a39589]/25 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">School-Wise Project Directory ({schools.length} matched)</h3>
              <span className="text-[11px] text-[#d6e9f7]">Linked to School Master &amp; UDISE</span>
            </div>
            {schools.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#b5a89c]">No schools match the active global filters. Clear filters to view portfolio sites.</div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#0a0908]/70 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
                  <tr>
                    <th className="p-3">School / UDISE</th>
                    <th className="p-3">District</th>
                    <th className="p-3">Plant / kWp</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Progress</th>
                    <th className="p-3">Delay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#a39589]/15">
                  {schools.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedPlant(s)}
                      className={`cursor-pointer hover:bg-white/5 transition-colors ${selectedPlant?.id === s.id ? 'bg-white/12' : ''}`}
                    >
                      <td className="p-3 font-semibold text-white">
                        {s.schoolName}
                        <div className="text-[11px] font-mono text-[#b5a89c] font-normal">{s.schoolCode} · {s.udiseCode}</div>
                      </td>
                      <td className="p-3 text-[#dfd7ce]">{s.districtName}</td>
                      <td className="p-3 font-mono text-[#d6e9f7] whitespace-nowrap">{s.plantId}<div className="text-[11px] text-[#b5a89c]">{s.capacityKw} kWp</div></td>
                      <td className="p-3">
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap"
                          style={{ color: SITE_STATUS_STYLE[s.status].hex }}
                        >
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono tabular-nums text-white">{s.progressPct}%</td>
                      <td className="p-3 font-mono tabular-nums whitespace-nowrap">{s.delayedDays > 0 ? <span className="text-[#e86a38]">{s.delayedDays}d</span> : <span className="text-[#8ec5e8]">On time</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="p-5 rounded-[26px] lg-glass h-fit space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#f6d48f]" /> Solar Plant Detail Card
            </h4>
            {selectedPlant ? (
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-2xl lg-tile">
                  <div className="font-bold text-white">{selectedPlant.schoolName}</div>
                  <div className="text-[11px] font-mono text-[#d6e9f7] mt-0.5">{selectedPlant.plantId} · {selectedPlant.capacityKw} kWp</div>
                  <div className="text-[11px] text-[#dfd7ce] mt-1 flex items-center gap-1"><MapPin className="w-3 h-3 text-[#c97834]" /> {selectedPlant.lat.toFixed(3)}, {selectedPlant.lng.toFixed(3)} · {selectedPlant.districtName}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl lg-tile">
                    <div className="text-[11px] text-[#b5a89c] font-medium">Device Health</div>
                    <div className={`font-semibold mt-0.5 ${selectedPlant.deviceStatus === 'Online' ? 'text-[#8ec5e8]' : selectedPlant.deviceStatus === 'Comm Failure' ? 'text-[#d6e9f7]' : selectedPlant.deviceStatus === 'Equipment Fault' ? 'text-[#e86a38]' : 'text-[#dfd7ce]'}`}>
                      {selectedPlant.deviceStatus}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl lg-tile">
                    <div className="text-[11px] text-[#b5a89c] font-medium">Gen Today (Demo)</div>
                    <div className="font-mono tabular-nums font-bold text-white mt-0.5">{selectedPlant.dailyKwhSim.toFixed(1)} kWh</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl lg-tile space-y-1">
                  <div className="text-[11px] text-[#b5a89c] font-semibold">Traceability</div>
                  <div className="text-[#dfd7ce]">Contractor: <span className="text-white">{selectedPlant.contractor}</span></div>
                  <div className="text-[#dfd7ce]">Source Module: <span className="text-[#d6e9f7]">{selectedPlant.sourceModule}</span></div>
                  <div className="text-[#dfd7ce]">Updated: <span className="font-mono text-[#b5a89c]">{selectedPlant.lastUpdated}</span></div>
                  {selectedPlant.delayReason && <div className="text-[#f6d48f] pt-1">Delay Note: {selectedPlant.delayReason}</div>}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-1 border-t border-[#a39589]/20">
                  {[['Survey', selectedPlant.surveyDone], ['Material', selectedPlant.materialDelivered], ['Install', selectedPlant.installDone], ['Comm', selectedPlant.commissioned], ['Handover', selectedPlant.handedOver]].map(([lbl, done]) => (
                    <span key={String(lbl)} className={`inline-flex items-center gap-1 text-[11px] font-medium ${done ? 'text-[#8ec5e8]' : 'text-[#8b8178]'}`}>
                      <CheckCircle2 className="w-3 h-3" /> {lbl}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-[#b5a89c] border border-dashed border-[#a39589]/35 rounded-2xl">
                Select any school row to inspect its Solar Plant status, telemetry health, and source module traceability.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
