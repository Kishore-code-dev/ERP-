import React from 'react';
import { Lock } from 'lucide-react';

export const inputCls =
  'w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors';

export const btnPrimaryCls =
  'px-3.5 py-2 rounded-xl lg-primary-btn disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap';

export const btnGhostCls =
  'px-3 py-1.5 rounded-xl lg-tile hover:bg-[#14110f]/80 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap';

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'default' | 'warning' | 'danger' | 'orange';
}> = ({ label, value, sub, accent = 'default' }) => {
  const valueTone =
    accent === 'danger'
      ? 'text-[#e86a38]'
      : accent === 'warning'
      ? 'text-[#f6d48f]'
      : accent === 'orange'
      ? 'text-[#c97834]'
      : 'text-white';
  return (
    <div className="p-4 rounded-2xl lg-tile">
      <div className="text-[11px] font-medium text-[#b5a89c]">{label}</div>
      <div className={`text-xl font-bold font-display mt-1 tabular-nums ${valueTone}`}>{value}</div>
      {sub && <div className="text-[11px] text-[#dfd7ce] mt-0.5">{sub}</div>}
    </div>
  );
};

export const EmptyCard: React.FC<{ title: string; message: string }> = ({ title, message }) => (
  <div className="p-8 rounded-2xl lg-glass border-dashed border-[#a39589]/40 text-center space-y-1.5">
    <div className="text-sm font-bold font-display text-white">{title}</div>
    <p className="text-xs text-[#b5a89c] max-w-lg mx-auto">{message}</p>
  </div>
);

export const PermNotice: React.FC<{ text: string }> = ({ text }) => (
  <div className="p-3 rounded-xl lg-tile text-[11px] text-[#dfd7ce] flex items-center gap-2">
    <Lock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
    <span>{text}</span>
  </div>
);

export const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const low = status.toLowerCase();
  const cls =
    low.includes('approved') || low.includes('received') || low.includes('issued') || low.includes('reusable') || low.includes('active') || low === 'good'
      ? 'text-[#8ec5e8]'
      : low.includes('reject') || low.includes('damage') || low.includes('delay') || low.includes('lost') || low.includes('closed')
      ? 'text-[#e86a38]'
      : low.includes('pending') || low.includes('partial') || low.includes('discrep') || low.includes('shortage') || low.includes('requested') || low.includes('maintenance')
      ? 'text-[#f6d48f]'
      : 'text-[#dfd7ce]';
  return (
    <span className={`text-[11px] font-semibold whitespace-nowrap ${cls}`}>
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
