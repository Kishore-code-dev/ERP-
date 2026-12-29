import React, { useState } from 'react';
import { Activity, Clock, MapPin, Users } from 'lucide-react';
import { WfcSectionView, WfcState } from '../types';
import { detectFullTimeTeamConflict } from '../logic';

interface Props {
  state: WfcState;
  view: Extract<WfcSectionView, 'workforce-dashboard' | 'employees-skills' | 'teams-deployment' | 'tasks-productivity' | 'attendance-timesheets'>;
  onNavigate: (v: WfcSectionView) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const WfcPeopleAttendanceView: React.FC<Props> = ({ state, view, onNavigate, onNotify }) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [empTab, setEmpTab] = useState('Personal');
  const [chkEmp, setChkEmp] = useState('EMP-2041');
  const [chkTeam, setChkTeam] = useState('tm-2');

  const selectedEmp = state.employees.find((e) => e.id === selectedEmpId) || null;

  if (view === 'workforce-dashboard') {
    const deployed = state.employees.filter((e) => e.deploymentStatus === 'Deployed').length;
    const totalAtt = state.employees.reduce((s, e) => s + e.attendanceHours, 0);
    const totalProd = state.employees.reduce((s, e) => s + e.productiveTaskHours, 0);
    const kpis: { label: string; value: string | number; sub: string; color: string; to: WfcSectionView }[] = [
      { label: 'Active Employees', value: state.employees.length, sub: `${deployed} deployed across zones`, color: 'text-white', to: 'employees-skills' },
      { label: 'Active Teams', value: state.teams.length, sub: 'Conflict-guarded allocation', color: 'text-emerald-300', to: 'teams-deployment' },
      { label: 'Attendance vs Productive', value: `${totalAtt}h / ${totalProd}h`, sub: 'Att. hrs vs productive task hrs', color: 'text-cyan-300', to: 'attendance-timesheets' },
      { label: 'Pending Expense Claims', value: state.expenses.filter((e) => e.approvalStatus === 'Submitted' || e.approvalStatus === 'Correction Required').length, sub: 'No self-approval enforced', color: 'text-amber-300', to: 'expenses-claims' },
      { label: 'Contract Portfolio', value: `₹${(state.contracts.reduce((s, c) => s + c.revisedValueInr, 0) / 10000000).toFixed(2)} Cr`, sub: `${state.contracts.length} active contracts`, color: 'text-emerald-200', to: 'contracts-milestones' },
      { label: 'Outstanding Payables', value: `₹${(state.invoices.reduce((s, i) => s + (i.amountInr - i.retentionDeductedInr - i.paidAmountInr), 0) / 100000).toFixed(2)} L`, sub: 'After retention deduction', color: 'text-rose-300', to: 'invoices-payments' },
    ];
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {kpis.map((k) => (
          <button key={k.label} onClick={() => onNavigate(k.to)} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
            <div className="text-[10px] font-bold uppercase text-slate-400">{k.label}</div>
            <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.value}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
          </button>
        ))}
      </div>
    );
  }

  if (view === 'employees-skills') {
    if (selectedEmp) {
      const tabs = ['Personal', 'Employment', 'Skills', 'Location', 'Teams', 'Attendance', 'Timesheets', 'Tasks', 'Expenses', 'Documents', 'History'];
      return (
        <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <button onClick={() => setSelectedEmpId(null)} className="text-[11px] text-emerald-400 hover:underline mb-1">← Back to Employee Profiles</button>
              <h3 className="text-base font-extrabold text-white">{selectedEmp.name} ({selectedEmp.empId})</h3>
              <div className="text-slate-400">{selectedEmp.designation} • {selectedEmp.department} • Manager: {selectedEmp.manager}</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 font-bold">{selectedEmp.deploymentStatus}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button key={t} onClick={() => setEmpTab(t)} className={`px-2 py-1 rounded text-[11px] font-semibold ${empTab === t ? 'bg-emerald-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400'}`}>{t}</button>
            ))}
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 space-y-1">
            {empTab === 'Skills' ? (
              selectedEmp.skills.map((sk) => (
                <div key={sk.name} className="flex justify-between"><span>{sk.name}</span><span className="text-emerald-300 font-bold">{sk.level} {sk.verified ? '• Verified' : ''}</span></div>
              ))
            ) : empTab === 'Attendance' || empTab === 'Timesheets' ? (
              <div>Days Present: {selectedEmp.attendanceDaysPresent} • Attendance Hrs: {selectedEmp.attendanceHours}h • Productive Task Hrs: {selectedEmp.productiveTaskHours}h</div>
            ) : empTab === 'Tasks' ? (
              <div>Assigned: {selectedEmp.tasksAssigned} • Verified: {selectedEmp.tasksVerified} • Rework: {selectedEmp.reworkCount}</div>
            ) : empTab === 'Expenses' ? (
              <div>Claimed Total: ₹{selectedEmp.expenseClaimedInr.toLocaleString('en-IN')}</div>
            ) : (
              <div>Integrated directly with Employee Master (no duplicate records) — Zone: {selectedEmp.zone} • District: {selectedEmp.district} • Team: {selectedEmp.teamName} • Project: {selectedEmp.currentProject}</div>
            )}
          </div>
        </div>
      );
    }
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /> Employee Profiles & Skills (Click Name for 11-Tab Profile)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Employee / Role</th><th className="p-3">Zone / District</th><th className="p-3">Skills</th><th className="p-3">Verified / Rework</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.employees.map((e) => (
              <tr key={e.id}>
                <td className="p-3"><button onClick={() => setSelectedEmpId(e.id)} className="font-semibold text-emerald-300 hover:underline">{e.name} ({e.empId})</button><div className="text-[10px] text-slate-400">{e.designation} • {e.teamName}</div></td>
                <td className="p-3 text-slate-300">{e.zone}<div className="text-[10px] text-slate-400">{e.district}</div></td>
                <td className="p-3 text-[11px] text-cyan-300">{e.skills.map((s) => `${s.name} (${s.level})`).join(', ')}</td>
                <td className="p-3 font-mono">{e.tasksVerified}/{e.tasksAssigned} • <span className="text-amber-300">{e.reworkCount} rework</span></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${e.deploymentStatus === 'Deployed' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{e.deploymentStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'teams-deployment') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="font-bold text-white">Full-Time Team Conflict Guard</div>
          <div className="flex flex-wrap gap-2">
            <select value={chkEmp} onChange={(e) => setChkEmp(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white">
              {state.employees.map((e) => <option key={e.empId} value={e.empId}>{e.name} ({e.empId})</option>)}
            </select>
            <select value={chkTeam} onChange={(e) => setChkTeam(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white">
              {state.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button onClick={() => {
              const res = detectFullTimeTeamConflict(state.teams, chkEmp, chkTeam);
              onNotify(res.reason, res.hasConflict ? 'err' : 'ok');
            }} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold">Check Conflict</button>
          </div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Team</th><th className="p-3">Category / Leader</th><th className="p-3">Zone / District</th><th className="p-3">Members</th><th className="p-3">Verified / Active</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {state.teams.map((t) => (
                <tr key={t.id}>
                  <td className="p-3"><div className="font-semibold text-white">{t.name}</div><div className="font-mono text-[10px] text-emerald-300">{t.teamId}</div></td>
                  <td className="p-3 text-slate-300">{t.category}<div className="text-[10px] text-slate-400">Lead: {t.leader}</div></td>
                  <td className="p-3 text-slate-300">{t.zone}<div className="text-[10px] text-slate-400">{t.district}</div></td>
                  <td className="p-3 font-mono">{t.memberCount}</td>
                  <td className="p-3 font-mono text-emerald-300">{t.verifiedTasks} verified • {t.activeTasks} active</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'tasks-productivity') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> Contextual Productivity (Verified Quality & Workload, Not Raw Count)</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Employee</th><th className="p-3">Attendance vs Productive</th><th className="p-3">Verified / Assigned</th><th className="p-3">Rework</th><th className="p-3">Project</th></tr></thead>
          <tbody className="divide-y divide-slate-800">
            {state.employees.map((e) => (
              <tr key={e.id}>
                <td className="p-3 font-semibold text-white">{e.name}</td>
                <td className="p-3 font-mono">{e.attendanceHours}h att • <span className="text-emerald-300">{e.productiveTaskHours}h prod</span></td>
                <td className="p-3 font-mono text-cyan-300">{e.tasksVerified}/{e.tasksAssigned}</td>
                <td className="p-3 font-mono text-amber-300">{e.reworkCount}</td>
                <td className="p-3 text-slate-400">{e.currentProject}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // attendance-timesheets
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
      <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between gap-2">
        <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-cyan-400" /> Simulated GPS Attendance & Timesheets (Attendance ≠ Productive Hrs)</span>
        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold flex items-center gap-1"><MapPin className="w-3 h-3" /> Simulated GPS</span>
      </div>
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th className="p-3">Employee / Date</th><th className="p-3">In → Out</th><th className="p-3">Att / Break / Prod</th><th className="p-3">Location Check</th><th className="p-3">Timesheet</th></tr></thead>
        <tbody className="divide-y divide-slate-800">
          {state.attendance.map((a) => (
            <tr key={a.id}>
              <td className="p-3"><div className="font-semibold text-white">{a.empName}</div><div className="font-mono text-[10px] text-slate-400">{a.date}</div></td>
              <td className="p-3 font-mono text-slate-300">{a.checkIn} → {a.checkOut}</td>
              <td className="p-3 font-mono">{a.attendanceDurationHrs}h / {a.breakHrs}h / <span className="text-emerald-300">{a.productiveTaskHrs}h</span></td>
              <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.locationStatus.includes('Mismatch') ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{a.locationStatus} ({a.distanceMeters}m)</span></td>
              <td className="p-3 text-cyan-300 font-semibold">{a.timesheetStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
