import React, { useState } from 'react';
import { Calendar, CheckCircle2, ClipboardCheck, FileText, Plus, Printer, Truck } from 'lucide-react';
import { MultiWarehouseState } from '../types';
import { verifyInwardQuantity } from '../logic';

interface Props {
  state: MultiWarehouseState;
  mode: 'suppliers' | 'purchase-orders' | 'delivery-schedule' | 'gate-entry' | 'challans' | 'inward' | 'grn';
  onAddGateEntry: (poNumber: string, vehicleNo: string, driverName: string, declaredQty: number) => void;
  onApproveGrn: (grnId: string) => void;
}

export const MwProcurementInwardView: React.FC<Props> = ({ state, mode, onAddGateEntry, onApproveGrn }) => {
  const [poNum, setPoNum] = useState(state.purchaseOrders[0]?.poNumber || '');
  const [vehNo, setVehNo] = useState('');
  const [driver, setDriver] = useState('');
  const [qty, setQty] = useState(100);
  const [selectedGrnId, setSelectedGrnId] = useState<string | null>(null);

  if (mode === 'suppliers') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Centralized Supplier Master</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Supplier / GST</th><th className="p-3">Categories / OEMs</th><th className="p-3">Contact</th><th className="p-3">On-Time %</th><th className="p-3">POs</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.suppliers.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><div className="font-semibold text-white">{s.name}</div><div className="text-[10px] font-mono text-slate-400">{s.code} • GST: {s.gstNo}</div></td>
                  <td className="p-3 text-slate-300"><div>{s.categories.join(', ')}</div><div className="text-[10px] text-cyan-300">OEM: {s.oemBrands.join(', ')}</div></td>
                  <td className="p-3 text-slate-300">{s.contactPerson}<div className="text-[10px] text-slate-500">{s.phone}</div></td>
                  <td className="p-3 font-mono font-bold text-emerald-300">{s.onTimeDeliveryPct}%</td>
                  <td className="p-3 font-mono">{s.totalPos}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'purchase-orders') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Purchase Order Reference Tracking</h3>
        <div className="space-y-3">
          {state.purchaseOrders.map((po) => {
            const sup = state.suppliers.find((s) => s.id === po.supplierId);
            const wh = state.warehouses.find((w) => w.id === po.warehouseId);
            return (
              <div key={po.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-emerald-300 font-bold">{po.poNumber} • {wh?.code}</div>
                    <div className="text-white font-semibold">{sup?.name} • Due {po.expectedDate}</div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                    po.status === 'Fully Received' ? 'bg-emerald-500/15 text-emerald-300' : po.status === 'Delayed' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
                  }`}>{po.status}</span>
                </div>
                {po.lines.map((l) => (
                  <div key={l.itemCode} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-white">{l.itemCode} — {l.description}</span>
                    <span className="text-slate-300">Ord: {l.orderedQty} | Disp: {l.dispatchedQty} | Rec: <strong className="text-emerald-300">{l.receivedQty}</strong> | Pend: {Math.max(0, l.orderedQty - l.receivedQty)} {l.uom}</span>
                  </div>
                ))}
                <div className="text-[10px] font-mono text-slate-400">Challans: {po.challanRefs.join(', ')} • GRNs: {po.grnRefs.join(', ')}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'delivery-schedule') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-400" />Expected Material Delivery Schedule</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {state.deliverySchedule.map((ds) => {
            const wh = state.warehouses.find((w) => w.id === ds.warehouseId);
            return (
              <div key={ds.id} className={`p-4 rounded-xl border space-y-1.5 ${
                ds.status === 'Overdue' || ds.status === 'Delayed' ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'
              }`}>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-emerald-300">{wh?.code}</span>
                  <span className="font-bold text-white">{ds.status}</span>
                </div>
                <div className="font-bold text-white">{ds.supplierName}</div>
                <div className="text-[11px] text-slate-300">{ds.category}: {ds.expectedQty} {ds.uom}</div>
                <div className="font-mono text-[10px] text-slate-400">{ds.poNumber} • {ds.expectedDate} {ds.expectedTime}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'gate-entry' || mode === 'challans') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          {mode === 'gate-entry' ? <Truck className="w-4 h-4 text-emerald-400" /> : <FileText className="w-4 h-4 text-emerald-400" />}
          <span>{mode === 'gate-entry' ? 'Material Gate Entry & Vehicle Inward' : 'Supplier Delivery Challan Recording'}</span>
        </h3>
        {mode === 'gate-entry' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!vehNo.trim() || !driver.trim()) return;
              onAddGateEntry(poNum, vehNo.trim(), driver.trim(), qty);
              setVehNo('');
              setDriver('');
            }}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs"
          >
            <select value={poNum} onChange={(e) => setPoNum(e.target.value)} className="px-2.5 py-2 rounded bg-slate-800 border border-slate-700 text-white font-mono">
              {state.purchaseOrders.map((p) => <option key={p.id} value={p.poNumber}>{p.poNumber}</option>)}
            </select>
            <input required value={vehNo} onChange={(e) => setVehNo(e.target.value)} placeholder="Vehicle Reg (TN-09-...)" className="px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
            <input required value={driver} onChange={(e) => setDriver(e.target.value)} placeholder="Driver Name" className="px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white" />
            <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} placeholder="Declared Qty" className="px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
            <button type="submit" className="px-3 py-2 rounded bg-emerald-600 text-white font-bold inline-flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Log Entry</button>
          </form>
        )}
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          {mode === 'gate-entry' ? (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-3">Gate Entry / PO</th><th className="p-3">Vehicle & Driver</th><th className="p-3">Material</th><th className="p-3">Vehicle Status</th><th className="p-3">Entry Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.gateEntries.map((g) => (
                  <tr key={g.id}>
                    <td className="p-3"><div className="font-mono text-emerald-300 font-bold">{g.gateEntryNo}</div><div className="text-[10px] font-mono text-slate-400">{g.poNumber} • {g.dateTime}</div></td>
                    <td className="p-3"><div className="font-mono text-white">{g.vehicleNo}</div><div className="text-[10px] text-slate-400">{g.driverName} • {g.transporter}</div></td>
                    <td className="p-3 text-slate-300">{g.materialDesc} ({g.declaredQty})</td>
                    <td className="p-3 text-cyan-300 font-semibold">{g.vehicleStatus}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-white">{g.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-3">Challan No</th><th className="p-3">PO / Supplier</th><th className="p-3">Items</th><th className="p-3">Document</th><th className="p-3">Verified</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.challans.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-mono text-emerald-300 font-bold">{c.challanNo}</td>
                    <td className="p-3"><div className="text-white">{c.supplierName}</div><div className="text-[10px] font-mono text-slate-400">{c.poNumber}</div></td>
                    <td className="p-3 text-slate-300">{c.itemsSummary}</td>
                    <td className="p-3 font-mono text-cyan-300">{c.docFile}</td>
                    <td className="p-3">{c.verified ? <span className="text-emerald-300 font-bold">Verified</span> : <span className="text-amber-300">Pending</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'inward') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-emerald-400" />Material Inward & Quantity Verification</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Inward / PO</th><th className="p-3">Item</th><th className="p-3">PO Qty</th><th className="p-3">Challan</th><th className="p-3">Received</th><th className="p-3">Result</th><th className="p-3">Remarks</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.inwards.map((inw) => {
                const v = verifyInwardQuantity(inw.orderedQty, inw.challanQty, inw.receivedQty);
                return (
                  <tr key={inw.id}>
                    <td className="p-3"><div className="font-mono text-emerald-300 font-bold">{inw.inwardNo}</div><div className="text-[10px] font-mono text-slate-400">{inw.poNumber}</div></td>
                    <td className="p-3"><div className="text-white font-semibold">{inw.description}</div><div className="text-[10px] font-mono text-slate-400">{inw.itemCode}</div></td>
                    <td className="p-3 font-mono">{inw.orderedQty}</td>
                    <td className="p-3 font-mono">{inw.challanQty}</td>
                    <td className="p-3 font-mono font-bold text-white">{inw.receivedQty} {inw.uom}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        v.status === 'Matched' ? 'bg-emerald-500/15 text-emerald-300' : v.status === 'Shortage' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
                      }`}>{v.status} ({v.diffVsOrder > 0 ? `+${v.diffVsOrder}` : v.diffVsOrder})</span>
                    </td>
                    <td className="p-3 text-[11px] text-slate-300">{inw.remarks}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const activeGrn = state.grns.find((g) => g.id === selectedGrnId) || state.grns[0];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Goods Receipt Notes (GRN)</h3>
        <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1">
          <Printer className="w-3.5 h-3.5" /> Print GRN
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {state.grns.map((g) => (
            <div
              key={g.id}
              onClick={() => setSelectedGrnId(g.id)}
              className={`cursor-pointer p-4 rounded-xl border text-xs space-y-1.5 ${
                g.id === activeGrn?.id ? 'bg-emerald-600/10 border-emerald-500/50' : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-emerald-300 font-bold">{g.grnNo}</span>
                <span className="text-white font-bold">{g.status}</span>
              </div>
              <div className="font-bold text-white">{g.description} ({g.itemCode})</div>
              <div className="text-[11px] font-mono text-slate-300">Accepted: <strong className="text-emerald-300">{g.acceptedQty}</strong> | Rejected: <strong className="text-rose-300">{g.rejectedQty}</strong> | Pending: {g.pendingQty} {g.uom}</div>
              {g.status !== 'Approved' && (
                <button onClick={(e) => { e.stopPropagation(); onApproveGrn(g.id); }} className="mt-1 px-2.5 py-1 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Approve GRN
                </button>
              )}
            </div>
          ))}
        </div>
        {activeGrn && (
          <div className="rounded-xl bg-white text-slate-900 p-5 border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between border-b border-slate-300 pb-3">
              <div><div className="font-extrabold text-emerald-800">ENIL GOODS RECEIPT NOTE</div><div className="font-mono text-[11px]">{activeGrn.grnNo}</div></div>
              <div className="text-right font-mono text-[10px]"><div>Date: {activeGrn.date}</div><div>PO: {activeGrn.poNumber}</div></div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div><strong>Supplier:</strong> {activeGrn.supplierName}</div>
              <div><strong>Challan:</strong> {activeGrn.challanNo}</div>
              <div><strong>Batch:</strong> {activeGrn.batchNo}</div>
              <div><strong>Serials:</strong> {activeGrn.serialRange || 'N/A'}</div>
            </div>
            <div className="p-2.5 rounded bg-slate-100 font-mono text-[11px] flex justify-between">
              <span>Accepted: {activeGrn.acceptedQty} {activeGrn.uom}</span>
              <span>Rejected: {activeGrn.rejectedQty}</span>
              <span>Pending: {activeGrn.pendingQty}</span>
            </div>
            <div className="text-[11px] text-slate-600"><strong>Inspector:</strong> {activeGrn.inspectorName} — {activeGrn.remarks}</div>
          </div>
        )}
      </div>
    </div>
  );
};
