import React, { useState } from 'react';
import {
  ArrowLeft,
  PlusCircle,
  Cpu,
  Layers,
  CheckCircle2,
  Play,
  Code,
  ShieldCheck,
  TrendingUp,
  Search,
  Copy,
  Check,
  Zap,
} from 'lucide-react';
import { Portal, ApprovalItem } from '../types/portal';

interface PortalDetailViewProps {
  portal: Portal;
  allPortals: Portal[];
  onBackToHub: () => void;
  onOpenAddModule: () => void;
  onOpenSwitcher: () => void;
  approvals: ApprovalItem[];
  initialActiveModuleId?: string;
}

export const PortalDetailView: React.FC<PortalDetailViewProps> = ({
  portal,
  onBackToHub,
  onOpenAddModule,
  onOpenSwitcher,
  approvals,
  initialActiveModuleId,
}) => {
  const [activeTab, setActiveTab] = useState<string>(
    initialActiveModuleId || 'all'
  );
  const [workflowRunning, setWorkflowRunning] = useState<string | null>(null);
  const [workflowSuccess, setWorkflowSuccess] = useState<string | null>(null);
  const [recordSearch, setRecordSearch] = useState('');
  const [copiedSchema, setCopiedSchema] = useState(false);

  const portalApprovals = approvals.filter(
    (a) => a.portalId === portal.id || a.portalName.toLowerCase().includes(portal.name.toLowerCase())
  );

  const handleRunWorkflow = (moduleId: string, moduleName: string) => {
    setWorkflowRunning(moduleId);
    setTimeout(() => {
      setWorkflowRunning(null);
      setWorkflowSuccess(`Workflow pipeline executed successfully for "${moduleName}".`);
      setTimeout(() => setWorkflowSuccess(null), 3500);
    }, 900);
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(JSON.stringify(portal, null, 2));
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2500);
  };

  const activeModule = portal.modules.find((m) => m.id === activeTab);

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass px-4 py-3 rounded-[20px]">
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onBackToHub}
            className="flex items-center gap-1.5 text-[#dfd7ce] hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Centerline Master Hub</span>
          </button>
          <span className="text-[#a39589]">/</span>
          <span className="text-[#d6e9f7] font-mono">{portal.code}</span>
          <span className="text-[#a39589]">/</span>
          <span className="font-semibold text-white">{portal.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSwitcher}
            className="px-3.5 py-1.5 rounded-full lg-tile hover:bg-[#14110f]/80 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            Switch Portal
          </button>
          <button
            type="button"
            onClick={onOpenAddModule}
            className="px-3.5 py-1.5 rounded-full lg-primary-btn text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Module</span>
          </button>
        </div>
      </div>

      {/* Portal Header Banner */}
      <div className="rounded-[26px] lg-glass lg-sheen p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#d6e9f7]">{portal.code}</span>
              <span className="text-[#a39589]">·</span>
              <span className="text-[#dfd7ce] font-medium">{portal.department}</span>
              <span className="text-[#a39589]">·</span>
              <span className="uppercase font-semibold text-[#8ec5e8]">{portal.status}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              {portal.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#dfd7ce] max-w-3xl leading-relaxed">
              {portal.tagline}
            </p>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between gap-1.5 border-t md:border-t-0 pt-3 md:pt-0 border-[#a39589]/25">
            <div className="text-left md:text-right">
              <span className="text-[11px] text-[#b5a89c] block">Lead Executive</span>
              <span className="text-xs font-bold text-white">{portal.leadRole}</span>
            </div>
            <div className="text-[11px] font-mono text-[#f6d48f]">
              {portal.modules.length} Integrated Modules
            </div>
          </div>
        </div>

        {/* Portal KPIs Row */}
        {portal.kpis && portal.kpis.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-[#a39589]/25">
            {portal.kpis.map((kpi) => (
              <div key={kpi.id} className="lg-tile rounded-2xl p-3.5">
                <div className="text-[11px] font-medium text-[#b5a89c] mb-1">
                  {kpi.label}
                </div>
                <div className="text-xl font-bold text-white font-mono tabular-nums">{kpi.value}</div>
                <div className="text-[11px] text-[#8ec5e8] flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{kpi.change} ({kpi.period})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {workflowSuccess && (
        <div className="p-3.5 rounded-2xl bg-[#5a89ad]/20 border border-[#8ec5e8]/40 text-[#a3c8e3] text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#8ec5e8] shrink-0" />
          <span>{workflowSuccess}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'all'
              ? 'lg-primary-btn font-bold'
              : 'lg-tile text-[#dfd7ce] hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Modules ({portal.modules.length})</span>
        </button>

        {portal.modules.map((mod) => (
          <button
            type="button"
            key={mod.id}
            onClick={() => setActiveTab(mod.id)}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === mod.id
                ? 'lg-primary-btn font-bold'
                : 'lg-tile text-[#dfd7ce] hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{mod.name}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setActiveTab('governance')}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'governance'
              ? 'lg-primary-btn font-bold'
              : 'lg-tile text-[#dfd7ce] hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Governance ({portalApprovals.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schema')}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'schema'
              ? 'lg-primary-btn font-bold'
              : 'lg-tile text-[#dfd7ce] hover:text-white'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Architecture JSON</span>
        </button>
      </div>

      {/* Tab Content: All Modules View */}
      {activeTab === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {portal.modules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-[24px] lg-glass p-5 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#d6e9f7]">{mod.code}</span>
                  <span className="uppercase font-semibold text-[#8ec5e8]">{mod.status}</span>
                </div>

                <h3 className="text-base font-bold font-display text-white mb-1.5">
                  {mod.name}
                </h3>
                <p className="text-xs text-[#dfd7ce] leading-relaxed mb-4">
                  {mod.description}
                </p>

                <div className="p-3.5 rounded-2xl lg-tile mb-4">
                  <div className="text-[11px] text-[#b5a89c] font-medium">
                    {mod.metric.label}
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-white mt-0.5">
                    {mod.metric.value}
                  </div>
                  <div className="text-[11px] text-[#8ec5e8] font-medium">
                    {mod.metric.change}
                  </div>
                </div>

                <div className="space-y-1.5 mb-4">
                  <div className="text-[11px] font-semibold text-[#b5a89c]">
                    Operational Capabilities
                  </div>
                  {mod.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-[#dfd7ce] flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#8ec5e8] shrink-0" />
                      <span className="truncate">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#a39589]/25 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleRunWorkflow(mod.id, mod.name)}
                  disabled={workflowRunning === mod.id}
                  className="flex-1 py-2 px-3 rounded-xl lg-tile hover:bg-[#14110f]/80 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Play className="w-3 h-3 text-[#8ec5e8]" />
                  <span>{workflowRunning === mod.id ? 'Running...' : 'Run Pipeline'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  className="py-2 px-3.5 rounded-xl lg-primary-btn text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Open View
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={onOpenAddModule}
            className="rounded-[24px] border border-dashed border-[#a39589]/45 hover:border-[#f6d48f]/70 bg-[#0a0908]/35 hover:bg-[#14110f]/45 p-6 flex flex-col items-center justify-center text-center transition-all group min-h-[260px]"
          >
            <div className="w-12 h-12 rounded-2xl lg-tile flex items-center justify-center text-[#f6d48f] group-hover:scale-110 transition-transform mb-3">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold font-display text-white mb-1">
              Add Another Module to {portal.name}
            </h3>
            <p className="text-xs text-[#b5a89c] max-w-xs">
              Add custom functionalities, specialized workflows, or data ingestion pipelines to this portal.
            </p>
          </button>
        </div>
      )}

      {/* Tab Content: Single Module Detailed View */}
      {activeModule && (
        <div className="p-6 rounded-[26px] lg-glass space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#a39589]/25 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-[#d6e9f7]">{activeModule.code}</span>
                <span className="text-[#a39589]">·</span>
                <span className="text-[#b5a89c] capitalize">{activeModule.category}</span>
                <span className="text-[#a39589]">·</span>
                <span className="font-semibold uppercase text-[#8ec5e8]">{activeModule.status}</span>
              </div>
              <h2 className="text-xl font-bold font-display text-white">{activeModule.name}</h2>
              <p className="text-xs text-[#dfd7ce] max-w-2xl">{activeModule.description}</p>
            </div>

            <button
              type="button"
              onClick={() => handleRunWorkflow(activeModule.id, activeModule.name)}
              disabled={workflowRunning === activeModule.id}
              className="px-4 py-2 rounded-full lg-primary-btn text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {workflowRunning === activeModule.id ? 'Running Workflow...' : 'Execute Operational Pipeline'}
              </span>
            </button>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#f6d48f] mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Active Functional Capabilities</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeModule.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl lg-tile flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#8ec5e8] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-white">{feat}</div>
                    <div className="text-[11px] text-[#b5a89c] mt-0.5">
                      Operational &amp; Integrated in OmniCenter
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h3 className="text-xs font-semibold text-[#dfd7ce]">
                Live Records &amp; State Entities ({activeModule.records?.length || 0})
              </h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#b5a89c]" />
                <input
                  type="text"
                  placeholder="Search records in this module..."
                  value={recordSearch}
                  onChange={(e) => setRecordSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-xs text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#a39589]/25 bg-[#0a0908]/45">
              <table className="w-full text-left text-xs text-[#dfd7ce]">
                <thead className="bg-[#0a0908]/65 text-[11px] font-semibold text-[#b5a89c] border-b border-[#a39589]/25">
                  <tr>
                    <th className="py-2.5 px-3">Record Title &amp; Workstream</th>
                    <th className="py-2.5 px-3">Assignee / Owner</th>
                    <th className="py-2.5 px-3">Metadata / Value</th>
                    <th className="py-2.5 px-3">Last Activity</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#a39589]/18 font-medium">
                  {activeModule.records && activeModule.records.length > 0 ? (
                    activeModule.records
                      .filter(
                        (r) =>
                          !recordSearch ||
                          r.title.toLowerCase().includes(recordSearch.toLowerCase()) ||
                          (r.assignee && r.assignee.toLowerCase().includes(recordSearch.toLowerCase()))
                      )
                      .map((rec) => (
                        <tr key={rec.id} className="hover:bg-white/8 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-white">{rec.title}</td>
                          <td className="py-2.5 px-3 text-[#dfd7ce]">
                            {rec.assignee || portal.leadRole}
                          </td>
                          <td className="py-2.5 px-3 text-[#d6e9f7] font-mono text-[11px]">
                            {rec.meta || 'Synced'}
                          </td>
                          <td className="py-2.5 px-3 text-[#b5a89c] font-mono text-[11px]">
                            {rec.updatedAt}
                          </td>
                          <td className="py-2.5 px-3 text-right font-semibold text-[#8ec5e8]">
                            {rec.status}
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#b5a89c] text-xs">
                        No records logged for this module yet. Running pipelines will record activities here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Governance & Approvals */}
      {activeTab === 'governance' && (
        <div className="p-6 rounded-[26px] lg-glass space-y-4">
          <div>
            <h2 className="text-base font-bold font-display text-white">
              Portal Governance &amp; Pending Approvals
            </h2>
            <p className="text-xs text-[#b5a89c]">
              Action items requiring sign-off for {portal.name}
            </p>
          </div>

          {portalApprovals.length === 0 ? (
            <div className="text-center py-10 text-[#b5a89c] text-xs">
              No pending approvals specifically designated for {portal.name}. Check the Executive Action Center for cross-portal items.
            </div>
          ) : (
            <div className="space-y-3">
              {portalApprovals.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl lg-tile flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold uppercase text-[#f6d48f]">{item.priority}</span>
                      <span className="text-[#a39589]">·</span>
                      <span className="font-bold text-white">{item.title}</span>
                    </div>
                    <div className="text-[11px] text-[#b5a89c]">
                      Requester: {item.requester} · Date: {item.date} {item.amount && `· Amount: ${item.amount}`}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#d6e9f7] capitalize shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Schema & Architecture */}
      {activeTab === 'schema' && (
        <div className="p-6 rounded-[26px] lg-glass space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold font-display text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-[#d6e9f7]" />
                <span>Portal JSON Schema &amp; Multi-Portal Architecture</span>
              </h2>
              <p className="text-xs text-[#b5a89c]">
                Standardized schema definition integrated into the unified application.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopySchema}
              className="px-3.5 py-1.5 rounded-full lg-tile hover:bg-[#14110f]/80 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedSchema ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#8ec5e8]" />
                  <span className="text-[#8ec5e8]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#d6e9f7]" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-2xl bg-[#0a0908]/80 border border-[#a39589]/25 text-[#dfd7ce] font-mono text-[11px] overflow-x-auto max-h-96">
            {JSON.stringify(portal, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
