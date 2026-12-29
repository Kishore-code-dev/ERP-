import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  CheckSquare,
  Compass,
  Cpu,
  FileSignature,
  Lock,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  Sun,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  BuildingRecord,
  NetworkStatus,
  RoofType,
  SurveyMgmtState,
  SurveyRecord,
} from '../types';
import {
  computeSurveyCompletion,
  evaluateProposedCapacity,
  haversineDistanceMeters,
  validateSurveySubmission,
} from '../logic';

interface Props {
  state: SurveyMgmtState;
  selectedSurveyId: string;
  onSelectSurvey: (id: string) => void;
  initialTab?: string;
  onUpdateSurvey: (id: string, updater: (s: SurveyRecord) => SurveyRecord) => void;
  onToggleOffline: () => void;
  onSyncAll: () => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

const TABS = [
  { id: 'gps', label: 'GPS Check-in / Out', icon: Navigation },
  { id: 'school', label: 'School Verification', icon: MapPin },
  { id: 'infra', label: 'Infrastructure & Buildings', icon: Building2 },
  { id: 'rooftop', label: 'Rooftop & Area', icon: Sun },
  { id: 'solar', label: 'Orientation & Shading', icon: Compass },
  { id: 'capacity', label: 'Capacity (Placeholder)', icon: Zap },
  { id: 'electrical', label: 'Electrical Infra', icon: Zap },
  { id: 'equipment', label: 'Equip. & Cable Routes', icon: Cpu },
  { id: 'earthing', label: 'Earthing, Civil & IoT', icon: Wifi },
  { id: 'evidence', label: 'Geo-tagged Evidence', icon: Camera },
  { id: 'ack', label: 'School Ack', icon: FileSignature },
  { id: 'checklist', label: 'Digital Checklist', icon: CheckSquare },
] as const;

export const FieldSurveyWorkspaceView: React.FC<Props> = ({
  state,
  selectedSurveyId,
  onSelectSurvey,
  initialTab = 'gps',
  onUpdateSurvey,
  onToggleOffline,
  onSyncAll,
  onNotify,
}) => {
  const [tab, setTab] = useState<string>(initialTab);
  const [simLat, setSimLat] = useState<string>('');
  const [simLng, setSimLng] = useState<string>('');
  const [newBldgName, setNewBldgName] = useState('');
  const [newEvidenceName, setNewEvidenceName] = useState('');
  const [newEvidenceCat, setNewEvidenceCat] = useState<'Rooftop' | 'School Exterior' | 'Electrical Panel' | 'Energy Meter' | 'Cable Route'>('Rooftop');

  const survey = state.surveys.find((s) => s.id === selectedSurveyId) || state.surveys[0];
  if (!survey) return null;

  const comp = computeSurveyCompletion(survey);
  const capCalc = evaluateProposedCapacity(survey.rooftop.usableAreaSqm, state.capacityRule);
  const isLocked = survey.locked;

  const handleGpsCheckIn = (simulateMismatch: boolean) => {
    const lat = simulateMismatch ? survey.registeredLat + 0.004 : Number(simLat) || survey.registeredLat + 0.0002;
    const lng = simulateMismatch ? survey.registeredLng + 0.003 : Number(simLng) || survey.registeredLng + 0.0001;
    const dist = haversineDistanceMeters(survey.registeredLat, survey.registeredLng, lat, lng);
    const mismatch = dist > 150;
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onUpdateSurvey(survey.id, (s) => ({
      ...s,
      status: s.status === 'Scheduled' || s.status === 'Planned' ? 'In Progress' : s.status,
      syncStatus: state.offlineMode ? 'Saved Locally' : 'Synchronized',
      offlineSavedAt: state.offlineMode ? stamp : s.offlineSavedAt,
      gpsCheck: {
        ...s.gpsCheck,
        checkInAt: stamp,
        recordedLat: lat,
        recordedLng: lng,
        distanceMeters: dist,
        state: 'In Progress',
        mismatchFlag: mismatch,
        verificationStatus: mismatch ? 'Mismatched' : 'Verified',
        remarks: mismatch ? `Flagged: ${dist}m from registered school pin.` : `Verified within 150m (${dist}m).`,
        history: [{ id: `gh-${Date.now()}`, time: stamp, event: mismatch ? 'Check-In (Mismatch Flagged)' : 'Check-In (Verified)', coords: `${lat.toFixed(4)}, ${lng.toFixed(4)}` }, ...s.gpsCheck.history],
      },
    }));
    onNotify(mismatch ? `GPS mismatch flagged (${dist}m away)` : `Check-in verified (${dist}m)`, mismatch ? 'err' : 'ok');
  };

  const handleGpsCheckOut = () => {
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onUpdateSurvey(survey.id, (s) => ({
      ...s,
      gpsCheck: {
        ...s.gpsCheck,
        checkOutAt: stamp,
        state: 'Checked Out',
        history: [{ id: `gh-${Date.now()}`, time: stamp, event: 'Check-Out', coords: `${(s.gpsCheck.recordedLat || s.registeredLat).toFixed(4)}, ${(s.gpsCheck.recordedLng || s.registeredLng).toFixed(4)}` }, ...s.gpsCheck.history],
      },
    }));
    onNotify('Site check-out recorded.');
  };

  const handleAddBuilding = () => {
    if (!newBldgName.trim() || isLocked) return;
    const b: BuildingRecord = {
      id: `b-${Date.now()}`,
      name: newBldgName.trim(),
      buildingType: 'Classroom',
      material: 'RCC',
      floors: 2,
      heightMeters: 7.4,
      roofAccess: 'Permanent Staircase',
      structuralCondition: 'Good',
      visibleDamage: 'None',
      totalRoofSqm: 260,
      usableRoofSqm: 200,
      obstructedSqm: 60,
      lengthM: 20,
      widthM: 13,
    };
    onUpdateSurvey(survey.id, (s) => ({
      ...s,
      buildings: [...s.buildings, b],
      infrastructure: { ...s.infrastructure, buildingCount: s.buildings.length + 1 },
    }));
    setNewBldgName('');
    onNotify('Building record added.');
  };

  const handleSubmit = () => {
    const check = validateSurveySubmission(survey);
    if (!check.valid) {
      onNotify(check.reasons[0], 'err');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onUpdateSurvey(survey.id, (s) => ({
      ...s,
      status: 'Under Verification',
      locked: true,
      syncStatus: state.offlineMode ? 'Pending Sync' : 'Synchronized',
      lastSyncedAt: state.offlineMode ? s.lastSyncedAt : stamp,
      approvalTrail: [
        { stage: 'Survey Engineer Submission', role: 'Survey Engineer', actor: state.engineers.find((e) => e.id === s.assignedEngineerId)?.name || 'Survey Engineer', status: 'Approved', timestamp: stamp, remarks: 'Submitted for supervisor verification.' },
        { stage: 'Supervisor Verification', role: 'District Manager', actor: 'Pending Review', status: 'Pending', remarks: '' },
        { stage: 'Design Engineer / Technical Review', role: 'Design Engineer', actor: 'Pending Review', status: 'Pending', remarks: '' },
        { stage: 'Authorised Technical Approval', role: 'Project Manager', actor: 'Pending Review', status: 'Pending', remarks: '' },
      ],
    }));
    onNotify(`Survey ${survey.refNo} submitted & locked for verification.`);
  };

  return (
    <div className="space-y-4">
      {/* Top Selector + Offline Bar */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={survey.id}
            onChange={(e) => onSelectSurvey(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-white max-w-xs"
          >
            {state.surveys.map((s) => (
              <option key={s.id} value={s.id}>
                {s.refNo} — {s.schoolName}
              </option>
            ))}
          </select>
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[11px] font-bold">
            {comp.percent}% Complete
          </span>
          {isLocked && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">
              <Lock className="w-3 h-3" /> Locked (Submitted)
            </span>
          )}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
            survey.syncStatus === 'Synchronized' ? 'bg-emerald-500/15 text-emerald-300' : survey.syncStatus === 'Conflict' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
          }`}>
            {state.offlineMode ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
            {survey.syncStatus}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleOffline}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
              state.offlineMode ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {state.offlineMode ? 'Simulated Offline: ON' : 'Go Offline (Sim)'}
          </button>
          <button onClick={onSyncAll} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Sync Queue
          </button>
          <button
            disabled={isLocked}
            onClick={handleSubmit}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Send className="w-3.5 h-3.5" /> Submit Survey
          </button>
        </div>
      </div>

      {/* Main Split: Stepper + Form Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 space-y-1 h-fit">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                  active ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
          {comp.missingFields.length > 0 && (
            <div className="mt-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[10px] text-rose-300 space-y-1">
              <div className="font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Pending Mandatory ({comp.missingFields.length})</div>
              <div className="text-rose-200/80 leading-snug">{comp.missingFields.slice(0, 4).join(', ')}</div>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          {tab === 'gps' && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white">GPS-based Site Check-in & Check-out (Simulated)</h4>
                  <p className="text-slate-400 text-[11px]">Registered pin: <span className="font-mono text-white">{survey.registeredLat}, {survey.registeredLng}</span> • Geofence threshold: 150m</p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  survey.gpsCheck.mismatchFlag ? 'bg-rose-500/15 text-rose-300' : survey.gpsCheck.state === 'Not Started' ? 'bg-slate-800 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'
                }`}>{survey.gpsCheck.state} • {survey.gpsCheck.verificationStatus}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={simLat} onChange={(e) => setSimLat(e.target.value)} placeholder={`Recorded Lat (default ~${survey.registeredLat})`} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
                <input value={simLng} onChange={(e) => setSimLng(e.target.value)} placeholder={`Recorded Lng (default ~${survey.registeredLng})`} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div className="flex flex-wrap gap-2">
                <button disabled={isLocked} onClick={() => handleGpsCheckIn(false)} className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold">
                  Simulate Verified Check-in
                </button>
                <button disabled={isLocked} onClick={() => handleGpsCheckIn(true)} className="px-3.5 py-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 font-bold">
                  Simulate Location Mismatch (&gt;150m)
                </button>
                <button disabled={isLocked || !survey.gpsCheck.checkInAt} onClick={handleGpsCheckOut} className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-semibold">
                  Check-out
                </button>
              </div>
              {survey.gpsCheck.distanceMeters !== undefined && (
                <div className={`p-3 rounded-lg border ${survey.gpsCheck.mismatchFlag ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'}`}>
                  Distance from registered school coordinates: <strong className="font-mono">{survey.gpsCheck.distanceMeters} m</strong> — {survey.gpsCheck.remarks}
                </div>
              )}
              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400">Verification History</div>
                {survey.gpsCheck.history.length === 0 && <div className="text-slate-500 italic">No check-in events recorded yet.</div>}
                {survey.gpsCheck.history.map((h) => (
                  <div key={h.id} className="flex justify-between p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[11px]">
                    <span className="text-slate-200">{h.event} ({h.coords})</span>
                    <span className="text-slate-400">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'school' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">School Identification & Location Verification</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">School Name</div>
                  <div className="font-semibold text-white mt-0.5">{survey.schoolName}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono">
                  <div className="text-[10px] text-slate-400 uppercase font-sans">ENIL ID / UDISE Code</div>
                  <div className="text-emerald-300 mt-0.5">{survey.schoolId} • {survey.udiseCode}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 sm:col-span-2">
                  <div className="text-[10px] text-slate-400 uppercase">Address & Hierarchy</div>
                  <div className="text-slate-200 mt-0.5">{survey.address} — {survey.district}, {survey.zone}</div>
                </div>
              </div>
              <textarea
                disabled={isLocked}
                rows={3}
                value={survey.gpsCheck.remarks}
                onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, gpsCheck: { ...s.gpsCheck, remarks: e.target.value } }))}
                placeholder="Location correction remarks & verification notes..."
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
              />
            </div>
          )}

