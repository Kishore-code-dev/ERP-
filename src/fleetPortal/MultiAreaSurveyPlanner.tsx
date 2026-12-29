import React, { useMemo, useState } from 'react';
import { CheckCircle2, Compass, MapPin, Navigation, Sparkles, Users } from 'lucide-react';
import { FieldOfficerAssignment, SOLAR_SCHOOL_CATALOG } from './logic';
import {
  MultiAreaSurveyPlanSummary,
  applyMultiAreaSurveyPlan,
  generateMultiAreaSurveyPlan,
} from './surveyDeploymentLogic';

interface Props {
  roster: FieldOfficerAssignment[];
  onApplyRoster: (nextRoster: FieldOfficerAssignment[], summary: MultiAreaSurveyPlanSummary) => void;
}

export const MultiAreaSurveyPlanner: React.FC<Props> = ({ roster, onApplyRoster }) => {
  const allDistricts = useMemo(
    () => Array.from(new Set(SOLAR_SCHOOL_CATALOG.map((s) => s.district))),
    []
  );
  const [selectedAreas, setSelectedAreas] = useState<string[]>(allDistricts);
  const [plan, setPlan] = useState<MultiAreaSurveyPlanSummary | null>(null);
  const [applied, setApplied] = useState(false);

  const toggleArea = (district: string) => {
    setApplied(false);
    setSelectedAreas((prev) =>
      prev.includes(district) ? prev.filter((d) => d !== district) : [...prev, district]
    );
  };

  const handleGenerate = () => {
    const generated = generateMultiAreaSurveyPlan(roster, SOLAR_SCHOOL_CATALOG, selectedAreas);
    setPlan(generated);
    setApplied(false);
  };

  const handleApply = () => {
    if (!plan || plan.officerPlans.length === 0) return;
    const nextRoster = applyMultiAreaSurveyPlan(roster, plan);
    onApplyRoster(nextRoster, plan);
    setApplied(true);
  };

  return (
    <div className="rounded-[24px] lg-glass p-4 sm:p-5 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#f6d48f] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Multi-Area School Survey Deployment Engine (Package C.01–C.05)</span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white">
            Assign Field Employees Across Multiple Districts &amp; Optimize Survey Routes
          </h3>
          <p className="text-[11px] text-[#cdc3b6]">
            Select target districts/areas below. Automatically matches active non-driver officers to their home zone/district, eliminates duplicate school visits, sequences shortest-path multi-school routes, and estimates shift days.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={selectedAreas.length === 0}
          className="px-4 py-2.5 rounded-full lg-primary-btn font-bold text-xs inline-flex items-center gap-1.5 shrink-0 disabled:opacity-40"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Generate Multi-Area Survey Plan</span>
        </button>
      </div>

      {/* Multi-District / Area Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#cdc3b6] mr-1">
          Target Areas:
        </span>
        {allDistricts.map((dist) => {
          const checked = selectedAreas.includes(dist);
          const count = SOLAR_SCHOOL_CATALOG.filter((s) => s.district === dist).length;
          return (
            <label
              key={dist}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-colors ${
                checked
                  ? 'bg-[#f6d48f]/15 border-[#f6d48f]/55 text-white font-semibold'
                  : 'bg-black/25 border-white/15 text-[#cdc3b6] hover:border-white/30'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleArea(dist)}
                className="accent-[#f6d48f]"
              />
              <span>{dist}</span>
              <span className="text-[10px] font-mono text-[#f6d48f]">({count})</span>
            </label>
          );
        })}
      </div>

      {/* Generated Multi-Area Plan Preview */}
      {plan && (
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-emerald-200">
              <span className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {plan.assignedSchoolsCount}/{plan.totalSchoolsPlanned} Schools Clustered Across {plan.selectedAreas.length} Districts
              </span>
              <span className="font-mono text-[11px] text-[#f6d48f]">
                {plan.officerPlans.length} Officers · {plan.totalFieldKm} km total · {plan.crossZoneDeployments} cross-zone conflicts
              </span>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#0d1712] font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{applied ? 'Applied to Live Roster' : 'Apply Plan to Field Roster'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plan.officerPlans.map((op) => (
              <div
                key={op.officerId}
                className="p-3.5 rounded-2xl bg-black/30 border border-white/12 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>{op.officerName}</span>
                      <span className="font-mono text-[10px] text-[#f6d48f]">{op.empId}</span>
                    </div>
                    <div className="text-[10.5px] text-[#cdc3b6]">
                      {op.role} · Areas: <strong className="text-white">{op.coveredDistricts.join(', ')}</strong>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#f6d48f]/15 text-[#f6d48f] font-mono text-[10px] font-bold shrink-0">
                    {op.estimatedDays}d · {op.totalShiftHours}h
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#efe8de]">
                  <Navigation className="w-3 h-3 text-[#f6d48f] shrink-0" />
                  {op.orderedSchools.map((s, idx) => (
                    <span key={s.schoolCode} className="inline-flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded-md bg-white/8 border border-white/12">
                        #{idx + 1} {s.schoolName} ({s.capacityKw}kW)
                      </span>
                      {idx < op.orderedSchools.length - 1 && <span className="text-[#f6d48f]">→</span>}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#b8ae9f] pt-1 border-t border-white/8">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#f6d48f]" />
                    Route: {op.totalRouteKm} km ({op.travelHours}h drive + {op.onSiteSurveyHours}h on-site)
                  </span>
                  <span className="text-emerald-300">{op.utilizationPct}% shift util.</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
