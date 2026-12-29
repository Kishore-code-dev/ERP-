import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { MultiWarehouseState } from '../types';
import { canPostExcessToAvailable } from '../logic';

interface Props {
  state: MultiWarehouseState;
  mode: 'quality-inspection' | 'accepted' | 'rejected' | 'damaged' | 'shortages' | 'excess';
  onApproveExcess: (excId: string) => void;
  onPostExcessToStock: (excId: string) => void;
}

export const MwQualityExceptionsView: React.FC<Props> = ({ state, mode, onApproveExcess, onPostExcessToStock }) => {
  if (mode === 'quality-inspection') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" />Material Quality Inspection Records</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Inspection / GRN</th><th className="p-3">Item & Specs</th><th className="p-3">Inspector</th><th className="p-3">Acc / Rej / Dmg</th><th className="p-3">Result</th><th className="p-3">Remarks</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.inspections.map((qi) => (
                <tr key={qi.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300 font-bold">{qi.inspNo}</div><div className="text-[10px] font-mono text-slate-400">{qi.grnNo}</div></td>
                  <td className="p-3"><div className="font-semibold text-white">{qi.description}</div><div className="text-[10px] text-slate-400">{qi.specsChecked}</div></td>
                  <td className="p-3 text-slate-300">{qi.inspectorName}<div className="text-[10px] text-slate-500">{qi.date}</div></td>
                  <td className="p-3 font-mono text-[11px]"><span className="text-emerald-300">{qi.acceptedQty}</span> / <span className="text-rose-300">{qi.rejectedQty}</span> / <span className="text-amber-300">{qi.damagedQty}</span></td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${qi.result === 'Pass' ? 'bg-emerald-500/15 text-emerald-300' : qi.result === 'Fail' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'}`}>{qi.result}</span></td>
                  <td className="p-3 text-[11px] text-slate-300">{qi.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'accepted') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" />Accepted Material Tracking</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">GRN / PO</th><th className="p-3">Item</th><th className="p-3">Batch</th><th className="p-3">Accepted Qty</th><th className="p-3">Supplier</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.grns.filter((g) => g.acceptedQty > 0).map((g) => (
                <tr key={g.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{g.grnNo}</div><div className="text-[10px] font-mono text-slate-400">{g.poNumber}</div></td>
                  <td className="p-3 font-semibold text-white">{g.description}</td>
                  <td className="p-3 font-mono text-cyan-300">{g.batchNo}</td>
                  <td className="p-3 font-mono font-bold text-emerald-300">{g.acceptedQty} {g.uom}</td>
                  <td className="p-3 text-slate-300">{g.supplierName}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">Stored & Available</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const kindMap = { rejected: 'Rejected', damaged: 'Damaged', shortages: 'Shortage', excess: 'Excess' } as const;
  const targetKind = kindMap[mode];
  const filtered = state.exceptions.filter((e) => e.kind === targetKind);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" />{targetKind} Material Tracking</h3>
          <p className="text-xs text-slate-400">
            {targetKind === 'Excess'
              ? 'Control rule: Unapproved excess quantities never increase available stock automatically.'
              : `${targetKind} materials remain segregated from available stock and linked to the original PO/GRN.`}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Ref / PO</th><th className="p-3">Item & Qty</th><th className="p-3">Reason</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((ex) => (
              <tr key={ex.id}>
                <td className="p-3"><div className="font-mono text-amber-300 font-bold">{ex.refNo}</div><div className="text-[10px] font-mono text-slate-400">{ex.poNumber} • {ex.date}</div></td>
                <td className="p-3"><div className="font-semibold text-white">{ex.description}</div><div className="text-[11px] font-mono text-rose-300">{ex.qty} {ex.uom}</div></td>
                <td className="p-3 text-slate-300"><div>{ex.reason}</div><div className="text-[10px] text-slate-500">{ex.remarks}</div></td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-white">{ex.status}</span>
                  {ex.postedToAvailable && <div className="text-[10px] text-emerald-300 mt-0.5">Posted to Available</div>}
                </td>
                <td className="p-3">
                  {ex.kind === 'Excess' && ex.status === 'Pending Approval' && (
                    <button onClick={() => onApproveExcess(ex.id)} className="px-2.5 py-1 rounded bg-blue-600 text-white text-[11px] font-bold">
                      Approve Excess
                    </button>
                  )}
                  {ex.kind === 'Excess' && canPostExcessToAvailable(ex) && (
                    <button onClick={() => onPostExcessToStock(ex.id)} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold">
                      Post to Available
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
