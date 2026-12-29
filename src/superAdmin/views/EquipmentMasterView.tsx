import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Plus,
  Search,
  Eye,
  ShieldCheck,
  X,
  History,
  Layers,
  Factory,
  Boxes,
  Edit3,
} from 'lucide-react';
import { EquipmentCategory, EquipmentRecord, SuperAdminState } from '../types';
import { EQUIPMENT_CATEGORIES, SEED_EQUIPMENT_CATALOG, SEED_UOMS } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  onAddEquipment: (item: EquipmentRecord) => void;
  onUpdateEquipment: (item: EquipmentRecord, summary: string) => void;
}

export const EquipmentMasterView: React.FC<Props> = ({ state, onAddEquipment, onUpdateEquipment }) => {
  const catalog = state.equipmentCatalog || SEED_EQUIPMENT_CATALOG;
  const oems = state.oemProfiles || [];
  const vendors = state.vendorProfiles || [];
  const uoms = state.uomCatalog || SEED_UOMS;

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<EquipmentRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EquipmentRecord | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('Solar Panels');
  const [subcategory, setSubcategory] = useState('');
  const [oemId, setOemId] = useState(oems[0]?.id || 'oem-waaree');
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [ratedCapacity, setRatedCapacity] = useState('');
  const [serialFormat, setSerialFormat] = useState('');
  const [uomCode, setUomCode] = useState('NOS');
  const [warrantyMonths, setWarrantyMonths] = useState(120);
  const [specs, setSpecs] = useState('');
  const [description, setDescription] = useState('');
  const [supplierIds, setSupplierIds] = useState<string[]>(vendors[0] ? [vendors[0].id] : []);
  const [availableUnits, setAvailableUnits] = useState(50);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((e) => {
      const matchQ =
        !q ||
        e.code.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.oemName.toLowerCase().includes(q) ||
        e.modelNumber.toLowerCase().includes(q);
      const matchC = catFilter === 'All' || e.category === catFilter;
      const matchS = statusFilter === 'All' || e.status === statusFilter;
      return matchQ && matchC && matchS;
    });
  }, [catalog, search, catFilter, statusFilter]);

  const totalAvail = catalog.reduce((a, b) => a + b.availableUnits, 0);
  const totalDeployed = catalog.reduce((a, b) => a + b.deployedUnits, 0);
  const catCount = new Set(catalog.map((c) => c.category)).size;

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setCategory('Solar Panels');
    setSubcategory('');
    setOemId(oems[0]?.id || 'oem-waaree');
    setBrand('');
    setModelNumber('');
    setRatedCapacity('');
    setSerialFormat('EQ-YYYYMM-XXXX');
    setUomCode('NOS');
    setWarrantyMonths(120);
    setSpecs('');
    setDescription('');
    setSupplierIds(vendors[0] ? [vendors[0].id] : []);
    setAvailableUnits(50);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (eq: EquipmentRecord) => {
    setEditing(eq);
    setCode(eq.code);
    setName(eq.name);
    setCategory(eq.category);
    setSubcategory(eq.subcategory);
    setOemId(eq.oemId);
    setBrand(eq.brand);
    setModelNumber(eq.modelNumber);
    setRatedCapacity(eq.ratedCapacity);
    setSerialFormat(eq.serialFormat);
    setUomCode(eq.uomCode);
    setWarrantyMonths(eq.warrantyMonths);
    setSpecs(eq.specs);
    setDescription(eq.description);
    setSupplierIds(eq.supplierIds);
    setAvailableUnits(eq.availableUnits);
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode || !name.trim() || !modelNumber.trim()) {
      setFormError('Equipment code, name, and model number are required.');
      return;
    }
    const dup = catalog.find((c) => c.code.toUpperCase() === cleanCode && c.id !== editing?.id);
    if (dup) {
      setFormError(`Duplicate equipment code "${cleanCode}" already exists.`);
      return;
    }
    const oem = oems.find((o) => o.id === oemId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const record: EquipmentRecord = {
      id: editing?.id || `eqr-${Date.now()}`,
      code: cleanCode,
      name: name.trim(),
      category,
      subcategory: subcategory.trim() || category,
      oemId,
      oemName: oem?.name || editing?.oemName || 'ENIL Approved OEM',
      brand: brand.trim() || oem?.brandName || 'Standard',
      modelNumber: modelNumber.trim(),
      ratedCapacity: ratedCapacity.trim() || 'Standard',
      serialFormat: serialFormat.trim() || `${cleanCode}-XXXX`,
      uomCode,
      warrantyMonths: Number(warrantyMonths) || 12,
      specs: specs.trim() || 'Standard solar project specification',
      description: description.trim() || 'Registered via Super Admin Equipment Master.',
      supplierIds,
      availableUnits: Math.max(0, Number(availableUnits) || 0),
      deployedUnits: editing?.deployedUnits || 0,
      projectsUsedIn: editing?.projectsUsedIn || ['ENIL-TN-P1'],
      status: editing?.status || 'Active',
      updatedAt: now.slice(0, 10),
      history: editing
        ? [{ id: `eh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Updated technical specs & mapping for ${cleanCode}` }, ...editing.history]
        : [{ id: `eh-${Date.now()}`, time: now, actor: 'Aishvarya S', summary: `Registered new equipment ${cleanCode}` }],
    };
    if (editing) onUpdateEquipment(record, `Updated equipment ${cleanCode}`);
    else onAddEquipment(record);
    setShowForm(false);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            <span>Equipment Master Registry</span>
          </h2>
          <p className="text-xs text-slate-400">
            Centralised catalog across all 14 solar installation & maintenance equipment categories mapped to OEMs, suppliers, and projects.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Register Equipment
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Total Equipment</span><Cpu className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{catalog.length}</div>
          <div className="text-[10px] text-slate-400">{catCount} / {EQUIPMENT_CATEGORIES.length} categories active</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Available Units</span><Boxes className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{totalAvail.toLocaleString('en-IN')}</div>
          <div className="text-[10px] text-slate-400">Ready across central depots</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Deployed in Schools</span><Layers className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{totalDeployed.toLocaleString('en-IN')}</div>
          <div className="text-[10px] text-slate-400">Active warranty tracking</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>Mapped OEMs</span><Factory className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{new Set(catalog.map((c) => c.oemId)).size}</div>
          <div className="text-[10px] text-slate-400">Serial format standardised</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search equipment code, name, model or OEM..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
        </div>
        <select
          aria-label="Filter equipment category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="All">All 14 Categories</option>
          {EQUIPMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filter equipment status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Under Review">Under Review</option>
          <option value="Inactive">Inactive</option>
          <option value="Deprecated">Deprecated</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr>
              <th className="py-2.5 px-3">Equipment</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">OEM / Model</th>
              <th className="py-2.5 px-3">Rating & UOM</th>
              <th className="py-2.5 px-3 text-right">Warranty</th>
              <th className="py-2.5 px-3 text-right">Avail / Deployed</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((eq) => (
              <tr key={eq.id} className="hover:bg-slate-800/40">
                <td className="py-2.5 px-3">
                  <div className="font-mono text-[10px] text-blue-300">{eq.code}</div>
                  <div className="font-semibold text-white">{eq.name}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="text-slate-200">{eq.category}</div>
                  <div className="text-[10px] text-slate-400">{eq.subcategory}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="text-slate-200">{eq.oemName}</div>
                  <div className="text-[10px] font-mono text-slate-400">{eq.modelNumber}</div>
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-200 whitespace-nowrap">
                  {eq.ratedCapacity} <span className="text-[10px] text-slate-400">/ {eq.uomCode}</span>
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-300 whitespace-nowrap">
                  {Math.round(eq.warrantyMonths / 12)} yrs
                </td>
                <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">
                  <span className="text-white">{eq.availableUnits.toLocaleString('en-IN')}</span>
                  <span className="text-slate-500"> / </span>
                  <span className="text-cyan-300">{eq.deployedUnits.toLocaleString('en-IN')}</span>
                </td>
                <td className="py-2.5 px-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    eq.status === 'Active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                  }`}>
                    {eq.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => setSelected(eq)}
                    aria-label={`View ${eq.name}`}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 mr-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openEdit(eq)}
                    aria-label={`Edit ${eq.name}`}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No equipment records match the active search or category filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Category Reference Grid */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">
          Supported Equipment Categories ({EQUIPMENT_CATEGORIES.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EQUIPMENT_CATEGORIES.map((c) => {
            const count = catalog.filter((e) => e.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCatFilter(catFilter === c ? 'All' : c)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
                  catFilter === c
                    ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                    : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {c} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-mono text-blue-300">{selected.code} • {selected.category}</div>
                <h3 className="text-lg font-bold text-white">{selected.name}</h3>
                <p className="text-xs text-slate-400">{selected.description}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close equipment details" className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">OEM / Brand</div><div className="font-semibold text-white">{selected.brand}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Model No.</div><div className="font-mono text-cyan-300">{selected.modelNumber}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Rated Capacity</div><div className="font-mono text-white">{selected.ratedCapacity}</div></div>
              <div className="p-2.5 rounded-lg bg-slate-800/60"><div className="text-[10px] text-slate-400">Warranty</div><div className="font-mono text-emerald-300">{selected.warrantyMonths} months</div></div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-xs space-y-1.5">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Technical Specifications & Serial Format</div>
              <div className="text-slate-300">{selected.specs}</div>
              <div className="font-mono text-[11px] text-amber-300">Serial Format: {selected.serialFormat}</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Mapped Suppliers</div>
                <div className="space-y-1">
                  {selected.supplierIds.map((sid) => {
                    const v = vendors.find((x) => x.id === sid);
                    return <div key={sid} className="text-slate-200">{v ? `${v.name} (${v.city})` : sid}</div>;
                  })}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Projects Used In</div>
                <div className="flex flex-wrap gap-1.5">
                  {selected.projectsUsedIn.map((p) => (
                    <span key={p} className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 font-mono text-[10px]">{p}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800 text-xs space-y-1.5">
              <div className="font-bold text-slate-300 flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-blue-400" /> Modification History</div>
              {selected.history.map((h) => (
                <div key={h.id} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{h.summary} <span className="text-slate-500">({h.actor})</span></span>
                  <span className="font-mono text-slate-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Register/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editing ? `Edit ${editing.code}` : 'Register Equipment Record'}</h3>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close form" className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            {formError && <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300">{formError}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Unique Equipment Code *</label>
                <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="EQ-INV-100" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Equipment Name *</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Equipment name" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as EquipmentCategory)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {EQUIPMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Subcategory</label>
                <input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} placeholder="e.g. String Inverter" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">OEM Manufacturer</label>
                <select value={oemId} onChange={(e) => setOemId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                  {oems.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Model Number *</label>
                <input required value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} placeholder="Model code" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Brand</label>
                <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand label" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Rated Capacity</label>
                <input value={ratedCapacity} onChange={(e) => setRatedCapacity(e.target.value)} placeholder="e.g. 545 Wp / 25 kW" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Serial Number Format</label>
                <input value={serialFormat} onChange={(e) => setSerialFormat(e.target.value)} placeholder="PREFIX-YYMM-XXXX" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">UOM</label>
                  <select value={uomCode} onChange={(e) => setUomCode(e.target.value)} className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
                    {uoms.filter((u) => u.enabled).map((u) => <option key={u.code} value={u.code}>{u.code}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Warranty (mo)</label>
                  <input type="number" min={1} value={warrantyMonths} onChange={(e) => setWarrantyMonths(Number(e.target.value))} className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Available Units</label>
                <input type="number" min={0} value={availableUnits} onChange={(e) => setAvailableUnits(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Primary Supplier</label>
                <select
                  value={supplierIds[0] || ''}
                  onChange={(e) => setSupplierIds(e.target.value ? [e.target.value] : [])}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
                >
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Technical Specifications</label>
              <input value={specs} onChange={(e) => setSpecs(e.target.value)} placeholder="Key ratings, standards, IP rating..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Description</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Usage summary across solar school projects..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">
                {editing ? 'Save Changes' : 'Register Equipment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
