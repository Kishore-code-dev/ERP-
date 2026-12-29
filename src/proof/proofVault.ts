import type { PortalRoleBadge } from '../privacy/dataPrivacyPolicy';

export type ProofCategory =
  | 'site-survey'
  | 'delivery-epod'
  | 'installation-before'
  | 'installation-during'
  | 'installation-after'
  | 'commissioning-test'
  | 'gov-inspection'
  | 'expense-receipt'
  | 'equipment-qr';

export type ProofVisibility = 'gov-shared' | 'internal-finance' | 'field-ops';

export interface ProofMediaItem {
  id: string;
  category: ProofCategory;
  visibility: ProofVisibility;
  schoolCode: string;
  schoolName: string;
  projectCode?: string;
  tripRef?: string;
  title: string;
  notes: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  signatureDataUrl?: string;
  signerName?: string;
  signerRole?: string;
  gpsCoords: string;
  capturedAt: string;
  uploadedBy: string;
  uploaderBadge: PortalRoleBadge;
  syncStatus: 'synced' | 'queued-offline';
  checksum: string;
}

export const PROOF_VAULT_STORAGE_KEY = 'enil_authenticated_proof_vault_v1';
export const PROOF_VAULT_EVENT = 'enil-proof-vault-updated';

export const ALLOWED_PROOF_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export const MAX_RAW_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB before client compression

export const PROOF_CATEGORY_LABELS: Record<ProofCategory, string> = {
  'site-survey': 'Site Survey Proof (C.30)',
  'delivery-epod': 'Material Delivery ePOD (E.28–E.31)',
  'installation-before': 'Before Installation Photo (F.47)',
  'installation-during': 'During Installation Photo (F.48)',
  'installation-after': 'After Installation Photo (F.49)',
  'commissioning-test': 'Commissioning Test Proof (G.23)',
  'gov-inspection': 'Official Gov Inspection (G.35)',
  'expense-receipt': 'Expense Receipt / Bill (K.23)',
  'equipment-qr': 'Equipment Serial / QR Proof (F.42)',
};

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Annexure A O.20 — Secure file upload validation.
 * Rejects disallowed MIME types (HTML/SVG/JS/executables) and oversized payloads.
 */
export const validateUploadFile = (file: {
  name: string;
  type: string;
  size: number;
}): UploadValidationResult => {
  const nameLower = (file.name || '').trim().toLowerCase();
  const typeLower = (file.type || '').trim().toLowerCase();

  if (!nameLower) {
    return { valid: false, error: 'File name is required.' };
  }

  const forbiddenExt = ['.html', '.htm', '.svg', '.js', '.mjs', '.exe', '.sh', '.bat', '.php'];
  if (forbiddenExt.some((ext) => nameLower.endsWith(ext))) {
    return { valid: false, error: 'Blocked file type for security compliance (O.20). Upload JPG, PNG, WebP, or PDF only.' };
  }

  if (!ALLOWED_PROOF_MIME_TYPES.has(typeLower)) {
    return { valid: false, error: `Unsupported file format "${file.type || 'unknown'}". Use JPG, PNG, WebP, or PDF.` };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'File appears to be empty.' };
  }

  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    return { valid: false, error: 'File exceeds the 8 MB limit. Please capture or choose a smaller file.' };
  }

  return { valid: true };
};

export const defaultVisibilityForCategory = (category: ProofCategory): ProofVisibility => {
  if (category === 'expense-receipt') return 'internal-finance';
  return 'gov-shared';
};

export const buildProofChecksum = (parts: string[]): string => {
  const text = parts.join('|');
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `PRF-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
};

/**
 * Enforces Annexure A Package O visibility boundaries on uploaded proof media:
 * - Government Authority (GA-01) and School Admin (SM-01) NEVER see internal expense receipts.
 * - Subcontractor (SC-01) cannot view commercial finance receipts from other teams.
 */
export const filterProofForRole = (
  items: ProofMediaItem[],
  roleBadge: PortalRoleBadge
): ProofMediaItem[] => {
  if (roleBadge === 'GA-01' || roleBadge === 'SM-01') {
    return items.filter((item) => item.visibility === 'gov-shared');
  }
  if (roleBadge === 'SC-01') {
    return items.filter(
      (item) => item.visibility === 'gov-shared' || item.uploaderBadge === 'SC-01'
    );
  }
  return items;
};

export const filterProofForSchool = (
  items: ProofMediaItem[],
  schoolNameOrCode: string
): ProofMediaItem[] => {
  const q = schoolNameOrCode.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const scName = item.schoolName.toLowerCase();
    const scCode = item.schoolCode.toLowerCase();
    const proj = (item.projectCode || '').toLowerCase();
    // Match full or partial tokens like "Saidapet" <-> "GHSS Saidapet" <-> "Govt. Higher Secondary School, Saidapet"
    if (scName === q || scCode === q || proj === q) return true;
    const tokens = q.split(/[\s,.-]+/).filter((t) => t.length >= 4 && !['govt', 'school', 'ghss', 'high', 'higher', 'secondary'].includes(t));
    return tokens.some((tok) => scName.includes(tok));
  });
};

export const syncOfflineProofItems = (items: ProofMediaItem[]): {
  updated: ProofMediaItem[];
  syncedCount: number;
} => {
  let syncedCount = 0;
  const updated = items.map((item) => {
    if (item.syncStatus === 'queued-offline') {
      syncedCount += 1;
      return { ...item, syncStatus: 'synced' as const };
    }
    return item;
  });
  return { updated, syncedCount };
};

export const loadProofVault = (): ProofMediaItem[] => {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(PROOF_VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
};

export const saveProofVault = (items: ProofMediaItem[]): { ok: boolean; error?: string } => {
  try {
    if (typeof localStorage !== 'undefined') {
      // Keep latest 40 proof records to avoid exceeding browser localStorage quota
      const bounded = items.slice(0, 40);
      localStorage.setItem(PROOF_VAULT_STORAGE_KEY, JSON.stringify(bounded));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PROOF_VAULT_EVENT));
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage limit reached. Remove older large proof files or upload compressed photos.',
    };
  }
};

export const addProofItemToVault = (item: ProofMediaItem): {
  items: ProofMediaItem[];
  saved: boolean;
  error?: string;
} => {
  const existing = loadProofVault();
  const next = [item, ...existing];
  const res = saveProofVault(next);
  return { items: next, saved: res.ok, error: res.error };
};
