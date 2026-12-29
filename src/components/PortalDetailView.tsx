import React, { useState } from 'react';
import {
  ArrowLeft,
  PlusCircle,
  Cpu,
  Layers,
  CheckCircle2,
  AlertCircle,
  Play,
  FileSpreadsheet,
  Code,
  ShieldCheck,
  TrendingUp,
  Search,
  Filter,
  Users,
  Copy,
  Check,
  Zap,
} from 'lucide-react';
import { Portal, PortalModule, ApprovalItem } from '../types/portal';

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
  allPortals,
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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={onBackToHub}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Centerline Master Hub</span>
          </button>
          <span className="text-slate-600">/</span>
          <span className="text-slate-400 font-mono">{portal.code}</span>
          <span className="text-slate-600">/</span>
          <span className="font-semibold text-white">{portal.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSwitcher}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
          >
            Switch Portal
          </button>
          <button
            onClick={onOpenAddModule}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Module</span>
          </button>
        </div>
      </div>

      {/* Portal Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800/90 to-slate-900 border border-slate-700/80 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {portal.code}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {portal.department}
              </span>
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {portal.status}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {portal.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {portal.tagline}
            </p>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
            <div className="text-left md:text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Lead Executive:</span>
              <span className="text-xs font-bold text-slate-200">{portal.leadRole}</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
              {portal.modules.length} Integrated Modules
            </div>
          </div>
        </div>

        {/* Portal KPIs Row */}
        {portal.kpis && portal.kpis.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
            {portal.kpis.map((kpi) => (
              <div
                key={kpi.id}
                className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80"
              >
                <div className="text-[10px] uppercase font-semibold text-slate-400 mb-0.5">
                  {kpi.label}
                </div>
                <div className="text-lg font-bold text-white font-mono">{kpi.value}</div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                  <TrendingUp className="w-3 h-3" />
                  <span>{kpi.change} ({kpi.period})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {workflowSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{workflowSuccess}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-slate-800 flex items-center gap-1 overflow-x-auto pb-0.5 text-xs font-medium">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-2 rounded-t-lg transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'all'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Modules Overview ({portal.modules.length})</span>
        </button>

        {portal.modules.map((mod) => (
          <button
            key={mod.id}
            onClick={() => setActiveTab(mod.id)}
            className={`px-3.5 py-2 rounded-t-lg transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === mod.id
                ? 'border-blue-500 text-blue-400 bg-slate-900/80 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{mod.name}</span>
          </button>
        ))}

        <button
          onClick={() => setActiveTab('governance')}
          className={`px-3.5 py-2 rounded-t-lg transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'governance'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Governance & Approvals ({portalApprovals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schema')}
          className={`px-3.5 py-2 rounded-t-lg transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'schema'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Portal Architecture JSON</span>
        </button>
      </div>

      {/* Tab Content: All Modules View */}
      {activeTab === 'all' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {portal.modules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 p-5 shadow-lg flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                      {mod.code}
                    </span>
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {mod.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1.5">
                    {mod.name}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {mod.description}
                  </p>

                  {/* Metric Box */}
                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 mb-4">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">
                      {mod.metric.label}
                    </div>
                    <div className="text-xl font-bold font-mono text-white mt-0.5">
                      {mod.metric.value}
                    </div>
                    <div className="text-[10px] text-emerald-400 font-medium">
                      {mod.metric.change}
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="space-y-1.5 mb-4">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Operational Capabilities:
                    </div>
                    {mod.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-300 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleRunWorkflow(mod.id, mod.name)}
                    disabled={workflowRunning === mod.id}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700 transition-colors"
                  >
                    <Play className="w-3 h-3 text-emerald-400" />
                    <span>
                      {workflowRunning === mod.id ? 'Running...' : 'Run Pipeline'}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab(mod.id)}
                    className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                  >
                    Open View
                  </button>
                </div>
              </div>
            ))}

            {/* Quick Add Module Card */}
            <div
              onClick={onOpenAddModule}
              className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-800 hover:border-blue-500/60 bg-slate-900/30 hover:bg-slate-900/60 p-6 flex flex-col items-center justify-center text-center transition-all group min-h-[260px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform mb-3">
                <PlusCircle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">
                Add Another Module to {portal.name}
              </h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Add custom functionalities, specialized workflows, or data ingestion pipelines to this portal.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Single Module Detailed View */}
      {activeModule && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                    {activeModule.code}
                  </span>
                  <span className="text-xs text-slate-400 capitalize">
                    Category: {activeModule.category}
                  </span>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {activeModule.status}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white">{activeModule.name}</h2>
                <p className="text-xs text-slate-400 max-w-2xl">{activeModule.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleRunWorkflow(activeModule.id, activeModule.name)}
                  disabled={workflowRunning === activeModule.id}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>
                    {workflowRunning === activeModule.id ? 'Running Workflow...' : 'Execute Operational Pipeline'}
                  </span>
                </button>
              </div>
            </div>

            {/* Functional Capabilities Grid */}
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Active Functional Capabilities in this Module</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeModule.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{feat}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Operational & Integrated in Centerline Web App
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Records / Live Data Matrix */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Live Records & State Entities ({activeModule.records?.length || 0})
                </h3>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search records in this module..."
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">Record Title & Workstream</th>
                      <th className="py-2.5 px-3">Assignee / Owner</th>
                      <th className="py-2.5 px-3">Metadata / Value</th>
                      <th className="py-2.5 px-3">Last Activity</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {activeModule.records && activeModule.records.length > 0 ? (
                      activeModule.records
                        .filter(
                          (r) =>
                            !recordSearch ||
                            r.title.toLowerCase().includes(recordSearch.toLowerCase()) ||
                            (r.assignee && r.assignee.toLowerCase().includes(recordSearch.toLowerCase()))
                        )
                        .map((rec) => (
                          <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="py-2.5 px-3 font-semibold text-white">
                              {rec.title}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300">
                              {rec.assignee || portal.leadRole}
                            </td>
                            <td className="py-2.5 px-3 text-blue-300 font-mono text-[11px]">
                              {rec.meta || 'Synced'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                              {rec.updatedAt}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                {rec.status}
                              </span>
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                          No records logged for this module yet. Running pipelines will record activities here.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Governance & Approvals */}
      {activeTab === 'governance' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Portal Governance & Pending Approvals
              </h2>
              <p className="text-xs text-slate-400">
                Action items requiring sign-off for {portal.name}
              </p>
            </div>
          </div>

          {portalApprovals.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No pending approvals specifically designated for {portal.name}. Check the Master Action Center for cross-portal items.
            </div>
          ) : (
            <div className="space-y-3">
              {portalApprovals.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        {item.priority}
                      </span>
                      <span className="text-xs font-bold text-white">{item.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Requester: {item.requester} • Date: {item.date} {item.amount && `• Amount: ${item.amount}`}
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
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
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-blue-400" />
                <span>Portal JSON Schema & Multi-Portal Architecture</span>
              </h2>
              <p className="text-xs text-slate-400">
                This structured schema demonstrates how all portals are standardized and centerline within the single application.
              </p>
            </div>
            <button
              onClick={handleCopySchema}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedSchema ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px] overflow-x-auto max-h-96">
            {JSON.stringify(portal, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
