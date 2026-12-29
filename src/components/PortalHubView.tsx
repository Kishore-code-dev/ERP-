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
  Truck,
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
  canManagePortals = false,
}) => {
  const health = calculateEnterpriseHealthScore(portals);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const pendingCount = pendingApprovals.filter((a) => a.status === 'pending').length;
  const isSinglePortal = portals.length === 1;
  const singlePortal = isSinglePortal ? portals[0] : null;

  const copyTemplatePrompt = () => {
    const template = `Here is the next portal for the government school solar ERP:
Portal Name: [e.g. State Audit & Quality Wing]
Code: [e.g. AQ-01]
Department: [e.g. Government Solar Audit]
Lead Role: [e.g. Chief Solar Inspector]
Modules:
1. Module Name: [e.g. District Proof & Compliance Registry]`;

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
      case 'Truck':
        return <Truck className="w-5 h-5" />;
      default:
        return <Layers className="w-5 h-5" />;
    }
  };

  const gridColsClass =
    portals.length === 1
      ? 'grid-cols-1'
      : portals.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';

  return (
    <div className="space-y-6 sm:space-y-7 lg-rise">
      {/* Hero Government School Solar ERP Liquid-Glass Shell */}
      <div className="rounded-[28px] sm:rounded-[32px] lg-glass p-5 sm:p-7 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#fff1d0]">
              <Compass className="w-3.5 h-3.5 text-[#f6d48f]" />
              <span>Government School Solar Program · Unified ERP Hub</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-white tracking-tight leading-tight">
              Zone-to-School Solar <span className="lux-gold-text">Governance &amp; Fleet ERP</span>
            </h1>
            <p className="text-white/75 text-xs sm:text-sm leading-relaxed">
              Monitor every government school solar plant zone by zone and district by district—from site surveys, officer assignments, and live Google Maps fleet routing to official government inspection proof.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {canManagePortals ? (
              <>
                <button
                  onClick={onOpenRegisterModal}
                  className="px-5 h-10 rounded-full lg-primary-btn text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Register Next Portal</span>
                </button>
                <button
                  onClick={copyTemplatePrompt}
                  className="px-4 h-10 rounded-full lg-tool text-white text-xs font-medium flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {copiedTemplate ? (
                    <>
                      <Check className="w-4 h-4 text-[#f6d48f]" />
                      <span className="text-[#fff1d0]">Template Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white/80" />
                      <span>Copy Portal Prompt Format</span>
                    </>
                  )}
                </button>
              </>
            ) : singlePortal ? (
              <button
                onClick={() => onSelectPortal(singlePortal)}
                className="px-5 h-10 rounded-full lg-primary-btn text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Open {singlePortal.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* System Vital KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-5 border-t border-white/14">
          <div className="rounded-2xl lg-tile p-4">
            <div className="text-[11px] font-medium text-white/70 mb-1 flex items-center justify-between">
              <span>Centerline Health</span>
              <Activity className="w-3.5 h-3.5 text-[#f6d48f]" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{health.score}%</div>
            <div className="text-[11px] text-white/65 mt-0.5">
              {health.operationalModules} / {health.totalModules} modules operational
            </div>
          </div>

          <div className="rounded-2xl lg-tile p-4">
            <div className="text-[11px] font-medium text-white/70 mb-1 flex items-center justify-between">
              <span>Active Portals</span>
              <Layers className="w-3.5 h-3.5 text-[#c3ddf2]" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{health.totalPortals}</div>
            <div className="text-[11px] text-white/65 mt-0.5">
              {health.totalModules} centralized modules
            </div>
          </div>

          <div className="rounded-2xl lg-tile p-4">
            <div className="text-[11px] font-medium text-white/70 mb-1 flex items-center justify-between">
              <span>{canManagePortals ? 'Enterprise Decisions' : 'Pending Notifications'}</span>
              <Clock className="w-3.5 h-3.5 text-[#f6d48f]" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{pendingCount}</div>
            <div className="text-[11px] text-white/65 mt-0.5">
              {canManagePortals ? 'Requires executive sign-off' : 'Scoped to your assigned portal'}
            </div>
          </div>

          <div className="rounded-2xl lg-tile p-4">
            <div className="text-[11px] font-medium text-white/70 mb-1 flex items-center justify-between">
              <span>Governance Status</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#c3ddf2]" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">SOC2 / ISO</div>
            <div className="text-[11px] text-white/65 mt-0.5">Continuous Audit Active</div>
          </div>
        </div>
      </div>

      {/* Expandable Registry Banner (Super Admin Only) */}
      {canManagePortals && (
        <div className="rounded-[24px] lg-glass p-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#f6d48f] shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Expandable Enterprise Portal Registry</h2>
              <p className="text-xs text-white/70 mt-0.5">
                Register new division portals dynamically with dedicated modules, governance controls, and live rollups across OmniCenter.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenRegisterModal}
            className="px-4 h-9 rounded-full lg-primary-btn text-xs font-semibold shrink-0 whitespace-nowrap"
          >
            Register in UI
          </button>
        </div>
      )}

      {/* Eligible Portals Directory */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>{isSinglePortal ? 'Assigned Workspace Portal' : 'Enterprise Portals Directory'}</span>
              <span className="text-xs font-normal text-white/65">
                ({portals.length} active {portals.length === 1 ? 'business unit' : 'business units'})
              </span>
            </h2>
            <p className="text-xs text-white/70 mt-0.5">
              {isSinglePortal
                ? 'Launch your assigned multi-module workspace or jump directly into any operational area below'
                : 'Select any portal below to enter its multi-module dashboard workspace'}
            </p>
          </div>

          {canManagePortals && (
            <button
              onClick={onOpenRegisterModal}
              className="text-xs text-[#fff1d0] hover:text-white font-semibold flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Portal</span>
            </button>
          )}
        </div>

        <div className={`grid ${gridColsClass} gap-4 sm:gap-5`}>
          {portals.map((portal) => (
            <div
              key={portal.id}
              className="rounded-[26px] lg-glass overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 group"
            >
              <div className="p-5 border-b border-white/14">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#fff1d0] shrink-0">
                      {getIcon(portal.icon)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-white/70">
                        <span className="font-mono font-bold text-[#f6d48f]">{portal.code}</span>
                        <span>·</span>
                        <span className="truncate">{portal.department}</span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-[#fff1d0] transition-colors truncate mt-0.5">
                        {portal.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold text-[#c3ddf2] capitalize shrink-0">
                    {portal.status}
                  </span>
                </div>

                <p className="text-xs text-white/75 leading-relaxed">{portal.tagline}</p>
              </div>

              <div className="p-5 space-y-3 flex-1">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span className="font-semibold text-[11px]">
                    Integrated Modules ({portal.modules.length})
                  </span>
                  {canManagePortals && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAddModule(portal);
                      }}
                      className="text-[11px] text-[#fff1d0] hover:text-white font-semibold"
                    >
                      + Add Module
                    </button>
                  )}
                </div>

                <div className={`grid gap-2 ${isSinglePortal ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                  {portal.modules.map((module) => (
                    <button
                      key={module.id}
                      type="button"
                      onClick={() => onSelectPortal(portal)}
                      className="w-full text-left p-3 rounded-2xl lg-tile flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{module.name}</div>
                        <div className="text-[10.5px] text-white/65 truncate">{module.description}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-[#fff1d0]">
                          {module.metric.value}
                        </div>
                        <div className="text-[9.5px] text-[#c3ddf2]">{module.metric.label}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-white/14 flex items-center justify-between gap-3">
                <div className="text-[11px] text-white/75 flex items-center gap-1.5 truncate">
                  <Users className="w-3.5 h-3.5 text-white/65 shrink-0" />
                  <span className="truncate">
                    Lead: <strong className="text-white">{portal.leadRole}</strong>
                  </span>
                </div>

                <button
                  onClick={() => onSelectPortal(portal)}
                  className="px-4 h-9 rounded-full lg-primary-btn text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scoped Workspace Activity & Audit Trail */}
      <div className="rounded-[26px] lg-glass p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
              <span>Scoped Workspace Activity & Audit Trail</span>
            </h2>
            <p className="text-xs text-white/70 mt-0.5">
              {canManagePortals
                ? 'Live consolidated stream of actions and regulatory compliance events across all portals'
                : 'Recent activity restricted strictly to your eligible workspace portal'}
            </p>
          </div>
          <span className="text-xs font-mono text-[#f6d48f]">
            {auditLogs.length} {auditLogs.length === 1 ? 'Event' : 'Events'}
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <div className="rounded-2xl lg-tile py-8 px-4 text-center text-xs text-white/65">
            No activity recorded yet for your eligible portal scope.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl lg-tile">
            <table className="w-full text-left text-xs text-white/85">
              <thead className="border-b border-white/14 text-[11px] font-semibold text-white/65">
                <tr>
                  <th className="py-3 px-4">Portal & Code</th>
                  <th className="py-3 px-4">Module</th>
                  <th className="py-3 px-4">Action Description</th>
                  <th className="py-3 px-4">Executive Actor</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-4 font-semibold text-white">{log.portalName}</td>
                    <td className="py-3 px-4 text-white/70">{log.module}</td>
                    <td className="py-3 px-4 text-white/90">{log.action}</td>
                    <td className="py-3 px-4 text-white/80">{log.actor}</td>
                    <td className="py-3 px-4 text-white/65 font-mono text-[11px]">{log.timestamp}</td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold capitalize ${
                          log.status === 'success' ? 'text-[#f6d48f]' : 'text-[#e86a38]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
