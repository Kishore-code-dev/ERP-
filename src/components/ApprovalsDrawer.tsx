import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Calendar,
  ShieldAlert,
  Building2,
  FileCheck,
  Send,
} from 'lucide-react';
import { ApprovalItem } from '../types/portal';
import { processApprovalDecision } from '../utils/portalManager';

interface ApprovalsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  approvals: ApprovalItem[];
  onUpdateApprovals: (updated: ApprovalItem[]) => void;
}

export const ApprovalsDrawer: React.FC<ApprovalsDrawerProps> = ({
  isOpen,
  onClose,
  approvals,
  onUpdateApprovals,
}) => {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDecision = (id: string, decision: 'approved' | 'rejected') => {
    const note = noteInputs[id];
    const result = processApprovalDecision(approvals, id, decision, note);
    onUpdateApprovals(result.updatedApprovals);

    setActionSuccess(`Request ${decision === 'approved' ? 'Approved' : 'Rejected'} successfully.`);
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const filteredApprovals = approvals.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div className="relative w-full max-w-lg bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Executive Action Center
                {pendingCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {pendingCount} Pending
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Cross-portal decision gateway & operational governance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex gap-2">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {actionSuccess && (
          <div className="m-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Approvals List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {filteredApprovals.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No approvals found in this category.
            </div>
          ) : (
            filteredApprovals.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  className={`rounded-xl p-4 border transition-all ${
                    isPending
                      ? 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                      : 'bg-slate-800/30 border-slate-800 opacity-80'
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                      {item.portalName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          item.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : item.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                          item.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : item.status === 'rejected'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-white mb-1">{item.title}</h3>

                  {item.details && (
                    <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">
                      {item.details}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 mb-3">
                    <div>
                      <span className="text-slate-500 block text-[9px] uppercase">Requester:</span>
                      <span className="text-slate-300 font-medium">{item.requester}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[9px] uppercase">Department:</span>
                      <span className="text-slate-300 font-medium">{item.department}</span>
                    </div>
                    {item.amount && (
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Total Value:</span>
                        <span className="text-emerald-400 font-mono font-bold">{item.amount}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-500 block text-[9px] uppercase">Submitted:</span>
                      <span className="text-slate-400">{item.date}</span>
                    </div>
                  </div>

                  {/* Decision Controls if pending */}
                  {isPending && (
                    <div className="space-y-2 pt-1 border-t border-slate-700/60">
                      <input
                        type="text"
                        placeholder="Add optional decision note or condition..."
                        value={noteInputs[item.id] || ''}
                        onChange={(e) =>
                          setNoteInputs({ ...noteInputs, [item.id]: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDecision(item.id, 'approved')}
                          className="flex-1 py-1.5 px-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, 'rejected')}
                          className="flex-1 py-1.5 px-3 rounded-md bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
