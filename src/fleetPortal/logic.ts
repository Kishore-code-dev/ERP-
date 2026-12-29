import type { DriverRecord, VehicleRecord } from '../logisticsMgmt/types';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface WarehouseHubCoord {
  code: string;
  name: string;
  zone: string;
  district: string;
  lat: number;
  lng: number;
}

export interface SchoolStopOption {
  schoolCode: string;
  schoolName: string;
  zone: string;
  district: string;
  lat: number;
  lng: number;
  capacityKw: number;
  defaultQty: number;
}

export interface FieldOfficerAssignment {
  id: string;
  empId: string;
  name: string;
  role: 'Survey Officer' | 'Field Engineer' | 'District Coordinator' | 'Fleet Driver' | 'QA Inspector';
  phone: string;
  zone: string;
  district: string;
  assignedSchools: string[];
  status: 'Active' | 'On Field' | 'On Leave';
  lastUpdated: string;
}

export const FLEET_ROSTER_STORAGE_KEY = 'enil_fleet_officer_roster_v1';

export const WAREHOUSE_HUBS: Record<string, WarehouseHubCoord> = {
  'RW-CHN-01': {
    code: 'RW-CHN-01',
    name: 'Chennai Regional Solar Hub (Guindy)',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    lat: 13.0067,
    lng: 80.2206,
  },
  'RW-MDU-02': {
    code: 'RW-MDU-02',
    name: 'Madurai South Regional Warehouse',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    lat: 9.9252,
    lng: 78.1198,
  },
  'RW-CBE-03': {
    code: 'RW-CBE-03',
    name: 'Coimbatore West Solar Depot',
    zone: 'Coimbatore & West Zone',
    district: 'Coimbatore',
    lat: 11.0168,
    lng: 76.9558,
  },
  'RW-VZG-04': {
    code: 'RW-VZG-04',
    name: 'Tiruchirappalli Central Solar Depot',
    zone: 'Trichy & Central Zone',
    district: 'Tiruchirappalli',
    lat: 10.7905,
    lng: 78.7047,
  },
};

export const SOLAR_SCHOOL_CATALOG: SchoolStopOption[] = [
  { schoolCode: 'SCH-CHN-001', schoolName: 'GHSS Saidapet', zone: 'Chennai & North Zone', district: 'Chennai', lat: 13.0213, lng: 80.2231, capacityKw: 25, defaultQty: 48 },
  { schoolCode: 'SCH-CHN-004', schoolName: 'GHSS Velachery', zone: 'Chennai & North Zone', district: 'Chennai', lat: 12.9756, lng: 80.2207, capacityKw: 15, defaultQty: 30 },
  { schoolCode: 'SCH-CHN-009', schoolName: 'Govt Model HSS Ashok Nagar', zone: 'Chennai & North Zone', district: 'Chennai', lat: 13.0373, lng: 80.2123, capacityKw: 20, defaultQty: 38 },
  { schoolCode: 'SCH-CHN-014', schoolName: 'GHSS Tambaram', zone: 'Chennai & North Zone', district: 'Chengalpattu', lat: 12.9249, lng: 80.1000, capacityKw: 20, defaultQty: 40 },
  { schoolCode: 'SCH-MDU-002', schoolName: 'GGHSS Tallakulam', zone: 'Madurai & South Zone', district: 'Madurai', lat: 9.9355, lng: 78.1332, capacityKw: 25, defaultQty: 46 },
  { schoolCode: 'SCH-MDU-005', schoolName: 'GHSS Melur', zone: 'Madurai & South Zone', district: 'Madurai', lat: 10.0315, lng: 78.3380, capacityKw: 15, defaultQty: 28 },
  { schoolCode: 'SCH-MDU-009', schoolName: 'GHSS Thirumangalam', zone: 'Madurai & South Zone', district: 'Madurai', lat: 9.8235, lng: 77.9866, capacityKw: 20, defaultQty: 36 },
  { schoolCode: 'SCH-CBE-003', schoolName: 'GMHSS Peelamedu', zone: 'Coimbatore & West Zone', district: 'Coimbatore', lat: 11.0283, lng: 77.0028, capacityKw: 30, defaultQty: 58 },
  { schoolCode: 'SCH-CBE-007', schoolName: 'GHSS Pollachi', zone: 'Coimbatore & West Zone', district: 'Coimbatore', lat: 10.6581, lng: 77.0082, capacityKw: 20, defaultQty: 36 },
];

