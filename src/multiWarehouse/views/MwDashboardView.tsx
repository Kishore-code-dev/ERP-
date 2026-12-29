import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  ClipboardCheck,
  PackageX,
  Truck,
  Warehouse,
} from 'lucide-react';
import { MultiWarehouseState, MwSectionView } from '../types';

interface Props {
  state: MultiWarehouseState;
  onNavigate: (view: MwSectionView) => void;
  onCreateTransfer: (fromId: string, toId: string, itemCode: string, qty: number) => void;
}

export const MwDashboardView: React.FC<Props> = ({ state, onNavigate, onCreateTransfer }) => {
  const [fromWh, setFromWh] = useState(state.warehouses[0]?.id || 'wh-chn');
  const [toWh, setToWh] = useState(state.warehouses[1]?.id || 'wh-mdu');
  const [trItem, setTrItem] = useState('EQ-PNL-545');
  const [trQty, setTrQty] = useState(50);

  const visibleWhs = state.selectedWarehouseScope === 'ALL'
    ? state.warehouses
    : state.warehouses.filter((w) => w.id === state.selectedWarehouseScope);

  const visibleBuckets = state.selectedWarehouseScope === 'ALL'
    ? state.stockBuckets
    : state.stockBuckets.filter((b) => b.warehouseId === state.selectedWarehouseScope);

  const totalAvail = visibleBuckets.reduce((a, b) => a + b.available, 0);
  const totalQuarantined = visibleBuckets.reduce((a, b) => a + b.quarantined + b.damaged + b.rejected, 0);
  const pendingGrns = state.grns.filter((g) => g.status === 'Draft' || g.status === 'Pending Approval').length;
  const openExceptions = state.exceptions.filter((e) => e.status !== 'Resolved' && e.status !== 'Returned').length;
  const incomingCount = state.deliverySchedule.filter((d) => d.status !== 'Arrived').length;
  const maxCap = Math.max(...state.warehouses.map((w) => w.capacityUnits), 1);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        {[
          { label: 'Regional Warehouses', val: visibleWhs.length, sub: `${visibleWhs.filter((w) => w.status === 'Active').length} active hubs`, icon: Warehouse, color: 'text-white', to: 'warehouses' as MwSectionView },
          { label: 'Available Stock Units', val: totalAvail.toLocaleString('en-IN'), sub: 'Approved & put-away only', icon: Boxes, color: 'text-emerald-300', to: 'available-stock' as MwSectionView },
          { label: 'Incoming Deliveries', val: incomingCount, sub: `${state.deliverySchedule.filter((d) => d.status === 'Overdue' || d.status === 'Delayed').length} delayed/overdue`, icon: Truck, color: 'text-cyan-300', to: 'delivery-schedule' as MwSectionView },
          { label: 'Pending GRNs', val: pendingGrns, sub: `${state.grns.length} total GRNs`, icon: ClipboardCheck, color: 'text-blue-300', to: 'grn' as MwSectionView },
          { label: 'Quarantined Stock', val: totalQuarantined, sub: `${openExceptions} open exceptions`, icon: PackageX, color: 'text-rose-300', to: 'rejected' as MwSectionView },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <button key={k.label} onClick={() => onNavigate(k.to)} className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-slate-400">
                <span className="leading-tight">{k.label}</span>
                <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.val}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          );
        })}
      </div>

      {/* 4 Regional Warehouse Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {state.warehouses.map((wh) => {
          const util = Math.round((wh.usedUnits / wh.capacityUnits) * 100);
          const whExc = state.exceptions.filter((e) => e.warehouseId === wh.id && e.status !== 'Resolved').length;
          return (
            <div key={wh.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10px] text-emerald-300">{wh.code}</div>
                  <div className="font-bold text-white leading-tight">{wh.name}</div>
                  <div className="text-[10px] text-slate-400">{wh.zone}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${wh.status === 'Active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                  {wh.status}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-slate-400 shrink-0">Utilization</span>
                  <span className="text-white font-bold text-right">{util}% ({wh.usedUnits.toLocaleString('en-IN')}/{wh.capacityUnits.toLocaleString('en-IN')})</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full ${util > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${util}%` }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                <span>Mgr: {wh.managerName}</span>
                {whExc > 0 ? (
                  <span className="text-rose-300 font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {whExc} alert(s)</span>
                ) : (
                  <span className="text-emerald-300">Clean</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Comparison Chart + Quick Inter-Warehouse Transfer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white">Cross-Warehouse Capacity & Utilization</h3>
          <div className="space-y-3">
            {state.warehouses.map((wh) => (
              <div key={wh.id} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-200 font-medium">{wh.code} — {wh.district}</span>
                  <span className="font-mono text-emerald-300">{wh.usedUnits.toLocaleString('en-IN')} / {wh.capacityUnits.toLocaleString('en-IN')} units</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500" style={{ width: `${Math.round((wh.usedUnits / maxCap) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><ArrowLeftRight className="w-4 h-4 text-emerald-400" />Inter-Warehouse Transfer</h3>
          <select value={fromWh} onChange={(e) => setFromWh(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {state.warehouses.map((w) => <option key={w.id} value={w.id}>From: {w.code}</option>)}
          </select>
          <select value={toWh} onChange={(e) => setToWh(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {state.warehouses.map((w) => <option key={w.id} value={w.id}>To: {w.code}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select value={trItem} onChange={(e) => setTrItem(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
              <option value="EQ-PNL-545">EQ-PNL-545</option>
              <option value="EQ-INV-25">EQ-INV-25</option>
              <option value="MAT-CAB-DC4">MAT-CAB-DC4</option>
            </select>
            <input type="number" min={1} value={trQty} onChange={(e) => setTrQty(Number(e.target.value) || 1)} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <button
            disabled={fromWh === toWh}
            onClick={() => onCreateTransfer(fromWh, toWh, trItem, trQty)}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold"
          >
            Request Authorized Transfer
          </button>
          <div className="pt-2 border-t border-slate-800 space-y-1">
            {state.transfers.slice(0, 3).map((t) => (
              <div key={t.id} className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>{t.transferNo}: {t.itemCode} × {t.qty}</span>
                <span className="text-cyan-300">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
