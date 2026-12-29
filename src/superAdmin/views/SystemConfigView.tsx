import React, { useState } from 'react';
import { CheckCircle2, Globe, Palette, Lock } from 'lucide-react';
import {
  EnilTheme,
  SuperAdminSection,
  SuperAdminState,
  SupportedLanguage,
  SystemConfigState,
} from '../types';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onUpdateConfig: (next: SystemConfigState, note: string) => void;
}

export const SystemConfigView: React.FC<Props> = ({ state, section, onUpdateConfig }) => {
  const { config } = state;
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const notifySaved = (note: string) => {
    setSavedMsg(note);
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const patch = (partial: Partial<SystemConfigState>, note: string) => {
    onUpdateConfig({ ...config, ...partial }, note);
    notifySaved(note);
  };

  if (section === 'config-lang-theme') {
    const langs: { code: SupportedLanguage; label: string; native: string }[] = [
      { code: 'en', label: 'English', native: 'English' },
      { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
      { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    ];
    const themes: { id: EnilTheme; label: string; swatch: string }[] = [
      { id: 'enil-midnight', label: 'ENIL Midnight Blue', swatch: 'bg-[#0b0f19] border-blue-500' },
      { id: 'enil-slate', label: 'ENIL Executive Slate', swatch: 'bg-slate-900 border-slate-400' },
      { id: 'enil-emerald', label: 'ENIL Solar Emerald', swatch: 'bg-[#071614] border-emerald-500' },
    ];
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">Language & ENIL Theme Settings</h2>
          <p className="text-xs text-slate-400">Changes apply immediately across the Super Admin dashboard.</p>
        </div>
        {savedMsg && <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />{savedMsg}</div>}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Globe className="w-4 h-4 text-blue-400" /> Language Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {langs.map((l) => (
              <button
                key={l.code}
                onClick={() => patch({ language: l.code }, `Language switched to ${l.label}`)}
                className={`p-3.5 rounded-xl border text-left transition-all ${config.language === l.code ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'}`}
              >
                <div className="font-bold text-sm">{l.native}</div>
                <div className="text-[11px] text-slate-400">{l.label} ({l.code.toUpperCase()})</div>
              </button>
            ))}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Palette className="w-4 h-4 text-emerald-400" /> Existing ENIL Theme Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themes.map((th) => (
              <button
                key={th.id}
                onClick={() => patch({ theme: th.id }, `Theme updated to ${th.label}`)}
                className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${config.theme === th.id ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'}`}
              >
                <span className={`w-7 h-7 rounded-lg border-2 ${th.swatch}`} />
                <span className="font-semibold text-xs">{th.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'config-notifications') {
    const keys: { k: keyof SystemConfigState['notifications']; label: string }[] = [
      { k: 'emailAlerts', label: 'Email Notifications' },
      { k: 'smsAlerts', label: 'SMS Gateway Alerts' },
      { k: 'accessRequestAlerts', label: 'New Access Request Alerts' },
      { k: 'failedLoginAlerts', label: 'Failed Login Attempt Alerts' },
      { k: 'expiryReminders', label: 'Account Access Expiry Reminders' },
    ];
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Notification Settings</h2>
        {savedMsg && <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs">{savedMsg}</div>}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          {keys.map(({ k, label }) => (
            <label key={k} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-800 cursor-pointer text-xs">
              <span className="font-medium text-slate-200">{label}</span>
              <input
                type="checkbox"
                checked={config.notifications[k]}
                onChange={(e) =>
                  patch(
                    { notifications: { ...config.notifications, [k]: e.target.checked } },
                    `${label} ${e.target.checked ? 'enabled' : 'disabled'}`
                  )
                }
                className="w-4 h-4 accent-blue-600"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'config-workflow') {
    return (
      <div className="space-y-5">
        <h2 className="text-lg font-bold text-white">Workflow & Approval Matrix Settings</h2>
        {savedMsg && <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs">{savedMsg}</div>}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 cursor-pointer">
            <span>Require dual approval for role changes</span>
            <input type="checkbox" checked={config.workflows.requireDualApprovalForRoles} onChange={(e) => patch({ workflows: { ...config.workflows, requireDualApprovalForRoles: e.target.checked } }, 'Updated workflow setting')} className="accent-blue-600" />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
            <span>Lock approved records (Universal Rule)</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold"><Lock className="w-3 h-3" /> Enforced</span>
          </label>
          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center justify-between">
            <span>Auto-expire inactive accounts (days)</span>
            <input type="number" min={15} max={365} value={config.workflows.autoExpireInactiveDays} onChange={(e) => patch({ workflows: { ...config.workflows, autoExpireInactiveDays: Number(e.target.value) } }, 'Updated inactive expiry days')} className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono text-right" />
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center justify-between">
            <span>Max failed login attempts</span>
            <input type="number" min={3} max={10} value={config.workflows.maxFailedLoginAttempts} onChange={(e) => patch({ workflows: { ...config.workflows, maxFailedLoginAttempts: Number(e.target.value) } }, 'Updated failed login limit')} className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono text-right" />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2.5 px-3">Business Process</th><th className="py-2.5 px-3">Level 1</th><th className="py-2.5 px-3">Level 2</th><th className="py-2.5 px-3 text-right">Super Admin Allowed?</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {config.approvalMatrix.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 px-3 font-semibold text-white">{row.process}</td>
                  <td className="py-2.5 px-3">{row.level1}</td>
                  <td className="py-2.5 px-3">{row.level2}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${row.superAdminAllowed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {row.superAdminAllowed ? 'Non-self only' : 'BLOCKED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // General Settings
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-white">General System Configuration</h2>
      {savedMsg && <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs">{savedMsg}</div>}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-slate-400 mb-1">Application Branding Name</label>
          <input value={config.appName} onChange={(e) => patch({ appName: e.target.value }, 'Updated app branding name')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Organisation Display Name</label>
          <input value={config.orgName} onChange={(e) => patch({ orgName: e.target.value }, 'Updated organisation name')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Date Format</label>
          <select value={config.dateFormat} onChange={(e) => patch({ dateFormat: e.target.value as any }, 'Updated date format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Time Format</label>
          <select value={config.timeFormat} onChange={(e) => patch({ timeFormat: e.target.value as any }, 'Updated time format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="24h">24-hour (14:30)</option>
            <option value="12h">12-hour (02:30 PM)</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Currency</label>
          <select value={config.currency} onChange={(e) => patch({ currency: e.target.value as any }, 'Updated currency')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Document Number Prefix</label>
          <input value={config.documentNumberPrefix} onChange={(e) => patch({ documentNumberPrefix: e.target.value }, 'Updated doc prefix')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
        </div>
      </div>
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <h3 className="text-xs font-bold text-slate-300 uppercase">Document Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {config.documentTemplates.map((t) => (
            <div key={t.id} className="p-3 rounded-lg bg-slate-800/60 border border-slate-700">
              <div className="font-mono text-[10px] text-blue-300">{t.code}</div>
              <div className="font-semibold text-white">{t.name}</div>
              <div className="text-[10px] text-slate-400">Updated {t.updatedAt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