export const INITIAL_FIELD_ROSTER: FieldOfficerAssignment[] = [
  {
    id: 'fo-1',
    empId: 'ENIL-014',
    name: 'Karthik Subramanian',
    role: 'District Coordinator',
    phone: '+91 98401 22410',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    assignedSchools: ['GHSS Saidapet', 'GHSS Velachery'],
    status: 'On Field',
    lastUpdated: '2026-12-29',
  },
  {
    id: 'fo-2',
    empId: 'ENIL-022',
    name: 'Dr. Sundar V',
    role: 'QA Inspector',
    phone: '+91 94440 88211',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    assignedSchools: ['GHSS Saidapet', 'Govt Model HSS Ashok Nagar'],
    status: 'Active',
    lastUpdated: '2026-12-29',
  },
  {
    id: 'fo-3',
    empId: 'ENIL-048',
    name: 'Praveen Kumar',
    role: 'Survey Officer',
    phone: '+91 94430 61904',
    zone: 'Madurai & South Zone',
    district: 'Madurai',
    assignedSchools: ['GGHSS Tallakulam', 'GHSS Melur'],
    status: 'On Field',
    lastUpdated: '2026-12-29',
  },
  {
    id: 'fo-4',
    empId: 'ENIL-061',
    name: 'Harini Natarajan',
    role: 'Field Engineer',
    phone: '+91 98940 31502',
    zone: 'Coimbatore & West Zone',
    district: 'Coimbatore',
    assignedSchools: ['GMHSS Peelamedu', 'GHSS Pollachi'],
    status: 'Active',
    lastUpdated: '2026-12-29',
  },
  {
    id: 'fo-5',
    empId: 'DRV-101',
    name: 'Murugan P',
    role: 'Fleet Driver',
    phone: '+91 98409 11220',
    zone: 'Chennai & North Zone',
    district: 'Chennai',
    assignedSchools: ['GHSS Saidapet', 'GHSS Velachery'],
    status: 'On Field',
    lastUpdated: '2026-12-29',
  },
];

export function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function interpolateRoutePosition(
  path: LatLngPoint[],
  progress01: number
): { position: LatLngPoint; headingDeg: number; remainingKm: number; coveredKm: number; totalKm: number } {
  if (path.length === 0) {
    return {
      position: { lat: 13.0067, lng: 80.2206 },
      headingDeg: 0,
      remainingKm: 0,
      coveredKm: 0,
      totalKm: 0,
    };
  }
  if (path.length === 1) {
    return { position: path[0], headingDeg: 0, remainingKm: 0, coveredKm: 0, totalKm: 0 };
  }

  const clamped = Math.max(0, Math.min(1, progress01));
  const segLengths: number[] = [];
  let totalKm = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const d = haversineKm(path[i], path[i + 1]);
    segLengths.push(d);
    totalKm += d;
  }

  if (totalKm <= 0) {
    return { position: path[0], headingDeg: 0, remainingKm: 0, coveredKm: 0, totalKm: 0 };
  }

  const targetKm = totalKm * clamped;
  let accum = 0;
  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (accum + segLen >= targetKm || i === segLengths.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (targetKm - accum) / segLen)) : 0;
      const p1 = path[i];
      const p2 = path[i + 1];
      const lat = p1.lat + (p2.lat - p1.lat) * localT;
      const lng = p1.lng + (p2.lng - p1.lng) * localT;
      const headingDeg = Math.round(((Math.atan2(p2.lng - p1.lng, p2.lat - p1.lat) * 180) / Math.PI + 360) % 360);
      return {
        position: { lat, lng },
        headingDeg,
        coveredKm: Number(targetKm.toFixed(1)),
        remainingKm: Number(Math.max(0, totalKm - targetKm).toFixed(1)),
        totalKm: Number(totalKm.toFixed(1)),
      };
    }
    accum += segLen;
  }

  return {
    position: path[path.length - 1],
    headingDeg: 0,
    coveredKm: Number(totalKm.toFixed(1)),
    remainingKm: 0,
    totalKm: Number(totalKm.toFixed(1)),
  };
}

