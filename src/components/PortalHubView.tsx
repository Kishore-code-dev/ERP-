import React, { useState } from 'react';
import {
  Layers,
  Building2,
  Users,
  DollarSign,
  Briefcase,
  Activity,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Check,
} from 'lucide-react';
import { Portal, ApprovalItem, AuditLog } from '../types/portal';
import { calculateEnterpriseHealthScore } from '../utils/portalManager';

interface PortalHubViewProps {
  portals: Portal[];
  onSelectPortal: (portal: Portal) => void;
  onOpenRegisterModal: () => void;
  pendingApprovals: ApprovalItem[];
  auditLogs: AuditLog[];
  onQuickAddModule: (portal: Portal) => void;
  canManagePortals?: boolean;
}

export const PortalHubView: React.FC<PortalHubViewProps> = ({
  portals,
  onSelectPortal,
  onOpenRegisterModal,
  pendingApprovals,
  auditLogs,
  onQuickAddModule,
  canManagePortals = true,
}) => {
  const health = calculateEnterpriseHealthScore(portals);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const isSinglePortal = portals.length === 1;
  const directoryGridClass = isSinglePortal
    ? 'grid grid-cols-1 gap-5'
    : portals.length === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-5'
      : 'grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5';

  const copyTemplatePrompt = () => {
    const template = `Here is the next portal for the enterprise centerline web app:
Portal Name: [e.g. Legal & Corporate Counsel]
Code: [e.g. LGL-06]
Department: [e.g. Legal & Risk Affairs]
Lead Role: [e.g. General Counsel]
Modules:
1. Module Name: [e.g. Contract Lifecycle & NDA Vault]
   Functionalities:
   - Automated Contract Risk Redlining
   - Multi-party Digital Execution & Signatures
   - Vendor Clause Repository
2. Module Name: [e.g. Intellectual Property & Patents]
   Functionalities:
   - Trademark Renewal Monitoring
   - Patent Prosecution Calendar
   - Infringement Notice Dispatches`;

    navigator.clipboard.writeText(template);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2500);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Building2':
        return <Building2 className="w-5 h-5" />;
      case 'Users':
        return <Users className="w-5 h-5" />;
      case 'DollarSign':
        return <DollarSign className="w-5 h-5" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5" />;
      default:
        return <Layers className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-200">
      {/* Spatial Liquid-Glass Hero Banner */}
      <div className="rounded-[24px] sm:rounded-[30px] lg-glass lg-sheen p-5 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#fff1d0]">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>Enterprise Centerline Operations · Unified Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl lg-display lux-gold-text leading-tight">
              Centralized Enterprise Business Management
            </h1>
            <p className="text-white/88 text-xs sm:text-sm leading-relaxed">
              All specialized portals, division workflows, cross-department governance, and executive decision-making unified into one spatial liquid-glass command suite.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            {canManagePortals ? (
              <>
                <button
                  onClick={onOpenRegisterModal}
                  className="px-5 py-2.5 rounded-full lg-primary-btn text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Register Next Portal</span>
                </button>
                <button
                  onClick={copyTemplatePrompt}
                  className="px-4 py-2.5 rounded-full lg-tool text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                  title="Copy portal specification template to give in chat"
                >
                  {copiedTemplate ? (
                    <>
                      <Check className="w-4 h-4 text-[#fff1d0]" />
                      <span className="text-[#fff1d0]">Template Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white/90" />
                      <span>Copy Portal Prompt Format</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              portals[0] && (
                <button
                  onClick={() => onSelectPortal(portals[0])}
                  className="px-5 py-2.5 rounded-full lg-primary-btn text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>Open {portals[0].name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )
            )}
          </div>
        </div>

        {/* System Vital KPIs (Recessed Dark Smoked-Glass Wells inside Luminous Frosted Shell) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 mt-6 sm:mt-7 pt-5 sm:pt-6 border-t border-white/18">
          <div className="lg-tile rounded-[18px] sm:rounded-[20px] p-3.5 sm:p-4">
            <div className="text-[11px] sm:text-xs font-medium text-white/75 mb-1.5 flex items-start justify-between gap-2">
              <span className="leading-snug">Centerline Health</span>
              <Activity className="w-3.5 h-3.5 text-[#fff1d0] shrink-0 mt-0.5" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums">{health.score}%</div>
            <div className="text-[11px] text-[#c3ddf2] mt-1 leading-snug">
              {health.operationalModules} / {health.totalModules} modules operational
            </div>
          </div>

          <div className="lg-tile rounded-[18px] sm:rounded-[20px] p-3.5 sm:p-4">
            <div className="text-[11px] sm:text-xs font-medium text-white/75 mb-1.5 flex items-start justify-between gap-2">
              <span className="leading-snug">Active Portals</span>
              <Layers className="w-3.5 h-3.5 text-[#c3ddf2] shrink-0 mt-0.5" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums">{health.totalPortals}</div>
            <div className="text-[11px] text-[#dcebf7] mt-1 leading-snug">
              {health.totalModules} centralized modules
            </div>
          </div>

          <div className="lg-tile rounded-[18px] sm:rounded-[20px] p-3.5 sm:p-4">
            <div className="text-[11px] sm:text-xs font-medium text-white/75 mb-1.5 flex items-start justify-between gap-2">
              <span className="leading-snug">Enterprise Decisions</span>
              <Clock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0 mt-0.5" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#fff1d0] font-mono tabular-nums">
              {pendingApprovals.filter((a) => a.status === 'pending').length}
            </div>
            <div className="text-[11px] text-[#fae6ba] mt-1 leading-snug">
              Requires executive sign-off
            </div>
          </div>

          <div className="lg-tile rounded-[18px] sm:rounded-[20px] p-3.5 sm:p-4">
            <div className="text-[11px] sm:text-xs font-medium text-white/75 mb-1.5 flex items-start justify-between gap-2">
              <span className="leading-snug">Governance Status</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#fff1d0] shrink-0 mt-0.5" />
            </div>
            <div className="text-lg sm:text-2xl font-bold text-white font-mono">SOC2 / ISO</div>
            <div className="text-[11px] text-[#c3ddf2] mt-1 leading-snug">Continuous Audit Active</div>
          </div>
        </div>
      </div>

      {/* Portal Onboarding Strip (Super Admin Only) */}
      {canManagePortals && (
        <div className="p-4 sm:p-5 rounded-[22px] sm:rounded-[24px] lg-glass flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#d6e9f7] shrink-0 mt-0.5">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                Expandable Enterprise Portal Registry
              </h2>
              <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
                Register new division portals dynamically with dedicated modules, governance controls, and live telemetry rollups across OmniCenter.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
            <button
              onClick={onOpenRegisterModal}
              className="w-full md:w-auto px-4 py-2 rounded-full lg-primary-btn text-xs font-semibold whitespace-nowrap"
            >
              Register in UI
            </button>
          </div>
        </div>
      )}

      {/* Portals Directory Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
              <span>{isSinglePortal ? 'Assigned Workspace Portal' : 'Enterprise Portals Directory'}</span>
              <span className="text-xs font-normal text-white/75">
                ({portals.length} {portals.length === 1 ? 'active business unit' : 'active business units'})
              </span>
            </h2>
            <p className="text-xs text-white/75">
              {isSinglePortal
                ? 'Launch your assigned multi-module workspace or jump directly into any operational area below'
                : 'Select any portal below to enter its multi-module dashboard workspace'}
            </p>
          </div>

          {canManagePortals && (
            <button
              onClick={onOpenRegisterModal}
              className="text-xs text-white hover:underline font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Portal</span>
            </button>
          )}
        </div>

        <div className={directoryGridClass}>
          {portals.map((portal) => (
            <div
              key={portal.id}
              className="rounded-[24px] sm:rounded-[28px] lg-glass hover:border-white/40 overflow-hidden flex flex-col justify-between transition-all group"
            >
              {/* Card Header */}
              <div className="p-4 sm:p-5 border-b border-white/16">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-white group-hover:scale-105 transition-transform shrink-0">
                      {getIcon(portal.icon)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-xs font-bold text-[#fff1d0]">
                          {portal.code}
                        </span>
                        <span className="text-white/45">·</span>
                        <span className="text-xs text-white/78 font-medium truncate">
                          {portal.department}
                        </span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white mt-0.5 truncate">
                        {portal.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold capitalize text-[#c3ddf2] shrink-0">
                    {portal.status}
                  </span>
                </div>

                <p className="text-xs text-white/84 leading-relaxed">
                  {portal.tagline}
                </p>
              </div>

              {/* Modules breakdown (Recessed smoked wells; expands across width when 1 portal is assigned) */}
              <div className="p-4 sm:p-5 space-y-3 flex-1">
                <div className="flex items-center justify-between text-xs font-semibold text-white/78">
                  <span className="text-[11px] font-semibold">
                    Integrated Modules ({portal.modules.length})
                  </span>
                  {canManagePortals && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAddModule(portal);
                      }}
                      className="text-[11px] text-[#fff1d0] hover:text-white font-medium flex items-center gap-1"
                    >
                      + Add Module
                    </button>
                  )}
                </div>

                <div
                  className={
                    isSinglePortal
                      ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3'
                      : 'space-y-2'
                  }
                >
                  {portal.modules.map((module) => (
                    <div
                      key={module.id}
                      onClick={() => onSelectPortal(portal)}
                      className="cursor-pointer p-3 sm:p-3.5 rounded-[18px] lg-tile hover:bg-black/60 hover:border-white/28 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white truncate">
                          {module.name}
                        </div>
                        <div className="text-[11px] text-white/72 truncate mt-0.5">
                          {module.description}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-[#fff1d0] tabular-nums">
                          {module.metric.value}
                        </div>
                        <div className="text-[10px] text-[#c3ddf2]">
                          {module.metric.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-4 sm:px-5 py-3.5 border-t border-white/16 bg-black/28 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-white/78 flex items-center gap-1.5 min-w-0">
                  <Users className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
                  <span className="truncate">
                    Lead: <strong className="text-white">{portal.leadRole}</strong>
                  </span>
                </div>

                <button
                  onClick={() => onSelectPortal(portal)}
                  className="px-4 py-2 sm:py-1.5 rounded-full lg-primary-btn text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ml-auto"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Portal Executive Audit Trail */}
      <div className="rounded-[24px] lg-glass p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#f6d48f] shrink-0" />
              <span>Centerline Governance &amp; Operational Audit Trail</span>
            </h2>
            <p className="text-xs text-[#bcae9f] mt-0.5">
              Live consolidated stream of actions and regulatory compliance events across all portals
            </p>
          </div>
          <span className="text-xs font-mono text-[#f6d48f]">
            Realtime Stream
          </span>
        </div>

        {/* Mobile Card Stream (< md) */}
        <div className="md:hidden space-y-2.5">
          {auditLogs.map((log) => (
            <div key={log.id} className="lg-tile rounded-[18px] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white truncate">{log.portalName}</span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold capitalize shrink-0 ${
                    log.status === 'success' ? 'text-[#f6d48f]' : 'text-[#e39a4b]'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {log.status}
                </span>
              </div>
              <div className="text-xs text-white/90 leading-snug">{log.action}</div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/70 pt-1">
                <span>{log.actor} · {log.module}</span>
                <span className="font-mono">{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-[#e2d8cc]">
            <thead className="text-[11px] font-semibold text-[#bcae9f] border-b border-[#f6d48f]/18">
              <tr>
                <th className="py-2.5 px-3">Portal &amp; Code</th>
                <th className="py-2.5 px-3">Module</th>
                <th className="py-2.5 px-3">Action Description</th>
                <th className="py-2.5 px-3">Executive Actor</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f6d48f]/12 font-medium">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f6d48f]/[0.06] transition-colors">
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-[#fdfbf7]">{log.portalName}</span>
                  </td>
                  <td className="py-2.5 px-3 text-[#bcae9f]">{log.module}</td>
                  <td className="py-2.5 px-3 text-[#f6efe4]">{log.action}</td>
                  <td className="py-2.5 px-3 text-[#dcebf7]">{log.actor}</td>
                  <td className="py-2.5 px-3 text-[#bcae9f] font-mono text-[11px]">{log.timestamp}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold capitalize ${
                        log.status === 'success'
                          ? 'text-[#f6d48f]'
                          : 'text-[#e39a4b]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
