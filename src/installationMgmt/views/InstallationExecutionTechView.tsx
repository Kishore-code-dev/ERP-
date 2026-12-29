import React, { useState } from 'react';
import {
  Boxes,
  Cpu,
  Lock,
  Printer,
  QrCode,
  Shield,
  Wrench,
} from 'lucide-react';
import {
  ActivityStatus,
  InstallationMgmtState,
  InstallationSectionView,
  SchoolInstallationRecord,
} from '../types';
import {
  INSTALLATION_WORKFLOW,
  canCompleteActivity,
  generateSimpleQrMatrix,
  validateDuplicateAssetSerial,
} from '../logic';

interface Props {
  state: InstallationMgmtState;
  view: Extract<InstallationSectionView, 'execution' | 'electrical-iot' | 'assets-qr' | 'materials'>;
  selectedSchool: SchoolInstallationRecord;
  onUpdateSchool: (id: string, fn: (s: SchoolInstallationRecord) => SchoolInstallationRecord) => void;
  onAddAsset: (assetTag: string, category: 'Solar Panel' | 'Inverter' | 'IoT Gateway', oem: string, model: string, serialNumber: string) => void;
  onAddMaterialRequest: (code: string, name: string, qty: number, uom: string, reason: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const InstallationExecutionTechView: React.FC<Props> = ({
  state,
  view,
  selectedSchool,
  onUpdateSchool,
  onAddAsset,
  onAddMaterialRequest,
  onNotify,
}) => {
  const [newSerial, setNewSerial] = useState('');
  const [newCat, setNewCat] = useState<'Solar Panel' | 'Inverter' | 'IoT Gateway'>('Solar Panel');
  const [qrAssetId, setQrAssetId] = useState<string>(state.assets[0]?.id || 'as-1');
  const [reqCode, setReqCode] = useState('MAT-CAB-DC4');
  const [reqQty, setReqQty] = useState(25);
  const [reqReason, setReqReason] = useState('');

  if (view === 'execution') {
    const statuses: ActivityStatus[] = ['Not Started', 'In Progress', 'Completed', 'On Hold', 'Delayed', 'Rework'];
    return (
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-white font-bold">
            <Wrench className="w-4 h-4 text-emerald-400" />
            <span>Structured 19-Stage Execution Tracker — {selectedSchool.planCode}</span>
          </div>
          <span className="text-[11px] text-amber-300 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Prerequisite dependency enforcement active
          </span>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Activity / Phase</th>
                <th className="p-3">Prerequisites</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Window</th>
                <th className="p-3">Status</th>
                <th className="p-3">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {INSTALLATION_WORKFLOW.map((def) => {
                const act = selectedSchool.activities[def.key];
                if (!act) return null;
                const depCheck = canCompleteActivity(selectedSchool.activities, def.key);
                return (
                  <tr key={def.key} className="hover:bg-slate-800/40">
                    <td className="p-3">
                      <div className="font-semibold text-white">{def.label}</div>
                      <div className="text-[10px] text-slate-400">{def.phase} • Wt: {state.activityWeights[def.key] ?? def.defaultWeight}%</div>
                    </td>
                    <td className="p-3 text-[10px]">
                      {def.dependsOn.length === 0 ? (
                        <span className="text-slate-500">None</span>
                      ) : depCheck.allowed ? (
                        <span className="text-emerald-300">Ready ({def.dependsOn.length} met)</span>
                      ) : (
                        <span className="text-rose-300">Blocked: {depCheck.missingPrerequisites.join(', ')}</span>
                      )}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-200">{act.completedQty}/{act.plannedQty} {act.uom}</td>
                    <td className="p-3 font-mono text-[10px] text-slate-400">{act.plannedStart} → {act.plannedEnd}</td>
                    <td className="p-3">
                      <select
                        value={act.status}
                        onChange={(e) => {
                          const next = e.target.value as ActivityStatus;
                          if (next === 'Completed' && !depCheck.allowed) {
                            onNotify(`Blocked: complete prerequisite(s) first — ${depCheck.missingPrerequisites.join(', ')}`, 'err');
                            return;
                          }
                          onUpdateSchool(selectedSchool.id, (s) => ({
                            ...s,
                            activities: {
                              ...s.activities,
                              [def.key]: {
                                ...act,
                                status: next,
                                progressPct: next === 'Completed' ? 100 : next === 'In Progress' ? 60 : next === 'Delayed' ? 30 : 0,
                                completedQty: next === 'Completed' ? act.plannedQty : act.completedQty,
                                verification: next === 'Completed' ? 'Submitted' : act.verification,
                                history: [{ ts: '2026-12-29 10:15', actor: state.rolePerspective, note: `Status → ${next}` }, ...act.history],
                              },
                            },
                          }));
                          onNotify(`${def.label} marked ${next}.`);
                        }}
                        className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-white"
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${act.verification === 'Verified' || act.verification === 'Approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-300'}`}>
                        {act.verification}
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
  }

  if (view === 'electrical-iot') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Electrical Protection (SPD) & Grid Interconnection</span>
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">AC SPD Rating</div>
              <div className="font-bold text-white mt-0.5">{selectedSchool.spdAcRating}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">DC SPD Rating</div>
              <div className="font-bold text-white mt-0.5">{selectedSchool.spdDcRating}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">Utility / Feeder</div>
              <div className="font-bold text-cyan-300 mt-0.5">{selectedSchool.gridUtility}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">Grid Connection Point</div>
              <div className="font-mono font-bold text-white mt-0.5">{selectedSchool.gridPointId}</div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <span className="text-slate-400">Grid Interconnection Status</span>
            <select
              value={selectedSchool.gridStatus}
              onChange={(e) => onUpdateSchool(selectedSchool.id, (s) => ({ ...s, gridStatus: e.target.value as 'Pending' | 'Ready' | 'Inspected' }))}
              className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-emerald-300 font-semibold"
            >
              <option value="Pending">Pending</option>
              <option value="Ready">Ready</option>
              <option value="Inspected">Inspected</option>
            </select>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>IoT Gateway, Enclosure, SIM & Config (Simulated)</span>
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['Gateway Serial', selectedSchool.iot.gatewaySerial],
              ['OEM / Model', `${selectedSchool.iot.oem} / ${selectedSchool.iot.model}`],
              ['IP65 Enclosure', selectedSchool.iot.enclosureId],
              ['Comm Cable & Test', `${selectedSchool.iot.commCableSpec} (${selectedSchool.iot.commContinuity})`],
              ['SIM / Carrier', `${selectedSchool.iot.simId} • ${selectedSchool.iot.carrier}`],
              ['Signal Strength', selectedSchool.iot.signalStrength],
              ['Config Version', `${selectedSchool.iot.configVersion} (${selectedSchool.iot.configDate})`],
              ['Configured By', selectedSchool.iot.configuredBy],
            ].map(([k, v]) => (
              <div key={k} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">{k}</div>
                <div className="font-semibold text-slate-200 mt-0.5 truncate">{v}</div>
              </div>
            ))}
          </div>
          <div className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
            Simulated configuration record — no live IoT telemetry or SIM activation is connected.
          </div>
        </div>
      </div>
    );
  }

  if (view === 'assets-qr') {
    const activeAsset = state.assets.find((a) => a.id === qrAssetId) || state.assets[0];
    const qrMatrix = activeAsset ? generateSimpleQrMatrix(`${activeAsset.assetTag}|${activeAsset.serialNumber}`) : [];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-end gap-2.5">
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Category</label>
              <select value={newCat} onChange={(e) => setNewCat(e.target.value as 'Solar Panel' | 'Inverter' | 'IoT Gateway')} className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white">
                <option value="Solar Panel">Solar Panel</option>
                <option value="Inverter">Inverter</option>
                <option value="IoT Gateway">IoT Gateway</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Unique Serial Number (Duplicate Guard)</label>
              <input value={newSerial} onChange={(e) => setNewSerial(e.target.value)} placeholder="e.g., WAA545-26-0991" className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white" />
            </div>
            <button
              onClick={() => {
                const check = validateDuplicateAssetSerial(state.assets, newSerial);
                if (!check.valid) return onNotify(check.message, 'err');
                const tag = `AST-${selectedSchool.district.slice(0, 3).toUpperCase()}-${String(state.assets.length + 1).padStart(3, '0')}`;
                onAddAsset(tag, newCat, 'Waaree / ENIL', 'Std-2026', newSerial.trim().toUpperCase());
                setNewSerial('');
                onNotify(`Mapped ${tag} (${newSerial.trim().toUpperCase()}) cleanly.`);
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
            >
              Register Asset
            </button>
          </div>

          <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Asset Tag</th>
                  <th className="p-3">Category / Model</th>
                  <th className="p-3">Serial Number</th>
                  <th className="p-3">Warranty</th>
                  <th className="p-3">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.assets.map((a) => (
                  <tr key={a.id} className={a.id === activeAsset?.id ? 'bg-emerald-500/10' : 'hover:bg-slate-800/40'}>
                    <td className="p-3 font-mono font-bold text-emerald-300">{a.assetTag}</td>
                    <td className="p-3 text-white">{a.category}<div className="text-[10px] text-slate-400">{a.oem} • {a.model}</div></td>
                    <td className="p-3 font-mono text-slate-200">{a.serialNumber}</td>
                    <td className="p-3 font-mono text-slate-400">{a.warrantyMonths} mo</td>
                    <td className="p-3"><button onClick={() => setQrAssetId(a.id)} className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-[10px] font-semibold text-white">Preview</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white text-slate-900 flex flex-col items-center justify-between gap-3 h-fit">
          <div className="text-center">
            <div className="text-[10px] font-extrabold tracking-widest text-emerald-800 flex items-center justify-center gap-1">
              <QrCode className="w-3.5 h-3.5" /> ENIL ASSET IDENTIFICATION
            </div>
            <div className="text-sm font-bold mt-1">{activeAsset?.assetTag}</div>
            <div className="text-[11px] text-slate-600">{activeAsset?.category} • {activeAsset?.oem}</div>
          </div>
          <svg viewBox="0 0 150 150" className="w-40 h-40">
            {qrMatrix.map((row, y) =>
              row.map((cell, x) =>
                cell ? <rect key={`${x}-${y}`} x={x * 10} y={y * 10} width="10" height="10" fill="#0f172a" /> : null
              )
            )}
          </svg>
          <div className="text-center text-[10px] font-mono text-slate-700">
            <div>SN: {activeAsset?.serialNumber}</div>
            <div>{activeAsset?.schoolId} • {activeAsset?.building}</div>
          </div>
          <button onClick={() => window.print()} className="w-full px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5">
            <Printer className="w-3.5 h-3.5" /> Print Asset Label
          </button>
        </div>
      </div>
    );
  }

  // materials view
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Boxes className="w-4 h-4 text-emerald-400" />
            <span>BOM vs Actual Material Consumption — {selectedSchool.boqRef}</span>
          </h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Material</th>
              <th className="p-3">BOM</th>
              <th className="p-3">Issued</th>
              <th className="p-3">Consumed</th>
              <th className="p-3">Returned</th>
              <th className="p-3">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {selectedSchool.materials.map((m) => {
              const variance = m.consumedQty - m.bomQty;
              return (
                <tr key={m.id}>
                  <td className="p-3"><div className="font-semibold text-white">{m.name}</div><div className="font-mono text-[10px] text-slate-400">{m.code} • {m.warehouseRef}</div></td>
                  <td className="p-3 font-mono">{m.bomQty} {m.uom}</td>
                  <td className="p-3 font-mono">{m.issuedQty} {m.uom}</td>
                  <td className="p-3 font-mono text-cyan-300 font-bold">{m.consumedQty} {m.uom}</td>
                  <td className="p-3 font-mono text-slate-400">{m.returnedUnusedQty} {m.uom}</td>
                  <td className={`p-3 font-mono font-bold ${variance > 0 ? 'text-amber-300' : variance < 0 ? 'text-slate-400' : 'text-emerald-300'}`}>
                    {variance > 0 ? `+${variance} excess` : variance === 0 ? 'Exact' : `${variance}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-end gap-2.5">
        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Material Code</label>
          <input value={reqCode} onChange={(e) => setReqCode(e.target.value)} className="px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white" />
        </div>
        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Qty</label>
          <input type="number" value={reqQty} onChange={(e) => setReqQty(Number(e.target.value))} className="w-24 px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white" />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Additional Material Reason</label>
          <input value={reqReason} onChange={(e) => setReqReason(e.target.value)} placeholder="e.g., Extra parapet routing" className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white" />
        </div>
        <button
          onClick={() => {
            if (!reqReason.trim() || reqQty <= 0) return onNotify('Enter valid quantity and reason.', 'err');
            onAddMaterialRequest(reqCode, reqCode, reqQty, 'MTR', reqReason.trim());
            setReqReason('');
            onNotify('Additional material request submitted to Warehouse.');
          }}
          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
        >
          Request Material
        </button>
      </div>
    </div>
  );
};
