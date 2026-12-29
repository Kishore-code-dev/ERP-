import React, { useState } from 'react';
import { CheckCircle2, XCircle, Lock, RotateCcw, ShieldAlert } from 'lucide-react';
import { AccessRequest, SuperAdminSection, SuperAdminState } from '../types';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onDecision: (reqId: string, decision: 'approved' | 'rejected', note?: string) => string | null;
  onReopen: (reqId: string, reason: string) => string | null;
}

export const AccessRequestsView: React.FC<Props> = ({
  state,
  section,
  onDecision,
  onReopen,
}) => {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [reopenTarget, setReopenTarget] = useState<AccessRequest | null>(null);
  const [reopenReason, setReopenReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const currentAdmin = state.users.find((u) => u.isCurrentAdmin) || state.users[0];

  const list = state.accessRequests.filter((r) => {
    if (section === 'access-pending') return r.status === 'pending';
    if (section === 'access-role-changes') return r.type === 'role_assignment';
    if (section === 'access-perm-changes') return r.type === 'permission_change';
    return r.status !== 'pending'; // access-history
  });

  const handleAction = (reqId: string, decision: 'approved' | 'rejected') => {
    const err = onDecision(reqId, decision, notes[reqId]);
    if (err) setFeedback({ type: 'err', text: err });
    else setFeedback({ type: 'ok', text: `Request ${reqId} ${decision} and locked.` });
  };

  const handleReopenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenTarget) return;
    const err = onReopen(reopenTarget.id, reopenReason);
    if (err) {
      setFeedback({ type: 'err', text: err });
      return;
    }
    setFeedback({ type: 'ok', text: `Request ${reopenTarget.id} reopened with immutable audit entry.` });
    setReopenTarget(null);
    setReopenReason('');
  };

  const title =
    section === 'access-pending'
      ? 'Pending Access Requests'
      : section === 'access-role-changes'
      ? 'Role Change Requests'
      : section === 'access-perm-changes'
      ? 'Permission Change Requests'
      : 'Access Request History';

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">{title} ({list.length})</h2>
        <p className="text-xs text-slate-400">
          Covers new user, role assignment, permission change, activation, reactivation, extension & expiry requests. Self-approval is blocked; approved records are locked.
        </p>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${feedback.type === 'err' ? 'bg-rose-500/15 border-rose-500/30 text-rose-200' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'}`}>
          {feedback.type === 'err' ? <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-500">
            No access requests in this view.
          </div>
        ) : (
          list.map((req) => {
            const isSelf = req.requesterId === currentAdmin.id;
            return (
              <div key={req.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-blue-300">{req.id}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {req.type.replace(/_/g, ' ')}
                      </span>
                      {req.locked && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          <Lock className="w-3 h-3" /> Locked
                        </span>
                      )}
                      {isSelf && req.status === 'pending' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          Self-approval Blocked
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{req.requestedRoleOrChange}</h3>
                    <p className="text-xs text-slate-400">
                      Target: <strong className="text-slate-200">{req.targetUserName}</strong> ({req.targetUserEmail}) • Requested by: {req.requesterName}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                    req.status === 'approved' ? 'bg-emerald-500/15 text-emerald-300' : req.status === 'rejected' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
                  }`}>
                    {req.status}
                  </span>
                </div>

                <div className="text-xs text-slate-300 bg-slate-800/50 p-2.5 rounded-lg border border-slate-800">
                  <strong>Reason:</strong> {req.reason}
                  {req.reopenReason && (
                    <div className="mt-1 text-amber-300 text-[11px]">
                      <strong>Reopened Reason:</strong> {req.reopenReason}
                    </div>
                  )}
                </div>

                {req.status === 'pending' ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={notes[req.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [req.id]: e.target.value })}
                      placeholder="Decision note..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <button
                      onClick={() => handleAction(req.id, 'approved')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(req.id, 'rejected')}
                      className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      Decided by <strong className="text-slate-200">{req.decisionBy}</strong> on {req.decisionAt} — {req.decisionNote}
                    </span>
                    <button
                      onClick={() => setReopenTarget(req)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-semibold inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reopen (Reason Required)
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {reopenTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <form onSubmit={handleReopenSubmit} className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-400" />
              Reopen Locked Record: {reopenTarget.id}
            </h3>
            <p className="text-xs text-slate-400">
              Universal Security Rule: Reopening requires a mandatory justification and generates a permanent read-only audit log entry.
            </p>
            <textarea
              required
              rows={3}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Enter mandatory reason to reopen..."
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReopenTarget(null)} className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold">Confirm Reopen</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
