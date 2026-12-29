import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Search,
  Upload,
  History,
  ShieldAlert,
  Edit3,
  Download,
  X,
} from 'lucide-react';
import { SchoolRecord, SuperAdminState, UdiseStatus } from '../types';
import {
  computeSchoolStats,
  detectUdiseDuplicates,
  exportToCsv,
  parseUdiseBulkCsv,
  validateUdiseMapping,
} from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  schools: SchoolRecord[];
  onToggleAllowDuplicates: (allow: boolean) => void;
  onMapUdise: (
    school: SchoolRecord,
    newCode: string,
    newStatus: UdiseStatus,
    reason: string,
    exceptionOverride: boolean
  ) => void;
  onBulkMapUdise: (rows: { schoolId: string; schoolCode: string; schoolName: string; prevCode: string; newCode: string }[]) => void;
}

const STATUS_BADGE: Record<UdiseStatus, string> = {
  Verified: 'bg-emerald-500/15 text-emerald-300',
  Mapped: 'bg-blue-500/15 text-blue-300',
  'Pending Verification': 'bg-amber-500/15 text-amber-300',
  Unmapped: 'bg-slate-700/60 text-slate-300',
  Duplicate: 'bg-purple-500/15 text-purple-300',
  Invalid: 'bg-rose-500/15 text-rose-300',
};

const ALL_STATUSES: UdiseStatus[] = [
  'Mapped',
  'Unmapped',
  'Pending Verification',
  'Duplicate',
  'Invalid',
  'Verified',
];

