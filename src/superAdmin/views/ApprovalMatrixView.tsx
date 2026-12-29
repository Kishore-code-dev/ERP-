import React, { useState } from 'react';
import { GitMerge, ArrowRight, ShieldCheck, Lock, Plus, History, AlertTriangle } from 'lucide-react';
import { ApprovalStage, ApprovalWorkflow, SuperAdminState } from '../types';
import { SEED_APPROVAL_WORKFLOWS, validateWorkflowNoSelfApproval } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onUpdateWorkflow: (wf: ApprovalWorkflow, note: string) => void;
}

export const ApprovalMatrixView: React.FC<Props> = ({ state, onUpdateWorkflow }) => {
  const workflows = state.approvalWorkflows || SEED_APPROVAL_WORKFLOWS;
  const [selectedId, setSelectedId] = useState(workflows[0]?.id || '');
  const [stageName, setStageName] = useState('');
  const [roleCode, setRoleCode] = useState('REGIONAL_MGR');
  const [threshold, setThreshold] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  const active = workflows.find((w) => w.id === selectedId) || workflows[0];

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !stageName.trim()) return;
    const roleObj = state.roles.find((r) => r.code === roleCode);
    const nextStage: ApprovalStage = {
      id: `st-${Date.now()}`,
      order: active.stages.length + 1,
      stageName: stageName.trim(),
      roleCode,
      roleLabel: roleObj?.name || roleCode,
      minThresholdInr: Number(threshold) || 0,
      maxThresholdInr: null,
      escalationHours: 24,
      geoScope: 'Regional',
      allowDelegation: false,
      allowSelfApproval: false,
    };
    const candidate: ApprovalWorkflow = {
      ...active,
      stages: [...active.stages, nextStage],
      version: `v${((parseFloat(active.version.replace('v', '')) || 1) + 0.1).toFixed(1)}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const check = validateWorkflowNoSelfApproval(candidate);
    if (!check.valid) {
      setErr(check.error || 'Policy violation blocked.');
      return;
    }
    setErr(null);
    onUpdateWorkflow(
      {
        ...candidate,
        history: [{ id: `wfh-${Date.now()}`, time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Aishvarya S', summary: `Added stage "${nextStage.stageName}" (${nextStage.roleLabel})` }, ...active.history],
      },
      `Updated workflow ${active.code} stages`
    );
    setStageName('');
    setThreshold(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <GitMerge className="w-5 h-5 text-blue-400" />
            <span>Approval Matrix & Workflow Builder</span>
          </h2>
          <p className="text-xs text-slate-400">
            Configure multi-stage approval hierarchies across all 12 ENIL business workflows. Self-approval and Super Admin business approvals are strictly blocked.
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap self-start md:self-center inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
          <Lock className="w-3.5 h-3.5" /> No Self-Approval Enforced
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {workflows.map((wf) => (
            <button
              key={wf.id}
              onClick={() => { setSelectedId(wf.id); setErr(null); }}
              className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                wf.id === active?.id ? 'bg-blue-600/15 border-blue-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span className="text-blue-300">{wf.code} • {wf.version}</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${wf.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700 text-slate-400'}`}>
                  {wf.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="font-semibold text-xs text-white">{wf.name}</div>
              <div className="text-[10px] text-slate-400 mt-1">{wf.stages.length} stages • {wf.module}</div>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-blue-300">{active.code} • {active.category} • {active.version}</div>
                  <h3 className="text-base font-bold text-white">{active.name}</h3>
                </div>
                <button
                  onClick={() => onUpdateWorkflow({ ...active, active: !active.active }, `${active.active ? 'Deactivated' : 'Activated'} workflow ${active.code}`)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  {active.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>

              {/* Visual Flow Diagram */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-3">Visual Approval Stage Pipeline</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 items-stretch">
                  {active.stages.map((st, idx) => (
                    <div
                      key={st.id}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs flex flex-col justify-between gap-1.5 h-full"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-blue-400 font-bold inline-flex items-center gap-1">
                            S{st.order}
                            {idx < active.stages.length - 1 && <ArrowRight className="w-3 h-3 text-slate-500" />}
                          </span>
                          <span className="text-slate-400">{st.escalationHours}h SLA</span>
                        </div>
                        <div className="font-bold text-white leading-tight">{st.stageName}</div>
                        <div className="text-[10px] text-cyan-300">{st.roleLabel}</div>
                      </div>
                      <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-800/80">
                        {st.geoScope} {st.minThresholdInr > 0 ? `• ≥ ₹${st.minThresholdInr.toLocaleString('en-IN')}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Rejection Rule</div>
                  <div className="text-slate-200">{active.rejectionRule}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Resubmission Rule</div>
                  <div className="text-slate-200">{active.resubmissionRule}</div>
                </div>
              </div>

              {/* Add Stage Builder */}
              <form onSubmit={handleAddStage} className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700 space-y-2.5 text-xs">
                <div className="font-bold text-slate-200 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Append Approval Stage (Guarded)</div>
                {err && (
                  <div className="p-2 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {err}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input required value={stageName} onChange={(e) => setStageName(e.target.value)} placeholder="Stage name" className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white" />
                  <select value={roleCode} onChange={(e) => setRoleCode(e.target.value)} className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
                    {state.roles.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
                  </select>
                  <input type="number" min={0} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} placeholder="Min ₹ threshold" className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white font-mono" />
                  <button type="submit" className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add Stage
                  </button>
                </div>
              </form>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
              <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-blue-400" /> Workflow Version History</div>
              {active.history.map((h) => (
                <div key={h.id} className="flex justify-between text-[11px]">
                  <span className="text-slate-300">{h.summary} <span className="text-slate-500">({h.actor})</span></span>
                  <span className="font-mono text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
