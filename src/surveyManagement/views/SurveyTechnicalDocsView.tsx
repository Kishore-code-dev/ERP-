import React, { useState } from 'react';
import { FileCode2, FileText, GitCommit, Layers, Plus } from 'lucide-react';
import { SurveyMgmtState, SurveyRecord } from '../types';

interface Props {
  state: SurveyMgmtState;
  mode: 'forms' | 'bom-drawings' | 'doc-versions';
  selectedSurveyId: string;
  onSelectSurvey: (id: string) => void;
  onUpdateSurvey: (id: string, updater: (s: SurveyRecord) => SurveyRecord) => void;
  onNotify: (msg: string) => void;
}

export const SurveyTechnicalDocsView: React.FC<Props> = ({
  state,
  mode,
  selectedSurveyId,
  onSelectSurvey,
  onUpdateSurvey,
  onNotify,
}) => {
  const survey = state.surveys.find((s) => s.id === selectedSurveyId) || state.surveys[0];
  const [drawingTitle, setDrawingTitle] = useState('');
  const [drawingType, setDrawingType] = useState<'SLD' | 'Rooftop Layout' | 'Panel Arrangement'>('SLD');

  if (mode === 'forms') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><FileCode2 className="w-4 h-4 text-emerald-400" />Configurable Survey Form Templates</h3>
          <p className="text-xs text-slate-400">Manage conditional fields, mandatory validations, versions, and school-type specific survey layouts.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.formTemplates.map((ft) => (
            <div key={ft.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[10px] font-mono text-emerald-300">{ft.code} • {ft.version}</div>
                  <div className="text-sm font-bold text-white">{ft.name}</div>
                  <div className="text-[11px] text-slate-400">{ft.schoolCategory} • {ft.buildingType}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ft.status === 'Published' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                  {ft.status}
                </span>
              </div>
              <div className="space-y-1.5">
                {ft.fields.map((f) => (
                  <div key={f.id} className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-200">{f.label} {f.mandatory && <span className="text-rose-400">*</span>}</span>
                    <span className="font-mono text-[10px] text-slate-400">{f.type}{f.conditionalOn ? ' (conditional)' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const bomTotal = survey.bomLines.reduce((sum, l) => sum + l.qty * l.estimatedUnitCostInr, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {mode === 'doc-versions' ? <GitCommit className="w-4 h-4 text-emerald-400" /> : <Layers className="w-4 h-4 text-emerald-400" />}
            <span>{mode === 'doc-versions' ? 'Survey Document Version Control' : 'Site-wise BOM & SLD / Layout Drawings'}</span>
          </h3>
          <p className="text-xs text-slate-400">Linked to {survey.refNo} — {survey.schoolName}</p>
        </div>
        <select value={survey.id} onChange={(e) => onSelectSurvey(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white">
          {state.surveys.map((s) => <option key={s.id} value={s.id}>{s.refNo} — {s.schoolName}</option>)}
        </select>
      </div>

      {mode === 'bom-drawings' ? (
        <>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-white">Site-wise Bill of Materials (BOM) vs BOQ</div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-emerald-300">{survey.bomStatus}</span>
                <span className="font-mono text-xs text-white font-bold">₹{bomTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-800">
                  <tr><th className="p-2">Code</th><th className="p-2">Item</th><th className="p-2">BOM Qty</th><th className="p-2">BOQ Qty</th><th className="p-2">UOM</th><th className="p-2 text-right">Est. Cost (₹)</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {survey.bomLines.length === 0 && <tr><td colSpan={6} className="p-3 text-slate-500 italic">No site BOM generated yet for this survey.</td></tr>}
                  {survey.bomLines.map((l) => {
                    const diff = l.boqQty !== undefined ? l.qty - l.boqQty : 0;
                    return (
                      <tr key={l.id}>
                        <td className="p-2 font-mono text-emerald-300">{l.itemCode}</td>
                        <td className="p-2 text-white">{l.description}</td>
                        <td className="p-2 font-mono text-white">{l.qty}</td>
                        <td className="p-2 font-mono text-slate-400">{l.boqQty ?? '—'} {diff !== 0 && <span className="text-amber-300">({diff > 0 ? `+${diff}` : diff})</span>}</td>
                        <td className="p-2 font-mono text-slate-400">{l.uom}</td>
                        <td className="p-2 text-right font-mono text-slate-200">{(l.qty * l.estimatedUnitCostInr).toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="font-bold text-sm text-white">SLD & Rooftop Layout Drawings</div>
            <div className="flex flex-wrap gap-2">
              <select value={drawingType} onChange={(e) => setDrawingType(e.target.value as typeof drawingType)} className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white">
                <option>SLD</option><option>Rooftop Layout</option><option>Panel Arrangement</option>
              </select>
              <input value={drawingTitle} onChange={(e) => setDrawingTitle(e.target.value)} placeholder="Drawing title (e.g., Block A SLD R3)" className="flex-1 min-w-[200px] px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
              <button
                onClick={() => {
                  if (!drawingTitle.trim()) return;
                  onUpdateSurvey(survey.id, (s) => ({
                    ...s,
                    drawings: [{ id: `dr-${Date.now()}`, title: drawingTitle.trim(), drawingNo: `ENIL-${drawingType.slice(0, 3).toUpperCase()}-${s.drawings.length + 1}`, type: drawingType, format: 'PDF', revision: `R${s.drawings.length + 1}`, uploadedBy: 'Karthik Rajan', uploadedAt: new Date().toISOString().slice(0, 10), status: 'Submitted', remarks: 'Uploaded via workspace' }, ...s.drawings],
                  }));
                  setDrawingTitle('');
                  onNotify('Drawing revision uploaded.');
                }}
                className="px-3 py-1.5 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Upload Revision
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {survey.drawings.length === 0 && <div className="text-slate-500 italic">No drawings uploaded.</div>}
              {survey.drawings.map((d) => (
                <div key={d.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-cyan-300">{d.drawingNo} • {d.revision}</span>
                    <span className="text-emerald-300">{d.status}</span>
                  </div>
                  <div className="font-semibold text-white">{d.title}</div>
                  <div className="text-[10px] text-slate-400">{d.type} • {d.format} • {d.uploadedBy}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Document</th><th className="p-3">Version</th><th className="p-3">Uploaded By</th><th className="p-3">Remarks</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {survey.docVersions.length === 0 && <tr><td colSpan={5} className="p-3 text-slate-500 italic">No document versions stored.</td></tr>}
              {survey.docVersions.map((dv) => (
                <tr key={dv.id}>
                  <td className="p-3 font-semibold text-white flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-emerald-400" />{dv.docName}</td>
                  <td className="p-3 font-mono text-cyan-300">{dv.version}</td>
                  <td className="p-3 text-slate-300">{dv.uploadedBy} ({dv.uploadedAt})</td>
                  <td className="p-3 text-slate-400">{dv.revisionRemarks}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${dv.isCurrentApproved ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-300'}`}>
                      {dv.isCurrentApproved ? 'Approved (Locked)' : dv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
