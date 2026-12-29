import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Users,
  Search,
  Plus,
  Eye,
  ShieldAlert,
  Download,
  GitBranch,
  X,
  Star,
} from 'lucide-react';
import {
  ApprovalStatus,
  ContractorProfile,
  SubcontractorProfile,
  SuperAdminState,
} from '../types';
import {
  canDeactivateBusinessEntity,
  formatInrCompact,
  isValidGst,
  isValidPan,
} from '../businessMasterLogic';
import { exportToCsv } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  initialMode: 'contractors' | 'subcontractors';
  onAddContractor: (c: ContractorProfile) => void;
  onToggleContractorStatus: (id: string, enable: boolean, reason: string) => void;
  onAddSubcontractor: (s: SubcontractorProfile) => void;
  onToggleSubcontractorStatus: (id: string, enable: boolean, reason: string) => void;
}

const APPROVAL_BADGE: Record<ApprovalStatus, string> = {
  Approved: 'bg-emerald-500/15 text-emerald-300',
  'Pending Review': 'bg-amber-500/15 text-amber-300',
  Suspended: 'bg-rose-500/15 text-rose-300',
  Rejected: 'bg-rose-500/15 text-rose-300',
};

export const ContractorSubcontractorView: React.FC<Props> = ({
  state,
  initialMode,
  onAddContractor,
  onToggleContractorStatus,
  onAddSubcontractor,
  onToggleSubcontractorStatus,
}) => {
  const [tab, setTab] = useState<'main' | 'subs' | 'hierarchy' | 'register'>(
    initialMode === 'subcontractors' ? 'subs' : 'main'
  );
  const [registerKind, setRegisterKind] = useState<'main' | 'sub'>(
    initialMode === 'subcontractors' ? 'sub' : 'main'
  );
  const [search, setSearch] = useState('');
  const [selectedCtr, setSelectedCtr] = useState<ContractorProfile | null>(null);
  const [statusModal, setStatusModal] = useState<{ kind: 'main' | 'sub'; id: string; name: string; enabled: boolean; tx: number; activeSubs?: number } | null>(null);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [ctrForm, setCtrForm] = useState({
    name: '', code: '', gstNumber: '', panNumber: '', cinOrLlpin: '', email: '', phone: '',
    representativeName: '', coordinatorName: '', category: 'EPC Turnkey' as ContractorProfile['category'],
    contractNumber: '', contractType: 'Turnkey EPC' as ContractorProfile['contractType'], contractValueInr: 100000000,
    scopeSummary: '',
  });
  const [subForm, setSubForm] = useState({
    name: '', code: '', parentContractorId: state.contractorProfiles?.[0]?.id || 'ctr-1',
    gstNumber: '', panNumber: '', email: '', phone: '', representativeName: '', workforceSize: 20,
    specialisation: 'Mounting Structures' as SubcontractorProfile['specialisation'], workOrderNo: '', workOrderValueInr: 8000000,
  });

  const contractors = state.contractorProfiles || [];
  const subcontractors = state.subcontractorProfiles || [];
  const ctrMap = useMemo(() => new Map(contractors.map((c) => [c.id, c])), [contractors]);
  const distMap = useMemo(() => new Map(state.districts.map((d) => [d.id, d])), [state.districts]);

  const filteredCtr = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contractors.filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.gstNumber.toLowerCase().includes(q));
  }, [contractors, search]);

  const filteredSub = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subcontractors.filter((s) => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.specialisation.toLowerCase().includes(q));
  }, [subcontractors, search]);

  const totalContractValue = contractors.reduce((a, c) => a + c.contractValueInr, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">Contractor & Subcontractor Master</h2>
          <p className="text-xs text-slate-400">Clearly separated Main EPC Contractors & linked Subcontractors with contracts, billing & hierarchy</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['main', `Main Contractors (${contractors.length})`],
            ['subs', `Subcontractors (${subcontractors.length})`],
            ['hierarchy', 'Relationship Tree'],
            ['register', 'Register New'],
          ] as [typeof tab, string][]).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${tab === k ? 'bg-blue-600 text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div><div className="text-[11px] text-slate-400">Main Contractors</div><div className="text-xl font-bold text-white">{contractors.length}</div></div>
          <Briefcase className="w-5 h-5 text-blue-400" />
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div><div className="text-[11px] text-slate-400">Active Subcontractors</div><div className="text-xl font-bold text-emerald-300">{subcontractors.filter((s) => s.enabled).length} / {subcontractors.length}</div></div>
          <Users className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div><div className="text-[11px] text-slate-400">Total Contract Value</div><div className="text-xl font-bold text-amber-300 tabular-nums">{formatInrCompact(totalContractValue)}</div></div>
          <Briefcase className="w-5 h-5 text-amber-400" />
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div><div className="text-[11px] text-slate-400">Pending Review</div><div className="text-xl font-bold text-purple-300">{contractors.filter((c) => c.approvalStatus === 'Pending Review').length + subcontractors.filter((s) => s.approvalStatus === 'Pending Review').length}</div></div>
          <GitBranch className="w-5 h-5 text-purple-400" />
        </div>
      </div>

      {feedback && (
        <div className={`px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between ${feedback.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`}>
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {(tab === 'main' || tab === 'subs') && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${tab === 'main' ? 'main contractors, GST...' : 'subcontractors, specialisation...'}`} className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (tab === 'main') exportToCsv('ENIL_Main_Contractors.csv', ['Code', 'Name', 'GST', 'Category', 'Contract Value', 'Rating', 'Approval'], filteredCtr.map((c) => [c.code, c.name, c.gstNumber, c.category, c.contractValueInr, c.performanceRating, c.approvalStatus]));
                else exportToCsv('ENIL_Subcontractors.csv', ['Code', 'Name', 'Parent Contractor', 'Specialisation', 'Work Order', 'Value', 'Approval'], filteredSub.map((s) => [s.code, s.name, ctrMap.get(s.parentContractorId)?.name || '', s.specialisation, s.workOrderNo, s.workOrderValueInr, s.approvalStatus]));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] font-semibold text-slate-200"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={() => { setRegisterKind(tab === 'subs' ? 'sub' : 'main'); setTab('register'); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-[11px] font-bold text-white">
              <Plus className="w-3.5 h-3.5" /> Register
            </button>
          </div>
        </div>
      )}

      {tab === 'main' && (
        <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Main Contractor</th>
                <th className="py-2.5 px-3">GST / Category</th>
                <th className="py-2.5 px-3">Coverage</th>
                <th className="py-2.5 px-3 text-right">Contract Value</th>
                <th className="py-2.5 px-3 text-center">Rating</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredCtr.map((c) => {
                const subsCount = subcontractors.filter((s) => s.parentContractorId === c.id && s.enabled).length;
                return (
                  <tr key={c.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{c.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{c.code} • {c.contractNumber}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-mono text-[11px] text-slate-200">{c.gstNumber}</div>
                      <div className="text-[10px] text-slate-400">{c.category}</div>
                    </td>
                    <td className="py-2.5 px-3 text-[11px]">
                      <div>{c.assignedDistrictIds.length} districts • {subsCount} subs</div>
                      <div className="text-[10px] text-slate-400">{c.assignedSchoolCount.toLocaleString('en-IN')} schools</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-300">{formatInrCompact(c.contractValueInr)}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold"><Star className="w-3 h-3 fill-amber-300" />{c.performanceRating}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${APPROVAL_BADGE[c.approvalStatus]}`}>{c.approvalStatus}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setSelectedCtr(c)} className="p-1 rounded hover:bg-slate-700 text-slate-300" title="View Details"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setStatusModal({ kind: 'main', id: c.id, name: c.name, enabled: c.enabled, tx: c.historicalTransactions, activeSubs: subsCount }); setReason(''); }} className="p-1 rounded hover:bg-slate-700 text-amber-300" title="Status"><ShieldAlert className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'subs' && (
        <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Subcontractor</th>
                <th className="py-2.5 px-3">Parent Main Contractor</th>
                <th className="py-2.5 px-3">Specialisation</th>
                <th className="py-2.5 px-3">Work Order</th>
                <th className="py-2.5 px-3 text-right">Value</th>
                <th className="py-2.5 px-3">Approval</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredSub.map((s) => (
                <tr key={s.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-white">{s.name}</div>
                    <div className="text-[10px] font-mono text-purple-300">{s.code} • {s.workforceSize} workers</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-200">{ctrMap.get(s.parentContractorId)?.name || '—'}</td>
                  <td className="py-2.5 px-3">{s.specialisation}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{s.workOrderNo}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-amber-300">{formatInrCompact(s.workOrderValueInr)}</td>
                  <td className="py-2.5 px-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${APPROVAL_BADGE[s.approvalStatus]}`}>{s.approvalStatus}</span></td>
                  <td className="py-2.5 px-3 text-right">
                    <button onClick={() => { setStatusModal({ kind: 'sub', id: s.id, name: s.name, enabled: s.enabled, tx: s.historicalTransactions }); setReason(''); }} className="p-1 rounded hover:bg-slate-700 text-amber-300" title="Status"><ShieldAlert className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'hierarchy' && (
        <div className="space-y-3">
          {contractors.map((c) => {
            const linkedSubs = subcontractors.filter((s) => s.parentContractorId === c.id);
            return (
              <div key={c.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">MAIN</span>
                      {c.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Projects: <span className="text-cyan-300 font-mono">{c.assignedProjectCodes.join(', ')}</span> • Districts: {c.assignedDistrictIds.map((id) => distMap.get(id)?.name || id).slice(0, 4).join(', ')}{c.assignedDistrictIds.length > 4 ? ` +${c.assignedDistrictIds.length - 4}` : ''} • {c.assignedSchoolCount.toLocaleString('en-IN')} schools
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${APPROVAL_BADGE[c.approvalStatus]}`}>{c.approvalStatus}</span>
                </div>
                <div className="pl-4 border-l-2 border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {linkedSubs.map((s) => (
                    <div key={s.id} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white"><span className="text-[9px] font-mono text-purple-300 mr-1.5">SUB</span>{s.name}</div>
                        <div className="text-[10px] text-slate-400">{s.specialisation} • {s.workOrderNo} • {s.assignedSchoolCount} schools</div>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${s.enabled ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{s.enabled ? 'Active' : 'Hold'}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'register' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4 text-xs">
          <div className="flex items-center gap-2">
            <button onClick={() => setRegisterKind('main')} className={`px-3 py-1.5 rounded-lg font-semibold ${registerKind === 'main' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Main Contractor</button>
            <button onClick={() => setRegisterKind('sub')} className={`px-3 py-1.5 rounded-lg font-semibold ${registerKind === 'sub' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300'}`}>Subcontractor</button>
          </div>
          {registerKind === 'main' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (ctrForm.gstNumber && !isValidGst(ctrForm.gstNumber)) {
                  setFeedback({ type: 'err', msg: 'Invalid GSTIN format (expected 15 alphanumeric characters).' });
                  return;
                }
                if (ctrForm.panNumber && !isValidPan(ctrForm.panNumber)) {
                  setFeedback({ type: 'err', msg: 'Invalid PAN format (e.g. AAECS4912Q).' });
                  return;
                }
                onAddContractor({
                  id: `ctr-${Date.now()}`,
                  code: ctrForm.code.trim().toUpperCase() || `CTR-00${contractors.length + 1}`,
                  name: ctrForm.name.trim(),
                  registrationNo: `ENIL-EPC-2026-${contractors.length + 1}`,
                  gstNumber: ctrForm.gstNumber.toUpperCase(),
                  panNumber: ctrForm.panNumber.toUpperCase(),
                  cinOrLlpin: ctrForm.cinOrLlpin,
                  email: ctrForm.email,
                  phone: ctrForm.phone,
                  website: '',
                  address: 'Registered Office',
                  representativeName: ctrForm.representativeName,
                  representativePhone: ctrForm.phone,
                  coordinatorName: ctrForm.coordinatorName,
                  staffCount: 40,
                  category: ctrForm.category,
                  assignedZoneIds: ['z-north'],
                  assignedDistrictIds: ['dt-chn'],
                  assignedProjectCodes: ['ENIL-TN-P1'],
                  assignedSchoolCount: 0,
                  contractNumber: ctrForm.contractNumber || `WO/ENIL/2026/${Date.now().toString().slice(-3)}`,
                  contractType: ctrForm.contractType,
                  contractStartDate: '2026-12-01',
                  contractEndDate: '2028-11-30',
                  contractValueInr: ctrForm.contractValueInr,
                  scopeSummary: ctrForm.scopeSummary,
                  agreementStatus: 'Draft',
                  performanceRating: 4.5,
                  approvalStatus: 'Pending Review',
                  enabled: true,
                  historicalTransactions: 0,
                  documents: [],
                  billingHistory: [],
                  updatedAt: new Date().toISOString().slice(0, 10),
                  activityLog: [],
                });
                setFeedback({ type: 'ok', msg: `Registered Main Contractor ${ctrForm.name}.` });
                setTab('main');
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <label className="space-y-1"><span className="text-slate-400">Company Name *</span><input required value={ctrForm.name} onChange={(e) => setCtrForm({ ...ctrForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Code</span><input value={ctrForm.code} onChange={(e) => setCtrForm({ ...ctrForm, code: e.target.value })} placeholder="CTR-006" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Category</span><select value={ctrForm.category} onChange={(e) => setCtrForm({ ...ctrForm, category: e.target.value as ContractorProfile['category'] })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{['EPC Turnkey', 'Rooftop Solar', 'Electrical & Grid', 'O&M Partner'].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">GSTIN</span><input value={ctrForm.gstNumber} onChange={(e) => setCtrForm({ ...ctrForm, gstNumber: e.target.value })} placeholder="33AAECS4912Q1Z5" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">PAN</span><input value={ctrForm.panNumber} onChange={(e) => setCtrForm({ ...ctrForm, panNumber: e.target.value })} placeholder="AAECS4912Q" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">CIN / LLPIN</span><input value={ctrForm.cinOrLlpin} onChange={(e) => setCtrForm({ ...ctrForm, cinOrLlpin: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Representative</span><input value={ctrForm.representativeName} onChange={(e) => setCtrForm({ ...ctrForm, representativeName: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Official Email</span><input type="email" value={ctrForm.email} onChange={(e) => setCtrForm({ ...ctrForm, email: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Contract Value (INR)</span><input type="number" value={ctrForm.contractValueInr} onChange={(e) => setCtrForm({ ...ctrForm, contractValueInr: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <div className="md:col-span-3 flex justify-end"><button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold">Submit Contractor</button></div>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddSubcontractor({
                  id: `sub-${Date.now()}`,
                  code: subForm.code.trim().toUpperCase() || `SUB-${String(subcontractors.length + 1).padStart(3, '0')}`,
                  name: subForm.name.trim(),
                  parentContractorId: subForm.parentContractorId,
                  gstNumber: subForm.gstNumber.toUpperCase(),
                  panNumber: subForm.panNumber.toUpperCase(),
                  email: subForm.email,
                  phone: subForm.phone,
                  representativeName: subForm.representativeName,
                  workforceSize: subForm.workforceSize,
                  specialisation: subForm.specialisation,
                  assignedProjectCodes: ['ENIL-TN-P1'],
                  assignedDistrictIds: ['dt-chn'],
                  assignedSchoolCodes: [],
                  assignedSchoolCount: 0,
                  workOrderNo: subForm.workOrderNo || `SUB-WO-${Date.now().toString().slice(-3)}`,
                  validityStart: '2026-12-01',
                  validityEnd: '2027-12-31',
                  workOrderValueInr: subForm.workOrderValueInr,
                  approvalStatus: 'Pending Review',
                  enabled: true,
                  historicalTransactions: 0,
                  documents: [],
                  updatedAt: new Date().toISOString().slice(0, 10),
                  activityLog: [],
                });
                setFeedback({ type: 'ok', msg: `Registered Subcontractor ${subForm.name}.` });
                setTab('subs');
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <label className="space-y-1"><span className="text-slate-400">Subcontractor Name *</span><input required value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Parent Main Contractor</span><select value={subForm.parentContractorId} onChange={(e) => setSubForm({ ...subForm, parentContractorId: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{contractors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Specialisation</span><select value={subForm.specialisation} onChange={(e) => setSubForm({ ...subForm, specialisation: e.target.value as SubcontractorProfile['specialisation'] })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">{['Mounting Structures', 'DC/AC Cabling', 'Module Installation', 'Earthing & Lightning', 'Civil Works', 'Testing & Commissioning'].map((sp) => <option key={sp} value={sp}>{sp}</option>)}</select></label>
              <label className="space-y-1"><span className="text-slate-400">Work Order No.</span><input value={subForm.workOrderNo} onChange={(e) => setSubForm({ ...subForm, workOrderNo: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <label className="space-y-1"><span className="text-slate-400">Workforce Size</span><input type="number" value={subForm.workforceSize} onChange={(e) => setSubForm({ ...subForm, workforceSize: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" /></label>
              <label className="space-y-1"><span className="text-slate-400">Work Order Value (INR)</span><input type="number" value={subForm.workOrderValueInr} onChange={(e) => setSubForm({ ...subForm, workOrderValueInr: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" /></label>
              <div className="md:col-span-3 flex justify-end"><button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-bold">Submit Subcontractor</button></div>
            </form>
          )}
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedCtr && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelectedCtr(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div><h3 className="text-base font-bold text-white">{selectedCtr.name}</h3><div className="text-xs font-mono text-blue-300">{selectedCtr.code} • {selectedCtr.cinOrLlpin}</div></div>
              <button onClick={() => setSelectedCtr(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-950/70 p-3 rounded-xl">
              <div><div className="text-slate-400">GST / PAN</div><div className="font-mono text-white">{selectedCtr.gstNumber} / {selectedCtr.panNumber}</div></div>
              <div><div className="text-slate-400">Representative</div><div className="text-white">{selectedCtr.representativeName} ({selectedCtr.representativePhone})</div></div>
              <div><div className="text-slate-400">Agreement</div><div className="text-emerald-300">{selectedCtr.agreementStatus} • {selectedCtr.contractStartDate} → {selectedCtr.contractEndDate}</div></div>
              <div><div className="text-slate-400">Contract Value</div><div className="font-mono text-amber-300">{formatInrCompact(selectedCtr.contractValueInr)}</div></div>
              <div className="col-span-2"><div className="text-slate-400">Scope</div><div className="text-slate-200">{selectedCtr.scopeSummary}</div></div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-white">Billing & Payment History ({selectedCtr.billingHistory.length})</div>
              {selectedCtr.billingHistory.length === 0 ? (
                <div className="text-slate-500">No invoices posted yet.</div>
              ) : (
                selectedCtr.billingHistory.map((b) => (
                  <div key={b.id} className="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div><span className="font-mono text-blue-300">{b.invoiceNo}</span> • {b.projectCode} ({b.date})</div>
                    <div className="font-mono text-white">{formatInrCompact(b.amountInr)} • <span className="text-emerald-300">{b.status}</span></div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* STATUS & DEPENDENCY GUARD MODAL */}
      {statusModal && (() => {
        const guard = canDeactivateBusinessEntity({
          enabled: statusModal.enabled,
          historicalTransactions: statusModal.tx,
          linkedActiveCount: statusModal.activeSubs,
          linkedLabel: 'subcontractors',
        });
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setStatusModal(null)}>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-sm font-bold text-white">{statusModal.enabled ? 'Deactivate' : 'Activate'} {statusModal.name}</h3>
              <div className={`p-3 rounded-lg border text-[11px] ${!guard.allowed ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' : 'bg-amber-500/10 border-amber-500/30 text-amber-200'}`}>{guard.note}</div>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Audit reason (min 4 chars)..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setStatusModal(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
                <button
                  disabled={(statusModal.enabled && !guard.allowed) || reason.trim().length < 4}
                  onClick={() => {
                    if (statusModal.kind === 'main') onToggleContractorStatus(statusModal.id, !statusModal.enabled, reason.trim());
                    else onToggleSubcontractorStatus(statusModal.id, !statusModal.enabled, reason.trim());
                    setStatusModal(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 disabled:opacity-40 text-xs font-bold text-white"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
