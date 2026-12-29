import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  Lock,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { GovOfficialAccount, GovPermissionConfig, GovProject } from './types';
import {
  FieldOfficerAssignment,
  assignOfficerToSchool,
  loadFieldRoster,
  saveFieldRoster,
} from '../fleetPortal/logic';
import {
  PRIVACY_CONFIG_EVENT,
  PrivacyControlConfig,
  loadPrivacyConfig,
} from '../privacy/dataPrivacyPolicy';
import {
  PROOF_VAULT_EVENT,
  ProofMediaItem,
  filterProofForRole,
  filterProofForSchool,
  loadProofVault,
} from '../proof/proofVault';
import { MediaProofUploader } from '../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../proof/ProofGalleryPanel';
import {
  evaluateSchoolLifecycle,
  recommendBalancedOfficer,
} from './schoolLifecycleLogic';

interface Props {
  projects: GovProject[];
  official: GovOfficialAccount;
  perms: GovPermissionConfig;
  onNotify: (type: 'ok' | 'err', text: string) => void;
}

export const GovProofDossierView: React.FC<Props> = ({
  projects,
  official,
  perms,
  onNotify,
}) => {
  const [roster, setRoster] = useState<FieldOfficerAssignment[]>(() => loadFieldRoster());
  const [privacyCfg, setPrivacyCfg] = useState<PrivacyControlConfig>(() => loadPrivacyConfig());
  const [vault, setVault] = useState<ProofMediaItem[]>(() => loadProofVault());
  const [inspectProject, setInspectProject] = useState<GovProject | null>(null);
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<'ALL' | 'READY' | 'ATTENTION' | 'SLA_RISK'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const sync = () => setPrivacyCfg(loadPrivacyConfig());
    window.addEventListener(PRIVACY_CONFIG_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_CONFIG_EVENT, sync);
  }, []);

  useEffect(() => {
    const refreshVault = () => setVault(loadProofVault());
    window.addEventListener(PROOF_VAULT_EVENT, refreshVault);
    window.addEventListener('storage', refreshVault);
    return () => {
      window.removeEventListener(PROOF_VAULT_EVENT, refreshVault);
      window.removeEventListener('storage', refreshVault);
    };
  }, []);

  useEffect(() => {
    if (!inspectProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectProject]);

  // Strict Package O enforcement: GA-01 only ever sees gov-shared proofs (never internal-finance receipts)
  const govSharedProofs = useMemo(() => filterProofForRole(vault, 'GA-01'), [vault]);

  const getSchoolProofs = (p: GovProject): ProofMediaItem[] => {
    const byName = filterProofForSchool(govSharedProofs, p.schoolName);
    const byCode = filterProofForSchool(govSharedProofs, p.code);
    const merged = new Map<string, ProofMediaItem>();
    for (const item of [...byName, ...byCode]) merged.set(item.id, item);
    return Array.from(merged.values());
  };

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
        const proofItems = getSchoolProofs(p);
        const lifecycle = evaluateSchoolLifecycle(p, assignedOfficer, proofItems);
        return {
          project: p,
          assignedOfficer,
          readiness: lifecycle.readinessScore,
          proofCount: proofItems.length,
          lifecycle,
        };
      }),
    [projects, roster, govSharedProofs]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedProjects.filter(({ project, assignedOfficer, readiness, lifecycle }) => {
      if (zoneFilter !== 'ALL' && project.zone !== zoneFilter) return false;
      if (districtFilter !== 'ALL' && project.district !== districtFilter) return false;
      if (readinessFilter === 'READY' && readiness < 80) return false;
      if (readinessFilter === 'ATTENTION' && readiness >= 80) return false;
      if (readinessFilter === 'SLA_RISK' && lifecycle.slaRisk === 'On Track') return false;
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

  const handleAutoBalanceOfficers = () => {
    let nextRoster = roster;
    let assignedCount = 0;
    for (const row of enrichedProjects) {
      if (!row.assignedOfficer) {
        const best = recommendBalancedOfficer(row.project, nextRoster);
        if (best) {
          nextRoster = assignOfficerToSchool(nextRoster, best.id, row.project.schoolName);
          assignedCount += 1;
        }
      }
    }
    if (assignedCount === 0) {
      onNotify('ok', 'All schools already have an active Nodal / Field Officer assigned.');
      return;
    }
    setRoster(nextRoster);
    saveFieldRoster(nextRoster);
    onNotify('ok', `Auto-balanced ${assignedCount} unassigned school(s) to the least-loaded active district officers.`);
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

      {/* Live DPDP / Annexure A Privacy Firewall Notice */}
      {(privacyCfg.hideInternalCostsFromGov || privacyCfg.maskPersonalPii) && (
        <div className="px-4 py-2.5 rounded-2xl bg-[#f3cd82]/10 border border-[#f6d48f]/30 text-[11px] text-[#fff1d0] flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
            <span>
              <strong>Annexure A Data Privacy Firewall Active (GA-01):</strong> Internal EPC costs, contractor profit margins, and employee personal phone/salary PII are strictly excluded from Government views &amp; CSV exports (DPDP Act O.33 / O.43).
            </span>
          </span>
          <span className="font-mono text-[10px] text-[#f6d48f] shrink-0">
            Retention: {privacyCfg.retentionYears}Y
          </span>
        </div>
      )}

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
            {govSharedProofs.length} geo-tagged media proof{govSharedProofs.length === 1 ? '' : 's'} synced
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
          onChange={(e) => setReadinessFilter(e.target.value as 'ALL' | 'READY' | 'ATTENTION' | 'SLA_RISK')}
          className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#f6d48f]"
        >
          <option value="ALL">All Readiness &amp; SLA</option>
          <option value="READY">Audit Ready (≥80%)</option>
          <option value="ATTENTION">Needs Action (&lt;80%)</option>
          <option value="SLA_RISK">SLA Risk / Breached</option>
        </select>
        <button
          type="button"
          onClick={handleAutoBalanceOfficers}
          className="px-3 py-2 rounded-xl bg-[#f3cd82]/16 hover:bg-[#f3cd82]/26 border border-[#f6d48f]/40 text-[11px] font-bold text-[#fff1d0] inline-flex items-center gap-1.5 transition-colors"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#f6d48f]" />
          <span>Auto-Balance Officers</span>
        </button>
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
              {filteredRows.map(({ project, assignedOfficer, readiness, proofCount, lifecycle }) => (
                <tr key={project.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="p-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-white">{project.schoolName}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border ${
                          lifecycle.slaRisk === 'SLA Breached'
                            ? 'bg-rose-500/18 text-rose-300 border-rose-500/40'
                            : lifecycle.slaRisk === 'At Risk'
                              ? 'bg-amber-500/18 text-amber-200 border-amber-500/40'
                              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {lifecycle.slaRisk}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#cdc3b6] mt-0.5">
                      {project.zone} • <span className="text-[#f6d48f]">{project.district}</span> • {project.capacityKw} kW
                    </div>
                    <div className="text-[10px] font-mono text-[#9e9486]">
                      {project.code} • {project.contractor} • Target: {project.targetDate}
                    </div>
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

                  <td className="p-3.5 space-y-1.5">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" /> Survey Done
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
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
                      <button
                        type="button"
                        onClick={() => setInspectProject(project)}
                        aria-label={`Open Proof Pack for ${project.schoolName}`}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                          proofCount > 0
                            ? 'bg-[#f3cd82]/22 text-[#fff1d0] border-[#f6d48f]/50 hover:bg-[#f3cd82]/32'
                            : 'bg-white/[0.07] text-[#efe8de] border-white/18 hover:bg-white/15'
                        }`}
                      >
                        <Camera className="w-3 h-3 text-[#f6d48f]" />
                        <span>Proof Pack ({proofCount})</span>
                      </button>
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
                      Billing Gates: <strong className="text-sky-300">{lifecycle.billingEligibility.eligibleCount}/4</strong>
                    </div>
                  </td>

                  <td className="p-3.5 text-right space-y-1">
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
                    <div className="text-[9.5px] text-[#cdc3b6] max-w-[140px] ml-auto truncate" title={lifecycle.missingRequirements.join(' · ')}>
                      {lifecycle.missingRequirements[0] ? `Next: ${lifecycle.missingRequirements[0]}` : 'All 6 Gates Complete'}
                    </div>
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

      {/* Portal Modal: School Proof Pack Viewer & Official Government Inspection Upload (G.35 / O.33) */}
      {inspectProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Government Proof Pack for ${inspectProject.schoolName}`}
            className="fixed inset-0 z-[105] pointer-events-auto bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setInspectProject(null)}
          >
            <div
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#14110e] border border-[#f6d48f]/35 shadow-2xl p-5 space-y-4 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-3">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#f6d48f]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Official School Proof Pack &amp; Inspection Sign-Off
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">{inspectProject.schoolName}</h3>
                  <div className="text-[11px] text-[#cdc3b6]">
                    {inspectProject.zone} • {inspectProject.district} • {inspectProject.capacityKw} kW •{' '}
                    <span className="font-mono text-[#f6d48f]">{inspectProject.code}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectProject(null)}
                  aria-label="Close School Proof Pack"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-3.5 py-2.5 rounded-2xl bg-[#f3cd82]/10 border border-[#f6d48f]/30 text-[11px] text-[#fff1d0] flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
                <span>
                  <strong>Package O Privacy Firewall Enforced:</strong> Displaying verified government-shared proofs only (Site Surveys, Delivery ePODs, Installation Photos, Commissioning &amp; Official Gov Inspections). Contractor internal fuel/toll expense receipts remain strictly blocked from GA-01.
                </span>
              </div>

              {/* 6-Gate Proof-Backed Lifecycle & K.38–K.41 Milestone Readiness Breakdown */}
              {(() => {
                const matchedRow = enrichedProjects.find((r) => r.project.id === inspectProject.id);
                if (!matchedRow) return null;
                const { lifecycle } = matchedRow;
                return (
                  <div className="p-3.5 rounded-2xl bg-black/35 border border-white/14 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
                        <span>6-Gate School Lifecycle Readiness: {lifecycle.readinessScore}%</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#f6d48f]">
                          SLA: {lifecycle.slaRisk}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                          K.38–K.41 Billing Eligible: {lifecycle.billingEligibility.eligibleCount}/4
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {lifecycle.gates.map((gate) => (
                        <div
                          key={gate.id}
                          className={`p-2.5 rounded-xl border text-[11px] ${
                            gate.passed
                              ? 'bg-emerald-500/10 border-emerald-400/30'
                              : 'bg-white/[0.04] border-white/12'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span className={gate.passed ? 'text-emerald-300' : 'text-white'}>
                              {gate.label}
                            </span>
                            <span className="font-mono text-[#f6d48f] shrink-0">
                              {gate.points}/{gate.maxPoints}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#cdc3b6] mt-0.5">{gate.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <ProofGalleryPanel
                roleBadge="GA-01"
                schoolFilter={inspectProject.schoolName}
                title={`Verified Field & Delivery Media Proofs — ${inspectProject.schoolName}`}
                emptyMessage="No geo-tagged field or delivery media proofs uploaded yet for this school. Field engineers (FE-01), fleet drivers (FL-01), and subcontractors (SC-01) can upload proofs that sync here automatically."
              />

              <div className="pt-2 border-t border-white/12 space-y-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-[#f6d48f]" />
                  <span>Record Official Government Joint Inspection Proof &amp; Signature (G.35 / G.36)</span>
                </div>
                <MediaProofUploader
                  uploaderBadge="GA-01"
                  uploaderName={`${official.name} (${official.badgeId})`}
                  defaultCategory="gov-inspection"
                  allowedCategories={['gov-inspection']}
                  schoolCode={inspectProject.schoolId || inspectProject.code}
                  schoolName={inspectProject.schoolName}
                  projectCode={inspectProject.code}
                  includeSignature
                  defaultSignerRole={official.designation || 'Government Nodal Inspector'}
                  compact
                  onUploaded={(item) =>
                    onNotify(
                      'ok',
                      `Official Government Inspection proof (${item.checksum}) recorded for ${inspectProject.schoolName}.`
                    )
                  }
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
