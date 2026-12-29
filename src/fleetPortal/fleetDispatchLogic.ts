import type { DriverRecord, LogisticsTrip, VehicleRecord } from '../logisticsMgmt/types';
import { detectTripResourceConflict, validateVehicleCapacity } from '../logisticsMgmt/logic';
import {
  LatLngPoint,
  SchoolStopOption,
  WAREHOUSE_HUBS,
  WarehouseHubCoord,
  estimateTripFuelAndCost,
  haversineKm,
  isComplianceExpiringSoon,
} from './logic';

export interface FleetDispatchComplianceResult {
  allowed: boolean;
  blockers: string[];
  warnings: string[];
  utilizationPct: number;
}

export interface OptimizedRoutePlan {
  orderedStops: SchoolStopOption[];
  estimatedRoadKm: number;
  estimatedDriveMinutes: number;
  fuelLitres: number;
  fuelCostInr: number;
  co2Kg: number;
}

export interface OptimalDispatchRecommendation {
  warehouseHub: WarehouseHubCoord;
  recommendedVehicle?: VehicleRecord;
  recommendedDriver?: DriverRecord;
  estimatedPayloadKg: number;
  routePlan: OptimizedRoutePlan;
  warnings: string[];
}

export interface ExpensePolicyEvaluation {
  allowed: boolean;
  withinPolicyCap: boolean;
  capINR: number;
  requiresReceiptUpload: boolean;
  error?: string;
  warning?: string;
}

export const EXPENSE_POLICY_CAPS_INR: Record<
  'Fuel' | 'Toll & Parking' | 'Travel' | 'Food' | 'Accommodation',
  number
> = {
  Fuel: 4500,
  'Toll & Parking': 1500,
  Travel: 2000,
  Food: 600,
  Accommodation: 2500,
};

/**
 * Computes realistic solar shipment mass in kg from selected school stop panel counts
 * (~24 kg per 550Wp panel + 22% mounting rails, inverters, ACDB/DCDB & cabling).
 */
export function calculateEstimatedSolarPayloadKg(schools: SchoolStopOption[]): number {
  const totalPanels = schools.reduce((sum, s) => sum + Math.max(0, s.defaultQty), 0);
  if (totalPanels === 0) return 0;
  const rawKg = totalPanels * 24 * 1.22;
  return Math.round(rawKg / 10) * 10;
}

/**
 * Strict Annexure A Package E dispatch compliance gate:
 * Blocks dispatch if driver licence, vehicle insurance, RC, or state permit are expired,
 * if vehicle is under maintenance, driver is on leave, or payload exceeds vehicle limit.
 */
export function validateFleetDispatchCompliance(
  vehicle: VehicleRecord,
  driver: DriverRecord,
  payloadKg: number,
  activeTrips: LogisticsTrip[],
  refDateIso = '2026-12-29'
): FleetDispatchComplianceResult {
  const blockers: string[] = [];
  const warnings: string[] = [];

  if (vehicle.status === 'Maintenance') {
    blockers.push(`Vehicle ${vehicle.regNo} is currently under Maintenance and cannot be dispatched.`);
  }
  if (driver.status === 'Leave') {
    blockers.push(`Driver ${driver.name} is currently marked on Leave.`);
  }

  const cap = validateVehicleCapacity(payloadKg, vehicle.maxLoadKg);
  if (!cap.allowed) blockers.push(cap.reason);

  const conflict = detectTripResourceConflict(activeTrips, vehicle.id, driver.id);
  if (conflict.hasConflict) blockers.push(conflict.reason);

  const lic = isComplianceExpiringSoon(driver.licenceValidTill, 45, refDateIso);
  if (lic.expired) {
    blockers.push(`Compliance block: Driver ${driver.name}'s commercial licence expired on ${driver.licenceValidTill}.`);
  } else if (lic.expiringSoon) {
    warnings.push(`Driver licence expires in ${lic.daysRemaining} day(s) (${driver.licenceValidTill}).`);
  }

  const ins = isComplianceExpiringSoon(vehicle.insuranceValidTill, 45, refDateIso);
  if (ins.expired) {
    blockers.push(`Compliance block: Vehicle ${vehicle.regNo} insurance expired on ${vehicle.insuranceValidTill}.`);
  } else if (ins.expiringSoon) {
    warnings.push(`Vehicle insurance expires in ${ins.daysRemaining} day(s) (${vehicle.insuranceValidTill}).`);
  }

  const permit = isComplianceExpiringSoon(vehicle.permitValidTill, 45, refDateIso);
  if (permit.expired) {
    blockers.push(`Compliance block: Vehicle ${vehicle.regNo} state permit expired on ${vehicle.permitValidTill}.`);
  } else if (permit.expiringSoon) {
    warnings.push(`State permit expires in ${permit.daysRemaining} day(s) (${vehicle.permitValidTill}).`);
  }

  const rc = isComplianceExpiringSoon(vehicle.rcValidTill, 45, refDateIso);
  if (rc.expired) {
    blockers.push(`Compliance block: Vehicle ${vehicle.regNo} RC registration expired on ${vehicle.rcValidTill}.`);
  }

  if (cap.utilizationPct >= 90 && cap.allowed) {
    warnings.push(`High load utilization (${cap.utilizationPct}%). Verify axle weight distribution during loading.`);
  }

  return {
    allowed: blockers.length === 0,
    blockers,
    warnings,
    utilizationPct: cap.utilizationPct,
  };
}

