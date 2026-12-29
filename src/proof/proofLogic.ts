import { SOLAR_SCHOOL_CATALOG, haversineKm } from '../fleetPortal/logic';
import type { ProofCategory, ProofMediaItem } from './proofVault';

export interface ParsedCoords {
  lat: number;
  lng: number;
}

export interface GeofenceEvaluation {
  status: 'verified' | 'warning' | 'outside-geofence' | 'unregistered' | 'invalid';
  distanceM: number | null;
  registeredCoords?: string;
  matchedSchoolName?: string;
  requiresOverrideReason: boolean;
  message: string;
}

export interface DuplicateProofCheck {
  isDuplicate: boolean;
  severity: 'none' | 'block' | 'warn';
  matchedItem?: ProofMediaItem;
  message?: string;
}

/**
 * Parses a "lat, lng" string (with optional trailing label like "13.0213, 80.2231 (GHSS Saidapet)").
 */
export const parseGpsString = (raw: string): ParsedCoords | null => {
  if (!raw || typeof raw !== 'string') return null;
  const match = raw.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
};

/**
 * Finds the registered school catalog entry matching schoolCode or schoolName tokens.
 */
export const findRegisteredSchoolPin = (schoolCode: string, schoolName: string) => {
  const codeQ = (schoolCode || '').trim().toLowerCase();
  const nameQ = (schoolName || '').trim().toLowerCase();
  if (codeQ) {
    const exactCode = SOLAR_SCHOOL_CATALOG.find((s) => s.schoolCode.toLowerCase() === codeQ);
    if (exactCode) return exactCode;
  }
  if (nameQ) {
    const exactName = SOLAR_SCHOOL_CATALOG.find((s) => s.schoolName.toLowerCase() === nameQ);
    if (exactName) return exactName;
    const tokens = nameQ
      .split(/[\s,.-]+/)
      .filter((t) => t.length >= 4 && !['govt', 'school', 'ghss', 'high', 'higher', 'secondary', 'model'].includes(t));
    if (tokens.length > 0) {
      const tokenMatch = SOLAR_SCHOOL_CATALOG.find((s) =>
        tokens.some((tok) => s.schoolName.toLowerCase().includes(tok))
      );
      if (tokenMatch) return tokenMatch;
    }
  }
  return undefined;
};

/**
 * Annexure A C.06 / E.25 / F.50 — School GPS Geofence Verification.
 * - <= 150m: Verified on-site
 * - 151m–500m: Drift warning (allowed with caution)
 * - > 500m: Outside geofence (blocks upload unless explicit override justification is supplied)
 */
export const evaluateSchoolGeofence = (
  gpsCoords: string,
  schoolCode: string,
  schoolName: string,
  category: ProofCategory
): GeofenceEvaluation => {
  // Expense receipts (fuel pumps, toll plazas, hotels) naturally happen away from school sites
  if (category === 'expense-receipt') {
    const parsed = parseGpsString(gpsCoords);
    if (!parsed) {
      return {
        status: 'invalid',
        distanceM: null,
        requiresOverrideReason: false,
        message: 'Enter valid GPS coordinates (lat, lng) for the receipt capture location.',
      };
    }
    return {
      status: 'verified',
      distanceM: 0,
      requiresOverrideReason: false,
      message: 'Off-site commercial receipt GPS recorded (school geofence not required).',
    };
  }

  const parsed = parseGpsString(gpsCoords);
  if (!parsed) {
    return {
      status: 'invalid',
      distanceM: null,
      requiresOverrideReason: true,
      message: 'Invalid GPS format. Expected "lat, lng" (e.g., 13.0213, 80.2231).',
    };
  }

  const registered = findRegisteredSchoolPin(schoolCode, schoolName);
  if (!registered) {
    return {
      status: 'unregistered',
      distanceM: null,
      requiresOverrideReason: false,
      message: 'School pin not in local catalog — GPS coordinates logged as field-reported.',
    };
  }

  const distM = Math.round(haversineKm(parsed, { lat: registered.lat, lng: registered.lng }) * 1000);
  const regStr = `${registered.lat.toFixed(4)}, ${registered.lng.toFixed(4)}`;

  if (distM <= 150) {
    return {
      status: 'verified',
      distanceM: distM,
      registeredCoords: regStr,
      matchedSchoolName: registered.schoolName,
      requiresOverrideReason: false,
      message: `Geofence Verified (${distM}m from ${registered.schoolName} pin).`,
    };
  }

  if (distM <= 500) {
    return {
      status: 'warning',
      distanceM: distM,
      registeredCoords: regStr,
      matchedSchoolName: registered.schoolName,
      requiresOverrideReason: false,
      message: `GPS Drift Warning: ${distM}m from registered school pin (tolerance 150m).`,
    };
  }

  const kmText = distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${distM}m`;
  return {
    status: 'outside-geofence',
    distanceM: distM,
    registeredCoords: regStr,
    matchedSchoolName: registered.schoolName,
    requiresOverrideReason: true,
    message: `Outside School Geofence (${kmText} from ${registered.schoolName}). Enter an override justification or snap to live site GPS.`,
  };
};

/**
 * Generates a deterministic fingerprint for the actual uploaded file payload
 * to catch duplicate receipt claims (K.23) or recycled site photos across schools.
 */
export const computeMediaFingerprint = (dataUrl: string, sizeBytes: number): string => {
  const sample = `${sizeBytes}|${dataUrl.slice(0, 128)}|${dataUrl.slice(-128)}`;
  let hash = 2166136261;
  for (let i = 0; i < sample.length; i += 1) {
    hash ^= sample.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `FP-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
};

/**
 * Anti-fraud duplicate media detector:
 * - For `expense-receipt`: HARD BLOCKS reusing the exact same receipt file in another claim.
 * - For site/delivery photos: warns if the exact same image file was already uploaded under another school.
 */
export const detectDuplicateProof = (
  candidate: { dataUrl: string; sizeBytes: number; fileName: string; category: ProofCategory; schoolCode: string },
  existingItems: ProofMediaItem[]
): DuplicateProofCheck => {
  const candFp = computeMediaFingerprint(candidate.dataUrl, candidate.sizeBytes);

  for (const item of existingItems) {
    const itemFp = computeMediaFingerprint(item.dataUrl, item.sizeBytes);
    const samePayload = itemFp === candFp && item.sizeBytes === candidate.sizeBytes;
    if (!samePayload) continue;

    if (candidate.category === 'expense-receipt' && item.category === 'expense-receipt') {
      return {
        isDuplicate: true,
        severity: 'block',
        matchedItem: item,
        message: `Duplicate expense bill blocked (K.23 anti-fraud): this exact receipt was already uploaded under ${item.checksum} (${item.capturedAt}).`,
      };
    }

    if (item.schoolCode.toLowerCase() !== candidate.schoolCode.toLowerCase()) {
      return {
        isDuplicate: true,
        severity: 'warn',
        matchedItem: item,
        message: `Recycled photo detected: identical image was already uploaded for ${item.schoolName} (${item.checksum}). Confirm this is not a cross-school copy.`,
      };
    }
  }

  return { isDuplicate: false, severity: 'none' };
};
