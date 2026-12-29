import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, GitMerge, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { SurveyMgmtState, SurveyRecord } from '../types';
import { canApproveSurveyStage } from '../logic';

interface Props {
  state: SurveyMgmtState;
  mode: 'submissions' | 'verification' | 'approvals' | 'corrections' | 'resurveys' | 'delays';
  onUpdateSurvey: (id: string, updater: (s: SurveyRecord) => SurveyRecord) => void;
  onCreateResurvey: (originalSurveyId: string, reason: 'GPS Mismatch' | 'Incomplete Info' | 'Incorrect Measurements' | 'Changed Site Conditions') => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const SurveyWorkflowView: React.FC<Props> = ({ state, mode, onUpdateSurvey, onCreateResurvey, onNotify }) => {
  const [remark, setRemark] = useState('');
  const [resurveyReason, setResurveyReason] = useState<'GPS Mismatch' | 'Incomplete Info' | 'Incorrect Measurements' | 'Changed Site Conditions'>('GPS Mismatch');

  const actorName = state.rolePerspective === 'Super Administrator' ? 'Aishvarya S' : state.rolePerspective === 'District Manager' ? 'Senthil Kumar' : state.rolePerspective === 'Design Engineer' ? 'Arvind N' : state.rolePerspective === 'Project Manager' ? 'Lakshmi Narayanan' : 'Karthik Rajan';

  const handleStageDecision = (survey: SurveyRecord, decision: 'Approved' | 'Returned' | 'Rejected') => {
    const engName = state.engineers.find((e) => e.id === survey.assignedEngineerId)?.name || 'Survey Engineer';
    const currentStage = survey.approvalTrail.find((t) => t.status === 'Pending')?.stage || 'Supervisor Verification';
    const check = canApproveSurveyStage(currentStage, state.rolePerspective, actorName, engName);
    if (!check.allowed) {
      onNotify(check.reason || 'Action blocked by policy.', 'err');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onUpdateSurvey(survey.id, (s) => {
      const updatedTrail = s.approvalTrail.map((tr) =>
        tr.stage === currentStage ? { ...tr, actor: actorName, status: decision, timestamp: stamp, remarks: remark || `${decision} by ${state.rolePerspective}` } : tr
      );
      const allApproved = updatedTrail.length > 0 && updatedTrail.every((t) => t.status === 'Approved');
      return {
        ...s,
        approvalTrail: updatedTrail,
        status: decision === 'Rejected' ? 'Rejected' : decision === 'Returned' ? 'Returned for Correction' : allApproved ? 'Approved' : 'Under Technical Approval',
        locked: decision === 'Returned' ? false : true,
        correctionRemarks: decision !== 'Approved' ? remark || 'Returned for site verification update.' : s.correctionRemarks,
      };
    });
    setRemark('');
    onNotify(`${survey.refNo}: ${decision} recorded.`);
  };

  if (mode === 'resurveys') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><RotateCcw className="w-4 h-4 text-emerald-400" />Resurvey Allocation & History</h3>
            <p className="text-xs text-slate-400">Link resurveys to original survey references and compare previous vs updated area & capacity.</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select value={resurveyReason} onChange={(e) => setResurveyReason(e.target.value as typeof resurveyReason)} className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
              <option>GPS Mismatch</option><option>Incomplete Info</option><option>Incorrect Measurements</option><option>Changed Site Conditions</option>
            </select>
            <button onClick={() => onCreateResurvey(state.surveys[2]?.id || state.surveys[0].id, resurveyReason)} className="px-3 py-1.5 rounded bg-emerald-600 text-white font-bold">
              + Allocate Resurvey
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.resurveys.map((rs) => (
            <div key={rs.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-cyan-300">{rs.originalRef} → {rs.resurveyRef}</span>
                <span className="text-amber-300 font-bold">{rs.status}</span>
              </div>
              <div className="font-semibold text-white">Reason: {rs.reason}</div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span>Area: {rs.previousUsableSqm} → <strong className="text-emerald-300">{rs.updatedUsableSqm ?? '—'} sq.m</strong></span>
                <span>Cap: {rs.previousCapacityKw} → <strong className="text-emerald-300">{rs.updatedCapacityKw ?? '—'} kWp</strong></span>
              </div>
              <div className="text-[11px] text-slate-400">{rs.remarks}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'delays') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Clock className="w-4 h-4 text-rose-400" />Survey Delay Reason Tracking</h3>
          <p className="text-xs text-slate-400">Monitor overdue surveys, delay reasons, revised completion dates, and management escalation status.</p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Survey / School</th><th className="p-3">Engineer</th><th className="p-3">Delay</th><th className="p-3">Reason & Notes</th><th className="p-3">Escalation</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.delays.map((dl) => (
                <tr key={dl.id}>
                  <td className="p-3"><div className="font-semibold text-white">{dl.schoolName}</div><div className="text-[10px] font-mono text-slate-400">{dl.surveyRef} • {dl.district}</div></td>
                  <td className="p-3 text-slate-300">{dl.engineerName}</td>
                  <td className="p-3 font-mono text-rose-300 font-bold">+{dl.delayDays}d ({dl.revisedDate})</td>
                  <td className="p-3"><div className="text-white font-medium">{dl.reason}</div><div className="text-[10px] text-slate-400">{dl.explanation || 'Explanation pending'}</div></td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-bold">{dl.escalationStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const list = state.surveys.filter((s) => {
    if (mode === 'verification') return s.status === 'Under Verification' || s.status === 'Submitted';
    if (mode === 'approvals') return s.status === 'Under Technical Approval' || s.status === 'Under Verification' || s.status === 'Approved';
    if (mode === 'corrections') return s.status === 'Returned for Correction' || s.status === 'Rejected';
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><GitMerge className="w-4 h-4 text-emerald-400" />
            {mode === 'verification' ? 'Supervisor Verification Workspace' : mode === 'corrections' ? 'Rejected & Returned Corrections Queue' : 'Survey Submissions & 4-Stage Technical Approval'}
          </h3>
          <p className="text-xs text-slate-400">Survey Engineer → Supervisor Verification → Design Engineer Review → Authorised Technical Approval (Active role: <strong className="text-emerald-300">{state.rolePerspective}</strong>)</p>
        </div>
      </div>

      {state.rolePerspective === 'Super Administrator' && (
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Switch the role selector in the top-right bar to District Manager / Design Engineer / Project Manager to test stage approvals. Super Admin is blocked from technical approvals.</span>
        </div>
      )}

      <input value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Optional verification / rejection remarks..." className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white" />

      <div className="space-y-3">
        {list.length === 0 && <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-500">No surveys in this workflow queue.</div>}
        {list.map((s) => (
          <div key={s.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] text-emerald-300">{s.refNo} • {s.version} • {s.district}</div>
                <div className="text-sm font-bold text-white">{s.schoolName}</div>
                {s.correctionRemarks && <div className="text-[11px] text-rose-300 mt-1 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {s.correctionRemarks}</div>}
              </div>
              <span className="px-2.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-200">{s.status}</span>
            </div>

            {s.approvalTrail.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {s.approvalTrail.map((tr) => (
                  <div key={tr.stage} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px]">
                    <div className="font-semibold text-white truncate">{tr.stage}</div>
                    <div className="text-slate-400">{tr.actor}</div>
                    <div className={`font-bold mt-0.5 ${tr.status === 'Approved' ? 'text-emerald-300' : tr.status === 'Returned' || tr.status === 'Rejected' ? 'text-rose-300' : 'text-amber-300'}`}>{tr.status}</div>
                  </div>
                ))}
              </div>
            )}

            {s.status !== 'Approved' && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={() => handleStageDecision(s, 'Approved')} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve / Verify Stage
                </button>
                <button onClick={() => handleStageDecision(s, 'Returned')} className="px-3 py-1.5 rounded bg-amber-600/20 border border-amber-500/40 text-amber-300 font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Return for Correction
                </button>
                <button onClick={() => handleStageDecision(s, 'Rejected')} className="px-3 py-1.5 rounded bg-rose-600/20 border border-rose-500/40 text-rose-300 font-bold inline-flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
