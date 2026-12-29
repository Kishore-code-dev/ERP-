import React, { useEffect, useState } from 'react';
import { CheckCircle2, Warehouse, XCircle } from 'lucide-react';
import { MultiWarehouseState, MwSectionView } from './types';
import { loadMwState, saveMwState } from './logic';
import { MwDashboardView } from './views/MwDashboardView';
import { MwWarehousesView } from './views/MwWarehousesView';
import { MwProcurementInwardView } from './views/MwProcurementInwardView';
import { MwQualityExceptionsView } from './views/MwQualityExceptionsView';
import { MwIdentificationView } from './views/MwIdentificationView';
import { MwStorageLedgerView } from './views/MwStorageLedgerView';
import { AdvInvView, MwAdvancedInventoryView } from './views/MwAdvancedInventoryView';

interface Props {
  initialView?: MwSectionView;
}

const SUBNAV: Array<{ id: MwSectionView; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'warehouses', label: '4 Regional Hubs' },
  { id: 'locations', label: 'GPS Locations' },
  { id: 'user-allocation', label: 'Staff Allocation' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'purchase-orders', label: 'PO Tracking' },
  { id: 'delivery-schedule', label: 'Delivery Cal.' },
  { id: 'gate-entry', label: 'Gate & Vehicle' },
  { id: 'challans', label: 'Challans' },
  { id: 'inward', label: 'Inward & Verify' },
  { id: 'grn', label: 'GRN' },
  { id: 'quality-inspection', label: 'Quality Inspect' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'damaged', label: 'Damaged' },
  { id: 'shortages', label: 'Shortages' },
  { id: 'excess', label: 'Excess Gate' },
  { id: 'batches', label: 'Batches' },
  { id: 'serials', label: 'Serials' },
  { id: 'barcodes', label: 'Barcodes' },
  { id: 'qrcodes', label: 'QR Codes' },
  { id: 'scanner', label: 'Scanner' },
  { id: 'racks', label: 'Racks & Bins' },
  { id: 'opening-stock', label: 'Opening Stock' },
  { id: 'stock-ledger', label: 'Stock Ledger' },
  { id: 'available-stock', label: 'Available Stock' },
  { id: 'reserved-stock', label: 'Reserved Stock' },
  { id: 'min-stock-alerts', label: 'Min & Alerts' },
  { id: 'aging-reports', label: 'Aging' },
  { id: 'material-issues', label: 'Issue Approvals' },
  { id: 'packing-gatepass', label: 'Gate Pass' },
  { id: 'returns-replacements', label: 'Returns' },
  { id: 'stock-control', label: 'Reconciliation' },
  { id: 'inventory-mis', label: 'Inventory MIS' },
];

