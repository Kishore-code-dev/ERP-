import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { GovOfficialAccount, GovPermissionConfig, GovProject } from './types';
import {
  FieldOfficerAssignment,
  assignOfficerToSchool,
  loadFieldRoster,
  saveFieldRoster,
} from '../fleetPortal/logic';

interface Props {
  projects: GovProject[];
  official: GovOfficialAccount;
  perms: GovPermissionConfig;
  onNotify: (type: 'ok' | 'err', text: string) => void;
}

const computeSchoolReadiness = (p: GovProject, hasOfficer: boolean): number => {
  let score = 0;
  // 1. Survey verified (all projects in monitoring have survey completed or active)
  score += p.milestones.some((m) => m.status === 'done') ? 15 : 8;
  // 2. Nodal/Field officer assigned
  if (hasOfficer) score += 15;
  // 3. Docs & ePOD verified
  if (p.docsVerified) score += 15;
  // 4. Installation progress (up to 25 pts)
  score += Math.round((Math.min(100, Math.max(0, p.progressPct)) / 100) * 25);
  // 5. Commissioning & QA
  if (p.commissioningStatus === 'Commissioned') score += 10;
  if (p.qaCleared) score += 10;
  // 6. Handover / Acceptance
  if (p.handoverStatus === 'Approved' || p.acceptanceStatus === 'Accepted') score += 10;
  return Math.min(100, score);
};

