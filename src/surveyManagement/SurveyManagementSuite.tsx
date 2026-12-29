import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Compass,
  RefreshCw,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { SurveyMgmtState, SurveyRecord, SurveyRolePerspective, SurveySectionView } from './types';
import { loadSurveyState, saveSurveyState } from './logic';
import { SurveyDashboardView } from './views/SurveyDashboardView';
import { SurveyPlanningView } from './views/SurveyPlanningView';
import { SurveySchedulingView } from './views/SurveySchedulingView';
import { SurveyTeamsView } from './views/SurveyTeamsView';
import { FieldSurveyWorkspaceView } from './views/FieldSurveyWorkspaceView';
import { SurveyTechnicalDocsView } from './views/SurveyTechnicalDocsView';
import { SurveyWorkflowView } from './views/SurveyWorkflowView';
import { SurveyReportsView } from './views/SurveyReportsView';

interface Props {
  initialView?: SurveySectionView;
}

const SUBNAV: Array<{ id: SurveySectionView; label: string; group: string }> = [
  { id: 'dashboard', label: 'Dashboard', group: 'PLANNING' },
  { id: 'planning', label: 'School-wise Planning', group: 'PLANNING' },
  { id: 'scheduling', label: 'Schedule & Map', group: 'PLANNING' },
  { id: 'teams', label: 'Teams & Engineers', group: 'PLANNING' },
  { id: 'targets', label: 'Daily Targets', group: 'PLANNING' },
  { id: 'field-survey', label: 'Field Survey & GPS', group: 'FIELD' },
  { id: 'offline-sync', label: 'Offline & Sync Queue', group: 'FIELD' },
  { id: 'forms', label: 'Configurable Forms', group: 'TECH' },
  { id: 'bom-drawings', label: 'Site BOM & Drawings', group: 'TECH' },
  { id: 'doc-versions', label: 'Doc Versions', group: 'TECH' },
  { id: 'submissions', label: 'Submissions', group: 'WORKFLOW' },
  { id: 'verification', label: 'Supervisor Verify', group: 'WORKFLOW' },
  { id: 'approvals', label: 'Technical Approval', group: 'WORKFLOW' },
  { id: 'corrections', label: 'Corrections', group: 'WORKFLOW' },
  { id: 'resurveys', label: 'Resurveys', group: 'WORKFLOW' },
  { id: 'delays', label: 'Delay Tracking', group: 'WORKFLOW' },
  { id: 'reports-pdf', label: 'PDF Reports', group: 'REPORTS' },
  { id: 'certificates', label: 'Certificates', group: 'REPORTS' },
  { id: 'productivity', label: 'Productivity', group: 'REPORTS' },
  { id: 'mis', label: 'Zone/District MIS', group: 'REPORTS' },
];

