import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  PRIVACY_DOMAINS,
  PortalRoleBadge,
  PrivacyAccessLevel,
  PrivacyControlConfig,
  ROLE_BADGE_ORDER,
  buildPrivacyMatrixCsv,
  getRolePrivacyProfile,
  loadPrivacyConfig,
  savePrivacyConfig,
} from '../../privacy/dataPrivacyPolicy';

interface Props {
  onPolicyChanged?: (detail: string) => void;
}

const LEVEL_STYLES: Record<PrivacyAccessLevel, { label: string; cls: string }> = {
  FULL: {
    label: 'FULL',
    cls: 'bg-emerald-500/18 text-emerald-300 border-emerald-400/35',
  },
  SCOPED: {
    label: 'SCOPED',
    cls: 'bg-[#f3cd82]/18 text-[#f6d48f] border-[#f6d48f]/40',
  },
  REDACTED: {
    label: 'MASKED',
    cls: 'bg-sky-500/16 text-sky-300 border-sky-400/35',
  },
  DENIED: {
    label: 'BLOCKED',
    cls: 'bg-rose-500/16 text-rose-300 border-rose-400/35',
  },
};

export const DataPrivacyMatrixView: React.FC<Props> = ({ onPolicyChanged }) => {
  const [config, setConfig] = useState<PrivacyControlConfig>(() => loadPrivacyConfig());
  const [selectedRole, setSelectedRole] = useState<PortalRoleBadge>('GA-01');
  const [sensitivityFilter, setSensitivityFilter] = useState<'ALL' | 'Critical' | 'High' | 'Operational'>('ALL');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const updateToggle = <K extends keyof PrivacyControlConfig>(
    key: K,
    value: PrivacyControlConfig[K],
    description: string
  ) => {
    const next: PrivacyControlConfig = {
      ...config,
      [key]: value,
      lastUpdated: new Date().toISOString().slice(0, 10),
      updatedBy: 'Aishvarya S (SA-00)',
    };
    setConfig(next);
    savePrivacyConfig(next);
    onPolicyChanged?.(description);
    notify(description);
  };

  const roleProfile = useMemo(
    () => getRolePrivacyProfile(selectedRole, config),
    [selectedRole, config]
  );

  const visibleDomains = useMemo(
    () =>
      sensitivityFilter === 'ALL'
        ? PRIVACY_DOMAINS
        : PRIVACY_DOMAINS.filter((d) => d.sensitivity === sensitivityFilter),
    [sensitivityFilter]
  );

  const handleExportCsv = () => {
    const csv = buildPrivacyMatrixCsv(config);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `annexure-a-data-privacy-matrix-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported Annexure A Data Privacy & Role Access Matrix (CSV).');
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="p-5 rounded-[24px] lg-glass flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#f6d48f]">
            <ShieldCheck className="w-4 h-4" /> Annexure A · Package O — Data Privacy, DPDP Act &amp; Portal Boundaries
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white">
            Cross-Portal Data Visibility &amp; Privacy Firewall (10 Portals × 12 Domains)
          </h2>
          <p className="text-xs text-[#cdc3b6] max-w-3xl">
            Enforces strict data isolation between Government Officials, Contractors, Subcontractors, Regional/District Managers, Schools, Warehouses, Field Engineers, and Fleet Controllers per Annexure A (O.03, O.31–O.33, O.43 DPDP &amp; CERT-In).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/18 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#f6d48f]" /> Export Matrix CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full lg-primary-btn text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Policy Dossier
          </button>
        </div>
      </div>

      {toast && (
        <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Live Privacy Firewall Controls (Package O.31–O.43) */}
      <div className="p-5 rounded-[24px] lg-glass space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sliders className="w-4 h-4 text-[#f6d48f]" />
            <span>Live Privacy-by-Design Enforcement Controls (Applied Immediately Across All Portals)</span>
          </div>
          <span className="text-[11px] font-mono text-[#cdc3b6]">
            Retention Policy (O.31): {config.retentionYears} Years · Updated {config.lastUpdated}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[
            {
              key: 'maskPersonalPii' as const,
              title: 'DPDP Personal PII Masking (O.33 / O.43)',
              desc: 'Masks personal mobile numbers & driver licence IDs in non-HR and external portal tables.',
              active: config.maskPersonalPii,
            },
            {
              key: 'hideInternalCostsFromGov' as const,
              title: 'Hide Internal EPC Costs from Gov (GA-01)',
              desc: 'Blocks contractor margins, internal costs & staff salaries from Government Authority views.',
              active: config.hideInternalCostsFromGov,
            },
            {
              key: 'hidePrimaryContractFromSub' as const,
              title: 'Hide Primary Tender Value from Subcontractors (SC-01)',
              desc: 'Commercial firewall isolating primary EPC contract values & rival subcontractor rates.',
              active: config.hidePrimaryContractFromSub,
            },
            {
              key: 'hideSupplierRatesFromWarehouse' as const,
              title: 'Hide Vendor Rates from Warehouse (WM-01)',
              desc: 'Masks OEM purchase unit prices & stock valuation from regional store operators.',
              active: config.hideSupplierRatesFromWarehouse,
            },
            {
              key: 'requireDriverGpsConsent' as const,
              title: 'Require Revocable Driver GPS Consent (E.18)',
              desc: 'Blocks live Google Maps vehicle tracking unless active driver consent is verified.',
              active: config.requireDriverGpsConsent,
            },
            {
              key: 'enforceStrictGeoIsolation' as const,
              title: 'Strict Zone / District / School Isolation',
              desc: 'Locks RM-01 to Zones, DM-01 to Districts, SM-01 to own School, FE-01 to assigned tasks.',
              active: config.enforceStrictGeoIsolation,
            },
          ].map((ctrl) => (
            <div
              key={ctrl.key}
              className="p-3.5 rounded-2xl bg-black/35 border border-white/12 flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-bold text-white">{ctrl.title}</div>
                <div className="text-[11px] text-[#cdc3b6] leading-relaxed">{ctrl.desc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={ctrl.active}
                aria-label={ctrl.title}
                onClick={() =>
                  updateToggle(
                    ctrl.key,
                    !ctrl.active,
                    `${ctrl.title}: ${!ctrl.active ? 'ENABLED' : 'DISABLED'}`
                  )
                }
                className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                  ctrl.active
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-white/10 text-[#cdc3b6] border-white/20'
                }`}
              >
                {ctrl.active ? 'ON' : 'OFF'}
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/12 text-xs">
          <div className="flex items-center gap-2 text-[#f6d48f]">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              <strong>Immutable Segregation of Duties:</strong> Super Admin (SA-00) can configure privacy &amp; roles but is permanently blocked from approving invoices, expenses, or government handovers.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#cdc3b6] text-[11px]">Audit &amp; DPDP Retention (O.31):</span>
            {([3, 5, 7] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() =>
                  updateToggle('retentionYears', yr, `Data retention policy set to ${yr} years (O.31).`)
                }
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${
                  config.retentionYears === yr
                    ? 'lg-primary-btn border-transparent'
                    : 'bg-white/[0.06] text-[#dfd7ce] border-white/15 hover:bg-white/12'
                }`}
              >
                {yr}Y
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Role-by-Role Privacy Inspector ("Who Can See What vs Who Is Blocked") */}
      <div className="p-5 rounded-[24px] lg-glass space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#f6d48f]" />
            <span>Role Privacy Inspector — Verify Exact Boundaries Before Client/Gov Demo</span>
          </div>
          <span className="text-[11px] text-[#cdc3b6]">Select any portal role below</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ROLE_BADGE_ORDER.map((badge) => {
            const prof = getRolePrivacyProfile(badge, config);
            const active = selectedRole === badge;
            return (
              <button
                key={badge}
                type="button"
                onClick={() => setSelectedRole(badge)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all ${
                  active
                    ? 'lg-primary-btn border-transparent'
                    : 'bg-white/[0.06] text-[#e7e0d6] border-white/15 hover:bg-white/12'
                }`}
              >
                <span className="font-mono mr-1">{badge}</span>
                <span>{prof.roleTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-400/25 space-y-2.5">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4" /> WHO CAN SEE ({roleProfile.badge} Allowed Scope)
            </div>
            <p className="text-[11px] text-[#dfd7ce]">{roleProfile.scopeSummary}</p>
            <ul className="space-y-1.5 text-[11px] text-white/90">
              {roleProfile.canSee.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/8 border border-rose-400/25 space-y-2.5">
            <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
              <EyeOff className="w-4 h-4" /> STRICTLY HIDDEN / BLOCKED FOR {roleProfile.badge}
            </div>
            <ul className="space-y-1.5 text-[11px] text-rose-100/90">
              {roleProfile.cannotSee.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#f3cd82]/8 border border-[#f6d48f]/28 space-y-2.5">
            <div className="text-xs font-bold text-[#f6d48f] flex items-center gap-1.5">
              <Lock className="w-4 h-4" /> HARD SECURITY LOCKS ({roleProfile.annexureRef})
            </div>
            <ul className="space-y-1.5 text-[11px] text-[#fff1d0]/90">
              {roleProfile.hardLocks.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full 10-Portal × 12-Domain Matrix Table */}
      <div className="rounded-[24px] lg-glass overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/12 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-white">
            Complete Portal Data Privacy Matrix (Annexure A Packages B–O)
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Critical', 'High', 'Operational'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSensitivityFilter(level)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  sensitivityFilter === level
                    ? 'lg-primary-btn border-transparent'
                    : 'bg-white/[0.06] text-[#cdc3b6] border-white/15 hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] min-w-[1040px]">
            <thead className="bg-black/40 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/12">
              <tr>
                <th className="p-3 sticky left-0 bg-[#12100d] z-10 min-w-[210px]">Sensitive Data Domain</th>
                {ROLE_BADGE_ORDER.map((badge) => (
                  <th
                    key={badge}
                    className={`p-2.5 text-center font-mono ${
                      selectedRole === badge ? 'text-[#f6d48f] bg-[#f3cd82]/10' : ''
                    }`}
                  >
                    {badge}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {visibleDomains.map((domain) => (
                <tr key={domain.id} className="hover:bg-white/[0.03]">
                  <td className="p-3 sticky left-0 bg-[#12100d]/95 z-10 border-r border-white/10">
                    <div className="font-bold text-white">{domain.label}</div>
                    <div className="text-[10px] text-[#cdc3b6] mt-0.5">
                      {domain.annexureRef} · <span className="text-[#f6d48f]">{domain.sensitivity}</span>
                    </div>
                  </td>
                  {ROLE_BADGE_ORDER.map((badge) => {
                    const decision = getRolePrivacyProfile(badge, config).matrix[domain.id];
                    const style = LEVEL_STYLES[decision.level];
                    return (
                      <td
                        key={badge}
                        className={`p-2 text-center ${
                          selectedRole === badge ? 'bg-[#f3cd82]/8' : ''
                        }`}
                        title={`${badge} — ${decision.reason}`}
                      >
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${style.cls}`}
                        >
                          {style.label}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
