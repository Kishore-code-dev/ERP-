import React, { useState } from 'react';
import { Bell, Mail, MessageSquare, Smartphone, Eye, AlertCircle, CheckCircle2, History } from 'lucide-react';
import { NotificationChannelConfig, NotificationRule, SuperAdminState } from '../types';
import {
  SEED_NOTIFICATION_CHANNELS,
  SEED_NOTIFICATION_HISTORY,
  SEED_NOTIFICATION_RULES,
  renderNotificationPreview,
} from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onToggleChannel: (id: NotificationChannelConfig['id']) => void;
  onUpdateRule: (rule: NotificationRule) => void;
}

export const NotificationConfigView: React.FC<Props> = ({ state, onToggleChannel, onUpdateRule }) => {
  const channels = state.notificationChannels || SEED_NOTIFICATION_CHANNELS;
  const rules = state.notificationRules || SEED_NOTIFICATION_RULES;
  const history = state.notificationHistory || SEED_NOTIFICATION_HISTORY;

  const [selectedRuleId, setSelectedRuleId] = useState(rules[0]?.id || '');
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const activeRule = rules.find((r) => r.id === selectedRuleId) || rules[0];

  const channelIcon = (id: NotificationChannelConfig['id']) => {
    if (id === 'email') return <Mail className="w-4 h-4 text-blue-400" />;
    if (id === 'sms') return <Smartphone className="w-4 h-4 text-amber-400" />;
    if (id === 'whatsapp') return <MessageSquare className="w-4 h-4 text-emerald-400" />;
    return <Bell className="w-4 h-4 text-cyan-400" />;
  };

  const sampleVars = {
    category: activeRule?.category || 'Alert',
    record_code: 'AR-2026-01',
    recipient_name: 'Karthik Subramanian',
    school_name: 'Govt. HSS Saidapet',
    priority: activeRule?.priority || 'High',
    portal_name: 'ENIL Super Admin',
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-cyan-400" />
          <span>Notification Configuration</span>
        </h2>
        <p className="text-xs text-slate-400">
          Manage channels, all 15 event categories, recipient roles, reminders, escalations & template previews.
        </p>
      </div>

      {/* Honest integration disclaimer */}
      <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>Channel statuses reflect UI configuration only — external Email, SMS, and WhatsApp gateways are not connected for live delivery in this prototype.</span>
      </div>

      {savedNote && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {savedNote}
        </div>
      )}

      {/* Channel cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {channels.map((ch) => (
          <div key={ch.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold text-white">{channelIcon(ch.id)}{ch.label}</span>
              <input
                type="checkbox"
                aria-label={`Toggle ${ch.label}`}
                checked={ch.enabled}
                onChange={() => {
                  onToggleChannel(ch.id);
                  setSavedNote(`${ch.label} ${ch.enabled ? 'disabled' : 'enabled'} (UI setting)`);
                  setTimeout(() => setSavedNote(null), 2200);
                }}
                className="accent-blue-600 w-4 h-4"
              />
            </div>
            <div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                ch.integrationStatus === 'Simulated (Local UI)'
                  ? 'bg-cyan-500/15 text-cyan-300'
                  : ch.integrationStatus === 'Sandbox Ready'
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-slate-800 text-slate-300'
              }`}>
                {ch.integrationStatus}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">{ch.providerNote}</p>
          </div>
        ))}
      </div>

      {/* Category rules + Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-2 max-h-[440px] overflow-y-auto space-y-1">
          <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-400">Event Categories ({rules.length})</div>
          {rules.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRuleId(r.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                r.id === activeRule?.id ? 'bg-blue-600/20 text-blue-200 border border-blue-500/40 font-semibold' : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              <span className="truncate">{r.category}</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                r.priority === 'Critical' ? 'bg-rose-500/20 text-rose-300' : r.priority === 'High' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'
              }`}>
                {r.priority}
              </span>
            </button>
          ))}
        </div>

        {activeRule && (
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">{activeRule.category}</h3>
                  <div className="text-[11px] text-slate-400">{activeRule.eventTrigger} • Reminder: every {activeRule.reminderIntervalHrs}h</div>
                </div>
                <select
                  aria-label="Rule priority"
                  value={activeRule.priority}
                  onChange={(e) => {
                    onUpdateRule({ ...activeRule, priority: e.target.value as NotificationRule['priority'] });
                    setSavedNote(`Updated priority for ${activeRule.category}`);
                    setTimeout(() => setSavedNote(null), 2000);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Recipients:</span>
                {activeRule.recipientRoles.map((rc) => (
                  <span key={rc} className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300">{rc}</span>
                ))}
              </div>
              <div className="text-[11px] text-amber-300/90">Escalation: {activeRule.escalationRule}</div>
              <div>
                <label className="block text-slate-400 mb-1">Template Subject</label>
                <input
                  value={activeRule.templateSubject}
                  onChange={(e) => onUpdateRule({ ...activeRule, templateSubject: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Template Message Body</label>
                <textarea
                  rows={4}
                  value={activeRule.templateBody}
                  onChange={(e) => onUpdateRule({ ...activeRule, templateBody: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Live Message Preview */}
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-2 text-xs">
              <div className="font-bold text-cyan-300 flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> Live Message Preview (Demo Sample)</div>
              <div className="font-semibold text-white">{renderNotificationPreview(activeRule.templateSubject, sampleVars)}</div>
              <pre className="whitespace-pre-wrap font-sans text-slate-300 bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                {renderNotificationPreview(activeRule.templateBody, sampleVars)}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* History log */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
        <div className="font-bold text-slate-200 flex items-center gap-1.5"><History className="w-4 h-4 text-blue-400" /> Recent Notification Queue & Preview History</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/70 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2 px-3">Time</th><th className="py-2 px-3">Category</th><th className="py-2 px-3">Channel</th><th className="py-2 px-3">Subject</th><th className="py-2 px-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">{h.time}</td>
                  <td className="py-2 px-3">{h.category}</td>
                  <td className="py-2 px-3">{h.channel}</td>
                  <td className="py-2 px-3 text-white">{h.subject}</td>
                  <td className="py-2 px-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 whitespace-nowrap">{h.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
