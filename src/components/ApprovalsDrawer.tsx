import React, { useState } from 'react';
import { X, CheckCircle, XCircle, FileCheck } from 'lucide-react';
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Executive Action Center"
      className="fixed inset-0 z-50 overflow-hidden bg-[#0a0908]/75 backdrop-blur-sm flex justify-end"
    >
      <div className="relative w-full max-w-lg lg-sidebar border-l border-[#a39589]/30 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#a39589]/25 flex items-center justify-between bg-[#0a0908]/55">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full lg-tool flex items-center justify-center text-[#f6d48f]">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display text-white flex items-center gap-2">
                <span>Executive Action Center</span>
                {pendingCount > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#e86a38]">
                    · {pendingCount} pending
                  </span>
                )}
              </h2>
              <p className="text-xs text-[#b5a89c]">
                Cross-portal decision gateway &amp; operational governance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full lg-tool text-[#dfd7ce] hover:text-white transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-3 border-b border-[#a39589]/25 bg-[#0a0908]/35 flex flex-wrap gap-1.5">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                filter === tab
                  ? 'lg-primary-btn'
                  : 'text-[#dfd7ce] hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {actionSuccess && (
          <div className="m-4 p-3 rounded-xl bg-[#5a89ad]/20 border border-[#8ec5e8]/40 text-[#a3c8e3] text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-[#8ec5e8] shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Approvals List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {filteredApprovals.length === 0 ? (
            <div className="text-center py-12 text-[#b5a89c] text-xs">
              No approvals found in this category.
            </div>
          ) : (
            filteredApprovals.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border transition-all ${
                    isPending
                      ? 'lg-tile border-[#a39589]/35'
                      : 'bg-[#0a0908]/30 border-[#a39589]/20 opacity-85'
                  }`}
                >
                  {/* Top metadata line (unboxed) */}
                  <div className="flex items-center justify-between gap-2 mb-2 text-[11px]">
                    <span className="font-mono font-semibold text-[#d6e9f7]">
                      {item.portalName}
                    </span>
                    <div className="flex items-center gap-2 font-semibold capitalize">
                      <span
                        className={
                          item.priority === 'urgent'
                            ? 'text-[#e86a38]'
                            : item.priority === 'high'
                            ? 'text-[#f6d48f]'
                            : 'text-[#d6e9f7]'
                        }
                      >
                        {item.priority}
                      </span>
                      <span className="text-[#a39589]">·</span>
                      <span
                        className={
                          item.status === 'approved'
                            ? 'text-[#8ec5e8]'
                            : item.status === 'rejected'
                            ? 'text-[#f6c4ae]'
                            : 'text-[#dfd7ce]'
                        }
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-white mb-1">{item.title}</h3>

                  {item.details && (
                    <p className="text-[11px] text-[#b5a89c] mb-3 leading-relaxed">
                      {item.details}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#dfd7ce] bg-[#0a0908]/45 p-2.5 rounded-xl border border-[#a39589]/25 mb-3">
                    <div>
                      <span className="text-[#b5a89c] block text-[10px]">Requester</span>
                      <span className="text-white font-medium">{item.requester}</span>
                    </div>
                    <div>
                      <span className="text-[#b5a89c] block text-[10px]">Department</span>
                      <span className="text-white font-medium">{item.department}</span>
                    </div>
                    {item.amount && (
                      <div>
                        <span className="text-[#b5a89c] block text-[10px]">Total Value</span>
                        <span className="text-[#8ec5e8] font-mono font-bold tabular-nums">{item.amount}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-[#b5a89c] block text-[10px]">Submitted</span>
                      <span className="text-[#dfd7ce] font-mono tabular-nums">{item.date}</span>
                    </div>
                  </div>

                  {isPending && (
                    <div className="space-y-2 pt-2 border-t border-[#a39589]/20">
                      <input
                        type="text"
                        placeholder="Add optional decision note or condition..."
                        value={noteInputs[item.id] || ''}
                        onChange={(e) =>
                          setNoteInputs({ ...noteInputs, [item.id]: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleDecision(item.id, 'approved')}
                          className="flex-1 py-1.5 px-3 rounded-xl bg-[#5a89ad] hover:bg-[#3e6787] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecision(item.id, 'rejected')}
                          className="flex-1 py-1.5 px-3 rounded-xl bg-[#e86a38]/20 hover:bg-[#e86a38]/30 border border-[#e86a38]/45 text-[#f6c4ae] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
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
