import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Search,
  Plus,
  Download,
  Eye,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { ApprovalStatus, OemProfile, SuperAdminState } from '../types';
import { exportToCsv } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  onAddOem: (oem: OemProfile) => void;
}

const APPROVAL_BADGE: Record<ApprovalStatus, string> = {
  Approved: 'bg-emerald-500/15 text-emerald-300',
  'Pending Review': 'bg-amber-500/15 text-amber-300',
  Suspended: 'bg-rose-500/15 text-rose-300',
  Rejected: 'bg-rose-500/15 text-rose-300',
};

const OEM_CATEGORIES: OemProfile['category'][] = [
  'Solar Panel', 'Inverter', 'Battery', 'Gateway / SCADA', 'Electrical', 'Mounting', 'Protection', 'Other',
];

export const OemMasterView: React.FC<Props> = ({ state, onAddOem }) => {
  const [tab, setTab] = useState<'directory' | 'catalog' | 'register'>('directory');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | OemProfile['category']>('all');
  const [selected, setSelected] = useState<OemProfile | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '', brandName: '', oemId: '', category: 'Solar Panel' as OemProfile['category'],
    country: 'India', manufacturingLocation: '', website: '', contactPerson: '', contactEmail: '',
    contactPhone: '', certifications: 'BIS, IEC 61215, ALMM',
  });

  const oems = state.oemProfiles || [];
  const vendorMap = useMemo(() => new Map((state.vendorProfiles || []).map((v) => [v.id, v])), [state.vendorProfiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return oems.filter((o) => {
      const matchQ = !q || o.name.toLowerCase().includes(q) || o.brandName.toLowerCase().includes(q) || o.oemId.toLowerCase().includes(q);
      const matchC = catFilter === 'all' || o.category === catFilter;
      return matchQ && matchC;
    });
  }, [oems, search, catFilter]);

  const allModels = useMemo(
    () => oems.flatMap((o) => o.equipmentCatalog.map((m) => ({ ...m, oemName: o.brandName, oemId: o.oemId }))),
    [oems]
  );

  const totalClaims = oems.reduce((a, o) => a + o.warrantyClaimsHistory.length, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">OEM Master — Manufacturers & Equipment</h2>
          <p className="text-xs text-slate-400">Equipment catalog, serial formats, certifications, vendor links & warranty replacement history</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['directory', `OEM Directory (${oems.length})`],
            ['catalog', `Equipment Catalog (${allModels.length})`],
            ['register', 'Register OEM'],
          ] as [typeof tab, string][]).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${tab === k ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Registered OEMs</div><div className="text-xl font-bold text-white mt-0.5">{oems.length}</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Equipment Models</div><div className="text-xl font-bold text-cyan-300 mt-0.5">{allModels.length}</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Approved OEMs</div><div className="text-xl font-bold text-emerald-300 mt-0.5">{oems.filter((o) => o.approvalStatus === 'Approved').length}</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Warranty Claims Logged</div><div className="text-xl font-bold text-amber-300 mt-0.5">{totalClaims}</div></div>
      </div>

      {feedback && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search OEM, brand or ID..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
            </div>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value as 'all' | OemProfile['category'])} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
              <option value="all">All Categories</option>
              {OEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => exportToCsv('ENIL_OEM_Master.csv', ['OEM ID', 'Name', 'Brand', 'Category', 'Country', 'Models', 'Approval'], filtered.map((o) => [o.oemId, o.name, o.brandName, o.category, o.country, o.equipmentCatalog.length, o.approvalStatus]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={() => setTab('register')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-[11px] font-bold text-white whitespace-nowrap"><Plus className="w-3.5 h-3.5" /> Add</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((o) => (
              <div key={o.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">{o.brandName} <span className="text-slate-400 font-normal text-xs">— {o.name}</span></div>
                    <div className="text-[10px] font-mono text-blue-300">{o.oemId} • {o.category} • {o.country}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${APPROVAL_BADGE[o.approvalStatus]}`}>{o.approvalStatus}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                  {o.certifications.join(' • ')}
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800">
                  <div className="text-slate-300">
                    <strong className="text-white">{o.equipmentCatalog.length}</strong> model(s) • <strong className="text-cyan-300">{o.mappedVendorIds.length}</strong> vendor(s) • <strong className="text-amber-300">{o.warrantyClaimsHistory.length}</strong> claim(s)
                  </div>
                  <button onClick={() => setSelected(o)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold">
                    <Eye className="w-3 h-3" /> Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'catalog' && (
        <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Model</th>
                <th className="py-2.5 px-3">OEM / Category</th>
                <th className="py-2.5 px-3">Rating & Specs</th>
                <th className="py-2.5 px-3">Serial Format</th>
                <th className="py-2.5 px-3 text-right">Warranty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {allModels.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-white">{m.modelName}</div>
                    <div className="text-[10px] font-mono text-blue-300">{m.modelCode}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-white">{m.oemName}</div>
                    <div className="text-[10px] text-slate-400">{m.category}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-amber-300 font-semibold">{m.capacityRating}</div>
                    <div className="text-[10px] text-slate-400">{m.specs}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10px] text-cyan-300">{m.serialFormat}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-300">{m.warrantyYears} yrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'register' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddOem({
              id: `oem-${Date.now()}`,
              oemId: form.oemId.trim().toUpperCase() || `OEM-${String(oems.length + 1).padStart(3, '0')}`,
              name: form.name.trim(),
              brandName: form.brandName.trim() || form.name.trim(),
              category: form.category,
              country: form.country,
              manufacturingLocation: form.manufacturingLocation,
              website: form.website,
              contactPerson: form.contactPerson,
              contactEmail: form.contactEmail,
              contactPhone: form.contactPhone,
              certifications: form.certifications.split(',').map((s) => s.trim()).filter(Boolean),
              mappedVendorIds: [],
              equipmentCatalog: [],
              warrantyClaimsHistory: [],
              approvalStatus: 'Pending Review',
              enabled: true,
              historicalTransactions: 0,
              documents: [],
              updatedAt: new Date().toISOString().slice(0, 10),
              activityLog: [],
            });
            setFeedback(`Registered OEM ${form.name}.`);
            setTab('directory');
          }}
          className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
        >
          <div className="md:col-span-3 text-sm font-bold text-white flex items-center gap-2"><Cpu className="w-4 h-4 text-blue-400" /> Register New OEM Manufacturer</div>
          <label className="space-y-1"><span className="text-slate-400">OEM Name *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Brand Name</span><input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Category</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as OemProfile['category'] })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{OEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="space-y-1"><span className="text-slate-400">Country</span><input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Manufacturing Location</span><input value={form.manufacturingLocation} onChange={(e) => setForm({ ...form, manufacturingLocation: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Contact Email</span><input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1 md:col-span-3"><span className="text-slate-400">Certifications (comma-separated)</span><input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold">Submit OEM</button>
          </div>
        </form>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-5 space-y-3 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div><h3 className="text-base font-bold text-white">{selected.name}</h3><div className="text-xs font-mono text-blue-300">{selected.oemId} • {selected.manufacturingLocation}</div></div>
              <button onClick={() => setSelected(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="text-xs bg-slate-950/70 p-3 rounded-xl space-y-1">
              <div><span className="text-slate-400">Mapped Vendors:</span> <span className="text-cyan-300">{selected.mappedVendorIds.map((id) => vendorMap.get(id)?.name || id).join(', ') || 'None mapped yet'}</span></div>
              <div><span className="text-slate-400">Contact:</span> <span className="text-slate-200">{selected.contactPerson} • {selected.contactEmail} • {selected.contactPhone}</span></div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5 text-amber-400" /> Warranty & Replacement History ({selected.warrantyClaimsHistory.length})</div>
              {selected.warrantyClaimsHistory.length === 0 ? (
                <div className="text-slate-500">Zero warranty claims logged.</div>
              ) : (
                selected.warrantyClaimsHistory.map((w) => (
                  <div key={w.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-white">{w.serialNumber} <span className="text-slate-400">({w.schoolCode})</span></div>
                      <div className="text-[11px] text-slate-400">{w.issue}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold shrink-0">{w.resolution}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