/**
 * Nearest-neighbor multi-stop route optimizer with 2-opt swap refinement.
 * Returns optimal school visit order, road-adjusted km, ETA minutes, fuel & CO₂.
 */
export function optimizeStopSequence(
  origin: LatLngPoint,
  stops: SchoolStopOption[],
  payloadKg: number
): OptimizedRoutePlan {
  if (stops.length === 0) {
    return {
      orderedStops: [],
      estimatedRoadKm: 0,
      estimatedDriveMinutes: 0,
      fuelLitres: 0,
      fuelCostInr: 0,
      co2Kg: 0,
    };
  }

  // 1. Greedy nearest neighbor starting from warehouse origin
  const remaining = [...stops];
  const ordered: SchoolStopOption[] = [];
  let current: LatLngPoint = origin;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const d = haversineKm(current, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    current = picked;
  }

  // 2. 2-opt refinement for 3+ stops to remove crossing paths
  const pathLength = (seq: SchoolStopOption[]): number => {
    let total = haversineKm(origin, seq[0]);
    for (let i = 0; i < seq.length - 1; i += 1) {
      total += haversineKm(seq[i], seq[i + 1]);
    }
    return total;
  };

  if (ordered.length >= 3) {
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < ordered.length - 1; i += 1) {
        for (let j = i + 1; j < ordered.length; j += 1) {
          const candidate = [
            ...ordered.slice(0, i),
            ...ordered.slice(i, j + 1).reverse(),
            ...ordered.slice(j + 1),
          ];
          if (pathLength(candidate) + 0.05 < pathLength(ordered)) {
            ordered.splice(0, ordered.length, ...candidate);
            improved = true;
          }
        }
      }
    }
  }

  const straightKm = pathLength(ordered);
  // Road winding multiplier (1.22x typical Tamil Nadu / Andhra highway & town roads)
  const estimatedRoadKm = Number(Math.max(2, straightKm * 1.22).toFixed(1));
  // Avg loaded solar truck speed ~40 km/h + 25 min unloading buffer per school
  const estimatedDriveMinutes = Math.round((estimatedRoadKm / 40) * 60 + ordered.length * 25);
  const fuel = estimateTripFuelAndCost(estimatedRoadKm, payloadKg);

  return {
    orderedStops: ordered,
    estimatedRoadKm,
    estimatedDriveMinutes,
    fuelLitres: fuel.fuelLitres,
    fuelCostInr: fuel.fuelCostInr,
    co2Kg: fuel.co2Kg,
  };
}

/**
 * Recommends the closest Regional Warehouse Hub, best-fit compliant available vehicle,
 * compliant available driver, calculated payload weight, and optimized stop order.
 */
