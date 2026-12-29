import React, { useMemo, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  LayoutDashboard,
  Warehouse,
  Boxes,
  PackagePlus,
  PackageMinus,
  ClipboardList,
  ArrowLeftRight,
  Wrench,
  Scale,
  RotateCcw,
  QrCode,
  ShoppingCart,
  BarChart3,
  Bell,
  UserCog,
  ArrowLeft,
  LogOut,
  Lock,
  Plus,
  Printer,
  Download,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  WmAuditEntry,
  WmInventoryItem,
  WmMovementEntry,
  WmReportType,
  WmSection,
  WmState,
} from './types';
import {
  INVENTORY_CATEGORIES,
  buildWmReportCsv,
  canApproveAdjustment,
  canIssueMaterial,
  computeWmAlerts,
  computeWmDashboardMetrics,
  filterVisibleWarehouses,
  isWarehouseAllowed,
  loadWmPermissions,
  loadWmState,
  saveWmState,
} from './logic';
import {
  EmptyCard,
  KpiCard,
  PermNotice,
  StatusPill,
  btnGhostCls,
  btnPrimaryCls,
  inputCls,
  triggerCsvDownload,
} from './uiHelpers';

interface Props {
  onBackToHub: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: WmSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
  { id: 'warehouses', label: '2. Warehouses', icon: Warehouse },
  { id: 'inventory', label: '3. Inventory', icon: Boxes },
  { id: 'receiving', label: '4. Goods Receiving', icon: PackagePlus },
  { id: 'issues', label: '5. Material Issue', icon: PackageMinus },
  { id: 'requests', label: '6. Material Requests', icon: ClipboardList },
  { id: 'transfers', label: '7. Stock Transfers', icon: ArrowLeftRight },
  { id: 'spares', label: '8. Spare Parts', icon: Wrench },
  { id: 'adjustments', label: '9. Reconciliation', icon: Scale },
  { id: 'returns', label: '10. Material Returns', icon: RotateCcw },
  { id: 'traceability', label: '11. Traceability & QR', icon: QrCode },
  { id: 'procurement', label: '12. Procurement', icon: ShoppingCart },
  { id: 'reports', label: '13. Reports & Export', icon: BarChart3 },
  { id: 'notifications', label: '14. Alerts & Notifs', icon: Bell },
  { id: 'maintenance', label: '16. Shared Maintenance', icon: Wrench },
  { id: 'profile', label: '15. Profile & Settings', icon: UserCog },
];

const REPORT_OPTIONS: { id: WmReportType; label: string }[] = [
  { id: 'warehouse-stock', label: 'Warehouse-wise Stock Report' },
  { id: 'availability', label: 'Inventory Availability Report' },
  { id: 'valuation', label: 'Stock Valuation Report' },
  { id: 'low-stock', label: 'Low-Stock Report' },
  { id: 'out-of-stock', label: 'Out-of-Stock Report' },
  { id: 'goods-receipts', label: 'Goods Receipt (GRN) Report' },
  { id: 'material-issues', label: 'Material Issue (MIN) Report' },
  { id: 'stock-transfers', label: 'Stock Transfer Report' },
  { id: 'material-returns', label: 'Material Return (MRN) Report' },
  { id: 'spare-parts', label: 'Spare-Parts Utilisation Report' },
  { id: 'stock-adjustments', label: 'Stock Adjustment Report' },
  { id: 'project-consumption', label: 'Project-wise Consumption Report' },
  { id: 'movements', label: 'Inventory Movement Report' },
];

const nowStamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
const uid = (p: string) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const WarehouseManagementPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [section, setSection] = useState<WmSection>('dashboard');
  const [state, setState] = useState<WmState>(() => loadWmState());
  const [perms] = useState(() => loadWmPermissions());
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  const actor = state.profile.fullName.trim() || 'Warehouse Manager';

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const commit = (
    updater: (prev: WmState) => WmState,
    audit?: Omit<WmAuditEntry, 'id' | 'timestamp' | 'actor'>,
    movement?: Omit<WmMovementEntry, 'id' | 'timestamp' | 'actor'>
  ) => {
    setState((prev) => {
      const next = updater(prev);
      const stamp = nowStamp();
      const updated: WmState = {
        ...next,
        auditTrail: audit
          ? [{ id: uid('WMA'), timestamp: stamp, actor, ...audit }, ...next.auditTrail]
          : next.auditTrail,
        movements: movement
          ? [{ id: uid('WMM'), timestamp: stamp, actor, ...movement }, ...next.movements]
          : next.movements,
      };
      saveWmState(updated);
      return updated;
    });
  };

  const visibleWarehouses = useMemo(() => filterVisibleWarehouses(state.warehouses, perms), [state.warehouses, perms]);
  const visibleInventory = useMemo(
    () => state.inventory.filter((i) => isWarehouseAllowed(i.warehouseCode, perms)),
    [state.inventory, perms]
  );
  const metrics = useMemo(() => computeWmDashboardMetrics(state, perms), [state, perms]);
  const alerts = useMemo(() => computeWmAlerts(state), [state]);

  // Form states
  const [whForm, setWhForm] = useState({ code: '', name: '', location: '', capacity: '', managerName: '', managerContact: '', zones: '', racksBins: '' });
  const [invSearch, setInvSearch] = useState('');
  const [invCatFilter, setInvCatFilter] = useState('All');
  const [invForm, setInvForm] = useState({
    sku: '', name: '', category: INVENTORY_CATEGORIES[0], specs: '', manufacturer: '', serialOrBatch: '',
    uom: 'Nos', availableQty: '', reservedQty: '0', minStockLevel: '', unitCost: '0',
    warehouseCode: '', storageLocation: '', condition: 'Good' as WmInventoryItem['condition'],
    warrantyInfo: '', supplier: '', poRef: '',
  });
  const [grnForm, setGrnForm] = useState({
    poRef: '', supplier: '', warehouseCode: '', sku: '', itemName: '',
    expectedQty: '', receivedQty: '', damagedQty: '0', missingQty: '0', rejectedQty: '0',
    serialOrBatch: '', documentRef: '', photoRef: '', remarks: '',
  });
  const [reqForm, setReqForm] = useState({
    requesterType: 'Project Team' as 'Project Team' | 'Main Contractor' | 'Subcontractor' | 'Maintenance',
    requesterName: '', projectCode: '', sku: '', itemName: '', requestedQty: '', remarks: '',
  });
  const [issueForm, setIssueForm] = useState({
    requestId: '', recipientType: 'Contractor' as 'Contractor' | 'Subcontractor' | 'Project Site' | 'Maintenance',
    recipientName: '', warehouseCode: '', sku: '', issuedQty: '', serialOrBatch: '',
  });
  const [trForm, setTrForm] = useState({ sourceWarehouse: '', destWarehouse: '', sku: '', itemName: '', requestedQty: '', remarks: '' });
  const [spareForm, setSpareForm] = useState({
    partType: 'Inverter Spare' as 'Inverter Spare' | 'Electrical Component' | 'Mechanical' | 'Replacement' | 'Other',
    sku: '', itemName: '', action: 'Issued' as 'Issued' | 'Returned' | 'Defective' | 'Replaced',
    qty: '', equipmentRef: '', projectCode: '', remarks: '',
  });
  const [adjForm, setAdjForm] = useState({
    warehouseCode: '', sku: '', physicalQty: '',
    category: 'Count Variance' as 'Damaged' | 'Expired/Obsolete' | 'Lost/Missing' | 'Count Variance',
    reason: '',
  });
  const [adjReviewActor, setAdjReviewActor] = useState('');
  const [retForm, setRetForm] = useState({
    sourceType: 'Contractor' as 'Contractor' | 'Subcontractor' | 'Project Site' | 'Spare Return',
    sourceName: '', projectCode: '', warehouseCode: '', sku: '', itemName: '', qty: '', remarks: '',
  });
  const [poForm, setPoForm] = useState({
    poNumber: '', supplier: '', warehouseCode: '', sku: '', itemName: '', orderedQty: '', expectedDate: '', unitPrice: '0', remarks: '',
  });
  const [scanCode, setScanCode] = useState('');
  const [selectedReport, setSelectedReport] = useState<WmReportType>('warehouse-stock');
  const [printDoc, setPrintDoc] = useState<{ title: string; ref: string; lines: [string, string][] } | null>(null);

  const handlePrint = (title: string, ref: string, lines: [string, string][]) => {
    setPrintDoc({ title, ref, lines });
    setTimeout(() => window.print(), 120);
  };

  const scannedMatches = useMemo(() => {
    const q = scanCode.trim().toLowerCase();
    if (!q) return [];
    return state.inventory.filter(
      (i) =>
        i.sku.toLowerCase().includes(q) ||
        i.serialOrBatch.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.poRef.toLowerCase().includes(q)
    );
  }, [scanCode, state.inventory]);

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return visibleInventory.filter((i) => {
      const catOk = invCatFilter === 'All' || i.category === invCatFilter;
      const qOk =
        !q ||
        i.sku.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.serialOrBatch.toLowerCase().includes(q) ||
        i.manufacturer.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [visibleInventory, invSearch, invCatFilter]);

  const scopeBadge =
    perms.additional.manageMultipleWarehouses
      ? 'Multi-warehouse access granted'
      : perms.assignedWarehouses.length > 0
      ? `Scoped: ${perms.assignedWarehouses.join(', ')}`
      : 'Unassigned • No default data';

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[24px] px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e7e0d6] hover:text-white px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/14 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>
          <span className="text-white/20 hidden sm:inline">|</span>
          <div className="w-8 h-8 rounded-xl bg-[#f3cd82]/14 border border-[#f3cd82]/32 flex items-center justify-center shrink-0">
            <Warehouse className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm font-bold text-white truncate">Warehouse Management Portal</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                WM-01
              </span>
            </div>
            <div className="text-[10px] text-[#cdc3b6] truncate">{scopeBadge}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/14 text-[#dfd7ce]">
            <Lock className="w-3 h-3 text-[#f6d48f]" /> Live RBAC • Audit Locked
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white border border-white/18 inline-flex items-center gap-1.5 font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[22px] lg:rounded-[26px] p-3 lg:p-3.5 h-fit lg:sticky lg:top-24">
          <div className="px-2.5 lg:px-3 py-1.5 lg:py-2 mb-2 border-b border-white/14 flex items-center justify-between lg:block">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#f6d48f]">Warehouse Portal</div>
            <div className="text-[10px] text-[#cdc3b6]">15 Modules · Live RBAC</div>
          </div>
          <ModuleScrollStrip
            ariaLabel="Warehouse Portal Sidebar"
            navClassName="flex lg:flex-col gap-1.5 lg:gap-0 lg:space-y-0.5 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = section === id;
              const alertCount = id === 'notifications' ? alerts.length : 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11px] whitespace-nowrap transition-all ${
                    active
                      ? 'lg-primary-btn font-semibold'
                      : 'text-[#dfd7ce] font-medium bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {alertCount > 0 && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${active ? 'bg-black/15 text-[#1b1409]' : 'bg-[#ff9b82]/20 text-[#ffc1b0]'}`}>{alertCount}</span>
                  )}
                </button>
              );
            })}
          </ModuleScrollStrip>
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
                <KpiCard label="Total Warehouses" value={metrics.totalWarehouses} sub={metrics.totalWarehouses ? 'Assigned scope' : 'None added'} />
                <KpiCard label="Inventory Items" value={metrics.totalItems} sub={metrics.totalItems ? 'Active SKUs' : 'No SKUs recorded'} />
                <KpiCard
                  label="Total Stock Value"
                  value={metrics.totalStockValue === null ? '—' : `₹${metrics.totalStockValue.toLocaleString()}`}
                  sub={metrics.totalStockValue === null ? 'Restricted by Super Admin' : 'Valuation enabled'}
                  accent="orange"
                />
                <KpiCard label="Available Stock" value={metrics.availableStock} sub="Units ready" />
                <KpiCard label="Reserved / Issued" value={`${metrics.reservedStock} / ${metrics.issuedStock}`} sub="Allocated / Out" />
                <KpiCard label="Low-Stock Items" value={metrics.lowStockItems} accent={metrics.lowStockItems > 0 ? 'warning' : 'default'} />
                <KpiCard label="Out-of-Stock Items" value={metrics.outOfStockItems} accent={metrics.outOfStockItems > 0 ? 'danger' : 'default'} />
                <KpiCard label="Pending Receipts" value={metrics.pendingReceipts} sub="GRN queue" />
                <KpiCard label="Pending Req / Issue" value={`${metrics.pendingRequests} / ${metrics.pendingIssues}`} sub="Needs action" />
                <KpiCard label="Transfers / Damaged" value={`${metrics.pendingTransfers} / ${metrics.damagedRejected}`} sub="In transit / QC" accent={metrics.damagedRejected > 0 ? 'warning' : 'default'} />
              </div>

              {state.warehouses.length === 0 && state.inventory.length === 0 ? (
                <EmptyCard
                  title="No warehouse or inventory records yet"
                  message="Start by creating a warehouse in module 2 (Warehouses) and adding solar inventory items in module 3 (Inventory). No default, sample, or simulated data is loaded."
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Recent Stock Movements</h3>
                    {state.movements.length === 0 ? (
                      <p className="text-xs text-slate-500">No stock movements recorded yet.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {state.movements.slice(0, 8).map((m) => (
                          <div key={m.id} className="p-2 rounded-lg bg-slate-800/60 text-xs flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-orange-300 font-bold">{m.type}</span>{' '}
                              <span className="text-white font-semibold">{m.sku}</span>
                              <div className="text-[10px] text-slate-400 truncate">{m.note}</div>
                            </div>
                            <span className="text-[10px] font-mono text-slate-300 shrink-0">{m.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Inventory Alerts</h3>
                    {alerts.length === 0 ? (
                      <p className="text-xs text-slate-500">No active inventory alerts.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {alerts.slice(0, 8).map((a) => (
                          <div key={a.id} className="p-2 rounded-lg bg-slate-800/60 text-xs flex items-center gap-2">
                            <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${a.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'}`} />
                            <div className="min-w-0">
                              <span className="font-bold text-slate-200">{a.category}:</span>{' '}
                              <span className="text-slate-400">{a.message}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. WAREHOUSE MANAGEMENT */}
          {section === 'warehouses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">Warehouse Management</h2>
                <span className="text-xs text-slate-400">{visibleWarehouses.length} visible warehouse(s)</span>
              </div>
              {!perms.additional.manageMultipleWarehouses && perms.assignedWarehouses.length > 0 && (
                <PermNotice text={`Access scoped strictly to assigned warehouse(s): ${perms.assignedWarehouses.join(', ')}.`} />
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!perms.actions.create) return notify('Create permission restricted by Super Admin.', 'err');
                  if (!whForm.code.trim() || !whForm.name.trim()) return;
                  if (!isWarehouseAllowed(whForm.code, perms)) {
                    return notify(`Warehouse ${whForm.code} is outside your assigned scope.`, 'err');
                  }
                  const cap = Number(whForm.capacity) || 0;
                  commit(
                    (prev) => ({
                      ...prev,
                      warehouses: [
                        {
                          id: uid('WH'),
                          code: whForm.code.trim().toUpperCase(),
                          name: whForm.name.trim(),
                          location: whForm.location.trim(),
                          capacity: cap,
                          usedCapacity: 0,
                          managerName: whForm.managerName.trim(),
                          managerContact: whForm.managerContact.trim(),
                          status: 'Active',
                          zones: whForm.zones.trim(),
                          racksBins: whForm.racksBins.trim(),
                          createdAt: nowStamp(),
                        },
                        ...prev.warehouses,
                      ],
                    }),
                    { action: `Created warehouse ${whForm.code.toUpperCase()}`, target: whForm.name, module: 'Warehouses' },
                    { type: 'WAREHOUSE', sku: '-', serialOrBatch: '-', qtyDelta: 0, warehouseCode: whForm.code.toUpperCase(), projectOrRef: whForm.name, note: `Warehouse registered (${whForm.location})` }
                  );
                  setWhForm({ code: '', name: '', location: '', capacity: '', managerName: '', managerContact: '', zones: '', racksBins: '' });
                  notify('Warehouse added.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <input required placeholder="Warehouse Code (e.g. WH-MDU)" value={whForm.code} onChange={(e) => setWhForm({ ...whForm, code: e.target.value })} className={inputCls} />
                <input required placeholder="Warehouse Name" value={whForm.name} onChange={(e) => setWhForm({ ...whForm, name: e.target.value })} className={inputCls} />
                <input placeholder="Location / Address" value={whForm.location} onChange={(e) => setWhForm({ ...whForm, location: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Capacity (units)" value={whForm.capacity} onChange={(e) => setWhForm({ ...whForm, capacity: e.target.value })} className={inputCls} />
                <input placeholder="Manager Name" value={whForm.managerName} onChange={(e) => setWhForm({ ...whForm, managerName: e.target.value })} className={inputCls} />
                <input placeholder="Manager Contact" value={whForm.managerContact} onChange={(e) => setWhForm({ ...whForm, managerContact: e.target.value })} className={inputCls} />
                <input placeholder="Storage Zones (e.g. A, B)" value={whForm.zones} onChange={(e) => setWhForm({ ...whForm, zones: e.target.value })} className={inputCls} />
                <input placeholder="Racks & Bins (e.g. R1-B01..10)" value={whForm.racksBins} onChange={(e) => setWhForm({ ...whForm, racksBins: e.target.value })} className={inputCls} />
                <button type="submit" disabled={!perms.actions.create} className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}>
                  <Plus className="w-3.5 h-3.5" /> Add Warehouse
                </button>
              </form>

              {visibleWarehouses.length === 0 ? (
                <EmptyCard title="No warehouses registered" message="Add your first warehouse above to manage capacity, zones, racks, bins, and assigned inventory." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {visibleWarehouses.map((w) => {
                    const whItems = state.inventory.filter((i) => i.warehouseCode === w.code);
                    const totalQty = whItems.reduce((s, i) => s + i.availableQty + i.reservedQty, 0);
                    const util = w.capacity > 0 ? Math.min(100, Math.round((totalQty / w.capacity) * 100)) : 0;
                    return (
                      <div key={w.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white text-sm">{w.name}</div>
                            <span className="font-mono text-[10px] text-orange-300">{w.code}</span> • <span className="text-slate-400">{w.location || '—'}</span>
                          </div>
                          <StatusPill status={w.status} />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                          <div>Manager: <strong className="text-white">{w.managerName || '—'}</strong></div>
                          <div>Contact: {w.managerContact || '—'}</div>
                          <div>Zones: {w.zones || '—'}</div>
                          <div>Racks/Bins: {w.racksBins || '—'}</div>
                          <div>SKUs: {whItems.length}</div>
                          <div>Utilisation: {w.capacity > 0 ? `${util}% (${totalQty}/${w.capacity})` : `${totalQty} units`}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. INVENTORY MANAGEMENT */}
          {section === 'inventory' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">Inventory Management (13 Categories)</h2>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input placeholder="Search SKU, serial, OEM..." value={invSearch} onChange={(e) => setInvSearch(e.target.value)} className={`${inputCls} pl-8 w-52`} />
                  </div>
                  <select aria-label="Filter category" value={invCatFilter} onChange={(e) => setInvCatFilter(e.target.value)} className={`${inputCls} w-48`}>
                    <option value="All">All Categories</option>
                    {INVENTORY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!perms.actions.create) return notify('Create permission restricted by Super Admin.', 'err');
                  if (!invForm.sku.trim() || !invForm.name.trim()) return;
                  const whCode = (invForm.warehouseCode || visibleWarehouses[0]?.code || '').trim().toUpperCase();
                  if (!whCode) return notify('Add or specify a Warehouse Code first.', 'err');
                  if (!isWarehouseAllowed(whCode, perms)) return notify(`Warehouse ${whCode} is outside your assigned scope.`, 'err');
                  const qty = Number(invForm.availableQty) || 0;
                  commit(
                    (prev) => ({
                      ...prev,
                      inventory: [
                        {
                          id: uid('INV'),
                          sku: invForm.sku.trim().toUpperCase(),
                          name: invForm.name.trim(),
                          category: invForm.category,
                          specs: invForm.specs.trim(),
                          manufacturer: invForm.manufacturer.trim(),
                          serialOrBatch: invForm.serialOrBatch.trim(),
                          uom: invForm.uom.trim() || 'Nos',
                          availableQty: qty,
                          reservedQty: Number(invForm.reservedQty) || 0,
                          issuedQty: 0,
                          minStockLevel: Number(invForm.minStockLevel) || 0,
                          unitCost: Number(invForm.unitCost) || 0,
                          warehouseCode: whCode,
                          storageLocation: invForm.storageLocation.trim(),
                          condition: invForm.condition,
                          warrantyInfo: invForm.warrantyInfo.trim(),
                          supplier: invForm.supplier.trim(),
                          poRef: invForm.poRef.trim(),
                          updatedAt: nowStamp(),
                        },
                        ...prev.inventory,
                      ],
                    }),
                    { action: `Added inventory item ${invForm.sku.toUpperCase()} (${qty})`, target: invForm.name, module: 'Inventory' },
                    { type: 'GRN', sku: invForm.sku.toUpperCase(), serialOrBatch: invForm.serialOrBatch || '—', qtyDelta: qty, warehouseCode: whCode, projectOrRef: invForm.poRef || 'Opening', note: `Added ${invForm.name}` }
                  );
                  setInvForm({ ...invForm, sku: '', name: '', specs: '', manufacturer: '', serialOrBatch: '', availableQty: '', minStockLevel: '', storageLocation: '', warrantyInfo: '', supplier: '', poRef: '' });
                  notify('Inventory item recorded.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="SKU *" value={invForm.sku} onChange={(e) => setInvForm({ ...invForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={invForm.name} onChange={(e) => setInvForm({ ...invForm, name: e.target.value })} className={inputCls} />
                <select value={invForm.category} onChange={(e) => setInvForm({ ...invForm, category: e.target.value })} className={inputCls}>
                  {INVENTORY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Equipment Specs" value={invForm.specs} onChange={(e) => setInvForm({ ...invForm, specs: e.target.value })} className={inputCls} />
                <input placeholder="Manufacturer / Brand" value={invForm.manufacturer} onChange={(e) => setInvForm({ ...invForm, manufacturer: e.target.value })} className={inputCls} />
                <input placeholder="Serial / Batch No." value={invForm.serialOrBatch} onChange={(e) => setInvForm({ ...invForm, serialOrBatch: e.target.value })} className={inputCls} />
                <input placeholder="UoM (Nos, m, kg)" value={invForm.uom} onChange={(e) => setInvForm({ ...invForm, uom: e.target.value })} className={inputCls} />
                <input type="number" min="0" required placeholder="Available Qty *" value={invForm.availableQty} onChange={(e) => setInvForm({ ...invForm, availableQty: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Min Stock Level" value={invForm.minStockLevel} onChange={(e) => setInvForm({ ...invForm, minStockLevel: e.target.value })} className={inputCls} />
                <input placeholder="Warehouse Code" value={invForm.warehouseCode} onChange={(e) => setInvForm({ ...invForm, warehouseCode: e.target.value })} className={inputCls} />
                <input placeholder="Location (Zone/Rack/Bin)" value={invForm.storageLocation} onChange={(e) => setInvForm({ ...invForm, storageLocation: e.target.value })} className={inputCls} />
                <select value={invForm.condition} onChange={(e) => setInvForm({ ...invForm, condition: e.target.value as WmInventoryItem['condition'] })} className={inputCls}>
                  <option value="Good">Good</option>
                  <option value="Damaged" disabled={!perms.additional.manageDamagedRejected}>Damaged</option>
                  <option value="Rejected" disabled={!perms.additional.manageDamagedRejected}>Rejected</option>
                  <option value="Obsolete">Obsolete</option>
                </select>
                <input placeholder="Warranty Info" value={invForm.warrantyInfo} onChange={(e) => setInvForm({ ...invForm, warrantyInfo: e.target.value })} className={inputCls} />
                <input placeholder="PO Reference" value={invForm.poRef} onChange={(e) => setInvForm({ ...invForm, poRef: e.target.value })} className={inputCls} />
                {perms.additional.accessSupplierProcurement && (
                  <input placeholder="Supplier" value={invForm.supplier} onChange={(e) => setInvForm({ ...invForm, supplier: e.target.value })} className={inputCls} />
                )}
                {perms.additional.accessInventoryValuation && (
                  <input type="number" min="0" placeholder="Unit Cost (₹)" value={invForm.unitCost} onChange={(e) => setInvForm({ ...invForm, unitCost: e.target.value })} className={inputCls} />
                )}
                <button type="submit" disabled={!perms.actions.create} className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}>
                  <Plus className="w-3.5 h-3.5" /> Add Inventory Item
                </button>
              </form>

              {filteredInventory.length === 0 ? (
                <EmptyCard title="No inventory items recorded" message="Add solar panels, inverters, structures, cables, batteries, spare parts, safety gear, or tools above." />
              ) : (
                <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="py-2 px-3">SKU / Item</th>
                        <th className="py-2 px-3">Category / Brand</th>
                        <th className="py-2 px-3">Serial / Batch</th>
                        <th className="py-2 px-3">Avail / Res / Iss</th>
                        <th className="py-2 px-3">Min</th>
                        <th className="py-2 px-3">Location</th>
                        <th className="py-2 px-3">Condition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredInventory.map((i) => (
                        <tr key={i.id} className="hover:bg-slate-800/40">
                          <td className="py-2 px-3">
                            <div className="font-bold text-white">{i.name}</div>
                            <div className="text-[10px] font-mono text-orange-300">{i.sku}</div>
                          </td>
                          <td className="py-2 px-3">
                            <div>{i.category}</div>
                            <div className="text-[10px] text-slate-400">{i.manufacturer || '—'}</div>
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px]">{i.serialOrBatch || '—'}</td>
                          <td className="py-2 px-3 font-mono tabular-nums">{i.availableQty} / {i.reservedQty} / {i.issuedQty} {i.uom}</td>
                          <td className="py-2 px-3 font-mono">{i.minStockLevel}</td>
                          <td className="py-2 px-3 text-[11px]">{i.warehouseCode} • {i.storageLocation || '—'}</td>
                          <td className="py-2 px-3"><StatusPill status={i.condition} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 4. GOODS RECEIVING MANAGEMENT */}
          {section === 'receiving' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Goods Receiving Management (GRN)</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!perms.actions.receive) return notify('Receive permission restricted by Super Admin.', 'err');
                  const recQty = Number(grnForm.receivedQty) || 0;
                  const dmgQty = Number(grnForm.damagedQty) || 0;
                  const missQty = Number(grnForm.missingQty) || 0;
                  const rejQty = Number(grnForm.rejectedQty) || 0;
                  const expQty = Number(grnForm.expectedQty) || recQty;
                  const grnNo = `GRN-${String(state.receipts.length + 1).padStart(4, '0')}`;
                  const status =
                    recQty === 0 && rejQty > 0 ? 'Rejected' : recQty < expQty ? 'Partial' : 'Received';
                  commit(
                    (prev) => {
                      const invIdx = prev.inventory.findIndex((x) => x.sku === grnForm.sku.trim().toUpperCase());
                      const nextInv = [...prev.inventory];
                      if (invIdx >= 0 && recQty > 0) {
                        nextInv[invIdx] = { ...nextInv[invIdx], availableQty: nextInv[invIdx].availableQty + recQty, updatedAt: nowStamp() };
                      }
                      return {
                        ...prev,
                        inventory: nextInv,
                        receipts: [
                          {
                            id: uid('GRN'), grnNumber: grnNo, poRef: grnForm.poRef.trim(), supplier: grnForm.supplier.trim(),
                            warehouseCode: grnForm.warehouseCode.trim().toUpperCase(), sku: grnForm.sku.trim().toUpperCase(),
                            itemName: grnForm.itemName.trim(), expectedQty: expQty, receivedQty: recQty,
                            damagedQty: dmgQty, missingQty: missQty, rejectedQty: rejQty,
                            serialOrBatch: grnForm.serialOrBatch.trim(), documentRef: grnForm.documentRef.trim(),
                            photoRef: grnForm.photoRef.trim(), remarks: grnForm.remarks.trim(), status,
                            createdAt: nowStamp(), createdBy: actor,
                          },
                          ...prev.receipts,
                        ],
                      };
                    },
                    { action: `Recorded ${grnNo} (${status}, qty ${recQty})`, target: grnForm.poRef || grnForm.sku, module: 'Goods Receiving' },
                    { type: 'GRN', sku: grnForm.sku.toUpperCase(), serialOrBatch: grnForm.serialOrBatch || '—', qtyDelta: recQty, warehouseCode: grnForm.warehouseCode.toUpperCase(), projectOrRef: grnNo, note: `PO ${grnForm.poRef} received (${dmgQty} dmg, ${rejQty} rej)` }
                  );
                  setGrnForm({ poRef: '', supplier: '', warehouseCode: '', sku: '', itemName: '', expectedQty: '', receivedQty: '', damagedQty: '0', missingQty: '0', rejectedQty: '0', serialOrBatch: '', documentRef: '', photoRef: '', remarks: '' });
                  notify(`${grnNo} saved.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="PO Reference *" value={grnForm.poRef} onChange={(e) => setGrnForm({ ...grnForm, poRef: e.target.value })} className={inputCls} />
                <input placeholder="Supplier" value={grnForm.supplier} onChange={(e) => setGrnForm({ ...grnForm, supplier: e.target.value })} className={inputCls} />
                <input required placeholder="Warehouse Code *" value={grnForm.warehouseCode} onChange={(e) => setGrnForm({ ...grnForm, warehouseCode: e.target.value })} className={inputCls} />
                <input required placeholder="SKU *" value={grnForm.sku} onChange={(e) => setGrnForm({ ...grnForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={grnForm.itemName} onChange={(e) => setGrnForm({ ...grnForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Expected Qty" value={grnForm.expectedQty} onChange={(e) => setGrnForm({ ...grnForm, expectedQty: e.target.value })} className={inputCls} />
                <input type="number" min="0" required placeholder="Received Qty *" value={grnForm.receivedQty} onChange={(e) => setGrnForm({ ...grnForm, receivedQty: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Damaged Qty" value={grnForm.damagedQty} onChange={(e) => setGrnForm({ ...grnForm, damagedQty: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Missing Qty" value={grnForm.missingQty} onChange={(e) => setGrnForm({ ...grnForm, missingQty: e.target.value })} className={inputCls} />
                <input type="number" min="0" placeholder="Rejected Qty" value={grnForm.rejectedQty} onChange={(e) => setGrnForm({ ...grnForm, rejectedQty: e.target.value })} className={inputCls} />
                <input placeholder="Serial / Batch No." value={grnForm.serialOrBatch} onChange={(e) => setGrnForm({ ...grnForm, serialOrBatch: e.target.value })} className={inputCls} />
                <input placeholder="Delivery Doc / Invoice Ref" value={grnForm.documentRef} onChange={(e) => setGrnForm({ ...grnForm, documentRef: e.target.value })} className={inputCls} />
                <input placeholder="Photo Reference" value={grnForm.photoRef} onChange={(e) => setGrnForm({ ...grnForm, photoRef: e.target.value })} className={inputCls} />
                <input placeholder="Receiving Remarks" value={grnForm.remarks} onChange={(e) => setGrnForm({ ...grnForm, remarks: e.target.value })} className={`${inputCls} sm:col-span-2 lg:col-span-3`} />
                <button type="submit" disabled={!perms.actions.receive} className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}>
                  <PackagePlus className="w-3.5 h-3.5" /> Record Goods Receipt (GRN)
                </button>
              </form>

              {state.receipts.length === 0 ? (
                <EmptyCard title="No goods receipts yet" message="Create a Goods Receipt Note above to verify incoming deliveries, serial numbers, and damaged/missing quantities." />
              ) : (
                <div className="space-y-2">
                  {state.receipts.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{r.grnNumber}</span>
                          <span>{r.itemName}</span>
                          <StatusPill status={r.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">
                          PO: {r.poRef} • WH: {r.warehouseCode} • Exp {r.expectedQty} / Rec {r.receivedQty} / Dmg {r.damagedQty} / Miss {r.missingQty} / Rej {r.rejectedQty}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handlePrint('Goods Receipt Note (GRN)', r.grnNumber, [
                            ['PO Reference', r.poRef], ['Warehouse', r.warehouseCode], ['Item', `${r.itemName} (${r.sku})`],
                            ['Received / Expected', `${r.receivedQty} / ${r.expectedQty}`], ['Damaged / Missing / Rejected', `${r.damagedQty} / ${r.missingQty} / ${r.rejectedQty}`],
                            ['Serial / Batch', r.serialOrBatch || '—'], ['Remarks', r.remarks || '—'],
                          ])
                        }
                        className={btnGhostCls}
                      >
                        <Printer className="w-3.5 h-3.5" /> Print GRN
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. MATERIAL ISSUE MANAGEMENT */}
          {section === 'issues' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material Issue Management (MIN)</h2>
              <PermNotice text="Security rule: Material issues must be linked to an Approved or Partially Fulfilled material request." />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const linkedReq = state.requests.find((r) => r.id === issueForm.requestId);
                  const inv = state.inventory.find((i) => i.sku === (linkedReq?.sku || issueForm.sku.trim().toUpperCase()));
                  const qty = Number(issueForm.issuedQty) || 0;
                  const check = canIssueMaterial(issueForm.requestId, linkedReq?.status, inv?.availableQty ?? 0, qty, perms);
                  if (!check.allowed) return notify(check.reason || 'Issue blocked.', 'err');
                  const minNo = `MIN-${String(state.issues.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({
                      ...prev,
                      inventory: prev.inventory.map((x) =>
                        x.id === inv?.id ? { ...x, availableQty: Math.max(0, x.availableQty - qty), issuedQty: x.issuedQty + qty, updatedAt: nowStamp() } : x
                      ),
                      requests: prev.requests.map((r) =>
                        r.id === linkedReq!.id ? { ...r, fulfilledQty: r.fulfilledQty + qty, status: r.fulfilledQty + qty >= r.requestedQty ? 'Approved' : 'Partially Fulfilled' } : r
                      ),
                      issues: [
                        {
                          id: uid('MIN'), minNumber: minNo, requestId: linkedReq!.id, requestNumber: linkedReq!.requestNumber,
                          projectCode: linkedReq!.projectCode, recipientType: issueForm.recipientType, recipientName: issueForm.recipientName.trim() || linkedReq!.requesterName,
                          warehouseCode: issueForm.warehouseCode.trim().toUpperCase() || inv!.warehouseCode,
                          sku: linkedReq!.sku, itemName: linkedReq!.itemName, issuedQty: qty,
                          serialOrBatch: issueForm.serialOrBatch.trim(), status: 'Issued',
                          receiverAck: false, receiverAckBy: '', createdAt: nowStamp(), createdBy: actor,
                        },
                        ...prev.issues,
                      ],
                    }),
                    { action: `Issued ${qty} of ${linkedReq!.sku} via ${minNo}`, target: linkedReq!.requestNumber, module: 'Material Issue' },
                    { type: 'ISSUE', sku: linkedReq!.sku, serialOrBatch: issueForm.serialOrBatch || '—', qtyDelta: -qty, warehouseCode: inv!.warehouseCode, projectOrRef: linkedReq!.projectCode || minNo, note: `Issued to ${issueForm.recipientName || linkedReq!.requesterName}` }
                  );
                  setIssueForm({ requestId: '', recipientType: 'Contractor', recipientName: '', warehouseCode: '', sku: '', issuedQty: '', serialOrBatch: '' });
                  notify(`${minNo} issued.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <select required value={issueForm.requestId} onChange={(e) => setIssueForm({ ...issueForm, requestId: e.target.value })} className={inputCls}>
                  <option value="">Select Approved Material Request *</option>
                  {state.requests.filter((r) => r.status === 'Approved' || r.status === 'Partially Fulfilled').map((r) => (
                    <option key={r.id} value={r.id}>{r.requestNumber} — {r.sku} ({r.requestedQty - r.fulfilledQty} left)</option>
                  ))}
                </select>
                <select value={issueForm.recipientType} onChange={(e) => setIssueForm({ ...issueForm, recipientType: e.target.value as 'Contractor' | 'Subcontractor' | 'Project Site' | 'Maintenance' })} className={inputCls}>
                  <option value="Contractor">Contractor</option>
                  <option value="Subcontractor">Subcontractor</option>
                  <option value="Project Site">Project Site</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
                <input placeholder="Recipient Name" value={issueForm.recipientName} onChange={(e) => setIssueForm({ ...issueForm, recipientName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Issued Qty *" value={issueForm.issuedQty} onChange={(e) => setIssueForm({ ...issueForm, issuedQty: e.target.value })} className={inputCls} />
                <input placeholder="Serial / Batch No." value={issueForm.serialOrBatch} onChange={(e) => setIssueForm({ ...issueForm, serialOrBatch: e.target.value })} className={inputCls} />
                <button type="submit" disabled={!perms.actions.issue} className={btnPrimaryCls}>
                  <PackageMinus className="w-3.5 h-3.5" /> Issue Material (MIN)
                </button>
              </form>

              {state.issues.length === 0 ? (
                <EmptyCard title="No material issues recorded" message="Approve a material request in module 6 first, then issue authorized quantities here." />
              ) : (
                <div className="space-y-2">
                  {state.issues.map((i) => (
                    <div key={i.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{i.minNumber}</span>
                          <span>{i.itemName} ({i.issuedQty})</span>
                          <StatusPill status={i.receiverAck ? 'Acknowledged' : i.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Req: {i.requestNumber} • Project: {i.projectCode || '—'} • To: {i.recipientName} ({i.recipientType})
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!i.receiverAck && (
                          <button
                            type="button"
                            onClick={() =>
                              commit(
                                (prev) => ({ ...prev, issues: prev.issues.map((x) => (x.id === i.id ? { ...x, receiverAck: true, receiverAckBy: actor } : x)) }),
                                { action: `Captured receiver acknowledgement on ${i.minNumber}`, target: i.recipientName, module: 'Material Issue' }
                              )
                            }
                            className={btnGhostCls}
                          >
                            Confirm Ack
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handlePrint('Material Issue Note (MIN)', i.minNumber, [
                              ['Request Ref', i.requestNumber], ['Project', i.projectCode || '—'], ['Recipient', `${i.recipientName} (${i.recipientType})`],
                              ['Item', `${i.itemName} (${i.sku})`], ['Issued Qty', String(i.issuedQty)], ['Receiver Ack', i.receiverAck ? `Yes (${i.receiverAckBy})` : 'Pending'],
                            ])
                          }
                          className={btnGhostCls}
                        >
                          <Printer className="w-3.5 h-3.5" /> Print MIN
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. MATERIAL REQUEST MANAGEMENT */}
          {section === 'requests' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material Request Management</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const reqNo = `MRQ-${String(state.requests.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({
                      ...prev,
                      requests: [
                        {
                          id: uid('MRQ'), requestNumber: reqNo, requesterType: reqForm.requesterType,
                          requesterName: reqForm.requesterName.trim(), projectCode: reqForm.projectCode.trim(),
                          sku: reqForm.sku.trim().toUpperCase(), itemName: reqForm.itemName.trim(),
                          requestedQty: Number(reqForm.requestedQty) || 0, fulfilledQty: 0,
                          status: 'Pending', remarks: reqForm.remarks.trim(), createdAt: nowStamp(),
                        },
                        ...prev.requests,
                      ],
                    }),
                    { action: `Logged material request ${reqNo}`, target: reqForm.requesterName, module: 'Material Requests' }
                  );
                  setReqForm({ requesterType: 'Project Team', requesterName: '', projectCode: '', sku: '', itemName: '', requestedQty: '', remarks: '' });
                  notify(`${reqNo} created.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <select value={reqForm.requesterType} onChange={(e) => setReqForm({ ...reqForm, requesterType: e.target.value as 'Project Team' | 'Main Contractor' | 'Subcontractor' | 'Maintenance' })} className={inputCls}>
                  <option value="Project Team">Project Team</option>
                  <option value="Main Contractor">Main Contractor</option>
                  <option value="Subcontractor">Subcontractor</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
                <input required placeholder="Requester Name *" value={reqForm.requesterName} onChange={(e) => setReqForm({ ...reqForm, requesterName: e.target.value })} className={inputCls} />
                <input placeholder="Project Code" value={reqForm.projectCode} onChange={(e) => setReqForm({ ...reqForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="SKU *" value={reqForm.sku} onChange={(e) => setReqForm({ ...reqForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={reqForm.itemName} onChange={(e) => setReqForm({ ...reqForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Requested Qty *" value={reqForm.requestedQty} onChange={(e) => setReqForm({ ...reqForm, requestedQty: e.target.value })} className={inputCls} />
                <input placeholder="Remarks" value={reqForm.remarks} onChange={(e) => setReqForm({ ...reqForm, remarks: e.target.value })} className={`${inputCls} lg:col-span-2`} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}><Plus className="w-3.5 h-3.5" /> Add Material Request</button>
              </form>

              {state.requests.length === 0 ? (
                <EmptyCard title="No material requests" message="Incoming requests from project teams, contractors, or subcontractors appear here." />
              ) : (
                <div className="space-y-2">
                  {state.requests.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{r.requestNumber}</span>
                          <span>{r.itemName} ({r.fulfilledQty}/{r.requestedQty})</span>
                          <StatusPill status={r.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">{r.requesterName} ({r.requesterType}) • Project: {r.projectCode || '—'}</div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {r.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              disabled={!perms.actions.approve && !perms.additional.approveMaterialIssues}
                              onClick={() =>
                                commit(
                                  (prev) => ({ ...prev, requests: prev.requests.map((x) => (x.id === r.id ? { ...x, status: 'Approved' } : x)) }),
                                  { action: `Approved ${r.requestNumber}`, target: r.sku, module: 'Material Requests' }
                                )
                              }
                              className={btnGhostCls}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                commit(
                                  (prev) => ({ ...prev, requests: prev.requests.map((x) => (x.id === r.id ? { ...x, status: 'Forwarded to Procurement' } : x)) }),
                                  { action: `Forwarded shortage ${r.requestNumber} to Procurement`, target: r.sku, module: 'Material Requests' }
                                )
                              }
                              className={btnGhostCls}
                            >
                              Forward Shortage
                            </button>
                            <button
                              type="button"
                              disabled={!perms.actions.reject}
                              onClick={() =>
                                commit(
                                  (prev) => ({ ...prev, requests: prev.requests.map((x) => (x.id === r.id ? { ...x, status: 'Rejected' } : x)) }),
                                  { action: `Rejected ${r.requestNumber}`, target: r.sku, module: 'Material Requests' }
                                )
                              }
                              className={btnGhostCls}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. STOCK TRANSFERS */}
          {section === 'transfers' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Stock Transfer Management</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!perms.actions.transfer) return notify('Transfer permission restricted by Super Admin.', 'err');
                  const trNo = `STR-${String(state.transfers.length + 1).padStart(4, '0')}`;
                  const qty = Number(trForm.requestedQty) || 0;
                  commit(
                    (prev) => ({
                      ...prev,
                      transfers: [
                        {
                          id: uid('STR'), transferNumber: trNo,
                          sourceWarehouse: trForm.sourceWarehouse.trim().toUpperCase(),
                          destWarehouse: trForm.destWarehouse.trim().toUpperCase(),
                          sku: trForm.sku.trim().toUpperCase(), itemName: trForm.itemName.trim(),
                          requestedQty: qty, dispatchedQty: qty, receivedQty: 0, discrepancyQty: 0,
                          status: 'Dispatched', remarks: trForm.remarks.trim(), createdAt: nowStamp(), createdBy: actor,
                        },
                        ...prev.transfers,
                      ],
                    }),
                    { action: `Created stock transfer ${trNo}`, target: `${trForm.sourceWarehouse} → ${trForm.destWarehouse}`, module: 'Stock Transfers' },
                    { type: 'TRANSFER', sku: trForm.sku.toUpperCase(), serialOrBatch: '—', qtyDelta: qty, warehouseCode: trForm.sourceWarehouse.toUpperCase(), projectOrRef: trForm.destWarehouse.toUpperCase(), note: `Dispatched ${trNo}` }
                  );
                  setTrForm({ sourceWarehouse: '', destWarehouse: '', sku: '', itemName: '', requestedQty: '', remarks: '' });
                  notify(`${trNo} dispatched.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="Source Warehouse *" value={trForm.sourceWarehouse} onChange={(e) => setTrForm({ ...trForm, sourceWarehouse: e.target.value })} className={inputCls} />
                <input required placeholder="Destination Warehouse *" value={trForm.destWarehouse} onChange={(e) => setTrForm({ ...trForm, destWarehouse: e.target.value })} className={inputCls} />
                <input required placeholder="SKU *" value={trForm.sku} onChange={(e) => setTrForm({ ...trForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={trForm.itemName} onChange={(e) => setTrForm({ ...trForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Transfer Qty *" value={trForm.requestedQty} onChange={(e) => setTrForm({ ...trForm, requestedQty: e.target.value })} className={inputCls} />
                <input placeholder="Remarks" value={trForm.remarks} onChange={(e) => setTrForm({ ...trForm, remarks: e.target.value })} className={inputCls} />
                <button type="submit" disabled={!perms.actions.transfer} className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}>
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Create & Dispatch Transfer
                </button>
              </form>

              {state.transfers.length === 0 ? (
                <EmptyCard title="No warehouse transfers" message="Create inter-warehouse transfers above and track dispatch, acknowledgement, and discrepancies." />
              ) : (
                <div className="space-y-2">
                  {state.transfers.map((t) => (
                    <div key={t.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{t.transferNumber}</span>
                          <span>{t.sourceWarehouse} → {t.destWarehouse}</span>
                          <StatusPill status={t.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">{t.itemName} ({t.sku}) • Dispatched {t.dispatchedQty} / Received {t.receivedQty}</div>
                      </div>
                      <div className="flex gap-2">
                        {t.status !== 'Received' && (
                          <button
                            type="button"
                            onClick={() =>
                              commit(
                                (prev) => ({ ...prev, transfers: prev.transfers.map((x) => (x.id === t.id ? { ...x, status: 'Received', receivedQty: x.dispatchedQty } : x)) }),
                                { action: `Confirmed receipt of ${t.transferNumber}`, target: t.destWarehouse, module: 'Stock Transfers' }
                              )
                            }
                            className={btnGhostCls}
                          >
                            Confirm Receipt
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handlePrint('Stock Transfer Document', t.transferNumber, [
                              ['From → To', `${t.sourceWarehouse} → ${t.destWarehouse}`], ['Item', `${t.itemName} (${t.sku})`],
                              ['Dispatched / Received', `${t.dispatchedQty} / ${t.receivedQty}`], ['Status', t.status],
                            ])
                          }
                          className={btnGhostCls}
                        >
                          <Printer className="w-3.5 h-3.5" /> Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. SPARE PARTS */}
          {section === 'spares' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Spare Parts Management</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({
                      ...prev,
                      spareLogs: [{ id: uid('SPR'), ...spareForm, sku: spareForm.sku.trim().toUpperCase(), qty: Number(spareForm.qty) || 0, createdAt: nowStamp() }, ...prev.spareLogs],
                    }),
                    { action: `Logged spare part ${spareForm.action}: ${spareForm.sku}`, target: spareForm.equipmentRef || spareForm.projectCode, module: 'Spare Parts' },
                    { type: 'SPARE', sku: spareForm.sku.toUpperCase(), serialOrBatch: spareForm.equipmentRef || '—', qtyDelta: Number(spareForm.qty) || 0, warehouseCode: '-', projectOrRef: spareForm.projectCode || '-', note: `${spareForm.partType} (${spareForm.action})` }
                  );
                  setSpareForm({ partType: 'Inverter Spare', sku: '', itemName: '', action: 'Issued', qty: '', equipmentRef: '', projectCode: '', remarks: '' });
                  notify('Spare part entry logged.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <select value={spareForm.partType} onChange={(e) => setSpareForm({ ...spareForm, partType: e.target.value as 'Inverter Spare' | 'Electrical Component' | 'Mechanical' | 'Replacement' | 'Other' })} className={inputCls}>
                  <option value="Inverter Spare">Inverter Spare</option>
                  <option value="Electrical Component">Electrical Component</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Replacement">Replacement</option>
                  <option value="Other">Other</option>
                </select>
                <select value={spareForm.action} onChange={(e) => setSpareForm({ ...spareForm, action: e.target.value as 'Issued' | 'Returned' | 'Defective' | 'Replaced' })} className={inputCls}>
                  <option value="Issued">Issued</option>
                  <option value="Returned">Returned</option>
                  <option value="Defective">Defective</option>
                  <option value="Replaced">Replaced</option>
                </select>
                <input required placeholder="SKU *" value={spareForm.sku} onChange={(e) => setSpareForm({ ...spareForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Part Name *" value={spareForm.itemName} onChange={(e) => setSpareForm({ ...spareForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Qty *" value={spareForm.qty} onChange={(e) => setSpareForm({ ...spareForm, qty: e.target.value })} className={inputCls} />
                <input placeholder="Equipment / Inverter Ref" value={spareForm.equipmentRef} onChange={(e) => setSpareForm({ ...spareForm, equipmentRef: e.target.value })} className={inputCls} />
                <input placeholder="Project Code" value={spareForm.projectCode} onChange={(e) => setSpareForm({ ...spareForm, projectCode: e.target.value })} className={inputCls} />
                <input placeholder="Remarks" value={spareForm.remarks} onChange={(e) => setSpareForm({ ...spareForm, remarks: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}><Wrench className="w-3.5 h-3.5" /> Record Spare Part Activity</button>
              </form>

              {state.spareLogs.length === 0 ? (
                <EmptyCard title="No spare parts activity" message="Track inverter spares, electrical replacements, defective components, and returns here." />
              ) : (
                <div className="space-y-2">
                  {state.spareLogs.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <strong className="text-white">{s.itemName}</strong> <span className="font-mono text-orange-300">({s.sku})</span> • {s.partType} • Qty {s.qty}
                        <div className="text-[11px] text-slate-400">Equipment: {s.equipmentRef || '—'} • Project: {s.projectCode || '—'}</div>
                      </div>
                      <StatusPill status={s.action} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. STOCK ADJUSTMENT & RECONCILIATION */}
          {section === 'adjustments' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Stock Adjustment & Reconciliation</h2>
              <PermNotice text="Security rule: Adjustments require a recorded reason and Super Admin approval permission. Creators cannot approve their own adjustments." />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adjForm.reason.trim()) return notify('Reason is mandatory for stock adjustments.', 'err');
                  const inv = state.inventory.find((i) => i.sku === adjForm.sku.trim().toUpperCase());
                  const sysQty = inv?.availableQty ?? 0;
                  const physQty = Number(adjForm.physicalQty) || 0;
                  const adjNo = `ADJ-${String(state.adjustments.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({
                      ...prev,
                      adjustments: [
                        {
                          id: uid('ADJ'), adjustmentNumber: adjNo,
                          warehouseCode: adjForm.warehouseCode.trim().toUpperCase() || inv?.warehouseCode || '-',
                          sku: adjForm.sku.trim().toUpperCase(), itemName: inv?.name || adjForm.sku.trim().toUpperCase(),
                          systemQty: sysQty, physicalQty: physQty, variance: physQty - sysQty,
                          category: adjForm.category, reason: adjForm.reason.trim(),
                          status: 'Pending Approval', createdBy: actor, reviewedBy: '', reviewRemarks: '', createdAt: nowStamp(),
                        },
                        ...prev.adjustments,
                      ],
                    }),
                    { action: `Submitted stock adjustment ${adjNo} (variance ${physQty - sysQty})`, target: adjForm.sku, module: 'Reconciliation' }
                  );
                  setAdjForm({ warehouseCode: '', sku: '', physicalQty: '', category: 'Count Variance', reason: '' });
                  notify(`${adjNo} submitted for independent approval.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                <input required placeholder="SKU *" value={adjForm.sku} onChange={(e) => setAdjForm({ ...adjForm, sku: e.target.value })} className={inputCls} />
                <input placeholder="Warehouse Code" value={adjForm.warehouseCode} onChange={(e) => setAdjForm({ ...adjForm, warehouseCode: e.target.value })} className={inputCls} />
                <input type="number" min="0" required placeholder="Physical Count Qty *" value={adjForm.physicalQty} onChange={(e) => setAdjForm({ ...adjForm, physicalQty: e.target.value })} className={inputCls} />
                <select value={adjForm.category} onChange={(e) => setAdjForm({ ...adjForm, category: e.target.value as 'Damaged' | 'Expired/Obsolete' | 'Lost/Missing' | 'Count Variance' })} className={inputCls}>
                  <option value="Count Variance">Count Variance</option>
                  <option value="Damaged">Damaged</option>
                  <option value="Expired/Obsolete">Expired / Obsolete</option>
                  <option value="Lost/Missing">Lost / Missing</option>
                </select>
                <input required placeholder="Mandatory Reason *" value={adjForm.reason} onChange={(e) => setAdjForm({ ...adjForm, reason: e.target.value })} className={`${inputCls} lg:col-span-2`} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-3`}><Scale className="w-3.5 h-3.5" /> Submit Stock Adjustment</button>
              </form>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Approving Reviewer Identity:</span>
                <input placeholder={`Default: ${actor}`} value={adjReviewActor} onChange={(e) => setAdjReviewActor(e.target.value)} className={`${inputCls} w-64`} />
              </div>

              {state.adjustments.length === 0 ? (
                <EmptyCard title="No reconciliation entries" message="Submit physical stock counts and discrepancies above. History stays locked once reviewed." />
              ) : (
                <div className="space-y-2">
                  {state.adjustments.map((a) => {
                    const reviewer = adjReviewActor.trim() || actor;
                    const check = canApproveAdjustment(a, reviewer, perms);
                    return (
                      <div key={a.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span className="font-mono text-orange-300">{a.adjustmentNumber}</span>
                            <span>{a.sku} • Sys {a.systemQty} → Phys {a.physicalQty} (Var {a.variance})</span>
                            <StatusPill status={a.status} />
                          </div>
                          <div className="text-[11px] text-slate-400">{a.category} • Reason: {a.reason} • By: {a.createdBy}{a.reviewedBy ? ` • Reviewed: ${a.reviewedBy}` : ''}</div>
                        </div>
                        {a.status === 'Pending Approval' && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (!check.allowed) return notify(check.reason || 'Approval blocked.', 'err');
                                commit(
                                  (prev) => ({
                                    ...prev,
                                    inventory: prev.inventory.map((i) => (i.sku === a.sku ? { ...i, availableQty: a.physicalQty, updatedAt: nowStamp() } : i)),
                                    adjustments: prev.adjustments.map((x) => (x.id === a.id ? { ...x, status: 'Approved', reviewedBy: reviewer } : x)),
                                  }),
                                  { action: `Approved adjustment ${a.adjustmentNumber}`, target: a.sku, module: 'Reconciliation' },
                                  { type: 'ADJUSTMENT', sku: a.sku, serialOrBatch: '—', qtyDelta: a.variance, warehouseCode: a.warehouseCode, projectOrRef: a.adjustmentNumber, note: a.reason }
                                );
                                notify(`${a.adjustmentNumber} approved.`);
                              }}
                              className={btnGhostCls}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!perms.actions.reject) return notify('Reject permission restricted.', 'err');
                                commit(
                                  (prev) => ({ ...prev, adjustments: prev.adjustments.map((x) => (x.id === a.id ? { ...x, status: 'Rejected', reviewedBy: reviewer } : x)) }),
                                  { action: `Rejected adjustment ${a.adjustmentNumber}`, target: a.sku, module: 'Reconciliation' }
                                );
                              }}
                              className={btnGhostCls}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 10. MATERIAL RETURNS */}
          {section === 'returns' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Material Return Management (MRN)</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const mrnNo = `MRN-${String(state.returns.length + 1).padStart(4, '0')}`;
                  commit(
                    (prev) => ({
                      ...prev,
                      returns: [
                        {
                          id: uid('MRN'), mrnNumber: mrnNo, sourceType: retForm.sourceType,
                          sourceName: retForm.sourceName.trim(), projectCode: retForm.projectCode.trim(),
                          warehouseCode: retForm.warehouseCode.trim().toUpperCase(), sku: retForm.sku.trim().toUpperCase(),
                          itemName: retForm.itemName.trim(), qty: Number(retForm.qty) || 0,
                          inspectionClass: 'Pending', status: 'Received', remarks: retForm.remarks.trim(), createdAt: nowStamp(),
                        },
                        ...prev.returns,
                      ],
                    }),
                    { action: `Logged material return ${mrnNo}`, target: retForm.sku, module: 'Material Returns' },
                    { type: 'RETURN', sku: retForm.sku.toUpperCase(), serialOrBatch: '—', qtyDelta: Number(retForm.qty) || 0, warehouseCode: retForm.warehouseCode.toUpperCase(), projectOrRef: mrnNo, note: `Returned by ${retForm.sourceName}` }
                  );
                  setRetForm({ sourceType: 'Contractor', sourceName: '', projectCode: '', warehouseCode: '', sku: '', itemName: '', qty: '', remarks: '' });
                  notify(`${mrnNo} logged.`);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <select value={retForm.sourceType} onChange={(e) => setRetForm({ ...retForm, sourceType: e.target.value as 'Contractor' | 'Subcontractor' | 'Project Site' | 'Spare Return' })} className={inputCls}>
                  <option value="Contractor">Contractor</option>
                  <option value="Subcontractor">Subcontractor</option>
                  <option value="Project Site">Project Site</option>
                  <option value="Spare Return">Spare Return</option>
                </select>
                <input required placeholder="Source Name *" value={retForm.sourceName} onChange={(e) => setRetForm({ ...retForm, sourceName: e.target.value })} className={inputCls} />
                <input placeholder="Project Code" value={retForm.projectCode} onChange={(e) => setRetForm({ ...retForm, projectCode: e.target.value })} className={inputCls} />
                <input required placeholder="Warehouse Code *" value={retForm.warehouseCode} onChange={(e) => setRetForm({ ...retForm, warehouseCode: e.target.value })} className={inputCls} />
                <input required placeholder="SKU *" value={retForm.sku} onChange={(e) => setRetForm({ ...retForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={retForm.itemName} onChange={(e) => setRetForm({ ...retForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Return Qty *" value={retForm.qty} onChange={(e) => setRetForm({ ...retForm, qty: e.target.value })} className={inputCls} />
                <input placeholder="Remarks" value={retForm.remarks} onChange={(e) => setRetForm({ ...retForm, remarks: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}><RotateCcw className="w-3.5 h-3.5" /> Record Material Return</button>
              </form>

              {state.returns.length === 0 ? (
                <EmptyCard title="No material returns" message="Log unused materials or returned spare parts above and classify them as Reusable, Damaged, or Rejected." />
              ) : (
                <div className="space-y-2">
                  {state.returns.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{r.mrnNumber}</span>
                          <span>{r.itemName} ({r.qty})</span>
                          <StatusPill status={r.inspectionClass} />
                        </div>
                        <div className="text-[11px] text-slate-400">From: {r.sourceName} ({r.sourceType}) • WH: {r.warehouseCode}</div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['Reusable', 'Damaged', 'Rejected'] as const).map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() =>
                              commit(
                                (prev) => ({
                                  ...prev,
                                  returns: prev.returns.map((x) => (x.id === r.id ? { ...x, inspectionClass: cls, status: cls === 'Rejected' ? 'Rejected' : 'Approved' } : x)),
                                }),
                                { action: `Classified ${r.mrnNumber} as ${cls}`, target: r.sku, module: 'Material Returns' }
                              )
                            }
                            className={btnGhostCls}
                          >
                            {cls}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            handlePrint('Material Return Note (MRN)', r.mrnNumber, [
                              ['Source', `${r.sourceName} (${r.sourceType})`], ['Item', `${r.itemName} (${r.sku})`],
                              ['Qty', String(r.qty)], ['Inspection Class', r.inspectionClass],
                            ])
                          }
                          className={btnGhostCls}
                        >
                          <Printer className="w-3.5 h-3.5" /> Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. TRACEABILITY & QR/BARCODE */}
          {section === 'traceability' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Inventory Tracking, Traceability & QR / Barcode Scan</h2>
              <div className="p-4 rounded-2xl bg-slate-900 border border-orange-500/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                  <QrCode className="w-4 h-4" /> QR / Barcode Identification Scanner Interface
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    placeholder="Scan or type SKU, Serial Number, Batch Number, or PO Reference..."
                    value={scanCode}
                    onChange={(e) => setScanCode(e.target.value)}
                    className={`${inputCls} flex-1 min-w-60 font-mono`}
                  />
                  <button type="button" onClick={() => setScanCode('')} className={btnGhostCls}>Clear</button>
                </div>
                {scanCode.trim() && (
                  scannedMatches.length === 0 ? (
                    <div className="text-xs text-slate-400">No inventory item matches “{scanCode}”.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {scannedMatches.map((i) => (
                        <div key={i.id} className="p-3 rounded-lg bg-slate-800/70 border border-slate-700 text-xs space-y-1">
                          <div className="font-bold text-white">{i.name} <span className="font-mono text-orange-300">({i.sku})</span></div>
                          <div className="text-[11px] text-slate-300">Serial/Batch: <span className="font-mono">{i.serialOrBatch || '—'}</span> • WH: {i.warehouseCode} • Loc: {i.storageLocation || '—'}</div>
                          <div className="text-[11px] text-slate-400">PO: {i.poRef || '—'} • Supplier: {perms.additional.accessSupplierProcurement ? (i.supplier || '—') : 'Restricted'}</div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>

              {state.movements.length === 0 ? (
                <EmptyCard title="No movement history yet" message="Every GRN, material issue, transfer, spare part log, return, and adjustment automatically creates a traceable ledger entry here." />
              ) : (
                <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-800/80 text-[10px] uppercase text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="py-2 px-3">Timestamp</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">SKU / Serial</th>
                        <th className="py-2 px-3">Qty Δ</th>
                        <th className="py-2 px-3">Warehouse / Ref</th>
                        <th className="py-2 px-3">Actor & Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {state.movements.map((m) => (
                        <tr key={m.id}>
                          <td className="py-2 px-3 font-mono text-[10px] whitespace-nowrap">{m.timestamp}</td>
                          <td className="py-2 px-3 font-bold text-orange-300">{m.type}</td>
                          <td className="py-2 px-3 font-mono text-[11px]">{m.sku} • {m.serialOrBatch}</td>
                          <td className="py-2 px-3 font-mono">{m.qtyDelta >= 0 ? `+${m.qtyDelta}` : m.qtyDelta}</td>
                          <td className="py-2 px-3 text-[11px]">{m.warehouseCode} • {m.projectOrRef}</td>
                          <td className="py-2 px-3 text-[11px] text-slate-400">{m.actor}: {m.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 12. PROCUREMENT COORDINATION */}
          {section === 'procurement' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Procurement Coordination</h2>
              {!perms.additional.accessSupplierProcurement && (
                <PermNotice text="Supplier pricing and confidential procurement records are restricted unless granted by Super Admin." />
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit(
                    (prev) => ({
                      ...prev,
                      purchaseOrders: [
                        {
                          id: uid('PO'), poNumber: poForm.poNumber.trim().toUpperCase(),
                          supplier: poForm.supplier.trim(), warehouseCode: poForm.warehouseCode.trim().toUpperCase(),
                          sku: poForm.sku.trim().toUpperCase(), itemName: poForm.itemName.trim(),
                          orderedQty: Number(poForm.orderedQty) || 0, receivedQty: 0,
                          expectedDate: poForm.expectedDate, unitPrice: Number(poForm.unitPrice) || 0,
                          status: 'Pending', remarks: poForm.remarks.trim(), createdAt: nowStamp(),
                        },
                        ...prev.purchaseOrders,
                      ],
                    }),
                    { action: `Logged PO ${poForm.poNumber.toUpperCase()}`, target: poForm.supplier, module: 'Procurement' }
                  );
                  setPoForm({ poNumber: '', supplier: '', warehouseCode: '', sku: '', itemName: '', orderedQty: '', expectedDate: '', unitPrice: '0', remarks: '' });
                  notify('Purchase order recorded.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input required placeholder="PO Number *" value={poForm.poNumber} onChange={(e) => setPoForm({ ...poForm, poNumber: e.target.value })} className={inputCls} />
                <input placeholder="Supplier" value={poForm.supplier} onChange={(e) => setPoForm({ ...poForm, supplier: e.target.value })} className={inputCls} />
                <input placeholder="Warehouse Code" value={poForm.warehouseCode} onChange={(e) => setPoForm({ ...poForm, warehouseCode: e.target.value })} className={inputCls} />
                <input required placeholder="SKU *" value={poForm.sku} onChange={(e) => setPoForm({ ...poForm, sku: e.target.value })} className={inputCls} />
                <input required placeholder="Item Name *" value={poForm.itemName} onChange={(e) => setPoForm({ ...poForm, itemName: e.target.value })} className={inputCls} />
                <input type="number" min="1" required placeholder="Ordered Qty *" value={poForm.orderedQty} onChange={(e) => setPoForm({ ...poForm, orderedQty: e.target.value })} className={inputCls} />
                <input type="date" value={poForm.expectedDate} onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })} className={inputCls} />
                <input placeholder="Remarks / Replenishment note" value={poForm.remarks} onChange={(e) => setPoForm({ ...poForm, remarks: e.target.value })} className={inputCls} />
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2 lg:col-span-4`}><ShoppingCart className="w-3.5 h-3.5" /> Add PO / Replenishment Request</button>
              </form>

              {state.purchaseOrders.length === 0 ? (
                <EmptyCard title="No purchase orders recorded" message="Track incoming purchase orders, expected deliveries, replenishment requests, and supplier discrepancies here." />
              ) : (
                <div className="space-y-2">
                  {state.purchaseOrders.map((po) => (
                    <div key={po.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="font-mono text-orange-300">{po.poNumber}</span>
                          <span>{po.itemName} ({po.receivedQty}/{po.orderedQty})</span>
                          <StatusPill status={po.status} />
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Supplier: {perms.additional.accessSupplierProcurement ? (po.supplier || '—') : 'Restricted'} • ETA: {po.expectedDate || '—'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          commit(
                            (prev) => ({ ...prev, purchaseOrders: prev.purchaseOrders.map((x) => (x.id === po.id ? { ...x, status: 'Shortage Reported' } : x)) }),
                            { action: `Reported shortage on ${po.poNumber}`, target: po.sku, module: 'Procurement' }
                          )
                        }
                        className={btnGhostCls}
                      >
                        Report Shortage
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 13. REPORTS & ANALYTICS */}
          {section === 'reports' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Reports & Analytics (CSV / PDF)</h2>
              {(!perms.additional.accessInventoryValuation || !perms.additional.exportConfidentialReports) && (
                <PermNotice text="Confidential valuation and cost columns are omitted from exports unless enabled by Super Admin." />
              )}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-3">
                <select value={selectedReport} onChange={(e) => setSelectedReport(e.target.value as WmReportType)} className={`${inputCls} flex-1 min-w-64`}>
                  {REPORT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <button
                  type="button"
                  disabled={!perms.actions.export}
                  onClick={() => {
                    const csv = buildWmReportCsv(state, selectedReport, perms);
                    triggerCsvDownload(`warehouse-${selectedReport}.csv`, csv);
                    notify(`Exported warehouse-${selectedReport}.csv`);
                  }}
                  className={btnPrimaryCls}
                >
                  <Download className="w-3.5 h-3.5" /> Export Excel / CSV
                </button>
                <button
                  type="button"
                  disabled={!perms.actions.export}
                  onClick={() =>
                    handlePrint(
                      REPORT_OPTIONS.find((o) => o.id === selectedReport)?.label || 'Warehouse Report',
                      nowStamp(),
                      [
                        ['Warehouses', String(metrics.totalWarehouses)],
                        ['Inventory SKUs', String(metrics.totalItems)],
                        ['Available Stock', String(metrics.availableStock)],
                        ['Low / Out of Stock', `${metrics.lowStockItems} / ${metrics.outOfStockItems}`],
                        ['Pending GRN / Req / Issue', `${metrics.pendingReceipts} / ${metrics.pendingRequests} / ${metrics.pendingIssues}`],
                      ]
                    )
                  }
                  className={btnGhostCls}
                >
                  <Printer className="w-3.5 h-3.5" /> Export PDF
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {REPORT_OPTIONS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelectedReport(o.id)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      selectedReport === o.id
                        ? 'bg-orange-600/20 border-orange-500 text-orange-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 14. NOTIFICATIONS & ALERTS */}
          {section === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">Notifications & Alerts</h2>
              {alerts.length === 0 ? (
                <EmptyCard title="No active alerts" message="Low-stock, out-of-stock, pending GRN, request, transfer delay, discrepancy, damaged material, and reconciliation alerts trigger automatically from live records." />
              ) : (
                <div className="space-y-2">
                  {alerts.map((a) => (
                    <div key={a.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3 text-xs">
                      <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${a.severity === 'critical' ? 'text-rose-400' : a.severity === 'warning' ? 'text-amber-400' : 'text-sky-400'}`} />
                      <div>
                        <div className="font-bold text-white">{a.category} <span className="font-mono text-[10px] text-slate-400">({a.ref})</span></div>
                        <div className="text-slate-300">{a.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 15. USER PROFILE & SETTINGS */}
          {section === 'maintenance' && (
            <SharedMaintenanceModule role="warehouse-portal" actorName={actor} />
          )}

          {section === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">User Profile & Settings</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit((prev) => ({ ...prev }), { action: 'Updated Warehouse Manager profile settings', target: state.profile.fullName || 'Profile', module: 'Profile' });
                  notify('Profile saved.');
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <input placeholder="Full Name" value={state.profile.fullName} onChange={(e) => setState({ ...state, profile: { ...state.profile, fullName: e.target.value } })} className={inputCls} />
                <input placeholder="Designation" value={state.profile.designation} onChange={(e) => setState({ ...state, profile: { ...state.profile, designation: e.target.value } })} className={inputCls} />
                <input placeholder="Department" value={state.profile.department} onChange={(e) => setState({ ...state, profile: { ...state.profile, department: e.target.value } })} className={inputCls} />
                <input placeholder="Email" value={state.profile.email} onChange={(e) => setState({ ...state, profile: { ...state.profile, email: e.target.value } })} className={inputCls} />
                <input placeholder="Phone" value={state.profile.phone} onChange={(e) => setState({ ...state, profile: { ...state.profile, phone: e.target.value } })} className={inputCls} />
                <select value={state.profile.language} onChange={(e) => setState({ ...state, profile: { ...state.profile, language: e.target.value as 'en' | 'ta' | 'te' } })} className={inputCls}>
                  <option value="en">English (EN)</option>
                  <option value="ta">தமிழ் (TA)</option>
                  <option value="te">తెలుగు (TE)</option>
                </select>
                <label className="flex items-center gap-2 text-slate-300">
                  <input type="checkbox" checked={state.profile.notifyLowStock} onChange={(e) => setState({ ...state, profile: { ...state.profile, notifyLowStock: e.target.checked } })} className="accent-orange-500" />
                  Low-stock & out-of-stock alerts
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input type="checkbox" checked={state.profile.notifyTransfers} onChange={(e) => setState({ ...state, profile: { ...state.profile, notifyTransfers: e.target.checked } })} className="accent-orange-500" />
                  Transfer & discrepancy alerts
                </label>
                <button type="submit" className={`${btnPrimaryCls} sm:col-span-2`}>Save Profile Settings</button>
              </form>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-orange-400" /> Immutable Portal Audit Trail ({state.auditTrail.length})
                </div>
                {state.auditTrail.length === 0 ? (
                  <div className="text-xs text-slate-500">No actions logged yet.</div>
                ) : (
                  <div className="space-y-1 max-h-56 overflow-y-auto text-[11px]">
                    {state.auditTrail.map((a) => (
                      <div key={a.id} className="p-2 rounded bg-slate-800/60 flex justify-between gap-2">
                        <span className="text-slate-200"><strong>{a.module}:</strong> {a.action} ({a.target})</span>
                        <span className="font-mono text-slate-400 shrink-0">{a.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Printable Document View (visible on window.print) */}
      {printDoc && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-8 z-50">
          <h1 className="text-xl font-bold">{printDoc.title}</h1>
          <div className="text-xs mb-4">Ref: {printDoc.ref} • ENIL Warehouse Management Portal (WM-01)</div>
          <table className="w-full text-xs border border-gray-300">
            <tbody>
              {printDoc.lines.map(([k, v]) => (
                <tr key={k} className="border-b border-gray-200">
                  <td className="p-2 font-bold w-1/3">{k}</td>
                  <td className="p-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
