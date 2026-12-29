import React, { useState } from 'react';
import {
  Settings,
  Palette,
  Globe,
  Sliders,
  Shield,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  EnilTheme,
  ExtendedAppSettings,
  SuperAdminState,
  SupportedLanguage,
  SystemConfigState,
} from '../types';
import { DEFAULT_EXTENDED_APP_SETTINGS } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  initialTab?: 'general' | 'appearance' | 'regional' | 'operational' | 'security';
  onUpdateConfig: (next: SystemConfigState, note: string) => void;
  onUpdateAppSettings: (next: ExtendedAppSettings, note: string) => void;
}

export const ApplicationSettingsView: React.FC<Props> = ({
  state,
  initialTab = 'general',
  onUpdateConfig,
  onUpdateAppSettings,
}) => {
  const { config } = state;
  const appSettings = state.appSettings || DEFAULT_EXTENDED_APP_SETTINGS;
  const [tab, setTab] = useState<'general' | 'appearance' | 'regional' | 'operational' | 'security'>(initialTab);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ label: string; apply: () => void } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const patchCfg = (partial: Partial<SystemConfigState>, note: string) => {
    onUpdateConfig({ ...config, ...partial }, note);
    notify(note);
  };

  const patchExt = (partial: Partial<ExtendedAppSettings>, note: string) => {
    onUpdateAppSettings({ ...appSettings, ...partial }, note);
    notify(note);
  };

  const themes: { id: EnilTheme; label: string; desc: string; swatch: string }[] = [
    { id: 'enil-emerald', label: 'Botel Green Velvet', desc: 'Deep Botel & Field green accent palette for solar sustainability consoles.', swatch: 'bg-[#0f0c0a] border-[#8ec5e8]' },
    { id: 'enil-slate', label: 'Copper Sunset Velvet', desc: 'Warm copper & obsidian contrast theme for operations & field hubs.', swatch: 'bg-[#0a0908] border-[#c97834]' },
    { id: 'enil-midnight', label: 'Obsidian Taupe Velvet', desc: 'Executive taupe & ice-blue dark shell for governance reviews.', swatch: 'bg-[#14110f] border-[#a39589]' },
  ];

  const langs: { code: SupportedLanguage; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <span>Application Settings</span>
          </h2>
          <p className="text-xs text-slate-400">
            Global branding, Velvet themes, languages (EN / TE / TA), numbering formats & protected security policies.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2 text-xs">
        {[
          { id: 'general', label: 'General', icon: Settings },
          { id: 'appearance', label: 'Appearance & Themes', icon: Palette },
          { id: 'regional', label: 'Regional & Language', icon: Globe },
          { id: 'operational', label: 'Operational', icon: Sliders },
          { id: 'security', label: 'Security Policy', icon: Shield },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as any)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                tab === item.id ? 'bg-blue-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {item.label}
            </button>
          );
        })}
      </div>

      {toast && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {tab === 'general' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Application Name</label>
            <input value={config.appName} onChange={(e) => patchCfg({ appName: e.target.value }, 'Updated application name')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Organisation Name</label>
            <input value={config.orgName} onChange={(e) => patchCfg({ orgName: e.target.value }, 'Updated organisation name')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Official Contact Email</label>
            <input value={appSettings.contactEmail} onChange={(e) => patchExt({ contactEmail: e.target.value }, 'Updated official email')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Website</label>
            <input value={appSettings.website} onChange={(e) => patchExt({ website: e.target.value }, 'Updated website URL')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-slate-400 mb-1">Application Description</label>
            <textarea rows={2} value={appSettings.description} onChange={(e) => patchExt({ description: e.target.value }, 'Updated application description')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-slate-400 mb-1">Organisation Address</label>
            <input value={appSettings.address} onChange={(e) => patchExt({ address: e.target.value }, 'Updated organisation address')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          </div>
        </div>
      )}

      {tab === 'appearance' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">ENIL Velvet Themes</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {themes.map((th) => (
                <button
                  key={th.id}
                  onClick={() => patchCfg({ theme: th.id }, `Switched theme to ${th.label}`)}
                  className={`p-4 rounded-xl border text-left space-y-2 transition-all ${
                    config.theme === th.id ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-lg border-2 ${th.swatch} shrink-0`} />
                    <div>
                      <div className="font-bold text-xs">{th.label}</div>
                      {config.theme === th.id && <div className="text-[10px] text-emerald-300 font-semibold">Active Theme</div>}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">{th.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Logo Short Label</label>
              <input value={appSettings.logoLabel} onChange={(e) => patchExt({ logoLabel: e.target.value }, 'Updated logo badge label')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-bold" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Display Density</label>
              <select value={appSettings.density} onChange={(e) => patchExt({ density: e.target.value as any }, 'Updated UI density')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="Comfortable">Comfortable</option>
                <option value="Compact">Compact</option>
              </select>
            </div>
            <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 cursor-pointer self-end">
              <span>Compact Sidebar Mode</span>
              <input type="checkbox" checked={appSettings.sidebarCompact} onChange={(e) => patchExt({ sidebarCompact: e.target.checked }, 'Toggled sidebar preference')} className="accent-blue-600" />
            </label>
          </div>
        </div>
      )}

      {tab === 'regional' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Default Platform Language</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {langs.map((l) => (
                <button
                  key={l.code}
                  onClick={() => patchCfg({ language: l.code }, `Language switched to ${l.label}`)}
                  className={`p-3.5 rounded-xl border text-left ${config.language === l.code ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-slate-800/60 border-slate-700 text-slate-300'}`}
                >
                  <div className="font-bold text-sm">{l.native}</div>
                  <div className="text-[11px] text-slate-400">{l.label} ({l.code.toUpperCase()})</div>
                </button>
              ))}
            </div>
          </div>
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Date Format</label>
              <select value={config.dateFormat} onChange={(e) => patchCfg({ dateFormat: e.target.value as any }, 'Updated date format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Time Format</label>
              <select value={config.timeFormat} onChange={(e) => patchCfg({ timeFormat: e.target.value as any }, 'Updated time format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="24h">24-hour</option>
                <option value="12h">12-hour</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Currency</label>
              <select value={config.currency} onChange={(e) => patchCfg({ currency: e.target.value as any }, 'Updated currency')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Number Format</label>
              <select value={appSettings.numberFormat} onChange={(e) => patchExt({ numberFormat: e.target.value as any }, 'Updated number format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                <option value="Indian (1,23,456.00)">Indian (1,23,456.00)</option>
                <option value="International (123,456.00)">International (123,456.00)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'operational' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Default Document Number Prefix</label>
            <input value={config.documentNumberPrefix} onChange={(e) => patchCfg({ documentNumberPrefix: e.target.value }, 'Updated doc prefix')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Project Numbering Pattern</label>
            <input value={appSettings.projectNumberFormat} onChange={(e) => patchExt({ projectNumberFormat: e.target.value }, 'Updated project ID format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">School ID Format</label>
            <input value={appSettings.schoolIdFormat} onChange={(e) => patchExt({ schoolIdFormat: e.target.value }, 'Updated school ID format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Equipment ID Format</label>
            <input value={appSettings.equipmentIdFormat} onChange={(e) => patchExt({ equipmentIdFormat: e.target.value }, 'Updated equipment ID format')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 cursor-pointer sm:col-span-2">
            <span>Enforce Strict Multi-Stage Workflow Verification Across All Portals</span>
            <input
              type="checkbox"
              checked={appSettings.workflowStrictMode}
              onChange={(e) => {
                const nextVal = e.target.checked;
                setConfirmAction({
                  label: `${nextVal ? 'Enable' : 'Disable'} global strict workflow enforcement across all portals?`,
                  apply: () => patchExt({ workflowStrictMode: nextVal }, `Global workflow strict mode ${nextVal ? 'enabled' : 'disabled'}`),
                });
              }}
              className="accent-blue-600"
            />
          </label>
        </div>
      )}

      {tab === 'security' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Minimum Password Length</label>
            <input type="number" min={8} max={24} value={appSettings.passwordMinLength} onChange={(e) => patchExt({ passwordMinLength: Number(e.target.value) }, 'Updated password minimum length')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Session Timeout (minutes)</label>
            <input type="number" min={5} max={240} value={appSettings.sessionTimeoutMins} onChange={(e) => patchExt({ sessionTimeoutMins: Number(e.target.value) }, 'Updated session timeout')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Max Failed Login Attempts</label>
            <input type="number" min={3} max={10} value={config.workflows.maxFailedLoginAttempts} onChange={(e) => patchCfg({ workflows: { ...config.workflows, maxFailedLoginAttempts: Number(e.target.value) } }, 'Updated login attempt limit')} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 cursor-pointer">
            <span>Require Special Characters</span>
            <input type="checkbox" checked={appSettings.passwordRequireSpecial} onChange={(e) => patchExt({ passwordRequireSpecial: e.target.checked }, 'Updated password complexity rule')} className="accent-blue-600" />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 cursor-pointer">
            <span>Recommend MFA Enrollment</span>
            <input type="checkbox" checked={appSettings.mfaRecommended} onChange={(e) => patchExt({ mfaRecommended: e.target.checked }, 'Updated MFA policy preference')} className="accent-blue-600" />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 cursor-pointer">
            <span>IP Allowlist Enforcement</span>
            <input
              type="checkbox"
              checked={appSettings.ipAllowlistEnabled}
              onChange={(e) => {
                const nextVal = e.target.checked;
                setConfirmAction({
                  label: `${nextVal ? 'Enable' : 'Disable'} global IP allowlist enforcement? This affects all portal logins.`,
                  apply: () => patchExt({ ipAllowlistEnabled: nextVal }, `IP allowlist ${nextVal ? 'enabled' : 'disabled'}`),
                });
              }}
              className="accent-blue-600"
            />
          </label>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-base font-bold text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Confirm Sensitive Global Change
            </h3>
            <p className="text-slate-300">{confirmAction.label}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmAction(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
              <button onClick={() => { confirmAction.apply(); setConfirmAction(null); }} className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold">
                Confirm Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
