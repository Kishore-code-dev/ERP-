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
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { Portal, PortalModule, ApprovalItem, AuditLog } from '../types/portal';
import { calculateEnterpriseHealthScore } from '../utils/portalManager';

interface PortalHubViewProps {
  portals: Portal[];
  onSelectPortal: (portal: Portal) => void;
  onOpenRegisterModal: () => void;
  pendingApprovals: ApprovalItem[];
  auditLogs: AuditLog[];
  onQuickAddModule: (portal: Portal) => void;
}

export const PortalHubView: React.FC<PortalHubViewProps> = ({
  portals,
  onSelectPortal,
  onOpenRegisterModal,
  pendingApprovals,
  auditLogs,
  onQuickAddModule,
}) => {
  const health = calculateEnterpriseHealthScore(portals);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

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
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hero Executive Centerline Banner */}
      <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 border border-slate-700/80 p-6 sm:p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Enterprise Centerline Dashboard • Single Web App Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Centralized Enterprise Business Management
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              All specialized portals, division workflows, cross-department governance, and executive decision-making unified into one cohesive enterprise operations platform.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={onOpenRegisterModal}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Register Next Portal</span>
            </button>
            <button
              onClick={copyTemplatePrompt}
              className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-600/80 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              title="Copy portal specification template to give in chat"
            >
              {copiedTemplate ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Template Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-blue-400" />
                  <span>Copy Portal Prompt Format</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* System Vital KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-700/60">
          <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>Centerline Health</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{health.score}%</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">
              {health.operationalModules} / {health.totalModules} modules operational
            </div>
          </div>

          <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>Active Portals</span>
              <Layers className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{health.totalPortals}</div>
            <div className="text-[10px] text-blue-300 mt-0.5">
              {health.totalModules} centralized modules
            </div>
          </div>

          <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>Enterprise Decisions</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">
              {pendingApprovals.filter((a) => a.status === 'pending').length}
            </div>
            <div className="text-[10px] text-amber-300 mt-0.5">
              Requires executive sign-off
            </div>
          </div>

          <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>Governance Status</span>
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">SOC2 / ISO</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Continuous Audit Active</div>
          </div>
        </div>
      </div>

      {/* Guide Card: How You Can Give Portals One by One */}
      <div className="p-4 sm:p-5 rounded-2xl bg-blue-950/30 border border-blue-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Ready to create your portals one by one:
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Yes, absolutely! Whenever you give me the <strong>name</strong>, <strong>code</strong>, and <strong>functionalities</strong> for a portal, I will integrate it directly into this centralized web application with dedicated modules, workflows, and metrics. You can also use the UI buttons to test dynamically!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenRegisterModal}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            Register in UI
          </button>
        </div>
      </div>

      {/* Portals Directory Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Enterprise Portals Directory</span>
              <span className="text-xs font-normal text-slate-400">
                ({portals.length} active business units)
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Select any portal below to enter its multi-module dashboard workspace
            </p>
          </div>

          <button
            onClick={onOpenRegisterModal}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Another Portal</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {portals.map((portal) => (
            <div
              key={portal.id}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 shadow-xl overflow-hidden flex flex-col justify-between transition-all group"
            >
              {/* Card Header with Theme Strip */}
              <div className="p-5 border-b border-slate-800/80 bg-slate-900/50">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                      {getIcon(portal.icon)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-300 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
                          {portal.code}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {portal.department}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors mt-0.5">
                        {portal.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                    {portal.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {portal.tagline}
                </p>
              </div>

              {/* Modules breakdown */}
              <div className="p-5 space-y-3 flex-1 bg-slate-900/30">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span className="uppercase tracking-wider text-[10px]">
                    Integrated Modules ({portal.modules.length})
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddModule(portal);
                    }}
                    className="text-[11px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
                  >
                    + Add Module
                  </button>
                </div>

                <div className="space-y-2">
                  {portal.modules.map((module) => (
                    <div
                      key={module.id}
                      onClick={() => onSelectPortal(portal)}
                      className="cursor-pointer p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-blue-500/40 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                        <div className="truncate">
                          <div className="text-xs font-semibold text-slate-200 truncate">
                            {module.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {module.description}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-mono font-bold text-slate-300">
                          {module.metric.value}
                        </div>
                        <div className="text-[9px] text-emerald-400">
                          {module.metric.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer with Lead & Action */}
              <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between">
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Lead: <strong className="text-slate-300">{portal.leadRole}</strong></span>
                </div>

                <button
                  onClick={() => onSelectPortal(portal)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600/90 hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm group-hover:scale-105"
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
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Centerline Governance & Operational Audit Trail</span>
            </h2>
            <p className="text-xs text-slate-400">
              Live consolidated stream of actions and regulatory compliance events across all portals
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded border border-slate-700">
            Realtime Stream
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
              <tr>
                <th className="py-2.5 px-3">Portal & Code</th>
                <th className="py-2.5 px-3">Module</th>
                <th className="py-2.5 px-3">Action Description</th>
                <th className="py-2.5 px-3">Executive Actor</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-white">{log.portalName}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{log.module}</td>
                  <td className="py-2.5 px-3 text-slate-200">{log.action}</td>
                  <td className="py-2.5 px-3 text-blue-300">{log.actor}</td>
                  <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">{log.timestamp}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
                        log.status === 'success'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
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