export function estimateTripFuelAndCost(
  distanceKm: number,
  loadKg: number
): { fuelLitres: number; fuelCostInr: number; kmPerLitre: number; co2Kg: number } {
  const safeDist = Math.max(0, distanceKm);
  const kmPerLitre = loadKg > 4500 ? 6.5 : loadKg > 2500 ? 8.2 : 10.5;
  const fuelLitres = Number((safeDist / kmPerLitre).toFixed(1));
  const fuelCostInr = Math.round(fuelLitres * 92.4);
  const co2Kg = Number((fuelLitres * 2.68).toFixed(1));
  return { fuelLitres, fuelCostInr, kmPerLitre, co2Kg };
}

export function isComplianceExpiringSoon(
  isoDate: string,
  withinDays = 45,
  refDateIso = '2026-12-29'
): { expired: boolean; expiringSoon: boolean; daysRemaining: number } {
  const target = Date.parse(`${isoDate}T00:00:00Z`);
  const ref = Date.parse(`${refDateIso}T00:00:00Z`);
  if (Number.isNaN(target) || Number.isNaN(ref)) {
    return { expired: false, expiringSoon: false, daysRemaining: 999 };
  }
  const daysRemaining = Math.round((target - ref) / (1000 * 60 * 60 * 24));
  return {
    expired: daysRemaining < 0,
    expiringSoon: daysRemaining >= 0 && daysRemaining <= withinDays,
    daysRemaining,
  };
}

export function validateNewDriver(
  input: { name: string; phone: string; licenceNo: string; licenceValidTill: string },
  existing: DriverRecord[]
): { valid: boolean; error?: string } {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return { valid: false, error: 'Driver full name is required (min 2 characters).' };
  }
  if (!input.phone.trim() || input.phone.replace(/\D/g, '').length < 10) {
    return { valid: false, error: 'Valid 10-digit driver contact number is required.' };
  }
  const cleanLic = input.licenceNo.trim().toUpperCase();
  if (cleanLic.length < 6) {
    return { valid: false, error: 'Valid commercial driving licence number is required.' };
  }
  if (existing.some((d) => d.licenceNo.trim().toUpperCase() === cleanLic)) {
    return { valid: false, error: `Licence number ${cleanLic} is already registered.` };
  }
  if (!input.licenceValidTill) {
    return { valid: false, error: 'Licence validity date is required.' };
  }
  return { valid: true };
}

export function validateNewVehicle(
  input: { regNo: string; type: string; makeModel: string; maxLoadKg: number; insuranceValidTill: string },
  existing: VehicleRecord[]
): { valid: boolean; error?: string } {
  const cleanReg = input.regNo.trim().toUpperCase();
  if (cleanReg.length < 6) {
    return { valid: false, error: 'Valid vehicle registration number (e.g. TN-01-XX-1234) is required.' };
  }
  if (existing.some((v) => v.regNo.trim().toUpperCase() === cleanReg)) {
    return { valid: false, error: `Vehicle ${cleanReg} is already registered in the fleet.` };
  }
  if (!input.type.trim() || !input.makeModel.trim()) {
    return { valid: false, error: 'Vehicle type and make/model are required.' };
  }
  if (!Number.isFinite(input.maxLoadKg) || input.maxLoadKg < 250 || input.maxLoadKg > 40000) {
    return { valid: false, error: 'Max payload capacity must be between 250 kg and 40,000 kg.' };
  }
  if (!input.insuranceValidTill) {
    return { valid: false, error: 'Insurance validity date is required.' };
  }
  return { valid: true };
}

export function assignOfficerToSchool(
  roster: FieldOfficerAssignment[],
  officerId: string,
  schoolName: string,
  today = '2026-12-29'
): FieldOfficerAssignment[] {
  const cleanSchool = schoolName.trim();
  if (!cleanSchool) return roster;
  return roster.map((officer) => {
    if (officer.id !== officerId) return officer;
    if (officer.assignedSchools.includes(cleanSchool)) return officer;
    return {
      ...officer,
      assignedSchools: [...officer.assignedSchools, cleanSchool],
      lastUpdated: today,
    };
  });
}

export function loadFieldRoster(): FieldOfficerAssignment[] {
  if (typeof window === 'undefined') return INITIAL_FIELD_ROSTER;
  try {
    const raw = window.localStorage.getItem(FLEET_ROSTER_STORAGE_KEY);
    if (!raw) return INITIAL_FIELD_ROSTER;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FIELD_ROSTER;
  } catch {
    return INITIAL_FIELD_ROSTER;
  }
}

export function saveFieldRoster(roster: FieldOfficerAssignment[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FLEET_ROSTER_STORAGE_KEY, JSON.stringify(roster));
  } catch {
    // ignore storage quota errors
  }
}
