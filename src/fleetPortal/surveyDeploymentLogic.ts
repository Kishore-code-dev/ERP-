import {
  FieldOfficerAssignment,
  SchoolStopOption,
  WAREHOUSE_HUBS,
  haversineKm,
} from './logic';

export interface SurveyAssignmentCheck {
  allowed: boolean;
  blockers: string[];
  warnings: string[];
  estimatedTravelKm: number;
  estimatedOnSiteHours: number;
  projectedShiftHours: number;
}

export interface OfficerMultiAreaAssignmentPlan {
  officerId: string;
  empId: string;
  officerName: string;
  role: FieldOfficerAssignment['role'];
  homeZone: string;
  homeDistrict: string;
  coveredDistricts: string[];
  orderedSchools: SchoolStopOption[];
  totalRouteKm: number;
  onSiteSurveyHours: number;
  travelHours: number;
  totalShiftHours: number;
  estimatedDays: number;
  utilizationPct: number;
}

export interface MultiAreaSurveyPlanSummary {
  selectedAreas: string[];
  totalSchoolsPlanned: number;
  assignedSchoolsCount: number;
  unassignedSchools: SchoolStopOption[];
  officerPlans: OfficerMultiAreaAssignmentPlan[];
  totalFieldKm: number;
  avgShiftHours: number;
  crossZoneDeployments: number;
}

const ROAD_DETOUR_FACTOR = 1.25;
const AVG_FIELD_SPEED_KMPH = 35;
const MAX_DAILY_SHIFT_HOURS = 8.5;

/** Real-world rooftop solar site survey duration based on school plant kWp scale. */
export function estimateSchoolSurveyHours(capacityKw: number): number {
  if (capacityKw >= 25) return 2.8;
  if (capacityKw >= 20) return 2.3;
  return 1.8;
}

function getOfficerAnchorCoord(officer: FieldOfficerAssignment): { lat: number; lng: number } {
  const hub = Object.values(WAREHOUSE_HUBS).find(
    (h) =>
      h.district.toLowerCase() === officer.district.toLowerCase() ||
      h.zone.toLowerCase() === officer.zone.toLowerCase()
  );
  return hub ? { lat: hub.lat, lng: hub.lng } : { lat: 13.0067, lng: 80.2206 };
}

