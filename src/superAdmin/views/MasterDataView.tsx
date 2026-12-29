import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { MasterItem, SuperAdminSection, SuperAdminState } from '../types';

type MasterKey = 'equipment' | 'materials' | 'suppliers' | 'contractors' | 'subcontractors' | 'faultCodes';

interface Props {
  state: SuperAdminState;
  section: SuperAdminSection;
  onAddMasterItem: (key: MasterKey, item: MasterItem) => void;
}

const SECTION_MAP: Record<string, { key: MasterKey; title: string; subtitle: string }> = {
  'master-equipment': { key: 'equipment', title: 'Solar Equipment Master (Inverters & Panels)', subtitle: 'Also includes OEM specifications & ratings' },
  'master-materials': { key: 'materials', title: 'Material Master & Units of Measurement', subtitle: 'BOS materials, cables, mounting structures, SPD & UOMs' },
  'master-suppliers': { key: 'suppliers', title: 'Supplier & Vendor Master', subtitle: 'Approved Tier-1 component vendors and lead times' },
  'master-contractors': { key: 'contractors', title: 'Contractor Master', subtitle: 'Authorised EPC contractors executing school solar plants' },
  'master-subcontractors': { key: 'subcontractors', title: 'Subcontractor Master', subtitle: 'Structure, electrical & civil subcontractors linked to EPCs' },
  'master-faults': { key: 'faultCodes', title: 'Fault Code & Maintenance Templates', subtitle: 'Standard inverter/DC/SCADA fault codes & checklist templates' },
};

export const MasterDataView: React.FC<Props> = ({ state, section, onAddMasterItem }) => {
  const meta = SECTION_MAP[section] || SECTION_MAP['master-equipment'];
  const items = state[meta.key];
  const [search, setSearch] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [spec, setSpec] = useState('');

  const filtered = items.filter(
    (i) =>
      !search ||
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">{meta.title}</h2>
          <p className="text-xs text-slate-400">{meta.subtitle}</p>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search code or name..." className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim() || !name.trim()) return;
          onAddMasterItem(meta.key, {
            id: `md-${Date.now()}`,
            code: code.trim().toUpperCase(),
            name: name.trim(),
            category: category.trim() || 'Standard',
            specOrDetail: spec.trim() || 'Added by Super Admin',
            uomOrTag: 'Active',
            status: 'Active',
          });
          setCode(''); setName(''); setCategory(''); setSpec('');
        }}
        className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-5 gap-2 text-xs"
      >
        <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
        <input value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Spec / Details" className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
        <button type="submit" className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add Record</button>
      </form>

      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr><th className="py-2.5 px-3">Code</th><th className="py-2.5 px-3">Name</th><th className="py-2.5 px-3">Category</th><th className="py-2.5 px-3">Specification / Details</th><th className="py-2.5 px-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-800/40">
                <td className="py-2.5 px-3 font-mono text-blue-300">{item.code}</td>
                <td className="py-2.5 px-3 font-semibold text-white">{item.name}</td>
                <td className="py-2.5 px-3">{item.category}</td>
                <td className="py-2.5 px-3 text-slate-400">{item.specOrDetail}</td>
                <td className="py-2.5 px-3"><span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">{item.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Extra reference strips for OEMs / Checklists / UOMs */}
      {meta.key === 'equipment' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase mb-2">OEM Master ({state.oems.length})</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {state.oems.map((o) => (
              <span key={o.id} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200">
                <strong className="font-mono text-cyan-300">{o.code}</strong> {o.name} — {o.specOrDetail}
              </span>
            ))}
          </div>
        </div>
      )}
      {meta.key === 'materials' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase mb-2">Units of Measurement ({state.uoms.length})</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {state.uoms.map((u) => (
              <span key={u.id} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200">
                <strong className="font-mono text-cyan-300">{u.code}</strong> {u.name}
              </span>
            ))}
          </div>
        </div>
      )}
      {meta.key === 'faultCodes' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase mb-2">Maintenance Checklist Templates ({state.checklists.length})</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {state.checklists.map((c) => (
              <span key={c.id} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200">
                <strong className="font-mono text-cyan-300">{c.code}</strong> {c.name} ({c.uomOrTag}) — {c.specOrDetail}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
