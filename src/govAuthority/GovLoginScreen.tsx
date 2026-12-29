import React, { useState } from 'react';
import { Landmark, Lock, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { GovOfficialAccount } from './types';
import { authenticateGovOfficial } from './logic';

interface Props {
  official: GovOfficialAccount;
  onSuccess: () => void;
  onBackToHub: () => void;
}

export const GovLoginScreen: React.FC<Props> = ({ official, onSuccess, onBackToHub }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authenticateGovOfficial(official, email, password);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    setError(null);
    onSuccess();
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        <div className="p-6 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 border-b border-slate-800 space-y-3">
          <button
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Centerline Hub
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Government Authority Sign In</h1>
              <p className="text-[11px] text-emerald-300 font-medium">
                Separate Authorized Portal Authentication
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="gov-email" className="block text-slate-300 font-semibold mb-1">
              Official Government Email
            </label>
            <input
              id="gov-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nodal.authority@tn.gov.in"
              className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="gov-password" className="block text-slate-300 font-semibold mb-1">
              Password
            </label>
            <input
              id="gov-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to Government Portal</span>
          </button>

          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Demo Official Credentials
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail(official.email);
                  setPassword(official.password);
                  setError(null);
                }}
                className="text-emerald-400 hover:text-emerald-300 underline"
              >
                Auto-fill
              </button>
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              Email: {official.email} <br />
              Password: {official.password}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
