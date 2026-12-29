import React, { useMemo } from 'react';
import {
  Map,
  MapPin,
  School,
  Briefcase,
  Users,
  Truck,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { SchoolRecord, SuperAdminSection, SuperAdminState } from '../types';
import { computeCentralMasterDashboard } from '../businessMasterLogic';

interface Props {
  state: SuperAdminState;
  schools: SchoolRecord[];
  onNavigate: (section: SuperAdminSection) => void;
}

const ZONE_COLORS = ['#d6e9f7', '#8ec5e8', '#c97834', '#f6d48f'];

export const CentralMasterDashboardView: React.FC<Props> = ({ state, schools, onNavigate }) => {
  const m = useMemo(
    () =>
      computeCentralMasterDashboard({
        zones: state.zones,
        districts: state.districts,
        schools,
        contractors: state.contractorProfiles || [],
        subcontractors: state.subcontractorProfiles || [],
        vendors: state.vendorProfiles || [],
        oems: state.oemProfiles || [],
      }),
    [state, schools]
  );

  const maxDistCount = Math.max(1, ...m.districtSchoolSeries.map((d) => d.count));
  const maxZoneCount = Math.max(1, ...m.zoneSchoolSeries.map((z) => z.count));
  const maxCtrSchools = Math.max(1, ...m.contractorSeries.map((c) => c.schools));

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Centralised Master Data Dashboard</h2>
          <p className="text-xs text-slate-400">
            Unified governance overview: 4 Zones → {m.totalDistricts} Districts → {m.totalSchools.toLocaleString('en-IN')} Schools → Partners & OEMs
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <button onClick={() => onNavigate('org-districts')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold">Districts</button>
          <button onClick={() => onNavigate('org-schools')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold">Schools</button>
          <button onClick={() => onNavigate('org-udise-mapping')} className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 font-semibold">UDISE</button>
          <button onClick={() => onNavigate('org-school-gps')} className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 font-semibold">GPS Map</button>
        </div>
      </div>

      {/* Unified KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        {[
          { label: 'Zones', value: m.totalZones, icon: Map, tone: 'text-blue-400', target: 'org-zones' as SuperAdminSection },
          { label: 'Districts', value: m.totalDistricts, icon: MapPin, tone: 'text-cyan-400', target: 'org-districts' as SuperAdminSection },
          { label: 'Schools', value: m.totalSchools.toLocaleString('en-IN'), icon: School, tone: 'text-indigo-400', target: 'org-schools' as SuperAdminSection },
          { label: 'UDISE Completion', value: `${m.udiseCompletionPct}%`, icon: CheckCircle2, tone: 'text-emerald-400', target: 'org-udise-mapping' as SuperAdminSection },
          { label: 'GPS Captured', value: `${m.gpsCompletionPct}%`, icon: MapPin, tone: 'text-teal-400', target: 'org-school-gps' as SuperAdminSection },
          { label: 'Main Contractors', value: m.totalContractors, icon: Briefcase, tone: 'text-amber-400', target: 'master-contractors' as SuperAdminSection },
          { label: 'Subcontractors', value: m.totalSubcontractors, icon: Users, tone: 'text-[#b5a89c]', target: 'master-subcontractors' as SuperAdminSection },
          { label: 'Vendors & Suppliers', value: m.totalVendors, icon: Truck, tone: 'text-[#d6e9f7]', target: 'master-suppliers' as SuperAdminSection },
          { label: 'OEM Manufacturers', value: m.totalOems, icon: Cpu, tone: 'text-[#e39a4b]', target: 'master-oems' as SuperAdminSection },
          { label: 'Pending Registrations', value: m.pendingRegistrations, icon: AlertTriangle, tone: 'text-amber-300', target: 'master-contractors' as SuperAdminSection },
          { label: 'Pending Verifications', value: m.pendingVerifications.toLocaleString('en-IN'), icon: AlertTriangle, tone: 'text-orange-400', target: 'org-udise-mapping' as SuperAdminSection },
          { label: 'Inactive Records', value: m.inactiveRecords, icon: AlertTriangle, tone: 'text-rose-400', target: 'org-districts' as SuperAdminSection },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              onClick={() => onNavigate(k.target)}
              className="text-left bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 rounded-xl p-3.5 flex items-center justify-between transition-colors group"
            >
              <div>
                <div className="text-[11px] text-slate-400">{k.label}</div>
                <div className="text-xl font-bold text-white mt-0.5 tabular-nums">{k.value}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Icon className={`w-5 h-5 ${k.tone} opacity-80`} />
                <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-blue-400 transition-colors" />
              </div>
            </button>
          );
        })}
      </div>

      {/* 4 Interactive SVG Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: District-wise school distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white">District-Wise School Distribution (Top 10)</h3>
            <span className="text-[10px] text-slate-400 font-mono">Total: {m.totalSchools.toLocaleString('en-IN')}</span>
          </div>
          <svg viewBox="0 0 460 200" className="w-full h-48">
            {m.districtSchoolSeries.map((d, i) => {
              const barW = 30;
              const gap = 14;
              const x = 16 + i * (barW + gap);
              const h = Math.round((d.count / maxDistCount) * 145);
              const y = 168 - h;
              return (
                <g key={d.id}>
                  <rect x={x} y={y} width={barW} height={h} rx={4} fill="#d6e9f7" opacity="0.85">
                    <title>{`${d.label}: ${d.count} schools`}</title>
                  </rect>
                  <text x={x + barW / 2} y={y - 5} textAnchor="middle" fill="#dfd7ce" fontSize="8.5" fontFamily="monospace">{d.count}</text>
                  <text x={x + barW / 2} y={185} textAnchor="middle" fill="#b5a89c" fontSize="7.5">{d.code.replace('DT-', '')}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart 2: Zone-wise school distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-white">Zone-Wise School Distribution</h3>
          <div className="space-y-3 pt-1">
            {m.zoneSchoolSeries.map((z, i) => {
              const pct = Math.round((z.count / maxZoneCount) * 100);
              const share = Math.round((z.count / m.totalSchools) * 1000) / 10;
              return (
                <div key={z.id} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-200 font-semibold">{z.code} • {z.label}</span>
                    <span className="font-mono text-white tabular-nums">{z.count.toLocaleString('en-IN')} ({share}%)</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 3: Contractor school allocation */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-white">Main Contractor Allocation (Schools & Subcontractors)</h3>
          <div className="space-y-3">
            {m.contractorSeries.map((c) => (
              <div key={c.id} className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-200 font-medium truncate max-w-[240px]">{c.fullName}</span>
                  <span className="font-mono text-amber-300 tabular-nums">{c.schools.toLocaleString('en-IN')} schools • {c.subs} subs • ₹{c.valueCr}Cr</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.round((c.schools / maxCtrSchools) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 4: Master data completion status */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-white">Master-Data Completion Status</h3>
          <div className="space-y-2.5">
            {m.completionSeries.map((c) => (
              <div key={c.label} className="flex items-center gap-3 text-[11px]">
                <span className="w-32 text-slate-300">{c.label}</span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${c.pct >= 90 ? 'bg-emerald-500' : c.pct >= 75 ? 'bg-blue-500' : 'bg-amber-500'}`}
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono text-white tabular-nums">{c.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interconnected Relationship Reference Strip */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
        <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="font-bold text-blue-300 mb-1">Organisation Hierarchy</div>
          <div className="text-slate-400">ENIL → 4 Zones → Regional Offices → {m.totalDistricts} Districts → {m.totalSchools.toLocaleString('en-IN')} Schools → Buildings → Solar Plants</div>
        </div>
        <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="font-bold text-amber-300 mb-1">Business Execution Chain</div>
          <div className="text-slate-400">{m.totalContractors} Main Contractors → {m.totalSubcontractors} Subcontractors → Projects → Districts → Schools</div>
        </div>
        <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="font-bold text-emerald-300 mb-1">Procurement & OEM Chain</div>
          <div className="text-slate-400">{m.totalOems} OEMs → Equipment Models → {m.totalVendors} Vendors → POs → Warehouse → Site</div>
        </div>
      </div>
    </div>
  );
};
