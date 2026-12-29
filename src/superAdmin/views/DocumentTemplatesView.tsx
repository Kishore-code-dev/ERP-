import React, { useState } from 'react';
import { FileText, Eye, CheckCircle2, History } from 'lucide-react';
import { DocumentTemplateRecord, SuperAdminState } from '../types';
import { SEED_DOCUMENT_TEMPLATES, renderDocumentTemplatePreview } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onUpdateTemplate: (tpl: DocumentTemplateRecord, note: string) => void;
}

export const DocumentTemplatesView: React.FC<Props> = ({ state, onUpdateTemplate }) => {
  const templates = state.documentTemplatesFull || SEED_DOCUMENT_TEMPLATES;
  const [selectedId, setSelectedId] = useState(templates[0]?.id || '');
  const [mode, setMode] = useState<'edit' | 'preview'>('preview');
  const [toast, setToast] = useState<string | null>(null);

  const active = templates.find((t) => t.id === selectedId) || templates[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <span>Document Template Configuration</span>
          </h2>
          <p className="text-xs text-slate-400">
            Visual editor & live preview across all 19 controlled ENIL report, BOQ/BOM, agreement, and invoice templates.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <button onClick={() => setMode('preview')} className={`px-3 py-1.5 rounded-lg font-bold ${mode === 'preview' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>
            Live Preview
          </button>
          <button onClick={() => setMode('edit')} className={`px-3 py-1.5 rounded-lg font-bold ${mode === 'edit' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
            Template Editor
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-2 max-h-[560px] overflow-y-auto space-y-1">
          <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-400">Templates ({templates.length})</div>
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                t.id === active?.id ? 'bg-blue-600/20 border border-blue-500/40 text-white' : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-emerald-300">{t.code}</span>
                <span className="text-slate-400">{t.version}</span>
              </div>
              <div className="font-semibold truncate">{t.category}</div>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-2 space-y-4">
            {mode === 'preview' ? (
              <div className="rounded-xl bg-white text-slate-900 p-6 shadow-xl space-y-5 border border-slate-200">
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                  <div className="space-y-1">
                    {active.includeLogo && (
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-extrabold tracking-widest">
                        {state.appSettings?.logoLabel || 'ENIL'}
                      </div>
                    )}
                    <div className="font-bold text-sm text-slate-900">{active.headerText}</div>
                    <div className="text-[11px] text-slate-500">Template: {active.name} ({active.version})</div>
                  </div>
                  <div className="text-right font-mono text-[11px] text-slate-700 shrink-0 whitespace-nowrap pl-4">
                    <div className="font-bold">{active.numberPattern.replace('{{FY}}', 'FY26-27').replace('{{SEQ_4}}', '0418')}</div>
                    <div className="text-slate-500">Code: {active.code}</div>
                  </div>
                </div>

                <div className="whitespace-pre-wrap text-xs leading-relaxed text-slate-800">
                  {renderDocumentTemplatePreview(active, state.config.orgName)}
                </div>

                {active.approvalSectionEnabled && (
                  <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-700">
                    <strong>Approval & Compliance Stamp:</strong> Verified electronically under ENIL Governance Matrix. Self-approval disabled.
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-300 text-center text-[11px]">
                  {active.signatureLabels.map((lbl) => (
                    <div key={lbl} className="space-y-5">
                      <div className="border-b border-dashed border-slate-400 h-6" />
                      <div className="font-semibold text-slate-700">{lbl}</div>
                    </div>
                  ))}
                </div>

                <div className="text-[10px] text-slate-500 text-center pt-2 border-t border-slate-200">
                  {active.footerText}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2"><Eye className="w-4 h-4 text-blue-400" /> Editing {active.code}</h3>
                  <button
                    onClick={() => {
                      onUpdateTemplate({ ...active, active: !active.active }, `${active.active ? 'Deactivated' : 'Activated'} template ${active.code}`);
                      notify(`Template ${active.code} ${active.active ? 'deactivated' : 'activated'}`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-semibold"
                  >
                    {active.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Numbering Pattern</label>
                    <input value={active.numberPattern} onChange={(e) => onUpdateTemplate({ ...active, numberPattern: e.target.value }, `Updated numbering pattern on ${active.code}`)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Version</label>
                    <input value={active.version} onChange={(e) => onUpdateTemplate({ ...active, version: e.target.value }, `Updated version on ${active.code}`)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Header Text</label>
                  <input value={active.headerText} onChange={(e) => onUpdateTemplate({ ...active, headerText: e.target.value }, `Updated header on ${active.code}`)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Body Layout (Dynamic Placeholders Supported)</label>
                  <textarea rows={6} value={active.bodyContent} onChange={(e) => onUpdateTemplate({ ...active, bodyContent: e.target.value }, `Edited body content on ${active.code}`)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-[11px]" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.placeholders.map((ph) => (
                    <button
                      key={ph}
                      type="button"
                      onClick={() => onUpdateTemplate({ ...active, bodyContent: `${active.bodyContent} ${ph}` }, `Inserted placeholder ${ph}`)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono text-[10px] text-cyan-300"
                    >
                      + {ph}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Footer Text</label>
                  <input value={active.footerText} onChange={(e) => onUpdateTemplate({ ...active, footerText: e.target.value }, `Updated footer on ${active.code}`)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
                </div>
                <div className="flex gap-4 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={active.includeLogo} onChange={(e) => onUpdateTemplate({ ...active, includeLogo: e.target.checked }, `Toggled logo on ${active.code}`)} className="accent-blue-600" />
                    <span>Show Organisation Logo</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={active.approvalSectionEnabled} onChange={(e) => onUpdateTemplate({ ...active, approvalSectionEnabled: e.target.checked }, `Toggled approval stamp on ${active.code}`)} className="accent-blue-600" />
                    <span>Include Approval Stamp</span>
                  </label>
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1 text-xs">
              <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-emerald-400" /> Template Version History</div>
              {active.history.map((h) => (
                <div key={h.id} className="flex justify-between text-[11px]">
                  <span className="text-slate-300">{h.summary}</span>
                  <span className="font-mono text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
