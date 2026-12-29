import React, { useState } from 'react';
import { Award, BarChart3, Download, FileText, Printer } from 'lucide-react';
import { SurveyMgmtState } from '../types';
import { computeDistrictMis, computeZoneMis, exportSurveyCsv } from '../logic';

interface Props {
  state: SurveyMgmtState;
  mode: 'reports-pdf' | 'certificates' | 'productivity' | 'mis';
  onIssueCertificate: (surveyId: string) => void;
}

export const SurveyReportsView: React.FC<Props> = ({ state, mode, onIssueCertificate }) => {
  const [selectedId, setSelectedId] = useState(state.surveys[0]?.id || '');
  const [misLevel, setMisLevel] = useState<'zone' | 'district' | 'school'>('zone');

  const survey = state.surveys.find((s) => s.id === selectedId) || state.surveys[0];
  const zoneMis = computeZoneMis(state.surveys);
  const districtMis = computeDistrictMis(state.surveys);

  if (mode === 'reports-pdf') {
    const isFinal = survey.status === 'Approved';
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-400" />Automated PDF Survey Report</h3>
            <p className="text-xs text-slate-400">Only approved survey versions are stamped as Final Reports.</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={survey.id} onChange={(e) => setSelectedId(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
              {state.surveys.map((s) => <option key={s.id} value={s.id}>{s.refNo} — {s.schoolName}</option>)}
            </select>
            <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1">
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white text-slate-900 p-6 shadow-xl space-y-4 border border-slate-200 text-xs">
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-800 text-white font-extrabold tracking-widest text-[11px]">ENIL</span>
              <h4 className="text-base font-bold mt-1">Site Survey Technical Assessment Report</h4>
              <div className="text-[11px] text-slate-500">{survey.schoolName} • UDISE: {survey.udiseCode}</div>
            </div>
            <div className="text-right font-mono text-[11px] shrink-0 whitespace-nowrap">
              <div className="font-bold">{survey.refNo}</div>
              <div className={isFinal ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                {isFinal ? 'FINAL APPROVED' : 'DRAFT / NON-FINAL'} • {survey.version}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
            <div><strong>Zone:</strong> {survey.zone}</div>
            <div><strong>District:</strong> {survey.district}</div>
            <div><strong>Roof Type:</strong> {survey.rooftop.type}</div>
            <div><strong>Usable Area:</strong> {survey.rooftop.usableAreaSqm} sq.m</div>
            <div><strong>Proposed Capacity:</strong> {survey.capacity.recommendedKw} kWp</div>
            <div><strong>Supply / Meter:</strong> {survey.electrical.supplyType} ({survey.electrical.meterNo || 'Pending'})</div>
            <div><strong>AC / DC Cable:</strong> {survey.cableRoutes.acLengthM}m / {survey.cableRoutes.dcLengthM}m</div>
            <div><strong>IoT Network:</strong> {survey.iotNetwork.availability}</div>
          </div>
          <div className="p-3 rounded bg-slate-100 border border-slate-200 text-[11px]">
            <strong>GPS & Evidence:</strong> Distance {survey.gpsCheck.distanceMeters ?? '—'}m ({survey.gpsCheck.verificationStatus}) • Evidence items: {survey.evidence.length} • Drawings: {survey.drawings.length} • BOM Lines: {survey.bomLines.length}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'certificates') {
    const cert = state.certificates[0];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><Award className="w-4 h-4 text-emerald-400" />Survey Completion Certificates</h3>
            <p className="text-xs text-slate-400">Survey Completion Certificates confirm site survey completion only — distinct from commissioning & government acceptance certificates.</p>
          </div>
          <button
            onClick={() => onIssueCertificate(state.surveys.find((s) => s.status === 'Approved')?.id || state.surveys[0].id)}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
          >
            + Issue New Certificate
          </button>
        </div>

        {cert && (
          <div className="rounded-xl bg-white text-slate-900 p-6 border-4 border-double border-emerald-800 space-y-4 text-center text-xs">
            <div className="font-mono text-[10px] tracking-widest text-emerald-800 font-bold uppercase">ENIL Solar Infrastructure Pvt. Ltd.</div>
            <h4 className="text-xl font-extrabold text-slate-900">SURVEY COMPLETION CERTIFICATE</h4>
            <div className="font-mono text-[11px] text-slate-600">{cert.certificateNo} • Ref: {cert.surveyRef} • Version {cert.version}</div>
            <p className="max-w-xl mx-auto text-slate-700 leading-relaxed">
              This certifies that the technical site survey for <strong>{cert.schoolName}</strong> (UDISE: <strong>{cert.udiseCode}</strong>), {cert.district}, {cert.zone}, was completed on <strong>{cert.completedDate}</strong> by {cert.engineerName} and verified under ENIL workflow governance.
            </p>
            <div className="inline-block px-3 py-1 rounded bg-amber-100 text-amber-900 text-[10px] font-semibold">
              Note: This is a Survey Completion Certificate only — NOT a solar commissioning or government acceptance certificate.
            </div>
            <div className="grid grid-cols-3 gap-4 pt-6 text-[11px]">
              <div><div className="border-t border-slate-400 pt-1 font-semibold">{cert.engineerName}</div><div className="text-slate-500">Survey Engineer</div></div>
              <div><div className="border-t border-slate-400 pt-1 font-semibold">{cert.supervisorName}</div><div className="text-slate-500">Supervisor</div></div>
              <div><div className="border-t border-slate-400 pt-1 font-semibold">{cert.approverName}</div><div className="text-slate-500">Authorised Approver</div></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'productivity') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" />Survey Engineer Productivity Dashboard</h3>
            <p className="text-xs text-slate-400">Daily/monthly achievement, first-time acceptance rate, rejections, resurveys, and avg completion time.</p>
          </div>
          <button
            onClick={() => exportSurveyCsv('engineer_productivity.csv', ['Emp ID', 'Name', 'District', 'Monthly Target', 'Completed', 'First-Time Accept %', 'Rejected', 'Resurveys', 'Avg Hrs'], state.engineers.map((e) => [e.empId, e.name, e.district, e.monthlyTarget, e.completedMonth, e.firstTimeAcceptRate, e.rejectedCount, e.resurveyCount, e.avgCompletionHrs]))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Engineer</th><th className="p-3">Zone / District</th><th className="p-3">Daily</th><th className="p-3">Monthly</th><th className="p-3">1st-Time Accept</th><th className="p-3">Rej / Resurv</th><th className="p-3">Avg Time</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.engineers.map((e) => (
                <tr key={e.id}>
                  <td className="p-3"><div className="font-semibold text-white">{e.name}</div><div className="text-[10px] font-mono text-slate-400">{e.empId} • {e.designation}</div></td>
                  <td className="p-3 text-slate-300">{e.district}</td>
                  <td className="p-3 font-mono text-emerald-300">{e.completedToday}/{e.dailyTarget}</td>
                  <td className="p-3 font-mono text-white">{e.completedMonth}/{e.monthlyTarget}</td>
                  <td className="p-3 font-mono font-bold text-cyan-300">{e.firstTimeAcceptRate}%</td>
                  <td className="p-3 font-mono text-amber-300">{e.rejectedCount} / {e.resurveyCount}</td>
                  <td className="p-3 font-mono text-slate-300">{e.avgCompletionHrs} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">Zone, District & School-wise Survey MIS</h3>
          <p className="text-xs text-slate-400">Consolidated Management Information System with drill-down views and authorised exports.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            {(['zone', 'district', 'school'] as const).map((lvl) => (
              <button key={lvl} onClick={() => setMisLevel(lvl)} className={`px-3 py-1 rounded-md capitalize font-semibold ${misLevel === lvl ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>
                {lvl} MIS
              </button>
            ))}
          </div>
          <button
            onClick={() => exportSurveyCsv(`survey_${misLevel}_mis.csv`, ['Ref', 'School', 'Zone', 'District', 'Capacity kWp', 'Status'], state.surveys.map((s) => [s.refNo, s.schoolName, s.zone, s.district, s.capacity.recommendedKw, s.status]))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        {misLevel === 'zone' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">Zone</th><th className="p-3">Allocated</th><th className="p-3">Scheduled</th><th className="p-3">Completed</th><th className="p-3">Overdue / Rej</th><th className="p-3 text-right">Proposed kWp</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {zoneMis.map((z) => (
                <tr key={z.zone}>
                  <td className="p-3 font-semibold text-white">{z.zone}</td>
                  <td className="p-3 font-mono">{z.allocated}</td>
                  <td className="p-3 font-mono text-cyan-300">{z.scheduled}</td>
                  <td className="p-3 font-mono text-emerald-300">{z.completed}</td>
                  <td className="p-3 font-mono text-rose-300">{z.overdue} / {z.rejected}</td>
                  <td className="p-3 text-right font-mono text-white font-bold">{z.capacityKw}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {misLevel === 'district' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">District</th><th className="p-3">Zone</th><th className="p-3">Total</th><th className="p-3">Approved</th><th className="p-3">Suitable Roofs</th><th className="p-3">kWp</th><th className="p-3 text-right">Est. BOM (₹)</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {districtMis.map((d) => (
                <tr key={d.district}>
                  <td className="p-3 font-semibold text-white">{d.district}</td>
                  <td className="p-3 text-slate-400">{d.zone}</td>
                  <td className="p-3 font-mono">{d.total}</td>
                  <td className="p-3 font-mono text-emerald-300">{d.approved}</td>
                  <td className="p-3 font-mono text-cyan-300">{d.suitableRoofs}</td>
                  <td className="p-3 font-mono">{d.capacityKw}</td>
                  <td className="p-3 text-right font-mono text-white">{d.bomEstimateInr.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {misLevel === 'school' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-[10px] uppercase text-slate-400 border-b border-slate-800">
              <tr><th className="p-3">School / Ref</th><th className="p-3">GPS</th><th className="p-3">Capacity</th><th className="p-3">BOM Lines</th><th className="p-3">Drawings</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.surveys.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><div className="font-semibold text-white">{s.schoolName}</div><div className="text-[10px] font-mono text-slate-400">{s.refNo} • {s.district}</div></td>
                  <td className="p-3 font-mono text-[11px] text-slate-300">{s.gpsCheck.verificationStatus}</td>
                  <td className="p-3 font-mono text-emerald-300">{s.capacity.recommendedKw} kWp</td>
                  <td className="p-3 font-mono">{s.bomLines.length}</td>
                  <td className="p-3 font-mono">{s.drawings.length}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-semibold">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
