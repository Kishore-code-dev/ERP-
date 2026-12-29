import React from 'react';
import { MapPin } from 'lucide-react';
import { RegionalOffice, Zone } from '../types';

// Geographic bounding box covering Tamil Nadu, Puducherry & Coastal Andhra Pradesh
const MIN_LAT = 7.8;
const MAX_LAT = 19.2;
const MIN_LNG = 75.8;
const MAX_LNG = 85.2;

const WIDTH = 640;
const HEIGHT = 320;

export function projectCoord(lat: number, lng: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (WIDTH - 64) + 32;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (HEIGHT - 48) + 24;
  return {
    x: Math.max(24, Math.min(WIDTH - 24, x)),
    y: Math.max(20, Math.min(HEIGHT - 20, y)),
  };
}

export function unprojectPoint(x: number, y: number) {
  const lng = MIN_LNG + ((x - 32) / (WIDTH - 64)) * (MAX_LNG - MIN_LNG);
  const lat = MAX_LAT - ((y - 24) / (HEIGHT - 48)) * (MAX_LAT - MIN_LAT);
  return {
    lat: Math.round(Math.max(MIN_LAT, Math.min(MAX_LAT, lat)) * 10000) / 10000,
    lng: Math.round(Math.max(MIN_LNG, Math.min(MAX_LNG, lng)) * 10000) / 10000,
  };
}

interface Props {
  offices: RegionalOffice[];
  zones: Zone[];
  selectedOfficeId?: string;
  onSelectOffice?: (office: RegionalOffice) => void;
  pickerCoord?: { lat: number; lng: number } | null;
  onPickCoord?: (lat: number, lng: number) => void;
  compact?: boolean;
}

const ZONE_PIN_COLORS = ['#d6e9f7', '#8ec5e8', '#c97834', '#f6d48f'];