export const SurveyManagementSuite: React.FC<Props> = ({ initialView = 'dashboard' }) => {
  const [state, setState] = useState<SurveyMgmtState>(() => loadSurveyState());
  const [view, setView] = useState<SurveySectionView>(initialView);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>(state.surveys[0]?.id || 'srv-1');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    saveSurveyState(state);
  }, [state]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 3200);
  };

  const updateSurvey = (id: string, updater: (s: SurveyRecord) => SurveyRecord) => {
    setState((prev) => ({
      ...prev,
      surveys: prev.surveys.map((s) => (s.id === id ? updater(s) : s)),
    }));
  };

  const handleSyncAll = () => {
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      offlineMode: false,
      lastGlobalSyncAt: stamp,
      surveys: prev.surveys.map((s) =>
        s.syncStatus === 'Conflict' ? s : { ...s, syncStatus: 'Synchronized', lastSyncedAt: stamp }
      ),
    }));
    notify('Simulated sync complete. Unresolved GPS conflicts held for review.');
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-400" />
            <span>School Survey Planning & Site Survey Management</span>
          </h2>
          <p className="text-xs text-slate-400">
            End-to-end solar site survey planning, GPS check-in/out, configurable forms, BOM, SLD drawings, approval workflows, certificates & MIS.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Survey Role Perspective"
            value={state.rolePerspective}
            onChange={(e) => setState((prev) => ({ ...prev, rolePerspective: e.target.value as SurveyRolePerspective }))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-semibold text-emerald-300"
          >
            <option>Super Administrator</option>
            <option>Regional Manager</option>
            <option>District Manager</option>
            <option>Project Manager</option>
            <option>Survey Engineer</option>
            <option>Design Engineer</option>
          </select>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
            Simulated UI • Local State
          </span>
        </div>
      </div>

      {/* Quick Module Ribbon */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
        {SUBNAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
              view === item.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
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

      {/* Offline & Sync Queue View */}
      {view === 'offline-sync' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2"><WifiOff className="w-4 h-4 text-amber-400" />Offline Collection & Auto-Sync Queue (Simulated)</h3>
              <p className="text-xs text-slate-400">Last global sync: <span className="font-mono text-white">{state.lastGlobalSyncAt}</span></p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setState((p) => ({ ...p, offlineMode: !p.offlineMode }))} className="px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
                {state.offlineMode ? 'Disable Offline Sim' : 'Simulate Offline Mode'}
              </button>
              <button onClick={handleSyncAll} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> Retry / Sync All
              </button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                <tr><th className="p-3">Ref / School</th><th className="p-3">Sync Status</th><th className="p-3">Offline Saved</th><th className="p-3">Last Synced</th><th className="p-3">Details</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {state.surveys.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3"><div className="font-semibold text-white">{s.schoolName}</div><div className="text-[10px] font-mono text-slate-400">{s.refNo}</div></td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.syncStatus === 'Synchronized' ? 'bg-emerald-500/15 text-emerald-300' : s.syncStatus === 'Conflict' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'
                    }`}>{s.syncStatus}</span></td>
                    <td className="p-3 font-mono text-[11px] text-slate-300">{s.offlineSavedAt || '—'}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-300">{s.lastSyncedAt || '—'}</td>
                    <td className="p-3 text-[11px] text-rose-300">{s.syncError || 'Clean queue'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'dashboard' && (
        <SurveyDashboardView
          state={state}
          onNavigate={(v, sid) => {
            if (sid) setSelectedSurveyId(sid);
            setView(v);
          }}
        />
      )}

      {view === 'planning' && (
        <SurveyPlanningView
          state={state}
          onAddSurvey={(rec) => {
            setState((prev) => ({ ...prev, surveys: [rec, ...prev.surveys] }));
            notify(`Survey plan ${rec.refNo} created${rec.isDuplicateFlag ? ' (duplicate UDISE flagged)' : ''}.`);
          }}
          onBulkSchedule={(ids, date, teamId) => {
            setState((prev) => ({
              ...prev,
              surveys: prev.surveys.map((s) =>
                ids.includes(s.id) ? { ...s, scheduledDate: date, assignedTeamId: teamId, status: 'Scheduled' } : s
              ),
            }));
            notify(`Bulk-scheduled ${ids.length} school(s) for ${date}.`);
          }}
          onOpenSurvey={(sid) => {
            setSelectedSurveyId(sid);
            setView('field-survey');
          }}
        />
      )}

      {view === 'scheduling' && (
        <SurveySchedulingView
          state={state}
          onUpdateSurveyStatus={(id, patch, note) => {
            updateSurvey(id, (s) => ({ ...s, ...patch }));
            notify(note);
          }}
        />
      )}

      {(view === 'teams' || view === 'targets') && (
        <SurveyTeamsView
          state={state}
          mode={view === 'targets' ? 'targets' : 'teams'}
          onReassignEngineer={(sid, eid) => {
            updateSurvey(sid, (s) => ({ ...s, assignedEngineerId: eid }));
            notify('Survey engineer reassigned.');
          }}
          onUpdateTarget={(tid, newTarget) => {
            setState((prev) => ({
              ...prev,
              targets: prev.targets.map((t) => (t.id === tid ? { ...t, targetCount: newTarget } : t)),
            }));
          }}
          onAddTeam={(tName, tZone, tDist, tLeader) => {
            setState((prev) => ({
              ...prev,
              teams: [
                ...prev.teams,
                {
                  id: `tm-${Date.now()}`,
                  code: `STM-${tDist.slice(0, 3).toUpperCase()}-${prev.teams.length + 1}`,
                  name: tName,
                  zone: tZone,
                  district: tDist,
                  leaderName: tLeader,
                  engineerIds: [],
                  technicians: ['Technician 1'],
                  dailyCapacity: 3,
                  activeAssignments: 0,
                  completedToday: 0,
                  availability: 'Available',
                  history: [],
                },
              ],
            }));
            notify(`Survey team "${tName}" added.`);
          }}
        />
      )}

      {(view === 'field-survey' || view === 'checklist') && (
        <FieldSurveyWorkspaceView
          state={state}
          selectedSurveyId={selectedSurveyId}
          onSelectSurvey={setSelectedSurveyId}
          initialTab={view === 'checklist' ? 'checklist' : 'gps'}
          onUpdateSurvey={updateSurvey}
          onToggleOffline={() => setState((p) => ({ ...p, offlineMode: !p.offlineMode }))}
          onSyncAll={handleSyncAll}
          onNotify={notify}
        />
      )}

      {(view === 'forms' || view === 'bom-drawings' || view === 'doc-versions') && (
        <SurveyTechnicalDocsView
          state={state}
          mode={view}
          selectedSurveyId={selectedSurveyId}
          onSelectSurvey={setSelectedSurveyId}
          onUpdateSurvey={updateSurvey}
          onNotify={notify}
        />
      )}

      {(view === 'submissions' || view === 'verification' || view === 'approvals' || view === 'corrections' || view === 'resurveys' || view === 'delays') && (
        <SurveyWorkflowView
          state={state}
          mode={view}
          onUpdateSurvey={updateSurvey}
          onCreateResurvey={(origId, reason) => {
            const orig = state.surveys.find((s) => s.id === origId);
            if (!orig) return;
            setState((prev) => ({
              ...prev,
              resurveys: [
                {
                  id: `rs-${Date.now()}`,
                  originalRef: orig.refNo,
                  resurveyRef: `${orig.refNo}-RS${prev.resurveys.length + 1}`,
                  reason,
                  assignedEngineerId: orig.assignedEngineerId,
                  scheduledDate: '2027-01-05',
                  priority: 'High',
                  status: 'Scheduled',
                  previousUsableSqm: orig.rooftop.usableAreaSqm,
                  previousCapacityKw: orig.capacity.recommendedKw,
                  remarks: `Allocated for ${reason}.`,
                },
                ...prev.resurveys,
              ],
            }));
            notify(`Resurvey linked to ${orig.refNo}.`);
          }}
          onNotify={notify}
        />
      )}

      {(view === 'reports-pdf' || view === 'certificates' || view === 'productivity' || view === 'mis') && (
        <SurveyReportsView
          state={state}
          mode={view}
          onIssueCertificate={(sid) => {
            const s = state.surveys.find((x) => x.id === sid);
            if (!s) return;
            setState((prev) => ({
              ...prev,
              certificates: [
                {
                  id: `cert-${Date.now()}`,
                  certificateNo: `ENIL-SCC-2026-${String(prev.certificates.length + 1).padStart(4, '0')}`,
                  surveyRef: s.refNo,
                  schoolName: s.schoolName,
                  udiseCode: s.udiseCode,
                  district: s.district,
                  zone: s.zone,
                  completedDate: s.completedDate || '2026-12-29',
                  engineerName: state.engineers.find((e) => e.id === s.assignedEngineerId)?.name || 'Survey Engineer',
                  supervisorName: 'Senthil Kumar',
                  approverName: 'Lakshmi Narayanan',
                  status: 'Issued',
                  issuedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  version: 'v1.0',
                },
                ...prev.certificates,
              ],
            }));
            notify(`Survey Completion Certificate issued for ${s.refNo}.`);
          }}
        />
      )}

      <div className="text-[10px] text-slate-500 flex items-center gap-1.5 pt-1">
        <ClipboardList className="w-3 h-3" />
        <span>All GPS checks, offline sync states, PDF previews, and approvals are simulated client-side UI flows using local mock data.</span>
      </div>
    </div>
  );
};
