import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Eye, EyeOff, Lock, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import {
  PRIVACY_CONFIG_EVENT,
  PRIVACY_DOMAINS,
  PortalRoleBadge,
  PrivacyAccessLevel,
  PrivacyControlConfig,
  getRolePrivacyProfile,
  loadPrivacyConfig,
} from './dataPrivacyPolicy';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  roleBadge: PortalRoleBadge;
  userName: string;
}

const LEVEL_BADGE: Record<PrivacyAccessLevel, { label: string; cls: string }> = {
  FULL: { label: 'FULL', cls: 'bg-emerald-500/18 text-emerald-300 border-emerald-400/35' },
  SCOPED: { label: 'SCOPED', cls: 'bg-[#f3cd82]/18 text-[#f6d48f] border-[#f6d48f]/40' },
  REDACTED: { label: 'MASKED', cls: 'bg-sky-500/18 text-sky-300 border-sky-400/35' },
  DENIED: { label: 'BLOCKED', cls: 'bg-rose-500/18 text-rose-300 border-rose-400/35' },
};

export const PrivacyScopeModal: React.FC<Props> = ({ isOpen, onClose, roleBadge, userName }) => {
  const [config, setConfig] = useState<PrivacyControlConfig>(() => loadPrivacyConfig());

  useEffect(() => {
    const sync = () => setConfig(loadPrivacyConfig());
    window.addEventListener(PRIVACY_CONFIG_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_CONFIG_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const profile = getRolePrivacyProfile(roleBadge, config);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] pointer-events-auto flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Data Privacy & Portal Boundaries"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto rounded-[28px] lg-glass p-5 sm:p-6 space-y-5 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/14 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest text-[#f6d48f]">
              <ShieldCheck className="w-3.5 h-3.5" /> Annexure A · Package O Data Privacy Firewall
            </div>
            <h2 className="text-base sm:text-lg font-display font-bold text-white flex items-center gap-2 flex-wrap">
              <span>{profile.roleTitle}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#f3cd82]/18 text-[#f6d48f] border border-[#f6d48f]/35">
                {profile.badge}
              </span>
            </h2>
            <p className="text-xs text-[#cdc3b6]">
              Signed in as <strong className="text-white">{userName}</strong> · DPDP Retention: {config.retentionYears} Years · PII Masking:{' '}
              <strong className={config.maskPersonalPii ? 'text-emerald-300' : 'text-amber-300'}>
                {config.maskPersonalPii ? 'ACTIVE' : 'OFF'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy scope modal"
            className="w-8 h-8 rounded-full lg-tool flex items-center justify-center text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-400/25 space-y-2">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4" /> Authorized Visibility ({profile.badge})
            </div>
            <ul className="space-y-1.5 text-[11px] text-white/90">
              {profile.canSee.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/8 border border-rose-400/25 space-y-2">
            <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
              <EyeOff className="w-4 h-4" /> Strictly Hidden / Blocked Data
            </div>
            <ul className="space-y-1.5 text-[11px] text-rose-100/90">
              {profile.cannotSee.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#f3cd82]/8 border border-[#f6d48f]/28 space-y-1.5">
          <div className="text-[11px] font-bold text-[#f6d48f] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Enforced Security &amp; Governance Locks
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.hardLocks.map((lock) => (
              <span
                key={lock}
                className="px-2.5 py-1 rounded-full bg-black/35 border border-[#f6d48f]/25 text-[10.5px] text-[#fff1d0]"
              >
                {lock}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-black/35 border border-white/12 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-white/10 text-xs font-bold text-white">
            Domain-by-Domain Privacy Rules ({PRIVACY_DOMAINS.length} Domains)
          </div>
          <div className="divide-y divide-white/10 max-h-60 overflow-y-auto">
            {PRIVACY_DOMAINS.map((domain) => {
              const dec = profile.matrix[domain.id];
              const st = LEVEL_BADGE[dec.level];
              return (
                <div
                  key={domain.id}
                  className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white">
                      {domain.label} <span className="text-[10px] font-mono text-[#cdc3b6]">({domain.annexureRef})</span>
                    </div>
                    <div className="text-[#cdc3b6]">{dec.reason}</div>
                  </div>
                  <span className={`shrink-0 w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${st.cls}`}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
