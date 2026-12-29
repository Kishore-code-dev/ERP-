import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Printer,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { LogisticsMgmtState, LogisticsSectionView } from '../types';
import { computeDeliveryGpsMismatch } from '../logic';
import { LiveGoogleFleetMap } from '../../fleetPortal/LiveGoogleFleetMap';
import { MediaProofUploader } from '../../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../../proof/ProofGalleryPanel';

interface Props {
  state: LogisticsMgmtState;
  view: Extract<LogisticsSectionView, 'dispatch-tracking' | 'delivery-epod' | 'exceptions' | 'reverse-logistics'>;
  onSignEpod: (tripId: string, stopId: string, repName: string) => void;
  onRescheduleFailed: (id: string, nextDate: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const LogisticsDeliveryExceptionsView: React.FC<Props> = ({
  state,
  view,
  onSignEpod,
  onRescheduleFailed,
  onNotify,
}) => {
  const [repInput, setRepInput] = useState('Headmaster / Store In-Charge');
  const [reschedDate, setReschedDate] = useState('2026-12-31');
  const [activeTripId, setActiveTripId] = useState<string>(() => state.trips[0]?.id || '');
  const [expandedProofStopId, setExpandedProofStopId] = useState<string | null>(null);

  if (view === 'dispatch-tracking') {
    const selectedTrip = state.trips.find((t) => t.id === activeTripId) || state.trips[0];
    const selectedVehicle = selectedTrip ? state.vehicles.find((v) => v.id === selectedTrip.vehicleId) : undefined;
    const selectedDriver = selectedTrip ? state.drivers.find((d) => d.id === selectedTrip.driverId) : undefined;
    return (
      <div className="space-y-4">
        {state.trips.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {state.trips.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTripId(t.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  selectedTrip?.id === t.id
                    ? 'bg-[#f3cd82]/20 border-[#f6d48f]/50 text-[#f6d48f]'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {t.tripRef} ({t.status})
              </button>
            ))}
          </div>
        )}
        {selectedTrip && (
          <LiveGoogleFleetMap
            trip={selectedTrip}
            vehicle={selectedVehicle}
            driver={selectedDriver}
            compact
          />
        )}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Vehicle / Device</th><th className="p-3">GPS Status</th><th className="p-3">Last Update</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="p-3"><div className="font-mono font-bold text-white">{v.regNo}</div><div className="text-[10px] text-slate-400">{v.gpsDeviceId}</div></td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${v.gpsStatus === 'Simulated Online' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{v.gpsStatus}</span></td>
                  <td className="p-3 font-mono text-slate-400">{v.lastPing}</td>
                  <td className="p-3 text-slate-300 flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-emerald-400" /> {v.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'delivery-epod') {
    const mismatchSample = computeDeliveryGpsMismatch(12.9756, 80.2207, 12.9781, 80.2239);
    return (
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>Simulated Delivery GPS Flag: GHSS Velachery check-in is <strong>{mismatchSample.distanceM}m</strong> from registered pin (&gt;150m tolerance).</span>
        </div>
        {state.trips.map((t) => (
          <div key={t.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><span className="font-mono font-bold text-emerald-300">{t.tripRef}</span> • <span className="text-slate-300">Challan {t.challanNo}</span></div>
              <button onClick={() => window.print()} className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-white font-semibold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print ePOD & Challan</button>
            </div>
            {t.stops.map((st) => (
              <div key={st.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-white">{st.schoolName} <span className="font-mono text-[10px] text-slate-400">({st.schoolCode})</span></div>
                    <div className="text-[11px] text-slate-400">Received: {st.deliveredQty}/{st.plannedQty} {st.uom} • GPS: {st.gpsVerified ? 'Verified' : 'Mismatch/Pending'}</div>
                  </div>
                  {st.ePodSigned ? (
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> ePOD Signed ({st.repName})</span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <input value={repInput} onChange={(e) => setRepInput(e.target.value)} className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-white" />
                      <button
                        type="button"
                        onClick={() => setExpandedProofStopId(expandedProofStopId === st.id ? null : st.id)}
                        className="px-3 py-1 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold text-[11px]"
                      >
                        {expandedProofStopId === st.id ? 'Hide Photo & Sign' : 'Photo + Digital Sign'}
                      </button>
                      <button onClick={() => { onSignEpod(t.id, st.id, repInput); onNotify(`ePOD digitally acknowledged for ${st.schoolName}.`); }} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold text-[11px]">Quick Sign ePOD</button>
                    </div>
                  )}
                </div>
                {expandedProofStopId === st.id && !st.ePodSigned && (
                  <MediaProofUploader
                    uploaderBadge="FL-01"
                    uploaderName="Logistics Delivery Officer"
                    defaultCategory="delivery-epod"
                    allowedCategories={['delivery-epod', 'equipment-qr']}
                    schoolCode={st.schoolCode}
                    schoolName={st.schoolName}
                    tripRef={t.tripRef}
                    includeSignature
                    defaultSignerRole="School Headmaster / Store In-Charge"
                    compact
                    onUploaded={(item) => {
                      onSignEpod(t.id, st.id, item.signerName || repInput);
                      setExpandedProofStopId(null);
                      onNotify(`Geo-tagged ePOD photo & digital signature (${item.checksum}) recorded for ${st.schoolName}.`);
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        ))}
        <ProofGalleryPanel
          roleBadge="FL-01"
          categoryFilter={['delivery-epod', 'equipment-qr']}
          title="Authenticated Delivery ePOD & Signature Proof Vault"
          emptyMessage="No delivery ePOD photos uploaded yet. Click 'Photo + Digital Sign' on any delivery stop above."
        />
      </div>
    );
  }

  if (view === 'exceptions') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-rose-400" /> Failed Delivery Register & Rescheduling</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Ref / Trip</th><th className="p-3">School / Reason</th><th className="p-3">Rescheduled</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.failedDeliveries.map((f) => (
                <tr key={f.id}>
                  <td className="p-3"><div className="font-mono text-rose-300">{f.refNo}</div><div className="font-mono text-[10px] text-slate-400">{f.tripRef}</div></td>
                  <td className="p-3"><div className="text-white font-semibold">{f.schoolName}</div><div className="text-[11px] text-slate-400">{f.reason} — {f.remarks}</div></td>
                  <td className="p-3 font-mono text-cyan-300">{f.rescheduledDate || '—'} ({f.revisionCount}x)</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <input type="date" value={reschedDate} onChange={(e) => setReschedDate(e.target.value)} className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[10px] text-white" />
                      <button onClick={() => { onRescheduleFailed(f.id, reschedDate); onNotify(`Rescheduled ${f.refNo} to ${reschedDate}.`); }} className="px-2.5 py-1 rounded bg-emerald-600 text-[10px] font-bold text-white">Reschedule</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Material Damage & Shortage Reports</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Ref / Kind</th><th className="p-3">School / Material</th><th className="p-3">Disp / Recv / Diff</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.discrepancies.map((d) => (
                <tr key={d.id}>
                  <td className="p-3"><div className="font-mono text-amber-300">{d.refNo}</div><div className="text-[10px] text-white">{d.kind} ({d.severity})</div></td>
                  <td className="p-3"><div className="text-white">{d.schoolName}</div><div className="text-[10px] text-slate-400">{d.itemName}</div></td>
                  <td className="p-3 font-mono">{d.dispatchedQty} / {d.receivedQty} <span className="text-rose-300">(-{d.diffQty})</span></td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-bold">{d.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // reverse-logistics
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
      <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2"><RotateCcw className="w-4 h-4 text-cyan-400" /> Reverse Logistics & Warehouse Return Tracking</div>
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
          <tr><th className="p-3">Ref / Orig Trip</th><th className="p-3">Category</th><th className="p-3">Route</th><th className="p-3">Material & Qty</th><th className="p-3">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {state.reverseLogistics.map((r) => (
            <tr key={r.id}>
              <td className="p-3"><div className="font-mono text-emerald-300">{r.refNo}</div><div className="font-mono text-[10px] text-slate-400">{r.originalTripRef}</div></td>
              <td className="p-3 text-white">{r.category}</td>
              <td className="p-3 text-slate-300">{r.sourceSchool} → {r.destinationWarehouse}</td>
              <td className="p-3 text-slate-200">{r.itemSummary} (×{r.qty})</td>
              <td className="p-3"><span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">{r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
