import React from 'react';
import { Lock } from 'lucide-react';

export const inputCls =
  'w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-orange-500';

export const btnPrimaryCls =
  'px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors';

export const btnGhostCls =
  'px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors';

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'default' | 'warning' | 'danger' | 'orange';
}> = ({ label, value, sub, accent = 'default' }) => {
  const tone =
    accent === 'danger'
      ? 'border-rose-500/30 bg-rose-950/15'
      : accent === 'warning'
      ? 'border-amber-500/30 bg-amber-950/15'
      : accent === 'orange'
      ? 'border-orange-500/30 bg-orange-950/15'
      : 'border-slate-800 bg-slate-900';
  return (
    <div className={`p-3.5 rounded-xl border ${tone}`}>
      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{label}</div>
      <div className="text-xl font-extrabold text-white mt-1 tabular-nums">{value}</div>
      {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
};

export const EmptyCard: React.FC<{ title: string; message: string }> = ({ title, message }) => (
  <div className="p-8 rounded-2xl bg-slate-900/60 border border-dashed border-slate-700 text-center space-y-1.5">
    <div className="text-sm font-bold text-slate-200">{title}</div>
    <p className="text-xs text-slate-400 max-w-lg mx-auto">{message}</p>
  </div>
);

export const PermNotice: React.FC<{ text: string }> = ({ text }) => (
  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
    <Lock className="w-3.5 h-3.5 text-orange-400 shrink-0" />
    <span>{text}</span>
  </div>
);

export const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const low = status.toLowerCase();
  const cls =
    low.includes('approved') || low.includes('received') || low.includes('issued') || low.includes('reusable') || low.includes('active') || low === 'good'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : low.includes('reject') || low.includes('damage') || low.includes('delay') || low.includes('lost') || low.includes('closed')
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : low.includes('pending') || low.includes('partial') || low.includes('discrep') || low.includes('shortage') || low.includes('requested') || low.includes('maintenance')
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-slate-800 text-slate-300 border-slate-700';
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${cls}`}>
      {status}
    </span>
  );
};

export function triggerCsvDownload(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
