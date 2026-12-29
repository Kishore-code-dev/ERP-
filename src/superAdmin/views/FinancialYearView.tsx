import React, { useState } from 'react';
import { CalendarRange, Lock, Plus, CheckCircle2, AlertTriangle, History, Unlock } from 'lucide-react';
import { FinancialYearRecord, SuperAdminState } from '../types';
import { SEED_FINANCIAL_YEARS, canModifyFinancialPeriod } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onAddFinancialYear: (fy: FinancialYearRecord) => void;
  onSetCurrentFy: (fyId: string) => void;
  onUpdatePeriodStatus: (fyId: string, periodId: string, nextStatus: 'Open' | 'Closed', reason: string) => void;
}

export const FinancialYearView: React.FC<Props> = ({
  state,
  onAddFinancialYear,
  onSetCurrentFy,
  onUpdatePeriodStatus,
}) => {
  const years = state.financialYears || SEED_FINANCIAL_YEARS;
  const [selectedId, setSelectedId] = useState(years.find((y) => y.isCurrent)?.id || years[0]?.id || '');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('FY 2028-29');
  const [startDate, setStartDate] = useState('2028-04-01');
  const [endDate, setEndDate] = useState('2029-03-31');
  const [pattern, setPattern] = useState<'Indian FY (Apr–Mar)' | 'Custom Period'>('Indian FY (Apr–Mar)');
  const [guardMsg, setGuardMsg] = useState<string | null>(null);
  const [reopenModal, setReopenModal] = useState<{ fy: FinancialYearRecord; periodId: string; label: string } | null>(null);
  const [reopenReason, setReopenReason] = useState('');

  const active = years.find((y) => y.id === selectedId) || years[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate || !endDate) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const fy: FinancialYearRecord = {
      id: `fy-${Date.now()}`,
      name: name.trim(),
      startDate,
      endDate,
      calendarPattern: pattern,
      isCurrent: false,
      status: 'Upcoming',
      periods: [
        { id: `fp-${Date.now()}-1`, label: `Q1 ${name.trim()}`, quarter: 'Q1', startDate, endDate: startDate, status: 'Upcoming', reportingLocked: false },
        { id: `fp-${Date.now()}-2`, label: `Q2 ${name.trim()}`, quarter: 'Q2', startDate, endDate: startDate, status: 'Upcoming', reportingLocked: false },
        { id: `fp-${Date.now()}-3`, label: `Q3 ${name.trim()}`, quarter: 'Q3', startDate, endDate: startDate, status: 'Upcoming', reportingLocked: false },
        { id: `fp-${Date.now()}-4`, label: `Q4 ${name.trim()}`, quarter: 'Q4', startDate, endDate, status: 'Upcoming', reportingLocked: false },
      ],
      history: [{ id: `fyh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Created ${name.trim()} (${pattern})` }],
    };
    onAddFinancialYear(fy);
    setSelectedId(fy.id);
    setShowCreate(false);
  };

  const handlePeriodClick = (fy: FinancialYearRecord, periodId: string, curStatus: 'Open' | 'Closed' | 'Upcoming', label: string) => {
    if (curStatus === 'Closed') {
      const check = canModifyFinancialPeriod(fy, periodId, false);
      if (!check.allowed) {
        setGuardMsg(check.reason || 'Closed period is locked.');
        setReopenModal({ fy, periodId, label });
        return;
      }
    }
    const next = curStatus === 'Open' ? 'Closed' : 'Open';
    onUpdatePeriodStatus(fy.id, periodId, next, `Period status updated to ${next}`);
    setGuardMsg(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-amber-400" />
            <span>Financial Year Configuration</span>
          </h2>
          <p className="text-xs text-slate-400">
            Default Indian Financial Year (<strong className="text-amber-300">1 April – 31 March</strong>). Closed periods are protected against direct modification.
          </p>
        </div>
        <button onClick={() => setShowCreate((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
          <Plus className="w-3.5 h-3.5" /> Configure New FY
        </button>
      </div>

      {guardMsg && (
        <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{guardMsg}</span>
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-3 text-xs items-end">
          <div>
            <label className="block text-slate-400 mb-1">FY Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Pattern</label>
            <select value={pattern} onChange={(e) => setPattern(e.target.value as any)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="Indian FY (Apr–Mar)">Indian FY (Apr–Mar)</option>
              <option value="Custom Period">Custom Period</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Start Date</label>
            <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">End Date</label>
            <input type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">Save Financial Year</button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2.5">
          {years.map((fy) => (
            <button
              key={fy.id}
              onClick={() => { setSelectedId(fy.id); setGuardMsg(null); }}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                fy.id === active?.id ? 'bg-blue-600/15 border-blue-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-white">{fy.name}</span>
                <div className="flex items-center gap-1.5">
                  {fy.isCurrent && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">CURRENT</span>}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    fy.status === 'Active' ? 'bg-blue-500/20 text-blue-300' : fy.status === 'Closed' ? 'bg-slate-700 text-slate-300' : 'bg-amber-500/15 text-amber-300'
                  }`}>
                    {fy.status}
                  </span>
                </div>
              </div>
              <div className="text-[11px] font-mono text-slate-400">{fy.startDate} → {fy.endDate}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{fy.calendarPattern}</div>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>{active.name}</span>
                    {active.status === 'Closed' && <Lock className="w-4 h-4 text-amber-400" />}
                  </h3>
                  <div className="text-xs text-slate-400 font-mono">{active.startDate} to {active.endDate} • {active.calendarPattern}</div>
                </div>
                {!active.isCurrent && active.status !== 'Closed' && (
                  <button
                    onClick={() => onSetCurrentFy(active.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Set as Current FY
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {active.periods.map((p) => (
                  <div key={p.id} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col justify-between gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{p.label}</div>
                        <div className="text-[10px] font-mono text-slate-400">{p.startDate} → {p.endDate}</div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                        p.status === 'Open' ? 'bg-emerald-500/15 text-emerald-300' : p.status === 'Closed' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
                      }`}>
                        {p.status === 'Closed' && <Lock className="w-2.5 h-2.5" />} {p.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-700/70">
                      <span className="text-[10px] text-slate-400">Reporting Lock: {p.reportingLocked ? 'ON' : 'OFF'}</span>
                      <button
                        onClick={() => handlePeriodClick(active, p.id, p.status, p.label)}
                        className="text-[10px] font-bold text-blue-300 hover:text-blue-200 flex items-center gap-1"
                      >
                        {p.status === 'Closed' ? <><Unlock className="w-3 h-3" /> Request Reopen</> : p.status === 'Open' ? 'Close Period' : 'Open Period'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
              <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-amber-400" /> Financial Year Audit History</div>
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

      {/* Controlled Reopen Modal */}
      {reopenModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-base font-bold text-amber-200 flex items-center gap-2"><Lock className="w-4 h-4 text-amber-400" /> Controlled Period Reopen</h3>
            <p className="text-slate-300">
              <strong>{reopenModal.label}</strong> is closed. Enter a mandatory administrative justification to log an authorised reopen event.
            </p>
            <textarea
              rows={3}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="e.g. Statutory audit adjustment approved under Memo #FIN-2026-88"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => { setReopenModal(null); setReopenReason(''); }} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
              <button
                disabled={reopenReason.trim().length < 6}
                onClick={() => {
                  onUpdatePeriodStatus(reopenModal.fy.id, reopenModal.periodId, 'Open', `Controlled reopen: ${reopenReason.trim()}`);
                  setReopenModal(null);
                  setReopenReason('');
                  setGuardMsg(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 disabled:opacity-40 hover:bg-amber-500 text-white font-bold"
              >
                Authorise & Reopen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
