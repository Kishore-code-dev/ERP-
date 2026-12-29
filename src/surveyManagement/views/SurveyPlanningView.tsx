import React, { useState } from 'react';
import { AlertTriangle, Calendar, CheckSquare, Plus, Search, Square } from 'lucide-react';
import { SurveyMgmtState, SurveyPriority, SurveyRecord } from '../types';
import {
  DEFAULT_CAPACITY_RULE,
  ENIL_ZONES,
  ZONE_DISTRICTS,
  buildStandardChecklist,
  computeSurveyCompletion,
} from '../logic';

interface Props {
  state: SurveyMgmtState;
  onAddSurvey: (record: SurveyRecord) => void;
  onBulkSchedule: (ids: string[], date: string, teamId: string) => void;
  onOpenSurvey: (surveyId: string) => void;
}

export const SurveyPlanningView: React.FC<Props> = ({ state, onAddSurvey, onBulkSchedule, onOpenSurvey }) => {
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDate, setBulkDate] = useState('2027-01-04');
  const [bulkTeam, setBulkTeam] = useState(state.teams[0]?.id || '');
  const [showCreate, setShowCreate] = useState(false);

  const [schoolName, setSchoolName] = useState('');
  const [udiseCode, setUdiseCode] = useState('');
  const [zone, setZone] = useState<string>(ENIL_ZONES[0]);
  const [district, setDistrict] = useState<string>(ZONE_DISTRICTS[ENIL_ZONES[0]][0]);
  const [priority, setPriority] = useState<SurveyPriority>('High');
  const [dueDate, setDueDate] = useState('2027-01-06');

  const filtered = state.surveys.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      s.schoolName.toLowerCase().includes(q) ||
      s.udiseCode.includes(q) ||
      s.refNo.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q);
    const matchZ = zoneFilter === 'ALL' || s.zone === zoneFilter;
    const matchD = districtFilter === 'ALL' || s.district === districtFilter;
    return matchQ && matchZ && matchD;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim() || !udiseCode.trim()) return;
    const seq = String(state.surveys.length + 1).padStart(3, '0');
    const duplicate = state.surveys.some((s) => s.udiseCode === udiseCode.trim());
    const rec: SurveyRecord = {
      id: `srv-${Date.now()}`,
      refNo: `SRV-ENIL-2026-${seq}`,
      schoolId: `SCH-NEW-${seq}`,
      schoolName: schoolName.trim(),
      udiseCode: udiseCode.trim(),
      schoolCategory: 'Higher Secondary',
      address: `${district} District, ${zone}`,
      zone,
      district,
      registeredLat: 13.05,
      registeredLng: 80.22,
      existingSolarKw: 0,
      isDuplicateFlag: duplicate,
      priority,
      status: 'Planned',
      scheduledDate: dueDate,
      expectedCompletionDate: dueDate,
      assignedTeamId: state.teams.find((t) => t.zone === zone)?.id || state.teams[0].id,
      assignedEngineerId: state.engineers.find((en) => en.zone === zone)?.id || state.engineers[0].id,
      syncStatus: 'Saved Locally',
      locked: false,
      version: 'v0.1',
      gpsCheck: { state: 'Not Started', mismatchFlag: false, verificationStatus: 'Pending', remarks: '', history: [] },
      representative: { name: '', designation: 'Headmaster', phone: '', status: 'Pending', remarks: '' },
      infrastructure: { buildingCount: 0, floorCount: 0, constructionType: 'RCC', approxAgeYears: 0, structuralCondition: 'Good', electricityAvailable: true, existingEquipment: '', accessibility: '', constraints: '' },
      buildings: [],
      rooftop: { type: 'RCC', surfaceCondition: '', structuralObservations: '', visibleDamage: '', suitability: 'Conditional', totalAreaSqm: 0, usableAreaSqm: 0, obstructedAreaSqm: 0, lengthM: 0, widthM: 0, orientation: 'South', proposedPanelOrientation: 'South', tiltDeg: 12, shadingLevel: 'None', shadingObstructions: '', riskRemarks: '' },
      capacity: { ruleId: DEFAULT_CAPACITY_RULE.id, calculatedKw: 0, recommendedKw: 0, technicallyFeasibleKw: 0, approvalStatus: 'Draft', notes: '' },
      electrical: { ebAvailable: true, supplyType: '3-Phase LT', sanctionedLoadKw: 0, connectedLoadKw: 0, meterNo: '', meterType: 'Digital', panelCondition: '', mdbCondition: '', existingProtection: '', remarks: '' },
      equipmentLocations: { inverterLoc: '', acdbLoc: '', dcdbLoc: '', monitoringLoc: '', iotGatewayLoc: '', safetyNotes: '' },
      cableRoutes: { acRouteDesc: '', acLengthM: 0, dcRouteDesc: '', dcLengthM: 0, routeType: '', obstacles: '' },
      earthingCivil: { existingEarthing: '', additionalEarthingReq: '', lightningProtectionReq: '', civilFoundationReq: '', mountingSupportReq: '', remarks: '' },
      iotNetwork: { gatewayLocation: '', operators: [], signalStrengthDbm: 0, availability: 'Not Tested', remarks: '' },
      checklist: buildStandardChecklist(false),
      evidence: [],
      bomStatus: 'Draft',
      bomLines: [],
      drawings: [],
      docVersions: [],
      approvalTrail: [],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onAddSurvey(rec);
    setSchoolName('');
    setUdiseCode('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">School-wise Survey Planning</h3>
          <p className="text-xs text-slate-400">
            Select schools across zones & districts, flag duplicates/previous surveys, and schedule individually or in bulk.
          </p>
        </div>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="shrink-0 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Create Survey Plan
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          <input required value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="School Name" className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <input required value={udiseCode} onChange={(e) => setUdiseCode(e.target.value)} placeholder="UDISE Code" className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
          <select value={zone} onChange={(e) => { setZone(e.target.value); setDistrict(ZONE_DISTRICTS[e.target.value][0]); }} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {ENIL_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {(ZONE_DISTRICTS[zone] || []).map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as SurveyPriority)} className="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
            Save Plan
          </button>
        </form>
      )}

      {/* Filter & Bulk Action Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search school, UDISE, ref or district..." className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white" />
        </div>
        <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white">
          <option value="ALL">All 4 Zones</option>
          {ENIL_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
        <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white">
          <option value="ALL">All Districts</option>
          {Array.from(new Set(state.surveys.map((s) => s.district))).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {selectedIds.length > 0 && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-emerald-300">{selectedIds.length} school(s) selected for bulk scheduling</span>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={bulkDate} onChange={(e) => setBulkDate(e.target.value)} className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white" />
            <select value={bulkTeam} onChange={(e) => setBulkTeam(e.target.value)} className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-white">
              {state.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button
              onClick={() => { onBulkSchedule(selectedIds, bulkDate, bulkTeam); setSelectedIds([]); }}
              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5" /> Schedule Selected
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3 w-8">Sel</th>
              <th className="p-3">School / UDISE</th>
              <th className="p-3">Zone / District</th>
              <th className="p-3">Flags</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Schedule</th>
              <th className="p-3">Progress</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((s) => {
              const comp = computeSurveyCompletion(s);
              const checked = selectedIds.includes(s.id);
              return (
                <tr key={s.id} className="hover:bg-slate-800/40">
                  <td className="p-3">
                    <button onClick={() => toggleSelect(s.id)} className="text-emerald-400">
                      {checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-500" />}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-white">{s.schoolName}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {s.refNo} • UDISE: {s.udiseCode} • {s.registeredLat.toFixed(4)}, {s.registeredLng.toFixed(4)}
                    </div>
                  </td>
                  <td className="p-3 text-slate-300">
                    <div>{s.district}</div>
                    <div className="text-[10px] text-slate-500">{s.zone.split(' ')[0]}</div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {s.isDuplicateFlag && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> Duplicate
                        </span>
                      )}
                      {s.previousSurveyRef && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[10px] font-bold">
                          Prev: {s.previousSurveyRef.slice(-3)}
                        </span>
                      )}
                      {s.existingSolarKw > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">
                          {s.existingSolarKw}kW Exist
                        </span>
                      )}
                      {!s.isDuplicateFlag && !s.previousSurveyRef && s.existingSolarKw === 0 && (
                        <span className="text-[10px] text-slate-500">Clean</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.priority === 'Critical' ? 'bg-rose-500/15 text-rose-300' : s.priority === 'High' ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-700 text-slate-300'
                    }`}>{s.priority}</span>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">{s.scheduledDate}</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-300">{comp.percent}%</td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-200">{s.status}</span>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => onOpenSurvey(s.id)} className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                      Open
                    </button>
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
