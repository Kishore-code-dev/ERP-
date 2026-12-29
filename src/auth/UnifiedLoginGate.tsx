import React, { useState } from 'react';
import { Layers, Lock, AlertCircle, Shield, Landmark, HardHat, Wrench, Map, MapPin, School, Warehouse, Zap } from 'lucide-react';
import { PORTAL_ACCOUNTS, PortalUserAccount, authenticatePortalUser } from './portalAuth';

interface Props {
  onAuthenticated: (user: PortalUserAccount) => void;
}

export const UnifiedLoginGate: React.FC<Props> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authenticatePortalUser(email, password);
    if (!res.ok || !res.user) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    setError(null);
    onAuthenticated(res.user);
  };

  const getRoleIcon = (roleId: PortalUserAccount['roleId']) => {
    if (roleId === 'gov-authority') return <Landmark className="w-4 h-4 text-emerald-400" />;
    if (roleId === 'main-contractor') return <HardHat className="w-4 h-4 text-amber-400" />;
    if (roleId === 'subcontractor') return <Wrench className="w-4 h-4 text-cyan-400" />;
    if (roleId === 'regional-manager') return <Map className="w-4 h-4 text-violet-400" />;
    if (roleId === 'district-manager') return <MapPin className="w-4 h-4 text-sky-400" />;
    if (roleId === 'school-portal') return <School className="w-4 h-4 text-teal-400" />;
    if (roleId === 'warehouse-portal') return <Warehouse className="w-4 h-4 text-orange-400" />;
    if (roleId === 'field-engineer') return <Zap className="w-4 h-4 text-indigo-400" />;
    return <Shield className="w-4 h-4 text-blue-400" />;
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
        {/* Left: Brand & role accounts */}
        <div className="md:col-span-2 p-6 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/60 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-white text-base">OmniCenter</div>
                <div className="text-[10px] text-slate-400">ENIL Unified Enterprise Access</div>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Single secure sign-in for <strong>all portals</strong>. Your role determines which workspace and data scope you can access.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Quick Fill Portal Accounts
            </div>
            {PORTAL_ACCOUNTS.map((acct) => (
              <button
                key={acct.id}
                type="button"
                onClick={() => {
                  setEmail(acct.email);
                  setPassword(acct.password);
                  setError(null);
                }}
                className="w-full text-left p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 transition-colors flex items-center gap-2.5"
              >
                {getRoleIcon(acct.roleId)}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="truncate">{acct.title}</span>
                    <span className="text-[9px] font-mono px-1 rounded bg-slate-900 text-slate-300">{acct.badge}</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">{acct.email}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Sign in form */}
        <form onSubmit={handleSubmit} className="md:col-span-3 p-6 sm:p-8 flex flex-col justify-center space-y-4 text-xs">
          <div>
            <h1 className="text-xl font-extrabold text-white">Sign In to OmniCenter</h1>
            <p className="text-slate-400 mt-0.5">Authentication required for every portal role</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="unified-email" className="block text-slate-300 font-semibold mb-1">
              Email Address
            </label>
            <input
              id="unified-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@enilsolar.org"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="unified-password" className="block text-slate-300 font-semibold mb-1">
              Password
            </label>
            <input
              id="unified-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In</span>
          </button>

          <p className="text-[11px] text-slate-500 text-center">
            Area-based access control • Role-locked sessions • Immutable audit logging
          </p>
        </form>
      </div>
    </div>
  );
};