export const UdiseMappingView: React.FC<Props> = ({
  state,
  schools,
  onToggleAllowDuplicates,
  onMapUdise,
  onBulkMapUdise,
}) => {
  const [tab, setTab] = useState<'queue' | 'duplicates' | 'bulk' | 'history'>('queue');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UdiseStatus>('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [editing, setEditing] = useState<SchoolRecord | null>(null);
  const [newCode, setNewCode] = useState('');
  const [newStatus, setNewStatus] = useState<UdiseStatus>('Verified');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'warn'; msg: string } | null>(null);

  const [bulkText, setBulkText] = useState(
    'schoolCode,udiseCode\nSCH-CHN-001,33020100101\nSCH-VLR-014,33040201402\nSCH-MDU-008,33240100803'
  );

  const allowDuplicates = state.udiseAllowDuplicates ?? false;
  const distMap = useMemo(() => new Map(state.districts.map((d) => [d.id, d])), [state.districts]);
  const stats = useMemo(() => computeSchoolStats(schools), [schools]);
  const dupes = useMemo(() => detectUdiseDuplicates(schools), [schools]);
  const schoolById = useMemo(() => new Map(schools.map((s) => [s.id, s])), [schools]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schools.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.udiseCode.toLowerCase().includes(q);
      const matchS = statusFilter === 'all' || s.udiseStatus === statusFilter;
      const matchD = districtFilter === 'all' || s.districtId === districtFilter;
      return matchQ && matchS && matchD;
    });
  }, [schools, search, statusFilter, districtFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const bulkPreview = useMemo(
    () => parseUdiseBulkCsv(bulkText, schools, allowDuplicates),
    [bulkText, schools, allowDuplicates]
  );

  const openMapModal = (s: SchoolRecord) => {
    setEditing(s);
    setNewCode(s.udiseCode);
    setNewStatus(s.udiseStatus === 'Unmapped' || s.udiseStatus === 'Invalid' ? 'Verified' : s.udiseStatus);
    setReason('');
  };

  const handleConfirmMap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const check = validateUdiseMapping(editing.id, newCode, schools, allowDuplicates);
    if (!check.valid) {
      setFeedback({ type: 'err', msg: check.error || 'Invalid UDISE mapping.' });
      return;
    }
    if (reason.trim().length < 4) {
      setFeedback({ type: 'err', msg: 'Please provide a brief mapping/verification reason (min 4 characters).' });
      return;
    }
    const finalStatus: UdiseStatus = !newCode.trim() ? 'Unmapped' : newStatus;
    onMapUdise(editing, newCode.trim(), finalStatus, reason.trim(), Boolean(check.isDuplicate && allowDuplicates));
    setFeedback({
      type: check.warning ? 'warn' : 'ok',
      msg: check.warning
        ? `${editing.code} updated with authorised duplicate override.`
        : `${editing.code} UDISE updated to ${newCode.trim() || 'Unmapped'} (${finalStatus}).`,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div>
          <h2 className="text-lg font-bold text-white">UDISE Code Mapping Console</h2>
          <p className="text-xs text-slate-400">11-digit validation, duplicate prevention, authorised overrides & bulk CSV mapping across {schools.length.toLocaleString('en-IN')} schools</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['queue', 'Mapping Queue'],
            ['duplicates', `Duplicates (${dupes.size})`],
            ['bulk', 'Bulk CSV'],
            ['history', 'History'],
          ] as [typeof tab, string][]).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                tab === k ? 'bg-blue-600 text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 6-Status Summary Strip + Authorised Duplicate Toggle */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {ALL_STATUSES.map((st) => {
          const val =
            st === 'Verified' ? stats.udiseVerified
            : st === 'Mapped' ? stats.udiseMapped - stats.udiseVerified
            : st === 'Pending Verification' ? stats.udisePending
            : st === 'Unmapped' ? stats.udiseUnmapped
            : st === 'Duplicate' ? stats.udiseDuplicate
            : stats.udiseInvalid;
          return (
            <button
              key={st}
              onClick={() => { setStatusFilter(statusFilter === st ? 'all' : st); setPage(1); setTab('queue'); }}
              className={`text-left p-3 rounded-xl border transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600/15 border-blue-500/50'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[10px] text-slate-400 truncate">{st}</div>
              <div className="text-lg font-bold text-white mt-0.5 tabular-nums">{val.toLocaleString('en-IN')}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
        <div className="flex items-center gap-2 text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Duplicate UDISE mapping is <strong>{allowDuplicates ? 'allowed under Authorised Exception' : 'blocked by default'}</strong>.</span>
        </div>
        <button
          onClick={() => onToggleAllowDuplicates(!allowDuplicates)}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
            allowDuplicates ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 border border-amber-500/40 text-amber-300'
          }`}
        >
          {allowDuplicates ? 'Disable Exception Override' : 'Enable Authorised Exception'}
        </button>
      </div>

      {feedback && (
        <div className={`px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between ${
          feedback.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          : feedback.type === 'warn' ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {tab === 'queue' && (
        <div className="space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by school, code or UDISE..." className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
            </div>
            <select value={districtFilter} onChange={(e) => { setDistrictFilter(e.target.value); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 max-w-[150px] truncate">
              <option value="all">All Districts</option>
              {state.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | UdiseStatus); setPage(1); }} className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
              <option value="all">All UDISE Status</option>
              {ALL_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
            <button
              onClick={() => exportToCsv('ENIL_UDISE_Exceptions.csv', ['Code', 'School', 'District', 'UDISE', 'Status'], filtered.slice(0, 500).map((s) => [s.code, s.name, distMap.get(s.districtId)?.name, s.udiseCode, s.udiseStatus]))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>

          <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">School</th>
                  <th className="py-2.5 px-3">District</th>
                  <th className="py-2.5 px-3">UDISE Code</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paged.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="py-2 px-3">
                      <div className="font-semibold text-white truncate max-w-[280px]">{s.name}</div>
                      <div className="text-[10px] font-mono text-blue-300">{s.code}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-300">{distMap.get(s.districtId)?.name}</td>
                    <td className="py-2 px-3 font-mono text-white">{s.udiseCode || <span className="text-slate-500">Missing</span>}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${STATUS_BADGE[s.udiseStatus]}`}>{s.udiseStatus}</span>
                      {s.udiseExceptionApproved && <span className="ml-1.5 text-[9px] text-amber-300 font-semibold">Override</span>}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button onClick={() => openMapModal(s)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-[11px] font-semibold">
                        <Edit3 className="w-3 h-3" /> Map / Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>Showing {paged.length} of {filtered.length.toLocaleString('en-IN')} schools</span>
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Prev</button>
              <span className="px-2 font-mono text-white">{page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'duplicates' && (
        <div className="space-y-3">
          {Array.from(dupes.entries()).map(([code, ids]) => (
            <div key={code} className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="font-mono">{code}</span>
                  <span className="text-slate-400 font-normal">shared by {ids.length} schools</span>
                </div>
              </div>
              <div className="divide-y divide-slate-800 text-xs">
                {ids.map((id) => {
                  const s = schoolById.get(id);
                  if (!s) return null;
                  return (
                    <div key={id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-white">{s.name}</span>
                        <span className="text-[10px] font-mono text-slate-400 ml-2">{s.code} • {distMap.get(s.districtId)?.name}</span>
                      </div>
                      <button onClick={() => openMapModal(s)} className="px-2.5 py-1 rounded bg-blue-600/20 text-blue-300 text-[11px] font-semibold">Resolve</button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {dupes.size === 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-emerald-300 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Zero duplicate UDISE codes detected across the entire registry.
            </div>
          )}
        </div>
      )}

      {tab === 'bulk' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-white"><Upload className="w-4 h-4 text-blue-400" /> Bulk UDISE CSV Mapping & Validation Preview</div>
          <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 font-mono text-[11px] text-slate-200" />
          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr><th className="py-2 px-3">Row</th><th className="py-2 px-3">School Code</th><th className="py-2 px-3">Matched School</th><th className="py-2 px-3">UDISE</th><th className="py-2 px-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bulkPreview.map((r) => (
                  <tr key={r.rowNum}>
                    <td className="py-2 px-3 font-mono">{r.rowNum}</td>
                    <td className="py-2 px-3 font-mono text-blue-300">{r.schoolCode}</td>
                    <td className="py-2 px-3 text-white">{r.matchedSchoolName || '—'}</td>
                    <td className="py-2 px-3 font-mono">{r.udiseCode}</td>
                    <td className="py-2 px-3">{r.valid ? <span className="text-emerald-300 font-semibold">Valid</span> : <span className="text-rose-300">{r.errors.join('; ')}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => {
                const validRows = bulkPreview
                  .filter((r) => r.valid && r.matchedSchoolId)
                  .map((r) => ({
                    schoolId: r.matchedSchoolId!,
                    schoolCode: r.schoolCode,
                    schoolName: r.matchedSchoolName || r.schoolCode,
                    prevCode: schoolById.get(r.matchedSchoolId!)?.udiseCode || '',
                    newCode: r.udiseCode,
                  }));
                if (validRows.length === 0) return;
                onBulkMapUdise(validRows);
                setFeedback({ type: 'ok', msg: `Applied ${validRows.length} validated UDISE mapping(s).` });
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold"
            >
              Apply Valid Mappings ({bulkPreview.filter((r) => r.valid).length})
            </button>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white"><History className="w-4 h-4 text-blue-400" /> UDISE Mapping Audit History</div>
          <div className="divide-y divide-slate-800 text-xs">
            {(state.udiseHistory || []).map((h) => (
              <div key={h.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-white">{h.schoolName}</span>
                  <span className="text-slate-400"> ({h.schoolCode}): </span>
                  <span className="font-mono text-slate-400">{h.previousCode || 'Unmapped'}</span>
                  <span className="text-slate-500"> → </span>
                  <span className="font-mono text-emerald-300">{h.newCode || 'Unmapped'}</span>
                  <span className={`ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold ${STATUS_BADGE[h.newStatus]}`}>{h.newStatus}</span>
                  {h.exceptionOverride && <span className="ml-1.5 text-[9px] font-bold text-amber-300">EXCEPTION OVERRIDE</span>}
                  <div className="text-[11px] text-slate-500">{h.reason}</div>
                </div>
                <div className="text-right text-[10px] font-mono text-slate-400">
                  <div>{h.actor}</div>
                  <div>{h.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MANUAL MAP / VERIFY MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleConfirmMap} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Map / Verify UDISE</h3>
                <div className="text-[11px] text-slate-400">{editing.name} ({editing.code})</div>
              </div>
              <button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">11-Digit UDISE Code</span>
              <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="e.g. 33020100101" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Mapping Status</span>
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as UdiseStatus)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white">
                {ALL_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Verification / Correction Reason *</span>
              <input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reference Education Dept circular or correction note" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white" />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200">Cancel</button>
              <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white">Save Mapping</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
