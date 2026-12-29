import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  INITIAL_ADV_INVENTORY,
  MaterialIssueRequest,
  ReservedStockItem,
  StockAdjustmentReq,
  bucketAgingDays,
  canApproveMaterialOrAdjustment,
  canReserveWithoutDoubleCount,
  classifyStockAlert,
  computeNetAvailableStock,
} from '../advancedInventoryData';
import { exportMwCsv } from '../logic';

export type AdvInvView =
  | 'reserved-stock'
  | 'min-stock-alerts'
  | 'aging-reports'
  | 'school-bom-reserve'
  | 'material-issues'
  | 'packing-gatepass'
  | 'returns-replacements'
  | 'stock-control'
  | 'inventory-mis';

interface Props {
  mode: AdvInvView;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const MwAdvancedInventoryView: React.FC<Props> = ({ mode, onNotify }) => {
  const [role, setRole] = useState<'Warehouse Manager' | 'Inventory Executive' | 'Super Administrator'>('Warehouse Manager');
  const [reservations, setReservations] = useState<ReservedStockItem[]>(INITIAL_ADV_INVENTORY.reservations);
  const [issues, setIssues] = useState<MaterialIssueRequest[]>(INITIAL_ADV_INVENTORY.issues);
  const [adjustments, setAdjustments] = useState<StockAdjustmentReq[]>(INITIAL_ADV_INVENTORY.adjustments);
  const [reserveQty, setReserveQty] = useState(50);

  if (mode === 'reserved-stock' || mode === 'school-bom-reserve') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <h3 className="text-sm font-bold text-white">BOM-Based Stock Reservations & School Allocation</h3>
            <p className="text-slate-400">Reserved quantities are excluded from freely available stock and guarded against double-reservation.</p>
          </div>
          <div className="flex items-center gap-2">
            <input type="number" value={reserveQty} onChange={(e) => setReserveQty(Number(e.target.value))} className="w-24 px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white" />
            <button
              onClick={() => {
                const check = canReserveWithoutDoubleCount(1592, 420, reserveQty);
                if (!check.allowed) return onNotify(check.reason, 'err');
                setReservations((p) => [
                  { id: `res-${Date.now()}`, refNo: `RSV-NEW-${p.length + 1}`, schoolCode: 'SCH-CHN-009', schoolName: 'GHSS Velachery', warehouseCode: 'RW-CHN-01', itemCode: 'EQ-PNL-545', itemName: '545Wp Mono PERC Solar Module', bomQty: reserveQty, reservedQty: reserveQty, uom: 'NOS', reservedDate: '2026-12-29', expiryDate: '2027-01-18', status: 'Fully Reserved', reservedBy: role },
                  ...p,
                ]);
                onNotify(`Reserved ${reserveQty} unit(s) cleanly against unreserved stock.`);
              }}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs"
            >
              Reserve BOM Qty
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Ref / School</th>
                <th className="p-3">Warehouse / Material</th>
                <th className="p-3">BOM / Reserved</th>
                <th className="p-3">Expiry</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {reservations.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{r.refNo}</div><div className="text-white">{r.schoolName}</div></td>
                  <td className="p-3"><div className="text-white">{r.itemName}</div><div className="font-mono text-[10px] text-slate-400">{r.warehouseCode} • {r.itemCode}</div></td>
                  <td className="p-3 font-mono">{r.reservedQty}/{r.bomQty} {r.uom}</td>
                  <td className="p-3 font-mono text-slate-400">{r.expiryDate}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.status === 'Expired' ? 'bg-rose-500/15 text-rose-300' : r.status === 'Released' ? 'bg-slate-800 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{r.status}</span></td>
                  <td className="p-3">
                    {r.status !== 'Released' && (
                      <button onClick={() => { setReservations((p) => p.map((x) => (x.id === r.id ? { ...x, status: 'Released' } : x))); onNotify(`Released unused reservation ${r.refNo}.`); }} className="px-2 py-1 rounded bg-slate-800 hover:bg-amber-600 text-[10px] text-white font-semibold">Release</button>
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

  if (mode === 'min-stock-alerts') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2 text-sm font-bold text-white">
          <AlertTriangle className="w-4 h-4 text-amber-400" /> Minimum Stock Levels & Shortage Alerts
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Warehouse / Material</th>
              <th className="p-3">On-Hand</th>
              <th className="p-3">Reserved</th>
              <th className="p-3">Net Avail</th>
              <th className="p-3">Min / Reorder / Max</th>
              <th className="p-3">Alert Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {INITIAL_ADV_INVENTORY.minConfigs.map((m) => {
              const net = computeNetAvailableStock(m.onHand, m.reserved);
              const alert = classifyStockAlert(net, m.minLevel, m.reorderLevel);
              return (
                <tr key={m.id}>
                  <td className="p-3"><div className="text-white font-semibold">{m.itemName}</div><div className="font-mono text-[10px] text-slate-400">{m.warehouseCode} • {m.itemCode}</div></td>
                  <td className="p-3 font-mono">{m.onHand}</td>
                  <td className="p-3 font-mono text-amber-300">{m.reserved}</td>
                  <td className="p-3 font-mono font-bold text-white">{net}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-400">{m.minLevel} / {m.reorderLevel} / {m.maxLevel}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${alert === 'Healthy' ? 'bg-emerald-500/15 text-emerald-300' : alert === 'Reorder Alert' ? 'bg-amber-500/15 text-amber-300' : 'bg-rose-500/20 text-rose-300'}`}>{alert}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (mode === 'aging-reports') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Material Aging & Slow-Moving Inventory Analysis</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Material / Batch</th>
              <th className="p-3">Warehouse</th>
              <th className="p-3">Receipt Date</th>
              <th className="p-3">Age / Bucket</th>
              <th className="p-3">Value (INR)</th>
              <th className="p-3">Class</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {INITIAL_ADV_INVENTORY.aging.map((a) => (
              <tr key={a.id}>
                <td className="p-3"><div className="font-semibold text-white">{a.itemName}</div><div className="font-mono text-[10px] text-slate-400">{a.itemCode} • {a.batchNo}</div></td>
                <td className="p-3 font-mono text-emerald-300">{a.warehouseCode}</td>
                <td className="p-3 font-mono text-slate-400">{a.receiptDate}</td>
                <td className="p-3 font-mono text-white">{a.ageDays}d ({bucketAgingDays(a.ageDays)})</td>
                <td className="p-3 font-mono text-cyan-300">₹{a.valueInr.toLocaleString('en-IN')}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.movementClass === 'Fast Moving' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{a.movementClass}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (mode === 'material-issues') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-emerald-400" /> Material Issue Approval & School-wise Segregation</span>
          <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-semibold">
            <option value="Warehouse Manager">Warehouse Manager</option>
            <option value="Inventory Executive">Inventory Executive</option>
            <option value="Super Administrator">Super Administrator</option>
          </select>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Ref / School</th>
                <th className="p-3">Material / Bin</th>
                <th className="p-3">Req / App</th>
                <th className="p-3">Requested By</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {issues.map((mi) => (
                <tr key={mi.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{mi.refNo}</div><div className="text-white">{mi.schoolName}</div></td>
                  <td className="p-3"><div className="text-white">{mi.itemName}</div><div className="font-mono text-[10px] text-slate-400">Bin: {mi.segregationBin}</div></td>
                  <td className="p-3 font-mono">{mi.requestedQty} / {mi.approvedQty} {mi.uom}</td>
                  <td className="p-3 text-slate-300">{mi.requestedBy}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${mi.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{mi.status}</span></td>
                  <td className="p-3">
                    {mi.status === 'Pending Approval' && (
                      <button
                        onClick={() => {
                          const check = canApproveMaterialOrAdjustment(role, mi.requestedBy, role === 'Warehouse Manager' ? 'Rajeshwari V' : role);
                          if (!check.allowed) return onNotify(check.reason, 'err');
                          setIssues((p) => p.map((x) => (x.id === mi.id ? { ...x, status: 'Approved', approvedQty: x.requestedQty, approvedBy: role } : x)));
                          onNotify(`Approved ${mi.refNo} and locked bin segregation.`);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white"
                      >
                        Approve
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

  if (mode === 'packing-gatepass') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {INITIAL_ADV_INVENTORY.dispatchDocs.map((d) => (
          <div key={d.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5"><FileText className="w-4 h-4 text-emerald-400" /> {d.gatePassNo}</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">{d.status}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div><strong>Packing List:</strong> {d.packingListNo}</div>
              <div><strong>Challan:</strong> {d.challanNo}</div>
              <div><strong>Vehicle:</strong> {d.vehicleReg}</div>
              <div><strong>Driver:</strong> {d.driverName}</div>
              <div><strong>Destination:</strong> {d.destination}</div>
              <div><strong>Packages:</strong> {d.packageCount} cartons</div>
            </div>
            <button onClick={() => window.print()} className="mt-2 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-white font-semibold flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Print Gate Pass & Packing List
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'returns-replacements') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2 text-sm font-bold text-white">
          <RotateCcw className="w-4 h-4 text-cyan-400" /> Unused & Defective Returns + Replacement Serial Traceability
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Ref / Issue</th>
              <th className="p-3">Type</th>
              <th className="p-3">Material & Original SN</th>
              <th className="p-3">Replacement SN</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {INITIAL_ADV_INVENTORY.returns.map((r) => (
              <tr key={r.id}>
                <td className="p-3"><div className="font-mono text-emerald-300">{r.refNo}</div><div className="text-[10px] text-slate-400">{r.issueRef} • {r.schoolName}</div></td>
                <td className="p-3 text-white">{r.type}</td>
                <td className="p-3"><div className="text-white">{r.itemName} (×{r.qty})</div><div className="font-mono text-[10px] text-slate-400">{r.serialOrBatch}</div></td>
                <td className="p-3 font-mono text-cyan-300">{r.replacementSerial || '—'}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-bold">{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (mode === 'stock-control') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs">
            <span className="text-sm font-bold text-white flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Physical Stock Verification & Adjustment Approvals</span>
            <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-emerald-300 font-semibold">
              <option value="Warehouse Manager">Warehouse Manager</option>
              <option value="Inventory Executive">Inventory Executive</option>
              <option value="Super Administrator">Super Administrator</option>
            </select>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Ref / Warehouse</th>
                <th className="p-3">Material</th>
                <th className="p-3">Sys vs Phys</th>
                <th className="p-3">Reason / Requester</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {adjustments.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 font-mono text-emerald-300">{a.refNo}<div className="text-[10px] text-slate-400">{a.warehouseCode}</div></td>
                  <td className="p-3 text-white">{a.itemName}</td>
                  <td className="p-3 font-mono">{a.systemQty} → {a.physicalQty} <span className="text-rose-300">({a.physicalQty - a.systemQty})</span></td>
                  <td className="p-3 text-slate-300">{a.reason} • {a.requestedBy}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{a.status}</span></td>
                  <td className="p-3">
                    {a.status === 'Pending Approval' && (
                      <button
                        onClick={() => {
                          const check = canApproveMaterialOrAdjustment(role, a.requestedBy, role === 'Warehouse Manager' ? 'Rajeshwari V' : role);
                          if (!check.allowed) return onNotify(check.reason, 'err');
                          setAdjustments((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'Approved', approvedBy: role } : x)));
                          onNotify(`Reconciliation adjustment ${a.refNo} approved.`);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white"
                      >
                        Approve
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

  // inventory-mis
  const totalVal = INITIAL_ADV_INVENTORY.minConfigs.reduce((a, m) => a + m.onHand * m.unitValueInr, 0);
  const reservedVal = INITIAL_ADV_INVENTORY.minConfigs.reduce((a, m) => a + m.reserved * m.unitValueInr, 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Consolidated Inventory & Financial Valuation MIS</h3>
        <button
          onClick={() => exportMwCsv('enil-inventory-mis.csv', ['Warehouse', 'Item', 'On Hand', 'Reserved', 'Net Available', 'Valuation INR'], INITIAL_ADV_INVENTORY.minConfigs.map((m) => [m.warehouseCode, m.itemName, m.onHand, m.reserved, computeNetAvailableStock(m.onHand, m.reserved), m.onHand * m.unitValueInr]))}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export MIS CSV
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Total Stock Value</div><div className="text-xl font-bold font-mono text-white mt-1">₹{(totalVal / 10000000).toFixed(2)} Cr</div></div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Reserved Stock Value</div><div className="text-xl font-bold font-mono text-amber-300 mt-1">₹{(reservedVal / 100000).toFixed(1)} L</div></div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-400">Slow / Non-Moving Items</div><div className="text-xl font-bold font-mono text-rose-300 mt-1">{INITIAL_ADV_INVENTORY.aging.filter((x) => x.ageDays > 90).length} batches</div></div>
      </div>
    </div>
  );
};