export const MultiWarehouseSuite: React.FC<Props> = ({ initialView = 'dashboard' }) => {
  const [state, setState] = useState<MultiWarehouseState>(() => loadMwState());
  const [view, setView] = useState<MwSectionView>(initialView);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    saveMwState(state);
  }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-emerald-400" />
            <span>Centralized Multi-Warehouse Management System</span>
          </h2>
          <p className="text-xs text-slate-400">
            Unified inventory control across 4 regional warehouses from PO & Gate Entry through GRN, Quality Inspection, QR/Barcode & Stock Ledger.
          </p>
        </div>
        <select
          aria-label="Warehouse Scope"
          value={state.selectedWarehouseScope}
          onChange={(e) => setState((prev) => ({ ...prev, selectedWarehouseScope: e.target.value }))}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-emerald-300"
        >
          <option value="ALL">All 4 Regional Warehouses</option>
          {state.warehouses.map((w) => (
            <option key={w.id} value={w.id}>{w.code} — {w.district}</option>
          ))}
        </select>
      </div>

      {/* Navigation Ribbon */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
        {SUBNAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
              view === item.id ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
          toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
        }`}>
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {view === 'dashboard' && (
        <MwDashboardView
          state={state}
          onNavigate={setView}
          onCreateTransfer={(fromId, toId, itemCode, qty) => {
            setState((prev) => ({
              ...prev,
              transfers: [
                {
                  id: `tr-${Date.now()}`,
                  transferNo: `TRF-2026-00${42 + prev.transfers.length}`,
                  fromWarehouseId: fromId,
                  toWarehouseId: toId,
                  itemCode,
                  description: itemCode,
                  qty,
                  uom: itemCode === 'MAT-CAB-DC4' ? 'MTR' : itemCode === 'EQ-INV-25' ? 'UNIT' : 'NOS',
                  status: 'Requested',
                  requestedBy: 'Aishvarya S',
                  date: new Date().toISOString().slice(0, 10),
                },
                ...prev.transfers,
              ],
            }));
            notify(`Inter-warehouse transfer requested (${itemCode} × ${qty}).`);
          }}
        />
      )}

      {(view === 'warehouses' || view === 'locations' || view === 'user-allocation') && (
        <MwWarehousesView
          state={state}
          mode={view}
          onToggleWarehouseStatus={(id) => {
            setState((prev) => ({
              ...prev,
              warehouses: prev.warehouses.map((w) =>
                w.id === id ? { ...w, status: w.status === 'Active' ? 'Maintenance' : 'Active' } : w
              ),
            }));
            notify('Warehouse status updated.');
          }}
          onReassignStaff={(staffId, whId) => {
            setState((prev) => ({
              ...prev,
              staff: prev.staff.map((st) => (st.id === staffId ? { ...st, warehouseId: whId } : st)),
            }));
            notify('Staff warehouse assignment updated.');
          }}
        />
      )}

      {(view === 'suppliers' || view === 'purchase-orders' || view === 'delivery-schedule' || view === 'gate-entry' || view === 'challans' || view === 'inward' || view === 'grn') && (
        <MwProcurementInwardView
          state={state}
          mode={view}
          onAddGateEntry={(poNumber, vehicleNo, driverName, declaredQty) => {
            const po = state.purchaseOrders.find((p) => p.poNumber === poNumber) || state.purchaseOrders[0];
            setState((prev) => ({
              ...prev,
              gateEntries: [
                {
                  id: `ge-${Date.now()}`,
                  gateEntryNo: `GE-2026-0${143 + prev.gateEntries.length}`,
                  dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  warehouseId: po.warehouseId,
                  poNumber,
                  supplierName: state.suppliers.find((s) => s.id === po.supplierId)?.name || 'Supplier',
                  vehicleNo: vehicleNo.toUpperCase(),
                  vehicleType: 'Truck',
                  transporter: 'Partner Logistics',
                  driverName,
                  driverPhone: '+91 98400 00000',
                  materialDesc: po.lines[0]?.description || 'Solar Material',
                  declaredQty,
                  vehicleStatus: 'Arrived',
                  status: 'Pending Inspection',
                },
                ...prev.gateEntries,
              ],
            }));
            notify(`Gate entry logged for ${vehicleNo.toUpperCase()}.`);
          }}
          onApproveGrn={(grnId) => {
            setState((prev) => ({
              ...prev,
              grns: prev.grns.map((g) => (g.id === grnId ? { ...g, status: 'Approved' } : g)),
            }));
            notify('GRN approved.');
          }}
        />
      )}

      {(view === 'quality-inspection' || view === 'accepted' || view === 'rejected' || view === 'damaged' || view === 'shortages' || view === 'excess') && (
        <MwQualityExceptionsView
          state={state}
          mode={view}
          onApproveExcess={(excId) => {
            setState((prev) => ({
              ...prev,
              exceptions: prev.exceptions.map((e) => (e.id === excId ? { ...e, status: 'Approved' } : e)),
            }));
            notify('Excess quantity approved. Now eligible to post to available stock.');
          }}
          onPostExcessToStock={(excId) => {
            const ex = state.exceptions.find((e) => e.id === excId);
            if (!ex) return;
            setState((prev) => ({
              ...prev,
              exceptions: prev.exceptions.map((e) => (e.id === excId ? { ...e, postedToAvailable: true, status: 'Resolved' } : e)),
              stockBuckets: prev.stockBuckets.map((b) =>
                b.warehouseId === ex.warehouseId && b.itemCode === ex.itemCode
                  ? { ...b, available: b.available + ex.qty, quarantined: Math.max(0, b.quarantined - ex.qty) }
                  : b
              ),
              ledger: [
                ...prev.ledger,
                {
                  id: `lg-${Date.now()}`,
                  txRef: `TX-2026-0${160 + prev.ledger.length}`,
                  timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  warehouseId: ex.warehouseId,
                  itemCode: ex.itemCode,
                  description: ex.description,
                  category: 'Cables',
                  uom: ex.uom,
                  txType: 'Approved Excess',
                  inQty: ex.qty,
                  outQty: 0,
                  docRef: ex.refNo,
                  actor: 'Aishvarya S',
                },
              ],
            }));
            notify(`Posted ${ex.qty} ${ex.uom} approved excess into available stock ledger.`);
          }}
        />
      )}

      {(view === 'batches' || view === 'serials' || view === 'barcodes' || view === 'qrcodes' || view === 'scanner') && (
        <MwIdentificationView
          state={state}
          mode={view}
          onAddSerial={(serialNo, itemCode) => {
            setState((prev) => ({
              ...prev,
              serials: [
                {
                  id: `sr-${Date.now()}`,
                  serialNo,
                  itemCode,
                  description: '545Wp Mono PERC Module',
                  oem: 'Waaree',
                  model: 'WS-545-HC',
                  warrantyYears: 25,
                  warehouseId: 'wh-chn',
                  poNumber: 'PO-ENIL-2026-0412',
                  grnNo: 'GRN-CHN-2026-019',
                  batchNo: 'BT-WAA-2612-A',
                  locationCode: 'RW-CHN-01/SEC-A/R1/B1',
                  status: 'In Stock',
                },
                ...prev.serials,
              ],
            }));
            notify(`Unique serial ${serialNo} registered.`);
          }}
          onLogScan={(code, kind, action) => {
            const matchSerial = state.serials.find((s) => s.serialNo.toUpperCase() === code.toUpperCase());
            const matchBatch = state.batches.find((b) => b.batchNo.toUpperCase() === code.toUpperCase());
            const matchBin = state.bins.find((b) => b.binCode.toUpperCase() === code.toUpperCase());
            const found = matchSerial || matchBatch || matchBin;
            const summary = matchSerial
              ? `${matchSerial.description} (${matchSerial.status})`
              : matchBatch
              ? `Batch ${matchBatch.batchNo} (${matchBatch.availableQty} avail)`
              : matchBin
              ? `Bin ${matchBin.section} (${matchBin.occupiedUnits}/${matchBin.capacityUnits})`
              : 'Code not linked to active warehouse inventory';
            setState((prev) => ({
              ...prev,
              scanLogs: [
                {
                  id: `sc-${Date.now()}`,
                  time: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  code,
                  kind,
                  result: found ? 'Found' : 'Invalid',
                  itemSummary: summary,
                  action,
                },
                ...prev.scanLogs,
              ],
            }));
            notify(found ? `Scan matched: ${summary}` : `Invalid code: ${code}`, found ? 'ok' : 'err');
          }}
          onNotify={notify}
        />
      )}

      {(view === 'racks' || view === 'opening-stock' || view === 'stock-ledger' || view === 'available-stock') && (
        <MwStorageLedgerView
          state={state}
          mode={view}
          onApproveOpeningStock={(id, approverName) => {
            setState((prev) => ({
              ...prev,
              openingStock: prev.openingStock.map((o) => (o.id === id ? { ...o, status: 'Approved', approvedBy: approverName } : o)),
            }));
            notify('Opening stock approved.');
          }}
          onNotify={notify}
        />
      )}

      {(view === 'reserved-stock' ||
        view === 'min-stock-alerts' ||
        view === 'aging-reports' ||
        view === 'school-bom-reserve' ||
        view === 'material-issues' ||
        view === 'packing-gatepass' ||
        view === 'returns-replacements' ||
        view === 'stock-control' ||
        view === 'inventory-mis') && (
        <MwAdvancedInventoryView mode={view as AdvInvView} onNotify={notify} />
      )}
    </div>
  );
};
