import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Layers,
  Copy,
  Download,
  Plus,
  History,
  CheckCircle2,
  GitBranch,
} from 'lucide-react';
import { BomRecord, BoqRecord, SuperAdminState } from '../types';
import {
  SEED_BOM_RECORDS,
  SEED_BOQ_RECORDS,
  computeBomSummary,
  computeBoqTotals,
} from '../masterConfigLogic';
import { exportToCsv } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  onSaveBoq: (boq: BoqRecord, note: string) => void;
  onSaveBom: (bom: BomRecord, note: string) => void;
}

export const BoqBomMasterView: React.FC<Props> = ({ state, onSaveBoq, onSaveBom }) => {
  const boqs = state.boqRecords || SEED_BOQ_RECORDS;
  const boms = state.bomRecords || SEED_BOM_RECORDS;

  const [tab, setTab] = useState<'boq' | 'bom'>('boq');
  const [selectedBoqId, setSelectedBoqId] = useState(boqs[0]?.id || '');
  const [selectedBomId, setSelectedBomId] = useState(boms[0]?.id || '');
  const [toast, setToast] = useState<string | null>(null);

  const activeBoq = boqs.find((b) => b.id === selectedBoqId) || boqs[0];
  const activeBom = boms.find((b) => b.id === selectedBomId) || boms[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleDuplicateBoq = (src: BoqRecord) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const copy: BoqRecord = {
      ...src,
      id: `boq-${Date.now()}`,
      boqNumber: `${src.boqNumber}-COPY`,
      title: `${src.title} (Copy)`,
      isTemplate: false,
      version: 'v1.0',
      approvalStatus: 'Draft',
      updatedAt: now.slice(0, 10),
      history: [{ id: `bh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Duplicated from ${src.boqNumber} (${src.version})` }],
    };
    onSaveBoq(copy, `Duplicated BOQ ${src.boqNumber} → ${copy.boqNumber}`);
    setSelectedBoqId(copy.id);
    notify(`Created draft duplicate ${copy.boqNumber}`);
  };

  const handleBumpBomVersion = (bom: BomRecord) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const num = parseFloat(bom.version.replace('v', '')) || 1;
    const nextVer = `v${(num + 0.1).toFixed(1)}`;
    const updated: BomRecord = {
      ...bom,
      version: nextVer,
      updatedAt: now.slice(0, 10),
      history: [{ id: `bmh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Published revised component baseline ${nextVer}` }, ...bom.history],
    };
    onSaveBom(updated, `Published BOM ${bom.bomNumber} ${nextVer}`);
    notify(`BOM ${bom.bomNumber} incremented to ${nextVer}`);
  };

  const handleExportBoq = (boq: BoqRecord) => {
    const headers = [
      'RefCode',
      'Type',
      'Description',
      'UOM',
      'EstimatedQty',
      'ActualQty',
      'UnitRateINR',
      'EstimatedTotalINR',
      'ActualTotalINR',
    ];
    const rows = boq.items.map((it) => [
      it.refCode,
      it.itemType,
      it.description,
      it.uomCode,
      it.estimatedQty,
      it.actualQty,
      it.unitRateInr,
      it.estimatedQty * it.unitRateInr,
      it.actualQty * it.unitRateInr,
    ]);
    exportToCsv(`${boq.boqNumber}.csv`, headers, rows);
    notify(`Exported ${boq.boqNumber}.csv`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <span>BOQ & BOM Master</span>
          </h2>
          <p className="text-xs text-slate-400">
            BOQ tracks project quantities, rates & costs; BOM defines equipment component composition & assemblies.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <button
            onClick={() => setTab('boq')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors ${tab === 'boq' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Bill of Quantities (BOQ)
          </button>
          <button
            onClick={() => setTab('bom')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors ${tab === 'bom' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Bill of Materials (BOM)
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {tab === 'boq' && activeBoq && (() => {
        const totals = computeBoqTotals(activeBoq);
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* BOQ List */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase text-slate-400 px-1">BOQ Templates & Projects ({boqs.length})</div>
              {boqs.map((b) => {
                const t = computeBoqTotals(b);
                const isSel = b.id === activeBoq.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBoqId(b.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSel ? 'bg-blue-600/15 border-blue-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <span className="text-blue-300">{b.boqNumber} • {b.version}</span>
                      <span className={`px-1.5 py-0.5 rounded font-bold ${b.isTemplate ? 'bg-cyan-500/15 text-cyan-300' : 'bg-amber-500/15 text-amber-300'}`}>
                        {b.isTemplate ? 'Template' : 'Project'}
                      </span>
                    </div>
                    <div className="font-semibold text-xs text-white">{b.title}</div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                      <span>{b.plantCapacityKw} kWp • {b.projectCategory}</span>
                      <span className="font-mono text-emerald-300">₹{(t.estimatedGrandTotal / 100000).toFixed(2)}L</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active BOQ Detail */}
            <div className="lg:col-span-2 space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-blue-300">{activeBoq.boqNumber} • {activeBoq.version} • {activeBoq.approvalStatus}</div>
                    <h3 className="text-base font-bold text-white">{activeBoq.title}</h3>
                    <p className="text-[11px] text-slate-400">{activeBoq.plantCapacityKw} kWp {activeBoq.projectCategory} {activeBoq.projectCode ? `• Project ${activeBoq.projectCode}` : ''}</p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <button onClick={() => handleDuplicateBoq(activeBoq)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1">
                      <Copy className="w-3.5 h-3.5" /> Duplicate
                    </button>
                    <button onClick={() => handleExportBoq(activeBoq)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  </div>
                </div>

                {/* Totals summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Est. Subtotal</div><div className="font-mono text-white font-bold">₹{totals.estimatedSubtotal.toLocaleString('en-IN')}</div></div>
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">GST ({activeBoq.taxRatePct}%)</div><div className="font-mono text-slate-200 font-bold">₹{totals.taxAmount.toLocaleString('en-IN')}</div></div>
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Est. Grand Total</div><div className="font-mono text-emerald-300 font-bold">₹{totals.estimatedGrandTotal.toLocaleString('en-IN')}</div></div>
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Actual Variance</div><div className={`font-mono font-bold ${totals.varianceAmount > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>{totals.varianceAmount >= 0 ? '+' : ''}{totals.variancePct}%</div></div>
                </div>

                {/* Items table */}
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="py-2 px-2.5">Item</th>
                        <th className="py-2 px-2.5 text-right">Est. Qty</th>
                        <th className="py-2 px-2.5 text-right">Actual Qty</th>
                        <th className="py-2 px-2.5 text-right">Rate (₹)</th>
                        <th className="py-2 px-2.5 text-right">Est. Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeBoq.items.map((it) => {
                        const diff = it.actualQty - it.estimatedQty;
                        return (
                          <tr key={it.id}>
                            <td className="py-2 px-2.5">
                              <div className="text-[10px] font-mono text-blue-300">{it.refCode} • {it.itemType}</div>
                              <div className="text-white font-medium">{it.description}</div>
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono">{it.estimatedQty} {it.uomCode}</td>
                            <td className="py-2 px-2.5 text-right font-mono">
                              <span className={diff > 0 ? 'text-amber-300 font-bold' : 'text-emerald-300'}>{it.actualQty}</span>
                              {diff !== 0 && <span className="text-[10px] ml-1 text-amber-400">({diff > 0 ? `+${diff}` : diff})</span>}
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono">₹{it.unitRateInr.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-2.5 text-right font-mono text-white">₹{(it.estimatedQty * it.unitRateInr).toLocaleString('en-IN')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Additional charges (freight/lift/liaison): <strong className="text-white font-mono">₹{activeBoq.additionalChargesInr.toLocaleString('en-IN')}</strong></span>
                  <span className="font-mono">Updated {activeBoq.updatedAt}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-blue-400" /> BOQ Revision History</div>
                {activeBoq.history.map((h) => (
                  <div key={h.id} className="flex justify-between text-[11px]">
                    <span className="text-slate-300">{h.summary} <span className="text-slate-500">({h.actor})</span></span>
                    <span className="font-mono text-slate-500">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {tab === 'bom' && activeBom && (() => {
        const sum = computeBomSummary(activeBom);
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase text-slate-400 px-1">Equipment BOM Structures ({boms.length})</div>
              {boms.map((b) => {
                const s = computeBomSummary(b);
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBomId(b.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      b.id === activeBom.id ? 'bg-cyan-600/15 border-cyan-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <span className="text-cyan-300">{b.bomNumber} • {b.version}</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">{b.status}</span>
                    </div>
                    <div className="font-semibold text-xs text-white">{b.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{b.equipmentCode} • {s.totalLines} components</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-cyan-300">{activeBom.bomNumber} • Effective {activeBom.effectiveDate} • {activeBom.version}</div>
                    <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-400" /> {activeBom.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">Parent Equipment: <strong className="text-slate-200">{activeBom.equipmentName} ({activeBom.equipmentCode})</strong> — {activeBom.assemblyInfo}</p>
                  </div>
                  <button onClick={() => handleBumpBomVersion(activeBom)} className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> New BOM Version
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Components</div><div className="font-mono text-white font-bold">{sum.totalLines}</div></div>
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Planned / Actual Units</div><div className="font-mono text-cyan-300 font-bold">{sum.plannedUnits} / {sum.actualUnits}</div></div>
                  <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Lines with Variance</div><div className="font-mono text-amber-300 font-bold">{sum.varianceLines}</div></div>
                </div>

                {/* Component hierarchy tree table */}
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="py-2 px-2.5">Assembly Hierarchy</th>
                        <th className="py-2 px-2.5">Material SKU</th>
                        <th className="py-2 px-2.5 text-right">Planned</th>
                        <th className="py-2 px-2.5 text-right">Actual</th>
                        <th className="py-2 px-2.5 text-right">UOM</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeBom.components.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2 px-2.5">
                            <div className={`flex items-center gap-1.5 ${c.level > 1 ? 'pl-4 text-slate-300' : 'text-white font-semibold'}`}>
                              <GitBranch className="w-3 h-3 text-cyan-400 shrink-0" />
                              <span>{c.level > 1 ? `L${c.level} • ` : 'L1 • '}{c.parentAssembly}</span>
                            </div>
                          </td>
                          <td className="py-2 px-2.5">
                            <div className="font-mono text-[10px] text-emerald-300">{c.materialSku}</div>
                            <div className="text-slate-200">{c.materialName}</div>
                          </td>
                          <td className="py-2 px-2.5 text-right font-mono">{c.plannedQty}</td>
                          <td className={`py-2 px-2.5 text-right font-mono font-bold ${c.actualQty > c.plannedQty ? 'text-amber-300' : 'text-emerald-300'}`}>
                            {c.actualQty}
                          </td>
                          <td className="py-2 px-2.5 text-right font-mono text-slate-400">{c.uomCode}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-cyan-400" /> BOM History</div>
                {activeBom.history.map((h) => (
                  <div key={h.id} className="flex justify-between text-[11px]">
                    <span className="text-slate-300">{h.summary} <span className="text-slate-500">({h.actor})</span></span>
                    <span className="font-mono text-slate-500">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