/** Sequences a set of schools for a single officer via nearest-neighbor from their regional hub. */
export function sequenceSurveyRoute(
  origin: { lat: number; lng: number },
  schools: SchoolStopOption[]
): { ordered: SchoolStopOption[]; totalRoadKm: number } {
  if (schools.length === 0) return { ordered: [], totalRoadKm: 0 };
  const remaining = [...schools];
  const ordered: SchoolStopOption[] = [];
  let cursor = origin;
  let straightKm = 0;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = haversineKm(cursor, remaining[0]);
    for (let i = 1; i < remaining.length; i++) {
      const d = haversineKm(cursor, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    straightKm += bestDist;
    cursor = picked;
  }

  return {
    ordered,
    totalRoadKm: Number((straightKm * ROAD_DETOUR_FACTOR).toFixed(1)),
  };
}

/**
 * Validates assigning a single employee/officer to survey a specific government school.
 * Enforces real-world role eligibility, leave status, duplicate-survey prevention,
 * cross-district travel distance alerts, and daily shift workload limits.
 */
export function validateSurveyEmployeeAssignment(
  officer: FieldOfficerAssignment | undefined,
  school: SchoolStopOption | undefined,
  roster: FieldOfficerAssignment[],
  catalog: SchoolStopOption[]
): SurveyAssignmentCheck {
  const blockers: string[] = [];
  const warnings: string[] = [];

  if (!officer) {
    return {
      allowed: false,
      blockers: ['Selected employee was not found in the active field roster.'],
      warnings: [],
      estimatedTravelKm: 0,
      estimatedOnSiteHours: 0,
      projectedShiftHours: 0,
    };
  }
  if (!school) {
    return {
      allowed: false,
      blockers: ['Selected government school was not found in the school master catalog.'],
      warnings: [],
      estimatedTravelKm: 0,
      estimatedOnSiteHours: 0,
      projectedShiftHours: 0,
    };
  }

  if (officer.role === 'Fleet Driver') {
    blockers.push(
      `Role mismatch: ${officer.name} is a Fleet Driver and cannot be assigned technical solar rooftop site surveys (assign a Survey Officer, Field Engineer, or District Coordinator).`
    );
  }

  if (officer.status === 'On Leave') {
    blockers.push(`${officer.name} is currently On Leave and unavailable for field survey deployment.`);
  }

  if (officer.assignedSchools.includes(school.schoolName)) {
    blockers.push(`${school.schoolName} is already assigned to ${officer.name}.`);
  }

  // Prevent two technical officers from driving to survey the exact same school simultaneously
  const duplicateHolder = roster.find(
    (other) =>
      other.id !== officer.id &&
      other.role !== 'Fleet Driver' &&
      other.role !== 'QA Inspector' &&
      other.status !== 'On Leave' &&
      other.assignedSchools.includes(school.schoolName)
  );
  if (duplicateHolder && officer.role !== 'QA Inspector') {
    blockers.push(
      `Duplicate survey guard: ${school.schoolName} is already assigned to ${duplicateHolder.name} (${duplicateHolder.role}). Reassign or run Multi-Area Auto-Plan to avoid duplicate visits.`
    );
  }

  const existingSchoolStops = officer.assignedSchools
    .map((name) => catalog.find((s) => s.schoolName === name))
    .filter((s): s is SchoolStopOption => Boolean(s));

  const anchor = existingSchoolStops.length > 0 ? existingSchoolStops[existingSchoolStops.length - 1] : getOfficerAnchorCoord(officer);
  const estimatedTravelKm = Number((haversineKm(anchor, school) * ROAD_DETOUR_FACTOR).toFixed(1));
  const estimatedOnSiteHours = estimateSchoolSurveyHours(school.capacityKw);

  const combinedStops = [...existingSchoolStops, school];
  const { totalRoadKm } = sequenceSurveyRoute(getOfficerAnchorCoord(officer), combinedStops);
  const totalOnSite = combinedStops.reduce((sum, s) => sum + estimateSchoolSurveyHours(s.capacityKw), 0);
  const projectedShiftHours = Number((totalOnSite + totalRoadKm / AVG_FIELD_SPEED_KMPH).toFixed(1));

  if (officer.zone.toLowerCase() !== school.zone.toLowerCase()) {
    warnings.push(
      `Cross-zone assignment: ${officer.name} (${officer.zone}) is ~${estimatedTravelKm} km from ${school.schoolName} (${school.zone}). Prefer a ${school.district} officer.`
    );
  } else if (estimatedTravelKm > 80) {
    warnings.push(
      `High inter-area travel distance (${estimatedTravelKm} km) from officer's last site to ${school.schoolName}.`
    );
  }

  if (projectedShiftHours > MAX_DAILY_SHIFT_HOURS) {
    warnings.push(
      `Multi-day workload: ${projectedShiftHours} hrs total across ${combinedStops.length} schools exceeds single-day 8.5h shift (plan ~${Math.ceil(projectedShiftHours / 8)} field days).`
    );
  }

  return {
    allowed: blockers.length === 0,
    blockers,
    warnings,
    estimatedTravelKm,
    estimatedOnSiteHours,
    projectedShiftHours,
  };
}

/**
 * Generates an optimal Multi-Area Survey Deployment Plan across multiple districts/zones:
 * - Filters schools in selected districts/areas
 * - Matches each school to the best qualified active non-driver officer (District -> Zone -> Role priority -> Lowest hours)
 * - Sequences each officer's multi-school route via nearest-neighbor shortest path
 * - Computes road km, on-site survey hours, travel hours, required field days & utilization %
 */
export function generateMultiAreaSurveyPlan(
  roster: FieldOfficerAssignment[],
  catalog: SchoolStopOption[],
  selectedDistricts: string[]
): MultiAreaSurveyPlanSummary {
  const normalizedAreas = selectedDistricts.map((d) => d.trim().toLowerCase()).filter(Boolean);
  const targetSchools =
    normalizedAreas.length > 0
      ? catalog.filter((s) => normalizedAreas.includes(s.district.toLowerCase()))
      : [...catalog];

  // Eligible technical surveyors: active or on-field, excluding Fleet Drivers
  const eligibleOfficers = roster.filter(
    (o) => o.status !== 'On Leave' && o.role !== 'Fleet Driver'
  );

  if (eligibleOfficers.length === 0 || targetSchools.length === 0) {
    return {
      selectedAreas: Array.from(new Set(targetSchools.map((s) => s.district))),
      totalSchoolsPlanned: targetSchools.length,
      assignedSchoolsCount: 0,
      unassignedSchools: targetSchools,
      officerPlans: [],
      totalFieldKm: 0,
      avgShiftHours: 0,
      crossZoneDeployments: 0,
    };
  }

  const rolePriority: Record<FieldOfficerAssignment['role'], number> = {
    'Survey Officer': 0,
    'Field Engineer': 1,
    'District Coordinator': 2,
    'QA Inspector': 3,
    'Fleet Driver': 99,
  };

  // Bucket schools by officer id while tracking running hours for balanced multi-area distribution
  const assignedMap = new Map<string, SchoolStopOption[]>();
  const hoursMap = new Map<string, number>();
  for (const off of eligibleOfficers) {
    assignedMap.set(off.id, []);
    hoursMap.set(off.id, 0);
  }

  // Sort target schools by Zone -> District -> Capacity desc so clusters stick together cleanly
  const sortedSchools = [...targetSchools].sort((a, b) => {
    const zCmp = a.zone.localeCompare(b.zone);
    if (zCmp !== 0) return zCmp;
    const dCmp = a.district.localeCompare(b.district);
    if (dCmp !== 0) return dCmp;
    return b.capacityKw - a.capacityKw;
  });

  let crossZoneDeployments = 0;

  for (const school of sortedSchools) {
    const scored = eligibleOfficers.map((off) => {
      const currentHours = hoursMap.get(off.id) ?? 0;
      const distMatch = off.district.toLowerCase() === school.district.toLowerCase() ? 0 : 1;
      const zoneMatch = off.zone.toLowerCase() === school.zone.toLowerCase() ? 0 : 1;
      const anchor = getOfficerAnchorCoord(off);
      const kmFromHome = haversineKm(anchor, school);
      const roleRank = rolePriority[off.role] ?? 5;
      // Weighted composite score: zone match (1000) + district match (120) + load balancing (25/hr) + role preference (12) + proximity (0.2/km)
      const score = zoneMatch * 1000 + distMatch * 120 + currentHours * 25 + roleRank * 12 + kmFromHome * 0.2;
      return { off, score, zoneMatch };
    });

    scored.sort((a, b) => a.score - b.score);
    const winner = scored[0];
    if (winner.zoneMatch === 1) crossZoneDeployments += 1;

    const list = assignedMap.get(winner.off.id)!;
    list.push(school);
    hoursMap.set(
      winner.off.id,
      (hoursMap.get(winner.off.id) ?? 0) + estimateSchoolSurveyHours(school.capacityKw) + 0.6
    );
  }

  const officerPlans: OfficerMultiAreaAssignmentPlan[] = eligibleOfficers
    .map((off) => {
      const rawSchools = assignedMap.get(off.id) || [];
      const { ordered, totalRoadKm } = sequenceSurveyRoute(getOfficerAnchorCoord(off), rawSchools);
      const onSiteSurveyHours = Number(
        ordered.reduce((sum, s) => sum + estimateSchoolSurveyHours(s.capacityKw), 0).toFixed(1)
      );
      const travelHours = Number((totalRoadKm / AVG_FIELD_SPEED_KMPH).toFixed(1));
      const totalShiftHours = Number((onSiteSurveyHours + travelHours).toFixed(1));
      const estimatedDays = ordered.length === 0 ? 0 : Math.max(1, Math.ceil(totalShiftHours / 8));
      const utilizationPct =
        ordered.length === 0 ? 0 : Math.min(100, Math.round((totalShiftHours / (estimatedDays * 8.5)) * 100));

      return {
        officerId: off.id,
        empId: off.empId,
        officerName: off.name,
        role: off.role,
        homeZone: off.zone,
        homeDistrict: off.district,
        coveredDistricts: Array.from(new Set(ordered.map((s) => s.district))),
        orderedSchools: ordered,
        totalRouteKm: totalRoadKm,
        onSiteSurveyHours,
        travelHours,
        totalShiftHours,
        estimatedDays,
        utilizationPct,
      };
    })
    .filter((p) => p.orderedSchools.length > 0);

  const totalFieldKm = Number(officerPlans.reduce((sum, p) => sum + p.totalRouteKm, 0).toFixed(1));
  const avgShiftHours =
    officerPlans.length > 0
      ? Number((officerPlans.reduce((sum, p) => sum + p.totalShiftHours, 0) / officerPlans.length).toFixed(1))
      : 0;

  return {
    selectedAreas: Array.from(new Set(targetSchools.map((s) => s.district))),
    totalSchoolsPlanned: targetSchools.length,
    assignedSchoolsCount: officerPlans.reduce((sum, p) => sum + p.orderedSchools.length, 0),
    unassignedSchools: [],
    officerPlans,
    totalFieldKm,
    avgShiftHours,
    crossZoneDeployments,
  };
}

/** Applies a generated Multi-Area Survey Plan cleanly onto the live Field Roster. */
export function applyMultiAreaSurveyPlan(
  roster: FieldOfficerAssignment[],
  plan: MultiAreaSurveyPlanSummary,
  today = '2026-12-29'
): FieldOfficerAssignment[] {
  const byOfficer = new Map(plan.officerPlans.map((p) => [p.officerId, p]));
  return roster.map((officer) => {
    const assigned = byOfficer.get(officer.id);
    if (!assigned) return officer;
    return {
      ...officer,
      assignedSchools: assigned.orderedSchools.map((s) => s.schoolName),
      status: officer.status === 'On Leave' ? 'On Leave' : 'On Field',
      lastUpdated: today,
    };
  });
}
