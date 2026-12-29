import React, { useState } from 'react';
import { X, CheckCircle, XCircle, FileCheck } from 'lucide-react';
import { ApprovalItem } from '../types/portal';
import { processApprovalDecision } from '../utils/portalManager';

interface ApprovalsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  approvals: ApprovalItem[];
  onUpdateApprovals: (updated: ApprovalItem[]) => void;
  scopeLabel?: string;
}

export const ApprovalsDrawer: React.FC<ApprovalsDrawerProps> = ({
  isOpen,
  onClose,
  approvals,
  onUpdateApprovals,
  scopeLabel,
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
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-md flex justify-end">
      <div className="relative w-full max-w-lg lg-glass border-l border-white/24 shadow-2xl flex flex-col h-full">
        {/* Header */}
        <div className="p-5 border-b border-white/16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#f6d48f]">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Notifications & Approvals</span>
                {pendingCount > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#e86a38]">
                    · {pendingCount} pending
                  </span>
                )}
              </h2>
              <p className="text-xs text-white/70">
                {scopeLabel ? `Scoped to ${scopeLabel}` : 'Scoped decision gateway & operational notifications'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full lg-tool text-white flex items-center justify-center"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-3 border-b border-white/14 flex gap-2">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filter === tab
                  ? 'lg-primary-btn'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {actionSuccess && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-[#f6d48f]/16 border border-[#f6d48f]/40 text-[#fff1d0] text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#f6d48f]" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Approvals List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {filteredApprovals.length === 0 ? (
            <div className="rounded-2xl lg-tile text-center py-12 px-4 text-white/65 text-xs">
              No notifications or approvals in this category for your portal scope.
            </div>
          ) : (
            filteredApprovals.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border transition-all ${
                    isPending
                      ? 'lg-tile border-white/20'
                      : 'lg-tile border-white/10 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[11px] font-medium text-white/75">{item.portalName}</span>
                    <div className="flex items-center gap-2 text-[11px] font-semibold capitalize">
                      <span
                        className={
                          item.priority === 'urgent'
                            ? 'text-[#e86a38]'
                            : item.priority === 'high'
                            ? 'text-[#f6d48f]'
                            : 'text-[#c3ddf2]'
                        }
                      >
                        {item.priority}
                      </span>
                      <span className="text-white/35">·</span>
                      <span
                        className={
                          item.status === 'approved'
                            ? 'text-[#f6d48f]'
                            : item.status === 'rejected'
                            ? 'text-[#e86a38]'
                            : 'text-white/85'
                        }
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-[13px] font-bold text-white mb-1">{item.title}</h3>

                  {item.details && (
                    <p className="text-xs text-white/70 mb-3 leading-relaxed">{item.details}</p>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 text-[11px] bg-black/35 p-3 rounded-xl border border-white/12 mb-3">
                    <div>
                      <span className="text-white/55 block text-[10px]">Requester</span>
                      <span className="text-white font-medium">{item.requester}</span>
                    </div>
                    <div>
                      <span className="text-white/55 block text-[10px]">Department</span>
                      <span className="text-white font-medium">{item.department}</span>
                    </div>
                    {item.amount && (
                      <div>
                        <span className="text-white/55 block text-[10px]">Total Value</span>
                        <span className="text-[#c3ddf2] font-mono font-bold">{item.amount}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-white/55 block text-[10px]">Submitted</span>
                      <span className="text-white/80 font-mono">{item.date}</span>
                    </div>
                  </div>

                  {isPending && (
                    <div className="space-y-2.5 pt-2 border-t border-white/12">
                      <input
                        type="text"
                        placeholder="Add optional decision note or condition..."
                        value={noteInputs[item.id] || ''}
                        onChange={(e) =>
                          setNoteInputs({ ...noteInputs, [item.id]: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/18 text-white text-xs placeholder:text-white/45 focus:outline-none focus:border-[#f6d48f]"
                      />
                      <div className="flex gap-2.5">
                        <button
                          onClick={() => handleDecision(item.id, 'approved')}
                          className="flex-1 py-2 px-3 rounded-full bg-[#72a1c7] hover:bg-[#9bc3e2] text-[#090807] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, 'rejected')}
                          className="flex-1 py-2 px-3 rounded-full bg-[#e86a38]/25 hover:bg-[#e86a38]/40 border border-[#e86a38]/55 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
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
