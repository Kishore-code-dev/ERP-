import React, { useState } from 'react';
import { BookOpen, Boxes, CheckCircle2, Download, Grid3X3 } from 'lucide-react';
import { MultiWarehouseState } from '../types';
import { buildStockLedgerWithBalance, canApproveStockControl, exportMwCsv } from '../logic';

interface Props {
  state: MultiWarehouseState;
  mode: 'racks' | 'opening-stock' | 'stock-ledger' | 'available-stock';
  onApproveOpeningStock: (id: string, approverName: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const MwStorageLedgerView: React.FC<Props> = ({ state, mode, onApproveOpeningStock, onNotify }) => {
  const [whFilter, setWhFilter] = useState(state.selectedWarehouseScope);
  const effectiveWh = state.selectedWarehouseScope === 'ALL' ? whFilter : state.selectedWarehouseScope;

  if (mode === 'racks') {
    const bins = state.bins.filter((b) => effectiveWh === 'ALL' || b.warehouseId === effectiveWh);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><Grid3X3 className="w-4 h-4 text-emerald-400" />Rack, Level & Bin Storage Map</h3>
            <p className="text-xs text-slate-400">Visual capacity tracking across sections, racks, bins, and quarantined bays.</p>
          </div>
          <select value={whFilter} onChange={(e) => setWhFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
            <option value="ALL">All Warehouses</option>
            {state.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          {bins.map((bn) => {
            const pct = Math.round((bn.occupiedUnits / bn.capacityUnits) * 100);
            const isQ = bn.category === 'Quarantine';
            return (
              <div key={bn.id} className={`p-4 rounded-xl border space-y-2 ${isQ ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'}`}>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className={isQ ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>{bn.section}</span>
                  <span className="text-slate-400">{bn.rackNo} / {bn.level}</span>
                </div>
                <div className="font-mono text-xs text-white font-bold">{bn.binCode}</div>
                <div className="text-[11px] text-slate-300">{bn.itemName || 'Empty Bin'} {bn.batchNo ? `(${bn.batchNo})` : ''}</div>
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-400">Capacity</span>
                    <span className="text-white">{bn.occupiedUnits} / {bn.capacityUnits} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${isQ ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'opening-stock') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Opening Stock Management (No Self-Approval)</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Ref</th><th className="p-3">Item & Qty</th><th className="p-3">Location / Batch</th><th className="p-3">Created By</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.openingStock.map((os) => (
                <tr key={os.id}>
                  <td className="p-3 font-mono text-emerald-300 font-bold">{os.refNo}</td>
                  <td className="p-3"><div className="font-semibold text-white">{os.description}</div><div className="font-mono text-[11px] text-slate-300">{os.qty} {os.uom}</div></td>
                  <td className="p-3 font-mono text-[10px] text-cyan-300">{os.locationCode}<div className="text-slate-400">{os.batchNo}</div></td>
                  <td className="p-3 text-slate-300">{os.createdBy}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${os.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{os.status}</span></td>
                  <td className="p-3">
                    {os.status === 'Pending Approval' && (
                      <button
                        onClick={() => {
                          const guard = canApproveStockControl('Rajeshwari V', os.createdBy);
                          if (!guard.allowed) {
                            onNotify(guard.error || 'Self-approval blocked', 'err');
                            return;
                          }
                          onApproveOpeningStock(os.id, 'Rajeshwari V');
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Approve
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
  }

  if (mode === 'stock-ledger') {
    const rows = buildStockLedgerWithBalance(state.ledger).filter((r) => effectiveWh === 'ALL' || r.warehouseId === effectiveWh);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><BookOpen className="w-4 h-4 text-emerald-400" />Real-time Stock Ledger (Chronological Running Balance)</h3>
          <button
            onClick={() => exportMwCsv('stock_ledger.csv', ['TxRef', 'Timestamp', 'Warehouse', 'Item', 'Type', 'In', 'Out', 'Balance', 'Doc'], rows.map((r) => [r.txRef, r.timestamp, r.warehouseId, r.itemCode, r.txType, r.inQty, r.outQty, r.runningBalance, r.docRef]))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export Ledger
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Tx Ref / Time</th><th className="p-3">Item / Batch</th><th className="p-3">Type</th><th className="p-3">In</th><th className="p-3">Out</th><th className="p-3">Balance</th><th className="p-3">Doc / User</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono"><div className="text-emerald-300 font-bold">{r.txRef}</div><div className="text-[10px] text-slate-400">{r.timestamp}</div></td>
                  <td className="p-3"><div className="font-semibold text-white">{r.description}</div><div className="text-[10px] font-mono text-slate-400">{r.itemCode} {r.batchOrSerial ? `• ${r.batchOrSerial}` : ''}</div></td>
                  <td className="p-3 text-cyan-300 font-semibold">{r.txType}</td>
                  <td className="p-3 font-mono text-emerald-300">{r.inQty > 0 ? `+${r.inQty}` : '—'}</td>
                  <td className="p-3 font-mono text-rose-300">{r.outQty > 0 ? `-${r.outQty}` : '—'}</td>
                  <td className="p-3 font-mono font-bold text-white">{r.runningBalance} {r.uom}</td>
                  <td className="p-3 text-[11px] text-slate-300"><div className="font-mono">{r.docRef}</div><div className="text-[10px] text-slate-500">{r.actor}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const buckets = state.stockBuckets.filter((b) => effectiveWh === 'ALL' || b.warehouseId === effectiveWh);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Boxes className="w-4 h-4 text-emerald-400" />Available Stock Tracking (Segregated Buckets)</h3>
          <p className="text-xs text-slate-400">Available stock strictly excludes rejected, damaged, quarantined & unapproved excess quantities.</p>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Item / Bin</th><th className="p-3">Available</th><th className="p-3">Res / Alloc</th><th className="p-3">Issued</th><th className="p-3">Rej / Dmg / Quar</th><th className="p-3">Alert</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {buckets.map((b) => {
              const low = b.available <= b.reorderLevel;
              return (
                <tr key={`${b.warehouseId}-${b.itemCode}`}>
                  <td className="p-3"><div className="font-semibold text-white">{b.description}</div><div className="text-[10px] font-mono text-cyan-300">{b.itemCode} • {b.locationCode}</div></td>
                  <td className="p-3 font-mono text-base font-bold text-emerald-300">{b.available} <span className="text-[10px] text-slate-400">{b.uom}</span></td>
                  <td className="p-3 font-mono text-slate-300">{b.reserved} / {b.allocated}</td>
                  <td className="p-3 font-mono text-slate-300">{b.issued}</td>
                  <td className="p-3 font-mono text-rose-300">{b.rejected} / {b.damaged} / {b.quarantined}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${low ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      {low ? 'Reorder Alert' : 'Healthy'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