export const RegionalOfficeMap: React.FC<Props> = ({
  offices,
  zones,
  selectedOfficeId,
  onSelectOffice,
  pickerCoord,
  onPickCoord,
  compact = false,
}) => {
  const zoneColorMap = new Map(
    zones.map((z, idx) => [z.id, ZONE_PIN_COLORS[idx % ZONE_PIN_COLORS.length]])
  );

  // Stylized coastline / regional silhouette polygon for TN + AP context
  const coastlinePoints = [
    projectCoord(8.08, 77.54),
    projectCoord(8.76, 78.13),
    projectCoord(9.28, 79.31),
    projectCoord(10.30, 79.88),
    projectCoord(11.94, 79.81),
    projectCoord(13.08, 80.28),
    projectCoord(14.44, 80.13),
    projectCoord(15.80, 80.85),
    projectCoord(16.51, 82.05),
    projectCoord(17.68, 83.30),
    projectCoord(18.60, 84.35),
    projectCoord(18.95, 83.10),
    projectCoord(17.50, 81.20),
    projectCoord(15.90, 79.40),
    projectCoord(14.00, 78.50),
    projectCoord(12.60, 77.60),
    projectCoord(11.40, 76.60),
    projectCoord(10.10, 76.90),
    projectCoord(8.80, 77.15),
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onPickCoord) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * HEIGHT;
    const { lat, lng } = unprojectPoint(x, y);
    onPickCoord(lat, lng);
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <span>{onPickCoord ? 'Click map to set office coordinates' : 'ENIL Regional Office Footprint (TN & AP)'}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400">
          {zones.slice(0, 4).map((z, idx) => (
            <span key={z.id} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: ZONE_PIN_COLORS[idx % ZONE_PIN_COLORS.length] }}
              />
              {z.code}
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Regional Office Coordinate Map"
        onClick={handleSvgClick}
        className={`w-full ${compact ? 'h-48' : 'h-64'} rounded-lg bg-slate-950 border border-slate-800/80 ${onPickCoord ? 'cursor-crosshair' : ''}`}
      >
        <defs>
          <pattern id="roMapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#241e19" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#roMapGrid)" />

        {/* Subtle latitude / longitude labels */}
        <text x="10" y="32" fill="#8b8178" fontSize="9" fontFamily="monospace">19°N</text>
        <text x="10" y="165" fill="#8b8178" fontSize="9" fontFamily="monospace">13.5°N</text>
        <text x="10" y="298" fill="#8b8178" fontSize="9" fontFamily="monospace">8°N</text>
        <text x="40" y="312" fill="#8b8178" fontSize="9" fontFamily="monospace">76°E</text>
        <text x="305" y="312" fill="#8b8178" fontSize="9" fontFamily="monospace">80.5°E</text>
        <text x="580" y="312" fill="#8b8178" fontSize="9" fontFamily="monospace">85°E</text>

        {/* Regional landmass silhouette */}
        <polygon
          points={coastlinePoints}
          fill="#0f0c0a"
          stroke="#3a3027"
          strokeWidth="1.5"
        />

        {/* Subtle regional labels */}
        <text x="245" y="110" fill="#3a3027" fontSize="10.5" fontWeight="700" letterSpacing="2">ANDHRA PRADESH</text>
        <text x="195" y="255" fill="#3a3027" fontSize="10.5" fontWeight="700" letterSpacing="2">TAMIL NADU</text>
        <text x="415" y="225" fill="#3a3027" fontSize="10.5" fontWeight="600" letterSpacing="2">BAY OF BENGAL</text>

        {/* Regional office pins */}
        {offices
          .filter((o) => typeof o.latitude === 'number' && typeof o.longitude === 'number')
          .map((o) => {
            const p = projectCoord(o.latitude!, o.longitude!);
            const color = o.enabled === false ? '#8b8178' : zoneColorMap.get(o.zoneId) || '#d6e9f7';
            const selected = o.id === selectedOfficeId;
            const pillW = Math.max(60, o.code.length * 6.3 + 12);
            const placeLeft = o.code === 'RO-VLR-02' || (o.longitude! < 78 && o.latitude! < 12);
            const rectX = placeLeft ? -pillW - 10 : 10;
            const textX = placeLeft ? -pillW - 4 : 16;
            return (
              <g
                key={o.id}
                transform={`translate(${p.x}, ${p.y})`}
                className={onSelectOffice ? 'cursor-pointer' : ''}
                onClick={(ev) => {
                  if (onSelectOffice) {
                    ev.stopPropagation();
                    onSelectOffice(o);
                  }
                }}
              >
                <circle r={selected ? 14 : 10} fill={color} opacity={selected ? 0.3 : 0.16} />
                <circle
                  r={selected ? 6.5 : 5}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={selected ? 2 : 1.5}
                />
                <rect
                  x={rectX}
                  y={-9}
                  width={pillW}
                  height={18}
                  rx={4}
                  fill="#0a0908"
                  stroke={color}
                  strokeWidth="0.9"
                  opacity="0.94"
                />
                <text
                  x={textX}
                  y={3.5}
                  fill="#f5efe6"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {o.code}
                </text>
                <title>{`${o.name} (${o.code}) • ${o.city}, ${o.state} • ${o.latitude}, ${o.longitude}`}</title>
              </g>
            );
          })}

        {/* Active picker marker for Register / Edit form */}
        {pickerCoord && (() => {
          const pp = projectCoord(pickerCoord.lat, pickerCoord.lng);
          return (
            <g transform={`translate(${pp.x}, ${pp.y})`}>
              <circle r={15} fill="#e86a38" opacity="0.22" />
              <circle r={6} fill="#e86a38" stroke="#ffffff" strokeWidth="2" />
              <text
                x={12}
                y={4}
                fill="#f6c4ae"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                {`${pickerCoord.lat.toFixed(3)}, ${pickerCoord.lng.toFixed(3)}`}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};
