import React, { useState } from 'react';
import { Barcode, Plus, Printer, QrCode, ScanLine } from 'lucide-react';
import { MultiWarehouseState } from '../types';
import { generateBarcodeBars, generateQrMatrix, validateUniqueSerial } from '../logic';

interface Props {
  state: MultiWarehouseState;
  mode: 'batches' | 'serials' | 'barcodes' | 'qrcodes' | 'scanner';
  onAddSerial: (serialNo: string, itemCode: string) => void;
  onLogScan: (code: string, kind: 'Barcode' | 'QR', action: 'Lookup' | 'Inward Verify' | 'Put-Away') => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const MwIdentificationView: React.FC<Props> = ({ state, mode, onAddSerial, onLogScan, onNotify }) => {
  const [newSerial, setNewSerial] = useState('');
  const [scanCode, setScanCode] = useState('');
  const [scanKind, setScanKind] = useState<'Barcode' | 'QR'>('Barcode');
  const [scanAction, setScanAction] = useState<'Lookup' | 'Inward Verify' | 'Put-Away'>('Lookup');
  const [labelCode, setLabelCode] = useState('WAA545-26-0001');

  if (mode === 'batches') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Material Batch & Lot Traceability</h3>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Batch No</th><th className="p-3">Item</th><th className="p-3">PO / GRN</th><th className="p-3">Mfg / Expiry</th><th className="p-3">Acc / Avail</th><th className="p-3">Location</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.batches.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-mono text-emerald-300 font-bold">{b.batchNo}</td>
                  <td className="p-3"><div className="font-semibold text-white">{b.description}</div><div className="text-[10px] font-mono text-slate-400">{b.itemCode}</div></td>
                  <td className="p-3 font-mono text-[11px] text-slate-300">{b.poNumber}<div className="text-slate-500">{b.grnNo}</div></td>
                  <td className="p-3 font-mono text-[11px] text-slate-300">{b.mfgDate}{b.expiryDate ? ` → ${b.expiryDate}` : ''}</td>
                  <td className="p-3 font-mono"><span className="text-white">{b.acceptedQty}</span> / <span className="text-emerald-300 font-bold">{b.availableQty}</span></td>
                  <td className="p-3 font-mono text-[10px] text-cyan-300">{b.locationCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'serials') {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Equipment Serial Number Tracking (Unique Guard)</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const check = validateUniqueSerial(newSerial, state.serials);
            if (!check.valid) {
              onNotify(check.error || 'Duplicate serial blocked.', 'err');
              return;
            }
            onAddSerial(newSerial.trim().toUpperCase(), 'EQ-PNL-545');
            setNewSerial('');
          }}
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2 text-xs"
        >
          <input required value={newSerial} onChange={(e) => setNewSerial(e.target.value)} placeholder="Register unique serial (try WAA545-26-0001 to test block)" className="flex-1 min-w-[240px] px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <button type="submit" className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Register Serial</button>
        </form>
        <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Serial Number</th><th className="p-3">OEM / Model</th><th className="p-3">Warranty</th><th className="p-3">Location / School</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.serials.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-mono font-bold text-emerald-300">{s.serialNo}</td>
                  <td className="p-3"><div className="text-white font-semibold">{s.oem} • {s.model}</div><div className="text-[10px] font-mono text-slate-400">{s.poNumber} / {s.grnNo}</div></td>
                  <td className="p-3 font-mono text-slate-300">{s.warrantyYears} yrs</td>
                  <td className="p-3 font-mono text-[10px] text-cyan-300">{s.locationCode}{s.assignedSchool ? ` → ${s.assignedSchool}` : ''}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.status === 'Quarantined' ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'barcodes' || mode === 'qrcodes') {
    const bars = generateBarcodeBars(labelCode);
    const qr = generateQrMatrix(labelCode);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {mode === 'barcodes' ? <Barcode className="w-4 h-4 text-emerald-400" /> : <QrCode className="w-4 h-4 text-emerald-400" />}
            <span>{mode === 'barcodes' ? 'Barcode Label Generator' : 'QR Code Label Generator'} (Printable UI)</span>
          </h3>
          <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print Label</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <label className="block text-slate-400">Select Inventory / Batch / Serial / Bin Code</label>
            <select value={labelCode} onChange={(e) => setLabelCode(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono">
              {state.serials.map((s) => <option key={s.id} value={s.serialNo}>{s.serialNo} ({s.itemCode})</option>)}
              {state.batches.map((b) => <option key={b.id} value={b.batchNo}>{b.batchNo} (Batch)</option>)}
              {state.bins.map((bn) => <option key={bn.id} value={bn.binCode}>{bn.binCode} (Bin)</option>)}
            </select>
            <input value={labelCode} onChange={(e) => setLabelCode(e.target.value)} placeholder="Or type custom code" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          </div>
          <div className="p-6 rounded-xl bg-white text-slate-900 border border-slate-200 flex flex-col items-center space-y-2 shadow-lg">
            <div className="text-[10px] font-extrabold tracking-widest uppercase text-emerald-800">ENIL SOLAR WAREHOUSE LABEL</div>
            {mode === 'barcodes' ? (
              <svg viewBox="0 0 180 56" className="w-56 h-16">
                {bars.map((b, i) => <rect key={i} x={b.x} y={4} width={b.width} height={46} fill="#0f172a" />)}
              </svg>
            ) : (
              <svg viewBox="0 0 21 21" className="w-36 h-36 border border-slate-300 p-1">
                {qr.map((row, y) => row.map((cell, x) => cell ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#0f172a" /> : null))}
              </svg>
            )}
            <div className="font-mono text-xs font-bold">{labelCode}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2"><ScanLine className="w-4 h-4 text-emerald-400" />Barcode & QR Scanning Workflow (Web Console Simulation)</h3>
        <p className="text-xs text-slate-400">Compatible with handheld USB/Bluetooth scanners or manual entry. No mobile app preview included.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!scanCode.trim()) return;
          onLogScan(scanCode.trim(), scanKind, scanAction);
          setScanCode('');
        }}
        className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2 text-xs"
      >
        <select value={scanKind} onChange={(e) => setScanKind(e.target.value as 'Barcode' | 'QR')} className="px-2.5 py-2 rounded bg-slate-800 border border-slate-700 text-white"><option>Barcode</option><option>QR</option></select>
        <select value={scanAction} onChange={(e) => setScanAction(e.target.value as typeof scanAction)} className="px-2.5 py-2 rounded bg-slate-800 border border-slate-700 text-white"><option>Lookup</option><option>Inward Verify</option><option>Put-Away</option></select>
        <input required value={scanCode} onChange={(e) => setScanCode(e.target.value)} placeholder="Scan or enter code (e.g., WAA545-26-0001 or BT-WAA-2612-A)" className="flex-1 min-w-[220px] px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
        <button type="submit" className="px-3.5 py-2 rounded bg-emerald-600 text-white font-bold">Process Scan</button>
      </form>
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Time</th><th className="p-3">Code / Type</th><th className="p-3">Action</th><th className="p-3">Result</th><th className="p-3">Inventory Match</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.scanLogs.map((sl) => (
              <tr key={sl.id}>
                <td className="p-3 font-mono text-slate-400">{sl.time}</td>
                <td className="p-3 font-mono text-white">{sl.code} <span className="text-[10px] text-cyan-300">({sl.kind})</span></td>
                <td className="p-3 text-slate-300">{sl.action}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sl.result === 'Found' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{sl.result}</span></td>
                <td className="p-3 text-slate-300">{sl.itemSummary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
