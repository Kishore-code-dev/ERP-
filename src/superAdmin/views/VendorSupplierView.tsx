import React, { useMemo, useState } from 'react';
import {
  Truck,
  Search,
  Lock,
  Unlock,
  Eye,
  Plus,
  Download,
  Star,
  X,
  ShieldAlert,
} from 'lucide-react';
import { ApprovalStatus, SuperAdminState, VendorCategory, VendorProfile } from '../types';
import {
  ALL_VENDOR_CATEGORIES,
  canDeactivateBusinessEntity,
  formatInrCompact,
  isValidGst,
  maskBankAccount,
  maskIfsc,
} from '../businessMasterLogic';
import { exportToCsv } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  onAddVendor: (v: VendorProfile) => void;
  onToggleVendorStatus: (id: string, enable: boolean, reason: string) => void;
}

const APPROVAL_BADGE: Record<ApprovalStatus, string> = {
  Approved: 'bg-emerald-500/15 text-emerald-300',
  'Pending Review': 'bg-amber-500/15 text-amber-300',
  Suspended: 'bg-rose-500/15 text-rose-300',
  Rejected: 'bg-rose-500/15 text-rose-300',
};

export const VendorSupplierView: React.FC<Props> = ({ state, onAddVendor, onToggleVendorStatus }) => {
  const [tab, setTab] = useState<'directory' | 'register'>('directory');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | VendorCategory>('all');
  const [revealBank, setRevealBank] = useState(false);
  const [selected, setSelected] = useState<VendorProfile | null>(null);
  const [statusTarget, setStatusTarget] = useState<VendorProfile | null>(null);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [form, setForm] = useState({
    name: '', code: '', category: 'Solar Panel' as VendorCategory, gstNumber: '', panNumber: '',
    contactPerson: '', email: '', phone: '', city: 'Chennai', state: 'Tamil Nadu',
    bankName: '', accountNumber: '', ifscCode: '', branchName: '', suppliedMaterials: '',
  });

  const vendors = state.vendorProfiles || [];
  const oemMap = useMemo(() => new Map((state.oemProfiles || []).map((o) => [o.id, o])), [state.oemProfiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchQ = !q || v.name.toLowerCase().includes(q) || v.code.toLowerCase().includes(q) || v.category.toLowerCase().includes(q) || v.suppliedMaterials.some((m) => m.toLowerCase().includes(q));
      const matchC = catFilter === 'all' || v.category === catFilter;
      return matchQ && matchC;
    });
  }, [vendors, search, catFilter]);

  const avgOnTime = vendors.length ? Math.round(vendors.reduce((a, v) => a + v.onTimeDeliveryPct, 0) / vendors.length) : 0;
  const totalInvoices = vendors.reduce((a, v) => a + v.invoicesTotalInr, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">Vendor & Supplier Master</h2>
          <p className="text-xs text-slate-400">All 11 procurement categories with masked bank details, POs, invoices & delivery ratings</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setRevealBank((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
              revealBank ? 'bg-amber-500/20 border-amber-500/40 text-amber-200' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {revealBank ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {revealBank ? 'Bank Details Revealed' : 'Bank Details Masked'}
          </button>
          <button onClick={() => setTab('directory')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${tab === 'directory' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Directory</button>
          <button onClick={() => setTab('register')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${tab === 'register' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Register Vendor</button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Total Vendors</div><div className="text-xl font-bold text-white mt-0.5">{vendors.length}</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Categories Covered</div><div className="text-xl font-bold text-cyan-300 mt-0.5">{new Set(vendors.map((v) => v.category)).size} / 11</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Avg On-Time Delivery</div><div className="text-xl font-bold text-emerald-300 mt-0.5">{avgOnTime}%</div></div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5"><div className="text-[11px] text-slate-400">Total Invoiced</div><div className="text-xl font-bold text-amber-300 mt-0.5 tabular-nums">{formatInrCompact(totalInvoices)}</div></div>
      </div>

      {feedback && (
        <div className={`px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between ${feedback.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`}>
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {tab === 'directory' && (
        <div className="space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vendor, code or material..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
            </div>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value as 'all' | VendorCategory)} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[180px]">
              <option value="all">All 11 Categories</option>
              {ALL_VENDOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => exportToCsv('ENIL_Vendors_Master.csv', ['Code', 'Name', 'Category', 'GST', 'City', 'OTD %', 'Invoices INR', 'Rating', 'Approval'], filtered.map((v) => [v.code, v.name, v.category, v.gstNumber, v.city, v.onTimeDeliveryPct, v.invoicesTotalInr, v.rating, v.approvalStatus]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={() => setTab('register')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-[11px] font-bold text-white whitespace-nowrap"><Plus className="w-3.5 h-3.5" /> Add</button>
          </div>

          <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Bank A/C (Restricted)</th>
                  <th className="py-2.5 px-3 text-right">POs (Open/Done)</th>
                  <th className="py-2.5 px-3 text-right">OTD %</th>
                  <th className="py-2.5 px-3">Approval</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{v.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{v.code} • {v.city}, {v.state}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-slate-200">{v.category}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[160px]">{v.suppliedMaterials.join(', ')}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px]">
                      <div className={revealBank ? 'text-amber-200' : 'text-slate-500'}>
                        {revealBank ? v.accountNumber : maskBankAccount(v.accountNumber)}
                      </div>
                      <div className="text-[10px] text-slate-500">{v.bankName} • {revealBank ? v.ifscCode : maskIfsc(v.ifscCode)}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{v.openPoCount} / {v.completedPoCount}</td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="font-mono text-emerald-300 tabular-nums">{v.onTimeDeliveryPct}%</div>
                      <div className="text-[10px] text-amber-300 inline-flex items-center justify-end gap-0.5"><Star className="w-2.5 h-2.5 fill-amber-300" />{v.rating}</div>
                    </td>
                    <td className="py-2.5 px-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${APPROVAL_BADGE[v.approvalStatus]}`}>{v.approvalStatus}</span></td>
                    <td className="py-2.5 px-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setSelected(v)} className="p-1 rounded hover:bg-slate-700 text-slate-300" title="View"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setStatusTarget(v); setReason(''); }} className="p-1 rounded hover:bg-slate-700 text-amber-300" title="Status"><ShieldAlert className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'register' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (form.gstNumber && !isValidGst(form.gstNumber)) {
              setFeedback({ type: 'err', msg: 'Invalid GSTIN format.' });
              return;
            }
            onAddVendor({
              id: `vnd-${Date.now()}`,
              code: form.code.trim().toUpperCase() || `VND-${String(vendors.length + 1).padStart(3, '0')}`,
              name: form.name.trim(),
              category: form.category,
              gstNumber: form.gstNumber.toUpperCase(),
              panNumber: form.panNumber.toUpperCase(),
              email: form.email,
              phone: form.phone,
              contactPerson: form.contactPerson,
              city: form.city,
              state: form.state,
              bankName: form.bankName || 'HDFC Bank',
              accountHolder: form.name.trim(),
              accountNumber: form.accountNumber || '50200000001234',
              ifscCode: form.ifscCode.toUpperCase() || 'HDFC0000100',
              branchName: form.branchName || form.city,
              suppliedMaterials: form.suppliedMaterials.split(',').map((s) => s.trim()).filter(Boolean),
              mappedOemIds: [],
              quotationsCount: 0,
              openPoCount: 0,
              completedPoCount: 0,
              onTimeDeliveryPct: 100,
              invoicesTotalInr: 0,
              rating: 4.5,
              validUntil: '2027-12-31',
              approvalStatus: 'Pending Review',
              enabled: true,
              historicalTransactions: 0,
              recentPos: [],
              documents: [],
              updatedAt: new Date().toISOString().slice(0, 10),
              activityLog: [],
            });
            setFeedback({ type: 'ok', msg: `Registered vendor ${form.name}.` });
            setTab('directory');
          }}
          className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
        >
          <div className="md:col-span-3 text-sm font-bold text-white flex items-center gap-2"><Truck className="w-4 h-4 text-blue-400" /> Register New Vendor / Supplier</div>
          <label className="space-y-1"><span className="text-slate-400">Vendor Name *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Category (11 Approved)</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as VendorCategory })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{ALL_VENDOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="space-y-1"><span className="text-slate-400">GSTIN</span><input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
          <label className="space-y-1"><span className="text-slate-400">Contact Person</span><input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Phone</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Bank Name (Restricted)</span><input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <label className="space-y-1"><span className="text-slate-400">Account Number</span><input value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
          <label className="space-y-1"><span className="text-slate-400">IFSC Code</span><input value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
          <label className="space-y-1 md:col-span-3"><span className="text-slate-400">Supplied Materials (comma-separated)</span><input value={form.suppliedMaterials} onChange={(e) => setForm({ ...form, suppliedMaterials: e.target.value })} placeholder="550Wp Panel, MC4 Connectors, SPD Kit" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setTab('directory')} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold">Submit Vendor</button>
          </div>
        </form>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div><h3 className="text-base font-bold text-white">{selected.name}</h3><div className="text-xs font-mono text-blue-300">{selected.code} • {selected.category}</div></div>
              <button onClick={() => setSelected(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-950/70 p-3 rounded-xl">
              <div><div className="text-slate-400">GST / PAN</div><div className="font-mono text-white">{selected.gstNumber}</div></div>
              <div><div className="text-slate-400">Valid Until</div><div className="text-white">{selected.validUntil}</div></div>
              <div><div className="text-slate-400">Bank Account</div><div className="font-mono text-amber-200">{revealBank ? selected.accountNumber : maskBankAccount(selected.accountNumber)}</div></div>
              <div><div className="text-slate-400">IFSC</div><div className="font-mono text-amber-200">{revealBank ? selected.ifscCode : maskIfsc(selected.ifscCode)}</div></div>
              <div className="col-span-2"><div className="text-slate-400">Mapped OEMs</div><div className="text-cyan-300">{selected.mappedOemIds.map((id) => oemMap.get(id)?.brandName || id).join(', ') || 'Direct / Service Vendor'}</div></div>
              <div className="col-span-2"><div className="text-slate-400">Materials</div><div className="text-slate-200">{selected.suppliedMaterials.join(', ')}</div></div>
            </div>
          </div>
        </div>
      )}

      {statusTarget && (() => {
        const guard = canDeactivateBusinessEntity({ enabled: statusTarget.enabled, historicalTransactions: statusTarget.historicalTransactions });
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setStatusTarget(null)}>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-sm font-bold text-white">{statusTarget.enabled ? 'Deactivate' : 'Activate'} {statusTarget.name}</h3>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">{guard.note}</div>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Audit reason (min 4 chars)..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setStatusTarget(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
                <button disabled={reason.trim().length < 4} onClick={() => { onToggleVendorStatus(statusTarget.id, !statusTarget.enabled, reason.trim()); setStatusTarget(null); }} className="px-3 py-1.5 rounded-lg bg-amber-600 disabled:opacity-40 text-xs font-bold text-white">Confirm</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
