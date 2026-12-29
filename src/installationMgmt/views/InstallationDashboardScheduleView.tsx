import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { InstallationMgmtState, InstallationSectionView, SchoolInstallationRecord } from '../types';
import {
  computeInstallationProgress,
  computeSiteReadinessStatus,
  detectWorkforceConflicts,
} from '../logic';

interface Props {
  state: InstallationMgmtState;
  view: Extract<InstallationSectionView, 'dashboard' | 'schedule' | 'school-planning' | 'workforce' | 'readiness'>;
  selectedSchool: SchoolInstallationRecord;
  onSelectSchool: (id: string) => void;
  onNavigate: (v: InstallationSectionView) => void;
  onUpdateSchool: (id: string, fn: (s: SchoolInstallationRecord) => SchoolInstallationRecord) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const InstallationDashboardScheduleView: React.FC<Props> = ({
  state,
  view,
  selectedSchool,
  onSelectSchool,
  onNavigate,
  onUpdateSchool,
  onNotify,
}) => {
  const [schedMode, setSchedMode] = useState<'gantt' | 'list' | 'calendar'>('gantt');
  const [revEnd, setRevEnd] = useState('');
  const [revReason, setRevReason] = useState('');
  const conflicts = detectWorkforceConflicts(state.workforce);

  const counts = {
    total: state.schools.length,
    scheduled: state.schools.filter((s) => s.status === 'Scheduled').length,
    ongoing: state.schools.filter((s) => s.status === 'In Progress').length,
    completed: state.schools.filter((s) => s.status === 'Completed' || s.status === 'Approved').length,
    delayed: state.schools.filter((s) => s.status === 'Delayed').length,
    pendingApp: state.schools.filter((s) => s.status === 'Pending Approval').length,
  };

  if (view === 'dashboard') {
    const zones = ['Chennai & North Zone', 'Madurai & South Zone', 'Coimbatore & West Zone', 'Coastal Andhra Zone'];
    const targetPct = Math.round((state.dailyActualCount / Math.max(1, state.dailyTargetCount)) * 100);
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { label: 'Total Planned Schools', val: counts.total, sub: `${state.schools.reduce((a, s) => a + s.capacityKw, 0)} kWp portfolio`, color: 'text-white', to: 'school-planning' as InstallationSectionView },
            { label: 'Scheduled / Ongoing', val: counts.scheduled + counts.ongoing, sub: `${counts.ongoing} ongoing • ${counts.scheduled} scheduled`, color: 'text-cyan-300', to: 'execution' as InstallationSectionView },
            { label: 'Completed & Approved', val: counts.completed, sub: 'Installation approved', color: 'text-emerald-300', to: 'completion-workflow' as InstallationSectionView },
            { label: 'Delayed Installations', val: counts.delayed, sub: `${state.stoppages.filter((x) => x.status === 'Active').length} active stoppage`, color: 'text-rose-300', to: 'stoppages-issues' as InstallationSectionView },
            { label: 'Allocation Conflicts', val: conflicts.length, sub: `${state.workforce.length} deployed personnel`, color: conflicts.length > 0 ? 'text-amber-300' : 'text-emerald-300', to: 'workforce' as InstallationSectionView },
            { label: 'Open Site Issues', val: state.issues.filter((i) => i.status !== 'Closed').length, sub: `${state.reworks.length} rework items`, color: 'text-amber-300', to: 'stoppages-issues' as InstallationSectionView },
          ].map((k) => (
            <button
              key={k.label}
              onClick={() => onNavigate(k.to)}
              className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors"
            >
              <div className="text-[10px] font-bold uppercase text-slate-400">{k.label}</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.val}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Zone-wise Installation Progress</span>
              </h3>
              <button onClick={() => onNavigate('reports-mis')} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
                Full MIS →
              </button>
            </div>
            <div className="space-y-3">
              {zones.map((z) => {
                const list = state.schools.filter((s) => s.zone === z);
                const avg = list.length
                  ? Math.round(
                      list.reduce((a, s) => a + computeInstallationProgress(s.activities, state.activityWeights, state.progressMode), 0) / list.length
                    )
                  : 0;
                return (
                  <div key={z} className="space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-200">{z}</span>
                      <span className="font-mono text-emerald-300">{avg}% ({list.length} school{list.length === 1 ? '' : 's'})</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${avg}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Daily Target vs Actual</div>
                <div className="text-sm font-bold text-white">{state.dailyActualCount} / {state.dailyTargetCount} school activities ({targetPct}%)</div>
              </div>
              <div className="w-full sm:w-48 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-cyan-400" style={{ width: `${Math.min(100, targetPct)}%` }} />
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Site Readiness & Blockers</span>
            </h3>
            <div className="space-y-2">
              {state.schools.map((s) => {
                const rs = computeSiteReadinessStatus(s.readiness);
                const badge =
                  rs === 'Ready'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : rs === 'On Hold'
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-amber-500/15 text-amber-300';
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      onSelectSchool(s.id);
                      onNavigate('readiness');
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">{s.district} — {s.planCode}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${badge}`}>{rs}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{s.schoolName}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'schedule') {
    const startBase = new Date('2026-11-15').getTime();
    const totalSpan = new Date('2027-01-15').getTime() - startBase;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Master Installation Schedule</span>
          </h3>
          <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            {(['gantt', 'list', 'calendar'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setSchedMode(m)}
                className={`px-3 py-1 rounded text-[11px] font-semibold capitalize ${schedMode === m ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {schedMode === 'gantt' && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex justify-between text-[10px] font-mono text-slate-400 border-b border-slate-800 pb-2">
              <span>Nov 15</span><span>Dec 01</span><span>Dec 15</span><span>Dec 30</span><span>Jan 15</span>
            </div>
            {state.schools.map((s) => {
              const left = Math.max(0, ((new Date(s.plannedStart).getTime() - startBase) / totalSpan) * 100);
              const width = Math.max(6, ((new Date(s.plannedEnd).getTime() - new Date(s.plannedStart).getTime()) / totalSpan) * 100);
              const pct = computeInstallationProgress(s.activities, state.activityWeights, state.progressMode);
              return (
                <div key={s.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-white">{s.planCode} • {s.schoolName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{s.plannedStart} → {s.plannedEnd} ({pct}%)</span>
                  </div>
                  <div className="relative h-6 rounded bg-slate-950 border border-slate-800 overflow-hidden">
                    <div
                      className={`absolute top-1 bottom-1 rounded ${s.status === 'Delayed' ? 'bg-rose-500/80' : s.status === 'Approved' ? 'bg-emerald-500/80' : 'bg-cyan-500/80'}`}
                      style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
                    >
                      <span className="px-2 text-[9px] font-bold text-white whitespace-nowrap">{s.teamName}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {schedMode !== 'gantt' && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Plan / School</th>
                  <th className="p-3">Zone / District</th>
                  <th className="p-3">Team</th>
                  <th className="p-3">Planned</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Revisions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.schools.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="p-3"><div className="font-mono text-emerald-300">{s.planCode}</div><div className="text-white">{s.schoolName}</div></td>
                    <td className="p-3 text-slate-300">{s.zone}<div className="text-[10px] text-slate-400">{s.district}</div></td>
                    <td className="p-3 text-slate-300">{s.teamName}</td>
                    <td className="p-3 font-mono text-[11px]">{s.plannedStart} → {s.plannedEnd}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300">{s.status}</span></td>
                    <td className="p-3 font-mono text-slate-400">{s.scheduleRevisions.length} rev</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Revise End Date ({selectedSchool.planCode})</label>
            <input type="date" value={revEnd} onChange={(e) => setRevEnd(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div className="flex-[2] min-w-[220px]">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Revision Reason</label>
            <input value={revReason} onChange={(e) => setRevReason(e.target.value)} placeholder="e.g., Weather delay / inverter dispatch slot" className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <button
            onClick={() => {
              if (!revEnd || !revReason.trim()) return onNotify('Enter revised end date and reason.', 'err');
              onUpdateSchool(selectedSchool.id, (s) => ({
                ...s,
                plannedEnd: revEnd,
                scheduleRevisions: [
                  { ts: '2026-12-29', prevEnd: s.plannedEnd, nextEnd: revEnd, reason: revReason.trim(), by: state.rolePerspective },
                  ...s.scheduleRevisions,
                ],
              }));
              setRevEnd('');
              setRevReason('');
              onNotify('Schedule revision logged cleanly.');
            }}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
          >
            Save Revision
          </button>
        </div>
      </div>
    );
  }

  if (view === 'school-planning') {
    const pct = computeInstallationProgress(selectedSchool.activities, state.activityWeights, state.progressMode);
    return (
      <div className="space-y-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div><div className="text-[10px] uppercase text-slate-400">Plan Code / UDISE</div><div className="font-mono font-bold text-emerald-300 mt-0.5">{selectedSchool.planCode}</div><div className="font-mono text-slate-400">{selectedSchool.udiseCode}</div></div>
          <div><div className="text-[10px] uppercase text-slate-400">School & Building</div><div className="font-bold text-white mt-0.5">{selectedSchool.schoolName}</div><div className="text-slate-400">{selectedSchool.building}</div></div>
          <div><div className="text-[10px] uppercase text-slate-400">Linked Survey & BOQ</div><div className="font-mono text-cyan-300 mt-0.5">{selectedSchool.surveyRef}</div><div className="font-mono text-slate-400">{selectedSchool.boqRef}</div></div>
          <div><div className="text-[10px] uppercase text-slate-400">Proposed Capacity & Progress</div><div className="font-bold text-white mt-0.5">{selectedSchool.capacityKw} kWp • {pct}%</div><div className="h-2 rounded-full bg-slate-800 mt-1 overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} /></div></div>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">School</th>
                <th className="p-3">Lead / Team</th>
                <th className="p-3">Capacity</th>
                <th className="p-3">Readiness</th>
                <th className="p-3">Completion</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.schools.map((s) => (
                <tr key={s.id} className={s.id === selectedSchool.id ? 'bg-emerald-500/10' : 'hover:bg-slate-800/40'}>
                  <td className="p-3"><div className="font-semibold text-white">{s.schoolName}</div><div className="text-[10px] text-slate-400">{s.planCode} • {s.district}</div></td>
                  <td className="p-3 text-slate-300">{s.leadEngineer}<div className="text-[10px] text-slate-400">{s.teamName}</div></td>
                  <td className="p-3 font-mono text-emerald-300">{s.capacityKw} kWp</td>
                  <td className="p-3 text-[11px] text-cyan-300">{computeSiteReadinessStatus(s.readiness)}</td>
                  <td className="p-3 font-mono font-bold text-white">{computeInstallationProgress(s.activities, state.activityWeights, state.progressMode)}%</td>
                  <td className="p-3"><button onClick={() => { onSelectSchool(s.id); onNavigate('execution'); }} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-[10px] font-semibold text-white">Open Plan</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'workforce') {
    return (
      <div className="space-y-4">
        {conflicts.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <div className="font-bold">Workforce Allocation Conflict Detected ({conflicts.length})</div>
              {conflicts.map((c) => (
                <div key={c.empId + c.reason} className="text-[11px] mt-0.5">{c.name} ({c.empId}) — {c.reason}</div>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Employee</th>
                <th className="p-3">Role / Team</th>
                <th className="p-3">Skills / Exp</th>
                <th className="p-3">Assigned Window</th>
                <th className="p-3">Attendance</th>
                <th className="p-3">Tasks Done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.workforce.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/40">
                  <td className="p-3"><div className="font-semibold text-white">{m.name}</div><div className="font-mono text-[10px] text-slate-400">{m.empId}</div></td>
                  <td className="p-3"><div className="text-emerald-300">{m.role}</div><div className="text-[10px] text-slate-400">{m.teamName}</div></td>
                  <td className="p-3 text-slate-300">{m.skills}<div className="text-[10px] text-slate-400">{m.experienceYrs} yrs</div></td>
                  <td className="p-3 font-mono text-[11px]">{m.assignedSchoolId}<div className="text-[10px] text-slate-400">{m.startDate} → {m.endDate}</div></td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.attendance === 'On Leave' ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{m.attendance}</span></td>
                  <td className="p-3 font-mono font-bold text-white">{m.completedTasks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-emerald-400" />
          <span>Conflict detection runs automatically whenever an employee is double-booked across overlapping school dates.</span>
        </div>
      </div>
    );
  }

  // readiness view
  const rStatus = computeSiteReadinessStatus(selectedSchool.readiness);
  const toggles: { key: keyof typeof selectedSchool.readiness; label: string }[] = [
    { key: 'siteAccessible', label: 'Site accessibility & working-area availability' },
    { key: 'rooftopAccessible', label: 'Rooftop accessibility & clear hoist path' },
    { key: 'structuralReady', label: 'Structural and rooftop readiness verified' },
    { key: 'storageReady', label: 'Equipment unloading & storage arrangements' },
    { key: 'safetyReady', label: 'Installation safety & PPE arrangements' },
    { key: 'materialVerified', label: 'Approved BOQ/BOM material availability verified' },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            <span>Site Readiness & Permissions — {selectedSchool.schoolName}</span>
          </h3>
          <p className="text-[11px] text-slate-400">Overall status automatically computed from checklist items & approved permissions.</p>
        </div>
        <span className={`px-3 py-1 rounded-lg text-xs font-bold ${rStatus === 'Ready' ? 'bg-emerald-500/20 text-emerald-300' : rStatus === 'On Hold' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>
          {rStatus}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
          <div className="text-xs font-bold text-white mb-2">Site & Material Verification Checklist</div>
          {toggles.map((t) => {
            const val = Boolean(selectedSchool.readiness[t.key]);
            return (
              <label key={t.key} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer text-xs">
                <span className="text-slate-200">{t.label}</span>
                <input
                  type="checkbox"
                  checked={val}
                  onChange={() =>
                    onUpdateSchool(selectedSchool.id, (s) => ({
                      ...s,
                      readiness: { ...s.readiness, [t.key]: !val },
                    }))
                  }
                  className="accent-emerald-500 w-4 h-4"
                />
              </label>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Permission Records</span>
          </div>
          {selectedSchool.readiness.permissions.map((p) => (
            <div key={p.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-semibold text-white">{p.type} <span className="font-mono text-[10px] text-slate-400">({p.docRef})</span></div>
                <div className="text-[10px] text-slate-400">{p.authorityName} • Req: {p.requestDate} {p.validTill ? `• Valid till ${p.validTill}` : ''}</div>
              </div>
              <button
                onClick={() =>
                  onUpdateSchool(selectedSchool.id, (s) => ({
                    ...s,
                    readiness: {
                      ...s.readiness,
                      permissions: s.readiness.permissions.map((x) =>
                        x.id === p.id ? { ...x, status: x.status === 'Approved' ? 'Pending' : 'Approved', approvalDate: '2026-12-29' } : x
                      ),
                    },
                  }))
                }
                className={`px-2.5 py-1 rounded text-[10px] font-bold ${p.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}
              >
                {p.status}
              </button>
            </div>
          ))}
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Click permission status pills to toggle simulated approval verification.</span>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
        <Clock className="w-3.5 h-3.5 text-cyan-400" />
        <span>Linked directly with Survey, Design, Warehouse reservation & Logistics dispatch schedules.</span>
      </div>
    </div>
  );
};
