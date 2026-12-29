import React, { useState } from 'react';
import { Plus, RefreshCw, Sparkles, Target, Users } from 'lucide-react';
import { SurveyMgmtState } from '../types';

interface Props {
  state: SurveyMgmtState;
  mode: 'teams' | 'targets';
  onReassignEngineer: (surveyId: string, engineerId: string) => void;
  onUpdateTarget: (targetId: string, newTarget: number) => void;
  onAddTeam: (name: string, zone: string, district: string, leader: string) => void;
}

export const SurveyTeamsView: React.FC<Props> = ({ state, mode, onReassignEngineer, onUpdateTarget, onAddTeam }) => {
  const [name, setName] = useState('');
  const [leader, setLeader] = useState('');
  const [district, setDistrict] = useState('Kancheepuram');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !leader.trim()) return;
    onAddTeam(name.trim(), 'Chennai & North Zone', district, leader.trim());
    setName('');
    setLeader('');
  };

  if (mode === 'targets') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <span>Daily Survey Target Allocation</span>
          </h3>
          <p className="text-xs text-slate-400">Allocate daily targets by distance and engineer capacity; track completed, pending, missed & rescheduled.</p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Engineer / District</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Target</th>
                <th className="p-3">Completed</th>
                <th className="p-3">Pending / Missed</th>
                <th className="p-3">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.targets.map((tg) => {
                const eng = state.engineers.find((e) => e.id === tg.engineerId);
                const pct = tg.targetCount > 0 ? Math.round((tg.completedCount / tg.targetCount) * 100) : 0;
                return (
                  <tr key={tg.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-300">{tg.date}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{eng?.name || tg.engineerId}</div>
                      <div className="text-[10px] text-slate-400">{tg.district}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-300">{tg.distanceKm} km</td>
                    <td className="p-3">
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={tg.targetCount}
                        onChange={(e) => onUpdateTarget(tg.id, Number(e.target.value) || 1)}
                        className="w-16 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white font-mono"
                      />
                    </td>
                    <td className="p-3 font-mono text-emerald-300 font-bold">{tg.completedCount}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-300">
                      P:{tg.pendingCount} • M:<span className={tg.missedCount > 0 ? 'text-rose-300 font-bold' : ''}>{tg.missedCount}</span> • R:{tg.rescheduledCount}
                    </td>
                    <td className="p-3 w-40">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                        <span className="font-mono text-[11px] text-emerald-300">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-400" />
          <span>Survey Team Allocation & Engineer Assignment</span>
        </h3>
        <p className="text-xs text-slate-400">Create survey squads, review availability/workload, and reassign engineers across assigned schools.</p>
      </div>

      <form onSubmit={handleAdd} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2.5 text-xs">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="New team name" className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        <input required value={leader} onChange={(e) => setLeader(e.target.value)} placeholder="Team leader name" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        <button type="submit" className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Add Team
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.teams.map((tm) => (
          <div key={tm.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-mono text-emerald-300">{tm.code} • {tm.zone}</div>
                <div className="text-sm font-bold text-white">{tm.name}</div>
                <div className="text-[11px] text-slate-400">Leader: {tm.leaderName} • District: {tm.district}</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300">{tm.availability}</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono bg-slate-950 p-2 rounded-lg border border-slate-800">
              <span>Techs: {tm.technicians.join(', ')}</span>
              <span className="text-emerald-300">Cap: {tm.completedToday}/{tm.dailyCapacity}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Engineer Reassignment Matrix */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-sm text-white flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-blue-400" />
            <span>School-wise Multi-Area Engineer Assignment</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const activeEngs = state.engineers.filter((e) => e.availability !== 'Leave');
              if (activeEngs.length === 0) return;
              const loadCount = new Map<string, number>();
              activeEngs.forEach((e) => loadCount.set(e.id, 0));
              state.surveys.forEach((s) => {
                if (s.status === 'Approved') return;
                const ranked = [...activeEngs].sort((a, b) => {
                  const zA = a.zone === s.zone ? 0 : 1;
                  const zB = b.zone === s.zone ? 0 : 1;
                  if (zA !== zB) return zA - zB;
                  const dA = a.district === s.district ? 0 : 1;
                  const dB = b.district === s.district ? 0 : 1;
                  if (dA !== dB) return dA - dB;
                  return (loadCount.get(a.id) ?? 0) - (loadCount.get(b.id) ?? 0);
                });
                const pick = ranked[0];
                if (pick && pick.id !== s.assignedEngineerId) {
                  onReassignEngineer(s.id, pick.id);
                }
                if (pick) loadCount.set(pick.id, (loadCount.get(pick.id) ?? 0) + 1);
              });
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Balance Multi-Area Surveys</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2.5">Ref / School</th>
                <th className="p-2.5">District</th>
                <th className="p-2.5">Deadline</th>
                <th className="p-2.5">Assigned Engineer</th>
                <th className="p-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.surveys.map((s) => (
                <tr key={s.id}>
                  <td className="p-2.5">
                    <div className="font-semibold text-white">{s.schoolName}</div>
                    <div className="text-[10px] font-mono text-slate-400">{s.refNo}</div>
                  </td>
                  <td className="p-2.5 text-slate-300">{s.district}</td>
                  <td className="p-2.5 font-mono text-slate-300">{s.expectedCompletionDate}</td>
                  <td className="p-2.5">
                    <select
                      value={s.assignedEngineerId}
                      onChange={(e) => onReassignEngineer(s.id, e.target.value)}
                      className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs"
                    >
                      {state.engineers.map((eng) => (
                        <option key={eng.id} value={eng.id}>
                          {eng.name} ({eng.district})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2.5 text-slate-300">{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