          {tab === 'infra' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">School Infrastructure & Building-wise Details</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label className="text-[10px] text-slate-400">Buildings</label><input type="number" disabled={isLocked} value={survey.infrastructure.buildingCount} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, infrastructure: { ...s.infrastructure, buildingCount: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                <div><label className="text-[10px] text-slate-400">Floors</label><input type="number" disabled={isLocked} value={survey.infrastructure.floorCount} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, infrastructure: { ...s.infrastructure, floorCount: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                <div><label className="text-[10px] text-slate-400">Approx Age (yrs)</label><input type="number" disabled={isLocked} value={survey.infrastructure.approxAgeYears} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, infrastructure: { ...s.infrastructure, approxAgeYears: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                <div><label className="text-[10px] text-slate-400">Condition</label><select disabled={isLocked} value={survey.infrastructure.structuralCondition} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, infrastructure: { ...s.infrastructure, structuralCondition: e.target.value as 'Good' | 'Fair' | 'Needs Repair' } }))} className="w-full mt-1 px-2 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"><option>Good</option><option>Fair</option><option>Needs Repair</option></select></div>
              </div>
              <div className="flex gap-2">
                <input disabled={isLocked} value={newBldgName} onChange={(e) => setNewBldgName(e.target.value)} placeholder="Add building (e.g., Library Wing C)" className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white" />
                <button disabled={isLocked} onClick={handleAddBuilding} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 disabled:opacity-40"><Plus className="w-3.5 h-3.5" /> Add</button>
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                    <tr><th className="p-2.5">Building</th><th className="p-2.5">Material</th><th className="p-2.5">Floors / H</th><th className="p-2.5">Access</th><th className="p-2.5">Usable Roof</th><th className="p-2.5">Condition</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {survey.buildings.length === 0 && <tr><td colSpan={6} className="p-3 text-slate-500 italic">No buildings recorded yet.</td></tr>}
                    {survey.buildings.map((b) => (
                      <tr key={b.id}>
                        <td className="p-2.5 font-semibold text-white">{b.name}</td>
                        <td className="p-2.5 text-slate-300">{b.material}</td>
                        <td className="p-2.5 font-mono text-slate-300">{b.floors}F / {b.heightMeters}m</td>
                        <td className="p-2.5 text-slate-300">{b.roofAccess}</td>
                        <td className="p-2.5 font-mono text-emerald-300">{b.usableRoofSqm} sq.m</td>
                        <td className="p-2.5 text-slate-300">{b.structuralCondition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'rooftop' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Rooftop Type, Condition & Available Area</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Rooftop Type</label>
                  <select disabled={isLocked} value={survey.rooftop.type} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, type: e.target.value as RoofType } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white">
                    {(['RCC', 'Metal Sheet', 'Tiled', 'Asbestos', 'Other'] as RoofType[]).map((rt) => <option key={rt}>{rt}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Total Area (sq.m)</label>
                  <input type="number" disabled={isLocked} value={survey.rooftop.totalAreaSqm} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, totalAreaSqm: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Usable Area (sq.m)</label>
                  <input type="number" disabled={isLocked} value={survey.rooftop.usableAreaSqm} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, usableAreaSqm: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Suitability</label>
                  <select disabled={isLocked} value={survey.rooftop.suitability} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, suitability: e.target.value as 'Suitable' | 'Conditional' | 'Not Suitable' } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"><option>Suitable</option><option>Conditional</option><option>Not Suitable</option></select>
                </div>
              </div>
              <textarea disabled={isLocked} rows={3} value={survey.rooftop.riskRemarks} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, riskRemarks: e.target.value } }))} placeholder="Technical remarks, seepage observations, and risk notes..." className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
            </div>
          )}

          {tab === 'solar' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white">Orientation, Tilt & Shading Assessment</h4>
                <div><label className="text-[10px] text-slate-400">Rooftop Orientation</label><input disabled={isLocked} value={survey.rooftop.orientation} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, orientation: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="text-[10px] text-slate-400">Tilt Angle (°)</label><input type="number" disabled={isLocked} value={survey.rooftop.tiltDeg} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, tiltDeg: Number(e.target.value) } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                  <div><label className="text-[10px] text-slate-400">Shading Level</label><select disabled={isLocked} value={survey.rooftop.shadingLevel} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, shadingLevel: e.target.value as 'None' | 'Low' | 'Moderate' | 'Severe' } }))} className="w-full mt-1 px-2 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"><option>None</option><option>Low</option><option>Moderate</option><option>Severe</option></select></div>
                </div>
                <textarea disabled={isLocked} rows={2} value={survey.rooftop.shadingObstructions} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, rooftop: { ...s.rooftop, shadingObstructions: e.target.value } }))} placeholder="Nearby buildings, trees, water tanks..." className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center">
                <svg viewBox="0 0 180 180" className="w-40 h-40">
                  <circle cx="90" cy="90" r="72" fill="#0f0c0a" stroke="#3a3027" strokeWidth="2" />
                  <text x="90" y="30" textAnchor="middle" fill="#b5a89c" fontSize="11">N</text>
                  <text x="90" y="158" textAnchor="middle" fill="#8ec5e8" fontSize="12" fontWeight="bold">S (Optimal)</text>
                  <text x="26" y="94" textAnchor="middle" fill="#b5a89c" fontSize="11">W</text>
                  <text x="154" y="94" textAnchor="middle" fill="#b5a89c" fontSize="11">E</text>
                  <rect x="62" y="72" width="56" height="36" rx="4" fill="#8ec5e8" fillOpacity="0.25" stroke="#8ec5e8" strokeWidth="2" />
                  <line x1="90" y1="90" x2="90" y2="142" stroke="#f6d48f" strokeWidth="2.5" markerEnd="url(#arr)" />
                </svg>
                <div className="text-[11px] text-slate-300 mt-1 font-mono">Tilt: {survey.rooftop.tiltDeg}° • Shading: {survey.rooftop.shadingLevel}</div>
              </div>
            </div>
          )}

          {tab === 'capacity' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Configurable Placeholder Rule Active:</strong> {state.capacityRule.note}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Placeholder Calculated</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{capCalc.calculatedKw} kWp</div>
                  <div className="text-[10px] text-slate-400 mt-1">{capCalc.note}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Recommended Capacity</div>
                  <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">{survey.capacity.recommendedKw} kWp</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Technically Feasible</div>
                  <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{survey.capacity.technicallyFeasibleKw} kWp</div>
                  <div className="text-[10px] text-slate-400 mt-1">Status: {survey.capacity.approvalStatus}</div>
                </div>
              </div>
            </div>
          )}

          {tab === 'electrical' && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white">Existing Electrical Infrastructure</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><label className="text-[10px] text-slate-400">Supply Type</label><select disabled={isLocked} value={survey.electrical.supplyType} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, electrical: { ...s.electrical, supplyType: e.target.value as '3-Phase LT' | '1-Phase LT' | 'HT' } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"><option>3-Phase LT</option><option>1-Phase LT</option><option>HT</option></select></div>
                <div><label className="text-[10px] text-slate-400">Sanctioned Load (kW)</label><input type="number" disabled={isLocked} value={survey.electrical.sanctionedLoadKw} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, electrical: { ...s.electrical, sanctionedLoadKw: Number(e.target.value) } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                <div><label className="text-[10px] text-slate-400">Energy Meter No.</label><input disabled={isLocked} value={survey.electrical.meterNo} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, electrical: { ...s.electrical, meterNo: e.target.value } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
              </div>
              <textarea disabled={isLocked} rows={2} value={survey.electrical.remarks} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, electrical: { ...s.electrical, remarks: e.target.value } }))} placeholder="MDB condition, protection devices & observations..." className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white" />
            </div>
          )}

          {tab === 'equipment' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Proposed Equipment Locations & AC/DC Cable Routes</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="text-[10px] text-slate-400">Inverter Location</label><input disabled={isLocked} value={survey.equipmentLocations.inverterLoc} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, equipmentLocations: { ...s.equipmentLocations, inverterLoc: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div><label className="text-[10px] text-slate-400">ACDB / DCDB Location</label><input disabled={isLocked} value={survey.equipmentLocations.acdbLoc} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, equipmentLocations: { ...s.equipmentLocations, acdbLoc: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div><label className="text-[10px] text-slate-400">AC Cable Length (m)</label><input type="number" disabled={isLocked} value={survey.cableRoutes.acLengthM} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, cableRoutes: { ...s.cableRoutes, acLengthM: Number(e.target.value) } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
                <div><label className="text-[10px] text-slate-400">DC Cable Length (m)</label><input type="number" disabled={isLocked} value={survey.cableRoutes.dcLengthM} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, cableRoutes: { ...s.cableRoutes, dcLengthM: Number(e.target.value) } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] flex justify-between">
                <span>Est. AC Cable: <strong className="text-cyan-300">{survey.cableRoutes.acLengthM} m</strong></span>
                <span>Est. DC Cable: <strong className="text-amber-300">{survey.cableRoutes.dcLengthM} m</strong></span>
              </div>
            </div>
          )}

          {tab === 'earthing' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Earthing, Lightning Protection, Civil & IoT Connectivity</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="text-[10px] text-slate-400">Additional Earthing Requirement</label><input disabled={isLocked} value={survey.earthingCivil.additionalEarthingReq} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, earthingCivil: { ...s.earthingCivil, additionalEarthingReq: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div><label className="text-[10px] text-slate-400">Lightning Protection</label><input disabled={isLocked} value={survey.earthingCivil.lightningProtectionReq} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, earthingCivil: { ...s.earthingCivil, lightningProtectionReq: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div><label className="text-[10px] text-slate-400">IoT Network Status</label><select disabled={isLocked} value={survey.iotNetwork.availability} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, iotNetwork: { ...s.iotNetwork, availability: e.target.value as NetworkStatus } }))} className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white"><option>Available</option><option>Weak</option><option>Unavailable</option><option>Not Tested</option></select></div>
                <div><label className="text-[10px] text-slate-400">Signal Strength (dBm)</label><input type="number" disabled={isLocked} value={survey.iotNetwork.signalStrengthDbm} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, iotNetwork: { ...s.iotNetwork, signalStrengthDbm: Number(e.target.value) } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white font-mono" /></div>
              </div>
            </div>
          )}

          {tab === 'evidence' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Geo-tagged Photographs, Videos & Documents</h4>
              <div className="flex flex-wrap gap-2">
                <select value={newEvidenceCat} onChange={(e) => setNewEvidenceCat(e.target.value as typeof newEvidenceCat)} className="px-2.5 py-1.5 rounded bg-slate-800 border border-slate-700 text-white">
                  <option>Rooftop</option><option>School Exterior</option><option>Electrical Panel</option><option>Energy Meter</option><option>Cable Route</option>
                </select>
                <input disabled={isLocked} value={newEvidenceName} onChange={(e) => setNewEvidenceName(e.target.value)} placeholder="File name (e.g., meter_closeup.jpg)" className="flex-1 min-w-[180px] px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" />
                <button
                  disabled={isLocked || !newEvidenceName.trim()}
                  onClick={() => {
                    onUpdateSurvey(survey.id, (s) => ({
                      ...s,
                      evidence: [...s.evidence, { id: `ev-${Date.now()}`, category: newEvidenceCat, fileName: newEvidenceName.trim(), mediaType: 'Photo', lat: s.registeredLat, lng: s.registeredLng, capturedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), uploadStatus: state.offlineMode ? 'Pending' : 'Uploaded', verificationStatus: 'Pending' }],
                    }));
                    setNewEvidenceName('');
                    onNotify('Geo-tagged evidence attached.');
                  }}
                  className="px-3 py-1.5 rounded bg-emerald-600 text-white font-bold disabled:opacity-40"
                >
                  Attach Evidence
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {survey.evidence.length === 0 && <div className="text-slate-500 italic">No evidence uploaded yet.</div>}
                {survey.evidence.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{ev.fileName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{ev.category} • {ev.lat.toFixed(4)}, {ev.lng.toFixed(4)}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-emerald-300 shrink-0">{ev.verificationStatus}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'ack' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-200 text-[11px]">
                <strong>Notice:</strong> School representative acknowledgment confirms participation in the site survey only; it does not constitute technical approval or government acceptance.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="text-[10px] text-slate-400">Representative Name</label><input disabled={isLocked} value={survey.representative.name} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, representative: { ...s.representative, name: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
                <div><label className="text-[10px] text-slate-400">Designation</label><input disabled={isLocked} value={survey.representative.designation} onChange={(e) => onUpdateSurvey(survey.id, (s) => ({ ...s, representative: { ...s.representative, designation: e.target.value } }))} className="w-full mt-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white" /></div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={isLocked}
                  onClick={() => {
                    onUpdateSurvey(survey.id, (s) => ({
                      ...s,
                      representative: { ...s.representative, status: 'Acknowledged', acknowledgedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), signatureLabel: `${s.representative.name || 'Representative'} (Digital Ack)` },
                    }));
                    onNotify('Participation acknowledgment captured.');
                  }}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold"
                >
                  Capture Digital Acknowledgment
                </button>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 font-semibold">{survey.representative.status}</span>
              </div>
            </div>
          )}

          {tab === 'checklist' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">Digital Survey Checklist</h4>
                <span className="text-[11px] font-mono text-amber-300">{comp.incompleteMandatoryChecklist} mandatory pending</span>
              </div>
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {survey.checklist.map((cl) => (
                  <div key={cl.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase text-emerald-400">
                        {cl.category} {cl.mandatory && <span className="text-rose-400">*</span>}
                      </div>
                      <div className="text-slate-200">{cl.prompt}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        disabled={isLocked}
                        onClick={() => onUpdateSurvey(survey.id, (s) => ({
                          ...s,
                          checklist: s.checklist.map((c) => (c.id === cl.id ? { ...c, status: 'Completed', value: 'Verified' } : c)),
                        }))}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold inline-flex items-center gap-1 ${
                          cl.status === 'Completed' ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-300 hover:bg-emerald-600/20'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" /> {cl.status === 'Completed' ? 'Done' : 'Complete'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
