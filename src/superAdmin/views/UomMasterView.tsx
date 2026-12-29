import React, { useState } from 'react';
import { Ruler, Plus, ArrowLeftRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SuperAdminState, UomCategory, UomRecord } from '../types';
import { SEED_UOMS, convertUomValue, getUomCategories } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onAddUom: (uom: UomRecord) => void;
  onToggleUom: (uomId: string) => void;
}

export const UomMasterView: React.FC<Props> = ({ state, onAddUom, onToggleUom }) => {
  const uoms = state.uomCatalog || SEED_UOMS;
  const categories = getUomCategories();

  const [catFilter, setCatFilter] = useState<'All' | UomCategory>('All');
  const [val, setVal] = useState('25');
  const [fromCode, setFromCode] = useState('KW');
  const [toCode, setToCode] = useState('W');

  const [newCode, setNewCode] = useState('');
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<UomCategory>('Quantity');
  const [newFactor, setNewFactor] = useState('1');
  const [formErr, setFormErr] = useState<string | null>(null);

  const conversion = convertUomValue(Number(val), fromCode, toCode, uoms);
  const filtered = uoms.filter((u) => catFilter === 'All' || u.category === catFilter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase();
    if (!cleanCode || !newName.trim() || !newSymbol.trim()) {
      setFormErr('Unit code, symbol, and name are required.');
      return;
    }
    if (uoms.some((u) => u.code === cleanCode)) {
      setFormErr(`Unit code "${cleanCode}" already exists.`);
      return;
    }
    const base = uoms.find((u) => u.category === newCat && u.isDefault) || uoms.find((u) => u.category === newCat);
    onAddUom({
      id: `uom-${Date.now()}`,
      code: cleanCode,
      symbol: newSymbol.trim(),
      name: newName.trim(),
      category: newCat,
      baseUnitCode: base?.baseUnitCode || cleanCode,
      conversionFactorToBase: Number(newFactor) || 1,
      isDefault: false,
      isCustom: true,
      enabled: true,
      mappedCount: 0,
    });
    setNewCode(''); setNewSymbol(''); setNewName(''); setNewFactor('1'); setFormErr(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Ruler className="w-5 h-5 text-cyan-400" />
          <span>Unit of Measurement (UOM) Master</span>
        </h2>
        <p className="text-xs text-slate-400">
          21 standard measurement units across Quantity, Length, Weight, Electrical & Area with guarded cross-category conversion checks.
        </p>
      </div>

      {/* Live Guarded Converter */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="text-xs font-bold text-white flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-blue-400" /> Conversion Validator (Prevents Incompatible Units)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Value</label>
            <input type="number" value={val} onChange={(e) => setVal(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">From Unit</label>
            <select aria-label="Convert from unit" value={fromCode} onChange={(e) => setFromCode(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {uoms.map((u) => <option key={u.code} value={u.code}>{u.symbol} — {u.name} ({u.category})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">To Unit</label>
            <select aria-label="Convert to unit" value={toCode} onChange={(e) => setToCode(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              {uoms.map((u) => <option key={u.code} value={u.code}>{u.symbol} — {u.name} ({u.category})</option>)}
            </select>
          </div>
          <div className={`p-2.5 rounded-lg border text-xs ${conversion.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-200'}`}>
            {conversion.ok ? (
              <div className="flex items-center gap-1.5 font-mono font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{conversion.result?.toLocaleString('en-IN')} {uoms.find((u) => u.code === toCode)?.symbol}</span>
              </div>
            ) : (
              <div className="flex items-start gap-1.5 text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>{conversion.error}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add custom unit */}
      <form onSubmit={handleCreate} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
        <div className="font-bold text-slate-200">Create Custom Measurement Unit</div>
        {formErr && <div className="text-rose-300 text-[11px]">{formErr}</div>}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Code (e.g. BOX)" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
          <input value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)} placeholder="Symbol (bx)" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Unit Name" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value as UomCategory)} className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="number" step="any" value={newFactor} onChange={(e) => setNewFactor(e.target.value)} placeholder="Factor to Base" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
          <button type="submit" className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add Unit
          </button>
        </div>
      </form>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', ...categories] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              catFilter === cat ? 'bg-blue-600/20 border-blue-500 text-blue-200' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat} ({cat === 'All' ? uoms.length : uoms.filter((u) => u.category === cat).length})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr>
              <th className="py-2.5 px-3">Code / Symbol</th>
              <th className="py-2.5 px-3">Unit Name</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Conversion Factor</th>
              <th className="py-2.5 px-3 text-right">Mapped Items</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/40">
                <td className="py-2.5 px-3 font-mono">
                  <span className="text-blue-300 font-bold">{u.code}</span>
                  <span className="text-slate-400 ml-1.5">({u.symbol})</span>
                </td>
                <td className="py-2.5 px-3 font-semibold text-white">
                  {u.name}
                  {u.isDefault && <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">DEFAULT</span>}
                  {u.isCustom && <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300">CUSTOM</span>}
                </td>
                <td className="py-2.5 px-3">{u.category}</td>
                <td className="py-2.5 px-3 font-mono text-slate-300">1 {u.symbol} = {u.conversionFactorToBase} {u.baseUnitCode}</td>
                <td className="py-2.5 px-3 text-right font-mono">{u.mappedCount}</td>
                <td className="py-2.5 px-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${u.enabled ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>
                    {u.enabled ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button onClick={() => onToggleUom(u.id)} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200">
                    {u.enabled ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
