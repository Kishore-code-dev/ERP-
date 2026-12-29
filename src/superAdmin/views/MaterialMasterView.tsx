import React, { useMemo, useState } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  Warehouse,
  IndianRupee,
  Eye,
  X,
  History,
  Link2,
} from 'lucide-react';
import { MaterialCategory, MaterialRecord, SuperAdminState } from '../types';
import {
  MATERIAL_CATEGORIES,
  SEED_EQUIPMENT_CATALOG,
  SEED_MATERIAL_CATALOG,
  SEED_UOMS,
} from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onAddMaterial: (item: MaterialRecord) => void;
}

export const MaterialMasterView: React.FC<Props> = ({ state, onAddMaterial }) => {
  const materials = state.materialCatalog || SEED_MATERIAL_CATALOG;
  const equipment = state.equipmentCatalog || SEED_EQUIPMENT_CATALOG;
  const vendors = state.vendorProfiles || [];
  const uoms = state.uomCatalog || SEED_UOMS;

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [selected, setSelected] = useState<MaterialRecord | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('Electrical Cables');
  const [manufacturer, setManufacturer] = useState('');
  const [supplierId, setSupplierId] = useState(vendors[0]?.id || 'ven-5');
  const [uomCode, setUomCode] = useState('MTR');
  const [minStock, setMinStock] = useState(200);
  const [reorderLevel, setReorderLevel] = useState(500);
  const [unitCost, setUnitCost] = useState(120);
  const [warehouseRef, setWarehouseRef] = useState('WH-CHN-01 / Rack A1-01');
  const [specs, setSpecs] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      const matchQ =
        !q ||
        m.sku.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.warehouseRef.toLowerCase().includes(q) ||
        m.preferredSupplierName.toLowerCase().includes(q);
      const matchC = catFilter === 'All' || m.category === catFilter;
      const matchLow = !onlyLowStock || m.warehouseStockQty <= m.reorderLevel;
      return matchQ && matchC && matchLow;
    });
  }, [materials, search, catFilter, onlyLowStock]);

  const lowStockCount = materials.filter((m) => m.warehouseStockQty <= m.reorderLevel).length;
  const totalInvValue = materials.reduce((acc, m) => acc + m.warehouseStockQty * m.estimatedUnitCostInr, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSku = sku.trim().toUpperCase();
    if (!cleanSku || !name.trim()) {
      setFormErr('SKU and Material Name are required.');
      return;
    }
    if (materials.some((m) => m.sku.toUpperCase() === cleanSku)) {
      setFormErr(`Duplicate SKU "${cleanSku}" already registered.`);
      return;
    }
    const vendor = vendors.find((v) => v.id === supplierId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onAddMaterial({
      id: `mat-${Date.now()}`,
      sku: cleanSku,
      name: name.trim(),
      category,
      description: 'Standard material registered for procurement, warehouse & O&M integration.',
      specs: specs.trim() || 'Standard ENIL material specification',
      manufacturer: manufacturer.trim() || 'Approved OEM',
      preferredSupplierId: supplierId,
      preferredSupplierName: vendor?.name || 'Approved Vendor',
      mappedEquipmentIds: equipment[0] ? [equipment[0].id] : [],
      uomCode,
      standardQty: Math.max(1, Math.round(reorderLevel / 10)),
      minStockLevel: Number(minStock) || 100,
      reorderLevel: Number(reorderLevel) || 250,
      warehouseStockQty: Number(reorderLevel) + 100,
      warehouseRef: warehouseRef.trim() || 'WH-CHN-01',
      estimatedUnitCostInr: Number(unitCost) || 0,
      usageCount: 0,
      status: 'Active',
      updatedAt: now.slice(0, 10),
      history: [{ id: `mh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Registered material SKU ${cleanSku}` }],
    });
    setSku(''); setName(''); setSpecs(''); setFormErr(null); setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-400" />
            <span>Material Master Registry</span>
          </h2>
          <p className="text-xs text-slate-400">
            Centralised SKUs shared with Procurement, Warehouse, Installation, and Maintenance modules.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
        >
          <Plus className="w-3.5 h-3.5" /> Register Material
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Total SKUs</span><Package className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{materials.length}</div>
          <div className="text-[10px] text-slate-400">{MATERIAL_CATEGORIES.length} standard categories</div>
        </div>
        <button
          onClick={() => setOnlyLowStock((v) => !v)}
          className={`text-left p-3.5 rounded-xl border transition-colors ${
            onlyLowStock ? 'bg-amber-950/30 border-amber-500/50' : 'bg-slate-900 border-slate-800 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Reorder Alerts</span><AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{lowStockCount}</div>
          <div className="text-[10px] text-amber-300/80">{onlyLowStock ? 'Filtered — click to clear' : 'Click to view below reorder'}</div>
        </button>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Est. Stock Value</span><IndianRupee className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">
            ₹{(totalInvValue / 100000).toFixed(1)}L
          </div>
          <div className="text-[10px] text-slate-400">Based on reference unit cost</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Linked Depots</span><Warehouse className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">3 Hubs</div>
          <div className="text-[10px] text-slate-400">WH-CHN-01 • WH-MDU-02 • WH-VZG-01</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, name, supplier or warehouse rack..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
        </div>
        <select
          aria-label="Filter material category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="All">All 13 Categories</option>
          {MATERIAL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr>
              <th className="py-2.5 px-3">SKU / Material</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Preferred Supplier</th>
              <th className="py-2.5 px-3">Warehouse Ref</th>
              <th className="py-2.5 px-3 text-right">Stock / Reorder</th>
              <th className="py-2.5 px-3 text-right">Est. Cost</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((m) => {
              const isLow = m.warehouseStockQty <= m.reorderLevel;
              return (
                <tr key={m.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="font-mono text-[10px] text-emerald-300">{m.sku}</div>
                    <div className="font-semibold text-white">{m.name}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-200">{m.category}</td>
                  <td className="py-2.5 px-3 text-slate-300">{m.preferredSupplierName}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-cyan-300">{m.warehouseRef}</td>
                  <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">
                    <span className={isLow ? 'text-amber-400 font-bold' : 'text-white'}>{m.warehouseStockQty.toLocaleString('en-IN')}</span>
                    <span className="text-slate-500"> / {m.reorderLevel.toLocaleString('en-IN')} {m.uomCode}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-200 whitespace-nowrap">
                    ₹{m.estimatedUnitCostInr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isLow ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'
                    }`}>
                      {isLow ? 'Low Stock' : m.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => setSelected(m)}
                      aria-label={`View ${m.name}`}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Integration strip */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-200 flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5 text-blue-400" /> Synchronised ERP Modules
        </span>
        <div className="flex flex-wrap gap-2 text-[10px] font-bold">
          {['Procurement (PR/PO)', 'Warehouse (GRN/Bins)', 'Installation (BOM Issues)', 'Maintenance (Spares)'].map((mod) => (
            <span key={mod} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-cyan-300">{mod}</span>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[11px] text-emerald-300">{selected.sku} • {selected.category}</div>
                <h3 className="text-base font-bold text-white">{selected.name}</h3>
                <p className="text-slate-400 mt-0.5">{selected.description}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close material details" className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Std Qty</div><div className="font-mono text-white font-bold">{selected.standardQty} {selected.uomCode}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Min Stock</div><div className="font-mono text-amber-300 font-bold">{selected.minStockLevel}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Reorder At</div><div className="font-mono text-rose-300 font-bold">{selected.reorderLevel}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Unit Cost</div><div className="font-mono text-emerald-300 font-bold">₹{selected.estimatedUnitCostInr}</div></div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">Specs & Warehouse Reference</div>
              <div className="text-slate-200">{selected.specs}</div>
              <div className="font-mono text-cyan-300">Location: {selected.warehouseRef} • Manufacturer: {selected.manufacturer}</div>
              <div className="text-slate-400">Cumulative Usage: {selected.usageCount.toLocaleString('en-IN')} {selected.uomCode}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800 space-y-1">
              <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-emerald-400" /> Material History</div>
              {selected.history.map((h) => (
                <div key={h.id} className="flex justify-between text-[11px]">
                  <span className="text-slate-300">{h.summary}</span>
                  <span className="font-mono text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Register Material SKU</h3>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close material form" className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            {formErr && <div className="p-2.5 rounded-lg bg-rose-500/15 text-rose-300">{formErr}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Material Code / SKU *</label>
                <input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="MAT-CAB-DC6" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Material Name *</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as MaterialCategory)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {MATERIAL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Manufacturer</label>
                <input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} placeholder="Polycab / Schneider..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Preferred Supplier</label>
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Unit of Measurement</label>
                <select value={uomCode} onChange={(e) => setUomCode(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {uoms.filter((u) => u.enabled).map((u) => <option key={u.code} value={u.code}>{u.code} — {u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Min Stock Level</label>
                <input type="number" min={0} value={minStock} onChange={(e) => setMinStock(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Reorder Level</label>
                <input type="number" min={0} value={reorderLevel} onChange={(e) => setReorderLevel(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Est. Unit Cost (₹)</label>
                <input type="number" min={0} value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Warehouse Stock Ref</label>
                <input value={warehouseRef} onChange={(e) => setWarehouseRef(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Technical Specs</label>
              <input value={specs} onChange={(e) => setSpecs(e.target.value)} placeholder="Standard specification details..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Save Material</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