export function recommendOptimalDispatch(
  selectedSchools: SchoolStopOption[],
  vehicles: VehicleRecord[],
  drivers: DriverRecord[],
  activeTrips: LogisticsTrip[],
  refDateIso = '2026-12-29'
): OptimalDispatchRecommendation {
  const hubs = Object.values(WAREHOUSE_HUBS);
  const warnings: string[] = [];

  // 1. Pick warehouse hub with minimum average distance to selected schools
  let bestHub = hubs[0];
  if (selectedSchools.length > 0) {
    let bestScore = Infinity;
    for (const hub of hubs) {
      const avgDist =
        selectedSchools.reduce((sum, sc) => sum + haversineKm(hub, sc), 0) / selectedSchools.length;
      if (avgDist < bestScore) {
        bestScore = avgDist;
        bestHub = hub;
      }
    }
  }

  const estimatedPayloadKg = calculateEstimatedSolarPayloadKg(selectedSchools);

  // 2. Find best-fit compliant vehicle (smallest maxLoadKg >= payloadKg that is available & compliant)
  const eligibleVehicles = vehicles
    .filter((v) => {
      if (v.status === 'Maintenance') return false;
      const ins = isComplianceExpiringSoon(v.insuranceValidTill, 45, refDateIso);
      const permit = isComplianceExpiringSoon(v.permitValidTill, 45, refDateIso);
      const rc = isComplianceExpiringSoon(v.rcValidTill, 45, refDateIso);
      if (ins.expired || permit.expired || rc.expired) return false;
      if (v.maxLoadKg < estimatedPayloadKg) return false;
      const busy = detectTripResourceConflict(activeTrips, v.id, '__none__').hasConflict;
      return !busy;
    })
    .sort((a, b) => a.maxLoadKg - b.maxLoadKg);

  const recommendedVehicle = eligibleVehicles[0];
  if (!recommendedVehicle) {
    warnings.push(
      `No idle compliant vehicle currently fits ${estimatedPayloadKg.toLocaleString('en-IN')} kg payload — split stops or release a completed trip.`
    );
  }

  // 3. Find compliant available driver (prefer Available, valid licence, not on active trip)
  const eligibleDrivers = drivers
    .filter((d) => {
      if (d.status === 'Leave') return false;
      const lic = isComplianceExpiringSoon(d.licenceValidTill, 45, refDateIso);
      if (lic.expired) return false;
      const busy = detectTripResourceConflict(activeTrips, '__none__', d.id).hasConflict;
      return !busy;
    })
    .sort((a, b) => a.tripsCompleted - b.tripsCompleted); // balance workload toward fewer trips

  const recommendedDriver = eligibleDrivers[0];
  if (!recommendedDriver) {
    warnings.push('No idle compliant driver available right now — reassign or close an active trip.');
  }

  const routePlan = optimizeStopSequence(bestHub, selectedSchools, estimatedPayloadKg);

  return {
    warehouseHub: bestHub,
    recommendedVehicle,
    recommendedDriver,
    estimatedPayloadKg,
    routePlan,
    warnings,
  };
}

/**
 * Annexure A K.17–K.26 Expense Policy & Anti-Duplicate Guard.
 */
export function evaluateExpenseClaimPolicy(
  candidate: {
    category: 'Fuel' | 'Toll & Parking' | 'Travel' | 'Food' | 'Accommodation';
    amountINR: number;
    receiptRef: string;
    hasUploadedProof?: boolean;
  },
  existingClaims: { receiptRef: string; claimRef: string }[]
): ExpensePolicyEvaluation {
  const capINR = EXPENSE_POLICY_CAPS_INR[candidate.category];
  if (!Number.isFinite(candidate.amountINR) || candidate.amountINR <= 0) {
    return {
      allowed: false,
      withinPolicyCap: false,
      capINR,
      requiresReceiptUpload: true,
      error: 'Enter a valid expense amount greater than ₹0.',
    };
  }

  const cleanRef = candidate.receiptRef.trim().toUpperCase();
  if (!cleanRef || cleanRef.length < 4) {
    return {
      allowed: false,
      withinPolicyCap: candidate.amountINR <= capINR,
      capINR,
      requiresReceiptUpload: true,
      error: 'A valid receipt / bill reference (min 4 characters) is required (K.23).',
    };
  }

  const duplicate = existingClaims.find(
    (c) => c.receiptRef.trim().toUpperCase() === cleanRef
  );
  if (duplicate) {
    return {
      allowed: false,
      withinPolicyCap: candidate.amountINR <= capINR,
      capINR,
      requiresReceiptUpload: true,
      error: `Duplicate receipt blocked (K.23): "${cleanRef}" was already claimed under ${duplicate.claimRef}.`,
    };
  }

  const withinPolicyCap = candidate.amountINR <= capINR;
  const requiresReceiptUpload = !withinPolicyCap || candidate.amountINR >= 500;

  if (!withinPolicyCap && !candidate.hasUploadedProof) {
    return {
      allowed: false,
      withinPolicyCap: false,
      capINR,
      requiresReceiptUpload: true,
      error: `Policy cap exceeded: ${candidate.category} claim ₹${candidate.amountINR.toLocaleString('en-IN')} exceeds the ₹${capINR.toLocaleString('en-IN')} field limit. Upload the bill photo below first to route with Finance exception proof.`,
    };
  }

  return {
    allowed: true,
    withinPolicyCap,
    capINR,
    requiresReceiptUpload,
    warning: !withinPolicyCap
      ? `Exceeds ₹${capINR.toLocaleString('en-IN')} standard ${candidate.category} cap — flagged for RM-01 Finance Exception Review.`
      : undefined,
  };
}
