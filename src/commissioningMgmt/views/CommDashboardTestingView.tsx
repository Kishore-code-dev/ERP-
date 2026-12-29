import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Gauge,
  GitCompare,
  ShieldAlert,
  Users,
  Zap,
} from 'lucide-react';
import { CommissioningState, CommSectionView, TestResultStatus } from '../types';
import {
  canProgressPastMandatoryTests,
  checkEngineerOverlap,
  computeFieldDashboardDeviation,
} from '../logic';

interface Props {
  state: CommissioningState;
  view: Extract<
    CommSectionView,
    | 'dashboard'
    | 'pending-handover'
    | 'schedule-engineers'
    | 'pre-comm-checklist'
    | 'mechanical-inspection'
    | 'dc-ac-testing'
    | 'insulation-earthing'
    | 'inverter-protection'
    | 'grid-sync-meter'
    | 'iot-verification'
    | 'field-vs-dashboard'
    | 'failures-capa'
  >;
  onNavigate: (v: CommSectionView) => void;
  onUpdatePreComm: (id: string, status: TestResultStatus) => void;
  onCloseCapa: (id: string) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

const badgeCls = (s: string) => {
  if (['Pass', 'Verified', 'Match', 'Completed', 'Closed', 'Sync Test Passed', 'Connected (Sim)', 'Recovered'].includes(s))
    return 'bg-emerald-500/15 text-emerald-300';
  if (['Fail', 'Mismatch', 'Delayed', 'Open', 'Duplicate Flag', 'Offline (Sim)'].includes(s))
    return 'bg-rose-500/15 text-rose-300';
  return 'bg-amber-500/15 text-amber-300';
};

export const CommDashboardTestingView: React.FC<Props> = ({
  state,
  view,
  onNavigate,
  onUpdatePreComm,
  onCloseCapa,
  onNotify,
}) => {
  const [allocEng, setAllocEng] = useState(state.engineers[0].id);
  const [allocStart, setAllocStart] = useState('2026-12-28');
  const [allocEnd, setAllocEnd] = useState('2026-12-31');

  if (view === 'dashboard') {
    const failedTests = state.electricalTests.filter((t) => t.status === 'Fail').length;
    const openPunch = state.punchList.filter((p) => p.status !== 'Closed').length;
    const pendingHandover = state.finalAcceptances.filter((f) => !f.govtAcceptanceApproved).length;
    const kpis: { label: string; value: number; sub: string; color: string; to: CommSectionView }[] = [
      { label: 'Schools Under Testing', value: state.schedules.length, sub: `${state.schedules.filter((s) => s.status === 'Ongoing').length} ongoing`, color: 'text-white', to: 'schedule-engineers' },
      { label: 'Tests Passed', value: state.electricalTests.filter((t) => t.status === 'Pass').length, sub: `${state.electricalTests.length} total test records`, color: 'text-emerald-300', to: 'dc-ac-testing' },
      { label: 'Failed Mandatory Tests', value: failedTests, sub: `${state.failuresCapa.filter((c) => c.status !== 'Closed').length} CAPA open`, color: 'text-rose-300', to: 'failures-capa' },
      { label: 'Open Punch List', value: openPunch, sub: 'Mandatory items gated', color: 'text-amber-300', to: 'punch-list' },
      { label: 'Trial Runs Active', value: state.trialRuns.filter((t) => t.status === 'Ongoing').length, sub: `${state.jointInspections.length} joint inspections`, color: 'text-cyan-300', to: 'trial-runs' },
      { label: 'Pending Final Handover', value: pendingHandover, sub: 'Awaiting govt acceptance', color: 'text-amber-200', to: 'pending-handover' },
    ];
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {kpis.map((k) => (
            <button key={k.label} onClick={() => onNavigate(k.to)} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">{k.label}</div>
              <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>{k.value}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{k.sub}</div>
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" /> Testing & Pre-Commissioning Stage Gate Pipeline
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {[
              'Installation Approval',
              'Testing Schedule',
              'Pre-Comm Checklist',
              'Mech / DC / AC / IR / Earth',
              'Inverter & Protection',
              'Grid Sync & Meter',
              'IoT & Field vs Dashboard',
              'Trial Run & Punch List',
              'Joint Inspection',
              'Handover Dossier',
              'Govt Final Acceptance',
            ].map((stage, i) => (
              <span key={stage} className={`px-2.5 py-1 rounded-lg border ${i < 7 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-300'}`}>
                {i + 1}. {stage}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'pending-handover') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white">Pending Handover & Acceptance Tracker</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">School / Zone</th><th className="p-3">Commissioning</th><th className="p-3">Punch List</th><th className="p-3">Dossier</th><th className="p-3">School Ack</th><th className="p-3">Govt Acceptance</th><th className="p-3">Stage</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.finalAcceptances.map((f) => (
              <tr key={f.id}>
                <td className="p-3"><div className="font-semibold text-white">{f.schoolName}</div><div className="text-[10px] text-slate-400">{f.schoolCode} • {f.zone}</div></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.commissioningApproved ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>{f.commissioningApproved ? 'Approved' : 'Pending'}</span></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.punchListClosed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{f.punchListClosed ? 'Closed' : 'Open'}</span></td>
                <td className="p-3 font-mono text-white">{f.dossierCompletePct}%</td>
                <td className="p-3">{f.schoolAcknowledged ? <span className="text-emerald-300 font-bold">Done</span> : <span className="text-amber-300">Awaiting</span>}</td>
                <td className="p-3">{f.govtAcceptanceApproved ? <span className="text-emerald-300 font-bold">Approved</span> : <span className="text-amber-300">Pending</span>}</td>
                <td className="p-3 text-slate-300">{f.stage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'schedule-engineers') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" /> School-wise Testing Schedules
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">School / Capacity</th><th className="p-3">Engineer</th><th className="p-3">Window</th><th className="p-3">Gate</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.schedules.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><div className="font-semibold text-white">{s.schoolName}</div><div className="text-[10px] text-slate-400">{s.schoolCode} • {s.capacityKw} kW</div></td>
                  <td className="p-3 text-slate-200">{s.engineerName}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-300">{s.plannedStart} → {s.plannedEnd}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] ${s.installationApproved ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{s.installationApproved ? 'Inst Approved' : 'Blocked'}</span></td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(s.status)}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white">Engineer Overlap Check</h3>
          <select value={allocEng} onChange={(e) => setAllocEng(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
            {state.engineers.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.availability})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={allocStart} onChange={(e) => setAllocStart(e.target.value)} className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
            <input type="date" value={allocEnd} onChange={(e) => setAllocEnd(e.target.value)} className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </div>
          <button
            onClick={() => {
              const res = checkEngineerOverlap(state.schedules, allocEng, allocStart, allocEnd);
              onNotify(res.reason, res.hasConflict ? 'err' : 'ok');
            }}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
          >
            Validate Allocation Window
          </button>
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            {state.engineers.map((e) => (
              <div key={e.id} className="text-[11px] flex justify-between text-slate-300">
                <span>{e.name}</span>
                <span className="font-mono text-emerald-300">{e.completedTests} done • {e.activeAssignments} active</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'pre-comm-checklist') {
    const passCount = state.preCommItems.filter((p) => p.status === 'Pass').length;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-bold text-white flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-emerald-400" /> 15-Item Pre-Commissioning Checklist ({passCount}/{state.preCommItems.length} Passed)</div>
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">School: {state.selectedSchoolCode}</span>
        </div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Category</th><th className="p-3">Inspection Item</th><th className="p-3">Status</th><th className="p-3">Remarks</th><th className="p-3">Update</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.preCommItems.map((it) => (
                <tr key={it.id}>
                  <td className="p-3 text-slate-400">{it.category}</td>
                  <td className="p-3 text-white font-medium">{it.label} {it.mandatory && <span className="text-rose-400">*</span>}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(it.status)}`}>{it.status}</span></td>
                  <td className="p-3 text-slate-400 text-[11px]">{it.remarks}</td>
                  <td className="p-3">
                    <select
                      value={it.status}
                      onChange={(e) => {
                        onUpdatePreComm(it.id, e.target.value as TestResultStatus);
                        onNotify(`Updated ${it.label} → ${e.target.value}`);
                      }}
                      className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-white"
                    >
                      <option value="Pass">Pass</option>
                      <option value="Fail">Fail</option>
                      <option value="Pending">Pending</option>
                      <option value="Not Applicable">N/A</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'mechanical-inspection' || view === 'dc-ac-testing' || view === 'insulation-earthing') {
    const domains =
      view === 'mechanical-inspection'
        ? ['Mechanical']
        : view === 'dc-ac-testing'
        ? ['DC Voltage', 'DC Current', 'Polarity', 'AC Voltage', 'AC Current', 'Frequency', 'Phase Sequence']
        : ['Insulation', 'Earth Resistance', 'Earth Continuity'];
    const rows = state.electricalTests.filter((t) => domains.includes(t.domain) || view === 'mechanical-inspection');
    const gate = canProgressPastMandatoryTests(state.failuresCapa, 'SCH-MDU-012');
    return (
      <div className="space-y-3">
        {!gate.allowed && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>SCH-MDU-012 progression lock: {gate.reason}</span>
          </div>
        )}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between gap-2">
            <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-emerald-400" /> {view === 'mechanical-inspection' ? 'Mechanical & Electrical Inspection Pack' : view === 'dc-ac-testing' ? 'DC & AC Electrical Test Records' : 'Insulation Resistance & Earthing Tests'}</span>
            <span className="text-[10px] text-amber-300 font-normal">Configurable approved limits — no hardcoded universal thresholds</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Ref / School</th><th className="p-3">Test Type</th><th className="p-3">Point / String</th><th className="p-3">Measured</th><th className="p-3">Approved Limit</th><th className="p-3">Instrument</th><th className="p-3">Result</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><div className="font-mono text-emerald-300">{r.refNo}</div><div className="text-[10px] text-slate-400">{r.schoolCode}</div></td>
                  <td className="p-3 text-white font-medium">{r.domain}</td>
                  <td className="p-3 text-slate-300">{r.pointOrString}</td>
                  <td className="p-3 font-mono font-bold text-white">{r.measuredValue}</td>
                  <td className="p-3 text-[11px] text-slate-400">{r.approvedLimitLabel}</td>
                  <td className="p-3 text-[11px] text-slate-400">{r.instrument}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(r.status)}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'inverter-protection') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <Gauge className="w-4 h-4 text-cyan-400" /> Inverter Config & Protection Setting Verification
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Protection Parameter</th><th className="p-3">Configured Value</th><th className="p-3">Reference Doc</th><th className="p-3">Remarks</th><th className="p-3">Result</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.protectionSettings.map((p) => (
              <tr key={p.id}>
                <td className="p-3 text-white font-semibold">{p.parameter}</td>
                <td className="p-3 text-cyan-300">{p.configuredValue}</td>
                <td className="p-3 font-mono text-[11px] text-slate-400">{p.sourceDoc}</td>
                <td className="p-3 text-slate-400">{p.remarks}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(p.status)}`}>{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'grid-sync-meter') {
    const gm = state.gridMeterChecks[0];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
          <h3 className="text-sm font-bold text-white">Grid Synchronization Checklist ({gm.schoolCode})</h3>
          {[
            ['Grid Availability', gm.gridAvailable],
            ['Grid Voltage Verified', gm.gridVoltageOk],
            ['Grid Frequency Verified', gm.gridFreqOk],
            ['Phase Sequence Verified', gm.phaseSeqOk],
            ['Protection Settings Verified', gm.protectionVerified],
            ['Formal Grid Connection Approval (Separate)', gm.gridConnectionApproved],
          ].map(([label, ok]) => (
            <div key={String(label)} className="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
              <span className="text-slate-300">{label}</span>
              <span className={`font-bold ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{ok ? 'Verified' : 'Awaited'}</span>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
          <h3 className="text-sm font-bold text-white">Energy Meter & CT Verification</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Make / Model</div><div className="font-semibold text-white mt-0.5">{gm.meterMakeModel}</div></div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Serial Number</div><div className="font-mono text-emerald-300 mt-0.5">{gm.meterSerial}</div></div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">CT Ratio</div><div className="font-mono text-white mt-0.5">{gm.ctRatio}</div></div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800"><div className="text-[10px] text-slate-400">Initial Reading</div><div className="font-mono text-cyan-300 mt-0.5">{gm.initialReadingKwh} kWh</div></div>
          </div>
          <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Phase mapping {gm.phaseMapping} • Comm {gm.meterCommStatus}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'iot-verification') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center justify-between gap-2">
          <span className="flex items-center gap-2"><Cpu className="w-4 h-4 text-emerald-400" /> IoT Registration & Communication Test (Simulated)</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">Simulated Data</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">School</th><th className="p-3">Gateway / Inverter</th><th className="p-3">Mapping</th><th className="p-3">SIM / Signal</th><th className="p-3">Comm Status</th><th className="p-3">Offline Recovery</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.iotVerifications.map((iv) => (
              <tr key={iv.id}>
                <td className="p-3 font-semibold text-white">{iv.schoolCode}</td>
                <td className="p-3 font-mono text-[11px]"><div className="text-emerald-300">{iv.gatewaySerial}</div><div className="text-slate-400">{iv.inverterSerial}</div></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(iv.mappingStatus)}`}>{iv.mappingStatus}</span></td>
                <td className="p-3 text-slate-300">{iv.simNetwork}<div className="font-mono text-[10px] text-slate-400">{iv.signalStrengthDbm} dBm • {iv.commProtocol}</div></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(iv.commStatus)}`}>{iv.commStatus}</span></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(iv.offlineRecoveryState)}`}>{iv.offlineRecoveryState}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (view === 'field-vs-dashboard') {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 text-sm font-bold text-white flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-cyan-400" /> Field Measurements vs Dashboard Readings (Timestamp Context Guarded)
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
            <tr><th className="p-3">Device / Param</th><th className="p-3">Field</th><th className="p-3">Dashboard (Sim)</th><th className="p-3">Deviation</th><th className="p-3">Status & Context</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {state.fieldVsDashboard.map((row) => {
              const calc = computeFieldDashboardDeviation(row.fieldValue, row.dashboardValue, row.tolerancePct, row.fieldCapturedAt, row.dashboardCapturedAt);
              return (
                <tr key={row.id}>
                  <td className="p-3"><div className="font-semibold text-white">{row.parameter}</div><div className="font-mono text-[10px] text-slate-400">{row.deviceId} • {row.schoolCode}</div></td>
                  <td className="p-3 font-mono text-white">{row.fieldValue} {row.unit}</td>
                  <td className="p-3 font-mono text-cyan-300">{row.dashboardValue} {row.unit}</td>
                  <td className="p-3 font-mono">{calc.status === 'Non-Comparable Context' ? 'N/A' : `${calc.deviationPct}%`}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls(calc.status)}`}>{calc.status}</span><div className="text-[10px] text-slate-400 mt-0.5">{calc.note}</div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  // failures-capa
  return (
    <div className="space-y-3">
      {state.failuresCapa.map((fc) => (
        <div key={fc.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="font-bold text-white flex flex-wrap items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{fc.testRef} — {fc.equipment} ({fc.schoolCode})</span>
              <span className={`px-2 py-0.5 rounded text-[10px] ${badgeCls(fc.status)}`}>{fc.status}</span>
              {fc.mandatoryGate && <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300">Mandatory Gate</span>}
            </div>
            <div className="text-slate-300">Original: {fc.originalReading} • Assigned: {fc.assignedTo} • Due: {fc.dueDate}</div>
            {fc.evidenceNote && <div className="text-[11px] text-slate-400">{fc.evidenceNote}</div>}
          </div>
          {fc.status !== 'Closed' && (
            <button
              onClick={() => {
                if (state.rolePerspective === 'Super Administrator') {
                  return onNotify('Super Administrator cannot approve technical CAPA closures.', 'err');
                }
                onCloseCapa(fc.id);
                onNotify(`Retest verified & CAPA ${fc.testRef} closed.`);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shrink-0"
            >
              Verify Retest & Close
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
