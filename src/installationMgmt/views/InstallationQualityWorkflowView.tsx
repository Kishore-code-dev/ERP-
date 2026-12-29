import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Printer,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { InstallationMgmtState, InstallationSectionView, SchoolInstallationRecord } from '../types';
import { INSTALLATION_WORKFLOW, canApproveInstallationStage } from '../logic';

interface Props {
  state: InstallationMgmtState;
  view: Extract<InstallationSectionView, 'evidence' | 'daily-reports' | 'stoppages-issues' | 'inspections' | 'completion-workflow' | 'rework'>;
  selectedSchool: SchoolInstallationRecord;
  onUpdateSchool: (id: string, fn: (s: SchoolInstallationRecord) => SchoolInstallationRecord) => void;
  onVerifyEvidence: (id: string, status: 'Verified' | 'Rejected') => void;
  onAddDailyReport: (summary: string, materials: string, pending: string) => void;
  onAdvanceRework: (id: string, next: 'In Progress' | 'Submitted' | 'Accepted' | 'Rejected') => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const InstallationQualityWorkflowView: React.FC<Props> = ({
  state,
  view,
  selectedSchool,
  onUpdateSchool,
  onVerifyEvidence,
  onAddDailyReport,
  onAdvanceRework,
  onNotify,
}) => {
  const [dprSummary, setDprSummary] = useState('');
  const [dprMat, setDprMat] = useState('');
  const [dprPend, setDprPend] = useState('');
  const [appRemarks, setAppRemarks] = useState('');

  if (view === 'evidence') {
    const stages = ['Before', 'During', 'After'] as const;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stages.map((st) => {
            const list = state.evidence.filter((e) => e.stage === st);
            return (
              <div key={st} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span className="flex items-center gap-1.5"><Camera className="w-4 h-4 text-emerald-400" /> {st} Installation</span>
                  <span className="font-mono text-slate-400">{list.length} item(s)</span>
                </div>
                {list.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs">
                    <div className="font-semibold text-white">{ev.caption}</div>
                    <div className="font-mono text-[10px] text-slate-400">{ev.lat.toFixed(4)}, {ev.lng.toFixed(4)} • {ev.timestamp}</div>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ev.status === 'Verified' ? 'bg-emerald-500/20 text-emerald-300' : ev.status === 'Rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>{ev.status}</span>
                      <div className="flex gap-1.5">
                        <button onClick={() => { onVerifyEvidence(ev.id, 'Verified'); onNotify('Evidence verified.'); }} className="px-2 py-0.5 rounded bg-emerald-600 text-[10px] text-white font-bold">Verify</button>
                        <button onClick={() => { onVerifyEvidence(ev.id, 'Rejected'); onNotify('Evidence rejected.', 'err'); }} className="px-2 py-0.5 rounded bg-rose-600 text-[10px] text-white font-bold">Reject</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === 'daily-reports') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={dprSummary} onChange={(e) => setDprSummary(e.target.value)} placeholder="Activities completed today..." className="px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white" />
          <input value={dprMat} onChange={(e) => setDprMat(e.target.value)} placeholder="Materials consumed..." className="px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white" />
          <div className="flex gap-2">
            <input value={dprPend} onChange={(e) => setDprPend(e.target.value)} placeholder="Pending work..." className="flex-1 px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white" />
            <button onClick={() => { if (!dprSummary.trim()) return onNotify('Enter completed summary.', 'err'); onAddDailyReport(dprSummary, dprMat || 'N/A', dprPend || 'None'); setDprSummary(''); setDprMat(''); setDprPend(''); onNotify('Daily report submitted.'); }} className="px-3 py-1.5 rounded bg-emerald-600 text-xs font-bold text-white shrink-0">Submit</button>
          </div>
        </div>
        {state.dailyReports.map((d) => (
          <div key={d.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="font-bold text-white">{d.date} • {d.teamName} ({d.headcount} crew)</span><span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">{d.status}</span></div>
            <div className="text-slate-300"><strong>Done:</strong> {d.completedSummary}</div>
            <div className="text-slate-400"><strong>Materials:</strong> {d.materialsUsed} • <strong>Pending:</strong> {d.pendingSummary}</div>
          </div>
        ))}
      </div>
    );
  }

  if (view === 'stoppages-issues') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-rose-400" /> Work Stoppages & Delays</h3>
          {state.stoppages.map((st) => (
            <div key={st.id} className="p-3 rounded-lg bg-slate-950 border border-rose-500/30 text-xs space-y-1">
              <div className="flex justify-between"><span className="font-bold text-rose-300">{st.category}</span><span className="font-mono text-[10px] text-slate-400">{st.durationHrs} hrs • {st.status}</span></div>
              <div className="text-white">{st.remarks}</div>
              <div className="text-[10px] text-slate-400">{st.teamName} • Revised End: {st.revisedEnd || 'TBD'}</div>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-amber-400" /> Site Issue Register</h3>
          {state.issues.map((iss) => (
            <div key={iss.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between"><span className="font-bold text-white">{iss.category} ({iss.priority})</span><span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">{iss.status}</span></div>
              <div className="text-slate-300">{iss.description}</div>
              <div className="text-[10px] text-slate-400">Action: {iss.correctiveAction} • Assigned: {iss.assignedTo}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'inspections') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2"><ClipboardCheck className="w-4 h-4 text-emerald-400" /> Quality Inspection (17 Items)</h3>
          {selectedSchool.qualityChecklist.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 text-xs">
              <span className="text-slate-200">{item.label}</span>
              <select
                value={item.result}
                onChange={(e) =>
                  onUpdateSchool(selectedSchool.id, (s) => ({
                    ...s,
                    qualityChecklist: s.qualityChecklist.map((q) => q.id === item.id ? { ...q, result: e.target.value as 'Pass' | 'Fail' | 'Not Applicable' | 'Pending' } : q),
                  }))
                }
                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-white"
              >
                <option value="Pass">Pass</option>
                <option value="Fail">Fail</option>
                <option value="Not Applicable">N/A</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 h-fit">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2"><ShieldAlert className="w-4 h-4 text-cyan-400" /> Safety Inspection (10 Items)</h3>
          {selectedSchool.safetyChecklist.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 text-xs">
              <span className="text-slate-200">{item.label}</span>
              <select
                value={item.result}
                onChange={(e) =>
                  onUpdateSchool(selectedSchool.id, (s) => ({
                    ...s,
                    safetyChecklist: s.safetyChecklist.map((q) => q.id === item.id ? { ...q, result: e.target.value as 'Pass' | 'Fail' | 'Not Applicable' | 'Pending' } : q),
                  }))
                }
                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-white"
              >
                <option value="Pass">Pass</option>
                <option value="Fail">Fail</option>
                <option value="Not Applicable">N/A</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'rework') {
    return (
      <div className="space-y-3">
        {state.reworks.map((r) => (
          <div key={r.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-white flex items-center gap-2"><RotateCcw className="w-4 h-4 text-amber-400" /> {r.defectCategory} ({r.severity})</div>
              <div className="text-slate-400 mt-0.5">{r.notes} • Deadline: {r.deadline} • {r.assignedTeam}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">{r.status}</span>
              <button onClick={() => { onAdvanceRework(r.id, 'Accepted'); onNotify('Rework accepted after reinspection.'); }} className="px-3 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold">Accept</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // completion-workflow
  const incompleteActs = INSTALLATION_WORKFLOW.filter((d) => selectedSchool.activities[d.key]?.status !== 'Completed');
  const nextPendingIdx = selectedSchool.approvals.findIndex((a) => a.status === 'Pending');
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
        <strong>Governance distinction:</strong> Installation Completion Approval is strictly separate from Commissioning Approval and Government Handover Acceptance. Active role: <strong>{state.rolePerspective}</strong> (Super Admin blocked; self-approval blocked).
      </div>
      {incompleteActs.length > 0 && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
          Warning: {incompleteActs.length} installation activity(ies) still incomplete for {selectedSchool.planCode}.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
        {selectedSchool.approvals.map((st, idx) => (
          <div key={st.stage} className={`p-3 rounded-xl border text-xs ${st.status === 'Approved' ? 'bg-emerald-500/10 border-emerald-500/40' : idx === nextPendingIdx ? 'bg-slate-900 border-cyan-500/50' : 'bg-slate-950 border-slate-800'}`}>
            <div className="text-[10px] font-bold text-slate-400">Stage {idx + 1}</div>
            <div className="font-semibold text-white mt-0.5 leading-tight">{st.stage}</div>
            <div className="text-[10px] mt-1.5 font-bold text-emerald-300">{st.status}</div>
            {st.actor && <div className="text-[10px] text-slate-400">{st.actor}</div>}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <input value={appRemarks} onChange={(e) => setAppRemarks(e.target.value)} placeholder="Verification / approval remarks..." className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
        <button
          onClick={() => {
            if (nextPendingIdx < 0) return onNotify('All stages already approved.');
            const author = selectedSchool.approvals[0]?.actor;
            const check = canApproveInstallationStage(state.rolePerspective, author, state.rolePerspective === 'Site Engineer' ? 'Karthik Rajan' : state.rolePerspective);
            if (!check.allowed) return onNotify(check.reason, 'err');
            onUpdateSchool(selectedSchool.id, (s) => {
              const nextApps = [...s.approvals];
              nextApps[nextPendingIdx] = {
                ...nextApps[nextPendingIdx],
                status: 'Approved',
                actor: state.rolePerspective,
                role: state.rolePerspective,
                timestamp: '2026-12-29 11:00',
                remarks: appRemarks || 'Verified against site records & checklists.',
              };
              const allDone = nextApps.every((x) => x.status === 'Approved');
              return { ...s, approvals: nextApps, status: allDone ? 'Approved' : 'Pending Approval', completionDocVersion: allDone ? 'Approved' : 'Verified' };
            });
            setAppRemarks('');
            onNotify('Stage approved cleanly.');
          }}
          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Next Stage
        </button>
        <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5">
          <Printer className="w-3.5 h-3.5" /> Completion Report ({selectedSchool.completionDocVersion})
        </button>
      </div>
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
        <FileText className="w-3.5 h-3.5 text-emerald-400" />
        <span>Document state clearly marks Draft / Submitted / Verified / Approved versions.</span>
      </div>
    </div>
  );
};