export const GovProofDossierView: React.FC<Props> = ({
  projects,
  official,
  perms,
  onNotify,
}) => {
  const [roster, setRoster] = useState<FieldOfficerAssignment[]>(() => loadFieldRoster());
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<'ALL' | 'READY' | 'ATTENTION'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const zones = useMemo(
    () => Array.from(new Set(projects.map((p) => p.zone))).sort(),
    [projects]
  );

  const districts = useMemo(() => {
    const scoped = zoneFilter === 'ALL' ? projects : projects.filter((p) => p.zone === zoneFilter);
    return Array.from(new Set(scoped.map((p) => p.district))).sort();
  }, [projects, zoneFilter]);

  // Map schoolName / schoolId -> assigned officer from synced field roster
  const officerBySchool = useMemo(() => {
    const lookup: Record<string, FieldOfficerAssignment> = {};
    for (const emp of roster) {
      for (const sc of emp.assignedSchools) {
        lookup[sc.toLowerCase()] = emp;
      }
    }
    return lookup;
  }, [roster]);

  const findAssignedOfficer = (p: GovProject): FieldOfficerAssignment | undefined => {
    const byName = officerBySchool[p.schoolName.toLowerCase()];
    if (byName) return byName;
    const byCode = officerBySchool[p.schoolId.toLowerCase()];
    if (byCode) return byCode;
    return roster.find((e) => e.district.toLowerCase() === p.district.toLowerCase());
  };

  const enrichedProjects = useMemo(
    () =>
      projects.map((p) => {
        const assignedOfficer = findAssignedOfficer(p);
        const readiness = computeSchoolReadiness(p, Boolean(assignedOfficer));
        return { project: p, assignedOfficer, readiness };
      }),
    [projects, roster]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedProjects.filter(({ project, assignedOfficer, readiness }) => {
      if (zoneFilter !== 'ALL' && project.zone !== zoneFilter) return false;
      if (districtFilter !== 'ALL' && project.district !== districtFilter) return false;
      if (readinessFilter === 'READY' && readiness < 80) return false;
      if (readinessFilter === 'ATTENTION' && readiness >= 80) return false;
      if (q) {
        const hay = [
          project.code,
          project.schoolName,
          project.district,
          project.zone,
          project.contractor,
          assignedOfficer?.name || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedProjects, zoneFilter, districtFilter, readinessFilter, searchQuery]);

  const zoneBreakdown = useMemo(() => {
    const groups: Record<string, { zone: string; schools: number; capacityKw: number; avgReadiness: number; commissioned: number }> = {};
    for (const row of enrichedProjects) {
      const z = row.project.zone;
      if (!groups[z]) {
        groups[z] = { zone: z, schools: 0, capacityKw: 0, avgReadiness: 0, commissioned: 0 };
      }
      groups[z].schools += 1;
      groups[z].capacityKw += row.project.capacityKw;
      groups[z].avgReadiness += row.readiness;
      if (row.project.commissioningStatus === 'Commissioned') groups[z].commissioned += 1;
    }
    return Object.values(groups).map((g) => ({
      ...g,
      avgReadiness: g.schools > 0 ? Math.round(g.avgReadiness / g.schools) : 0,
    }));
  }, [enrichedProjects]);

  const avgReadinessScore = useMemo(() => {
    if (enrichedProjects.length === 0) return 0;
    return Math.round(
      enrichedProjects.reduce((acc, r) => acc + r.readiness, 0) / enrichedProjects.length
    );
  }, [enrichedProjects]);

  const totalCapacityKw = useMemo(
    () => enrichedProjects.reduce((acc, r) => acc + r.project.capacityKw, 0),
    [enrichedProjects]
  );

  const officersCoveredCount = useMemo(
    () => enrichedProjects.filter((r) => Boolean(r.assignedOfficer)).length,
    [enrichedProjects]
  );

  const auditReadyCount = useMemo(
    () => enrichedProjects.filter((r) => r.readiness >= 80).length,
    [enrichedProjects]
  );

  const handleAssignOfficer = (schoolName: string, employeeId: string) => {
    if (!employeeId) return;
    const updated = assignOfficerToSchool(roster, employeeId, schoolName);
    setRoster(updated);
    saveFieldRoster(updated);
    const emp = updated.find((e) => e.id === employeeId);
    onNotify('ok', `Assigned ${emp?.name || 'officer'} (${emp?.role || ''}) to ${schoolName}.`);
  };

  const handleExportDossierCsv = () => {
    if (!perms.actions.export) {
      onNotify('err', 'Export permission is currently disabled by Super Admin.');
      return;
    }
    const headers = [
      'Project Code',
      'Zone',
      'District',
      'School Name',
      'Capacity (kW)',
      'Assigned Officer',
      'Officer Role',
      'Survey & Docs Verified',
      'Installation Progress (%)',
      'Installation Status',
      'Commissioning',
      'QA Cleared',
      'Handover Status',
      'Acceptance Status',
      'Gov Audit Readiness (%)',
    ];
    const lines = [
      headers.join(','),
      ...filteredRows.map(({ project, assignedOfficer, readiness }) =>
        [
          project.code,
          project.zone,
          project.district,
          `"${project.schoolName.replace(/"/g, '""')}"`,
          project.capacityKw,
          `"${(assignedOfficer?.name || 'Unassigned').replace(/"/g, '""')}"`,
          `"${(assignedOfficer?.role || '—').replace(/"/g, '""')}"`,
          project.docsVerified ? 'Verified' : 'Pending',
          project.progressPct,
          project.installationStatus,
          project.commissioningStatus,
          project.qaCleared ? 'Yes' : 'Pending',
          project.handoverStatus,
          project.acceptanceStatus,
          readiness,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gov-solar-proof-dossier-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('ok', `Exported Government Proof Dossier (${filteredRows.length} schools).`);
  };

  return (
    <div className="space-y-5">
      {/* Official Government Verification Header */}
      <div className="p-5 rounded-[24px] lg-glass flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#f6d48f]">
            <ShieldCheck className="w-4 h-4" /> Official Government Program Proof & Inspection Dossier
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white">
            Zone → District → School End-to-End Verification Register
          </h2>
          <p className="text-xs text-[#cdc3b6] max-w-2xl">
            End-to-end digital evidence for {official.department} ({official.badgeId}): survey status, assigned nodal/field officer, material ePOD & documentation, installation progress, commissioning, and government handover readiness.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportDossierCsv}
            className="px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/18 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#f6d48f]" /> Export Gov CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full lg-primary-btn text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Inspection Dossier
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-[22px] lg-glass">
          <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
            Gov Audit Readiness
          </div>
          <div className="text-2xl font-bold font-mono text-[#f6d48f] mt-1">{avgReadinessScore}%</div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">
            {auditReadyCount}/{enrichedProjects.length} schools ≥ 80% ready
          </div>
        </div>
        <div className="p-4 rounded-[22px] lg-glass">
          <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
            Officer Coverage
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">
            {officersCoveredCount}/{enrichedProjects.length}
          </div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">
            {roster.length} active field & nodal officers
          </div>
        </div>
        <div className="p-4 rounded-[22px] lg-glass">
          <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
            Solar Capacity Proof
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{totalCapacityKw} kW</div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">
            Across {zones.length} zone{zones.length === 1 ? '' : 's'}
          </div>
        </div>
        <div className="p-4 rounded-[22px] lg-glass">
          <div className="text-[10px] uppercase font-semibold tracking-wider text-[#cdc3b6]">
            Verified Proof Packs
          </div>
          <div className="text-2xl font-bold font-mono text-sky-300 mt-1">
            {enrichedProjects.filter((r) => r.project.docsVerified).length}/{enrichedProjects.length}
          </div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">
            Survey + ePOD + QA documentation
          </div>
        </div>
      </div>

      {/* Zone-by-Zone Readiness Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {zoneBreakdown.map((zb) => (
          <button
            key={zb.zone}
            type="button"
            onClick={() => {
              setZoneFilter(zoneFilter === zb.zone ? 'ALL' : zb.zone);
              setDistrictFilter('ALL');
            }}
            className={`text-left p-4 rounded-[22px] border transition-all ${
              zoneFilter === zb.zone
                ? 'bg-[#f3cd82]/14 border-[#f6d48f]/50'
                : 'lg-glass hover:border-[#f6d48f]/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <MapPin className="w-3.5 h-3.5 text-[#f6d48f]" />
                <span>{zb.zone}</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#f6d48f]">{zb.avgReadiness}% Ready</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#e39a4b] to-[#f6d48f]"
                style={{ width: `${zb.avgReadiness}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#cdc3b6]">
              <span>{zb.schools} Schools • {zb.capacityKw} kW</span>
              <span>{zb.commissioned} Commissioned</span>
            </div>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-[22px] lg-glass flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-[#cdc3b6] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search school, district, project code, or officer..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white placeholder:text-[#9e9486] focus:outline-none focus:border-[#f6d48f]"
          />
        </div>
        <select
          aria-label="Filter by Zone"
          value={zoneFilter}
          onChange={(e) => {
            setZoneFilter(e.target.value);
            setDistrictFilter('ALL');
          }}
          className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#f6d48f]"
        >
          <option value="ALL">All Zones ({zones.length})</option>
          {zones.map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
        <select
          aria-label="Filter by District"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#f6d48f]"
        >
          <option value="ALL">All Districts ({districts.length})</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          aria-label="Filter by Readiness"
          value={readinessFilter}
          onChange={(e) => setReadinessFilter(e.target.value as 'ALL' | 'READY' | 'ATTENTION')}
          className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#f6d48f]"
        >
          <option value="ALL">All Readiness</option>
          <option value="READY">Audit Ready (≥80%)</option>
          <option value="ATTENTION">Needs Action (&lt;80%)</option>
        </select>
      </div>

      {/* School-by-School Proof Table */}
      <div className="rounded-[24px] lg-glass overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ClipboardList className="w-4 h-4 text-[#f6d48f]" />
            <span>Government School Solar Proof Matrix ({filteredRows.length})</span>
          </div>
          <span className="text-[11px] text-[#cdc3b6]">
            Reassigning an officer immediately syncs with Fleet & Employee Roster
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[860px]">
            <thead className="bg-black/35 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/12">
              <tr>
                <th className="p-3.5">Zone / District & School</th>
                <th className="p-3.5">Assigned Nodal / Field Officer</th>
                <th className="p-3.5">Survey & Proof Docs</th>
                <th className="p-3.5">Solar Installation</th>
                <th className="p-3.5">Commissioning & QA</th>
                <th className="p-3.5">Handover & Acceptance</th>
                <th className="p-3.5 text-right">Audit Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredRows.map(({ project, assignedOfficer, readiness }) => (
                <tr key={project.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="p-3.5">
                    <div className="font-bold text-white">{project.schoolName}</div>
                    <div className="text-[11px] text-[#cdc3b6] mt-0.5">
                      {project.zone} • <span className="text-[#f6d48f]">{project.district}</span> • {project.capacityKw} kW
                    </div>
                    <div className="text-[10px] font-mono text-[#9e9486]">{project.code} • {project.contractor}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="text-[11px] font-semibold text-white">
                        {assignedOfficer ? assignedOfficer.name : 'Unassigned'}
                      </span>
                    </div>
                    <select
                      aria-label={`Assign officer for ${project.schoolName}`}
                      value={assignedOfficer?.id || ''}
                      onChange={(e) => handleAssignOfficer(project.schoolName, e.target.value)}
                      className="w-full max-w-[190px] px-2 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] text-[#ebe5dc] focus:outline-none focus:border-[#f6d48f]"
                    >
                      <option value="">Assign officer...</option>
                      {roster.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.role})
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="p-3.5 space-y-1">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" /> Survey Done
                    </div>
                    <div className="block">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          project.docsVerified
                            ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                            : 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                        }`}
                      >
                        <FileCheck2 className="w-3 h-3" />
                        {project.docsVerified ? 'ePOD & Docs Verified' : 'Docs Pending'}
                      </span>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span
                        className={`font-semibold ${
                          project.installationStatus === 'Delayed'
                            ? 'text-rose-300'
                            : project.installationStatus === 'Completed'
                              ? 'text-emerald-300'
                              : 'text-[#f6d48f]'
                        }`}
                      >
                        {project.installationStatus}
                      </span>
                      <span className="font-mono text-white">{project.progressPct}%</span>
                    </div>
                    <div className="w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          project.installationStatus === 'Delayed' ? 'bg-rose-400' : 'bg-[#f3cd82]'
                        }`}
                        style={{ width: `${project.progressPct}%` }}
                      />
                    </div>
                    {project.delayReason && (
                      <div className="text-[10px] text-rose-300 mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[160px]">{project.delayReason}</span>
                      </div>
                    )}
                  </td>

                  <td className="p-3.5 space-y-1">
                    <div className="text-[11px] font-semibold text-white">{project.commissioningStatus}</div>
                    <div className="text-[10px] text-[#cdc3b6]">
                      QA: <strong className={project.qaCleared ? 'text-emerald-300' : 'text-amber-300'}>{project.qaCleared ? 'Cleared' : 'Pending'}</strong>
                    </div>
                  </td>

                  <td className="p-3.5 space-y-1">
                    <div className="text-[11px] text-[#ebe5dc]">
                      Handover: <strong className="text-[#f6d48f]">{project.handoverStatus}</strong>
                    </div>
                    <div className="text-[10px] text-[#cdc3b6]">
                      Acceptance: <strong className="text-white">{project.acceptanceStatus}</strong>
                    </div>
                  </td>

                  <td className="p-3.5 text-right">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full font-mono text-xs font-bold border ${
                        readiness >= 80
                          ? 'bg-emerald-500/18 text-emerald-300 border-emerald-500/35'
                          : readiness >= 55
                            ? 'bg-[#f3cd82]/18 text-[#f6d48f] border-[#f3cd82]/35'
                            : 'bg-rose-500/18 text-rose-300 border-rose-500/35'
                      }`}
                    >
                      {readiness}%
                    </span>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-[#cdc3b6]">
                    No school records match the active Zone / District filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
