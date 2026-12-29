import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CloudOff,
  FileText,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { PortalRoleBadge } from '../privacy/dataPrivacyPolicy';
import {
  PROOF_CATEGORY_LABELS,
  ProofCategory,
  ProofMediaItem,
  addProofItemToVault,
  buildProofChecksum,
  defaultVisibilityForCategory,
  loadProofVault,
  validateUploadFile,
} from './proofVault';
import {
  detectDuplicateProof,
  evaluateSchoolGeofence,
  findRegisteredSchoolPin,
} from './proofLogic';
import { detectCurrentGps, processProofFile } from './mediaProcessing';
import { DigitalSignaturePad } from './DigitalSignaturePad';

interface MediaProofUploaderProps {
  uploaderBadge: PortalRoleBadge;
  uploaderName: string;
  defaultCategory: ProofCategory;
  allowedCategories?: ProofCategory[];
  schoolCode: string;
  schoolName: string;
  projectCode?: string;
  tripRef?: string;
  includeSignature?: boolean;
  defaultSignerRole?: string;
  compact?: boolean;
  onUploaded?: (item: ProofMediaItem) => void;
}

export const MediaProofUploader: React.FC<MediaProofUploaderProps> = ({
  uploaderBadge,
  uploaderName,
  defaultCategory,
  allowedCategories,
  schoolCode,
  schoolName,
  projectCode,
  tripRef,
  includeSignature = false,
  defaultSignerRole = 'School Headmaster / Representative',
  compact = false,
  onUploaded,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<ProofCategory>(defaultCategory);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [gpsCoords, setGpsCoords] = useState(() => {
    const pin = findRegisteredSchoolPin(schoolCode, schoolName);
    return pin ? `${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}` : '13.0213, 80.2231';
  });
  const [geofenceOverrideReason, setGeofenceOverrideReason] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState<{
    dataUrl: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  } | null>(null);
  const [signerName, setSignerName] = useState('');
  const [signerRole, setSignerRole] = useState(defaultSignerRole);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | undefined>(undefined);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    const pin = findRegisteredSchoolPin(schoolCode, schoolName);
    if (pin) {
      setGpsCoords(`${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}`);
      setGeofenceOverrideReason('');
    }
  }, [schoolCode, schoolName]);

  const geofence = evaluateSchoolGeofence(gpsCoords, schoolCode, schoolName, category);

  const handleGrabGps = async () => {
    setDetectingGps(true);
    const coords = await detectCurrentGps();
    setGpsCoords(coords);
    setDetectingGps(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const check = validateUploadFile({ name: file.name, type: file.type, size: file.size });
    if (!check.valid) {
      setError(check.error || 'Invalid file.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setProcessing(true);
    const capturedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const processed = await processProofFile(file, {
      gpsCoords,
      capturedAt,
      tagLine: `${uploaderBadge} · ${schoolName || schoolCode} · ${PROOF_CATEGORY_LABELS[category]}`,
    });

    // Anti-fraud duplicate proof / receipt check (K.23 / O.20)
    const dupCheck = detectDuplicateProof(
      {
        dataUrl: processed.dataUrl,
        sizeBytes: processed.sizeBytes,
        fileName: file.name,
        category,
        schoolCode: schoolCode || 'SCH-GEN',
      },
      loadProofVault()
    );
    if (dupCheck.severity === 'block') {
      setError(dupCheck.message || 'Duplicate receipt blocked.');
      setDuplicateWarning(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setProcessing(false);
      return;
    }
    setDuplicateWarning(dupCheck.severity === 'warn' ? dupCheck.message || null : null);

    setPreview({
      dataUrl: processed.dataUrl,
      fileName: file.name,
      mimeType: processed.mimeType,
      sizeBytes: processed.sizeBytes,
    });
    if (!title.trim()) {
      setTitle(`${PROOF_CATEGORY_LABELS[category].split('(')[0].trim()} — ${schoolName || schoolCode}`);
    }
    setProcessing(false);
  };

  const handleSaveProof = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!preview) {
      setError('Please capture or attach a photo / PDF document as proof first.');
      return;
    }
    if (geofence.status === 'invalid') {
      setError(geofence.message);
      return;
    }
    if (geofence.requiresOverrideReason && geofenceOverrideReason.trim().length < 12) {
      setError(
        `${geofence.message} Provide at least 12 characters of override justification before saving.`
      );
      return;
    }
    if (includeSignature && !signatureDataUrl) {
      setError('Please capture the digital signature on the pad before saving.');
      return;
    }

    const dupReCheck = detectDuplicateProof(
      {
        dataUrl: preview.dataUrl,
        sizeBytes: preview.sizeBytes,
        fileName: preview.fileName,
        category,
        schoolCode: schoolCode || 'SCH-GEN',
      },
      loadProofVault()
    );
    if (dupReCheck.severity === 'block') {
      setError(dupReCheck.message || 'Duplicate receipt blocked.');
      return;
    }

    const capturedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const isOffline = simulateOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
    const checksum = buildProofChecksum([
      schoolCode,
      preview.fileName,
      gpsCoords,
      capturedAt,
      uploaderBadge,
    ]);

    const baseNotes = notes.trim() || 'Geo-tagged field proof captured in authenticated session.';
    const finalNotes = geofence.requiresOverrideReason
      ? `${baseNotes} [GEOFENCE OVERRIDE (${geofence.distanceM}m): ${geofenceOverrideReason.trim()}]`
      : baseNotes;

    const item: ProofMediaItem = {
      id: `prf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category,
      visibility: defaultVisibilityForCategory(category),
      schoolCode: schoolCode || 'SCH-GEN',
      schoolName: schoolName || 'Assigned School',
      projectCode,
      tripRef,
      title: title.trim() || preview.fileName,
      notes: finalNotes,
      fileName: preview.fileName,
      mimeType: preview.mimeType,
      sizeBytes: preview.sizeBytes,
      dataUrl: preview.dataUrl,
      signatureDataUrl,
      signerName: signerName.trim() || undefined,
      signerRole: signerName.trim() ? signerRole.trim() : undefined,
      gpsCoords,
      capturedAt,
      uploadedBy: uploaderName,
      uploaderBadge,
      syncStatus: isOffline ? 'queued-offline' : 'synced',
      checksum,
    };

    const res = addProofItemToVault(item);
    if (!res.saved) {
      setError(res.error || 'Could not save proof to browser vault.');
      return;
    }

    setSuccessMsg(
      isOffline
        ? `Queued offline (${checksum}). Will sync to Government Proof Vault when signal returns.`
        : `Authenticated proof saved (${checksum}) · Watermarked & verified.`
    );
    setPreview(null);
    setTitle('');
    setNotes('');
    setGeofenceOverrideReason('');
    setDuplicateWarning(null);
    setSignatureDataUrl(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onUploaded?.(item);
    setTimeout(() => setSuccessMsg(null), 4500);
  };

  const categoryChoices = allowedCategories || (Object.keys(PROOF_CATEGORY_LABELS) as ProofCategory[]);

  return (
    <form
      onSubmit={handleSaveProof}
      className={`rounded-[22px] bg-black/35 border border-white/15 ${compact ? 'p-3.5 space-y-3' : 'p-4 space-y-3.5'} text-xs`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-white font-bold">
          <Camera className="w-4 h-4 text-[#f6d48f]" />
          <span>Authenticated Media &amp; Geo-Tagged Proof Upload</span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f3cd82]/15 text-[#f6d48f] border border-[#f6d48f]/35 text-[10px] font-mono">
          <ShieldCheck className="w-3 h-3" /> {uploaderBadge} · O.20 Validated
        </span>
      </div>

      {error && (
        <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-[11px] flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="text-[10.5px] text-[#cdc3b6] font-semibold">Proof Category</label>
          <select
            aria-label="Proof Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ProofCategory)}
            className="w-full px-2.5 py-2 rounded-xl bg-[#14110f] border border-white/18 text-xs text-white focus:outline-none focus:border-[#f6d48f]"
          >
            {categoryChoices.map((cat) => (
              <option key={cat} value={cat}>
                {PROOF_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10.5px] text-[#cdc3b6] font-semibold">GPS Tag (Burned onto Photo)</label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={gpsCoords}
              onChange={(e) => setGpsCoords(e.target.value)}
              aria-label="GPS coordinates"
              className="flex-1 min-w-0 px-2.5 py-2 rounded-xl bg-black/50 border border-white/18 font-mono text-[11px] text-white"
            />
            <button
              type="button"
              onClick={handleGrabGps}
              disabled={detectingGps}
              className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/18 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
              title="Detect live GPS coordinates"
            >
              <MapPin className="w-3.5 h-3.5 text-[#f6d48f]" />
              <span>{detectingGps ? '...' : 'GPS'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live School GPS Geofence Verification Strip (C.06 / E.25) */}
      <div
        className={`p-2.5 rounded-xl border text-[11px] space-y-2 ${
          geofence.status === 'verified'
            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
            : geofence.status === 'outside-geofence' || geofence.status === 'invalid'
              ? 'bg-rose-500/12 border-rose-400/40 text-rose-200'
              : 'bg-amber-500/10 border-amber-400/35 text-amber-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{geofence.message}</span>
          </div>
          {geofence.registeredCoords && geofence.status !== 'verified' && (
            <button
              type="button"
              onClick={() => {
                setGpsCoords(geofence.registeredCoords!);
                setGeofenceOverrideReason('');
              }}
              className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-white text-[10px] font-bold shrink-0"
            >
              Snap to School Pin
            </button>
          )}
        </div>
        {geofence.requiresOverrideReason && geofence.status === 'outside-geofence' && (
          <input
            type="text"
            value={geofenceOverrideReason}
            onChange={(e) => setGeofenceOverrideReason(e.target.value)}
            placeholder="Required geofence override justification (min 12 chars, e.g., GPS shadow under steel roof)..."
            aria-label="Geofence override justification"
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-rose-400/40 text-xs text-white placeholder:text-rose-200/50"
          />
        )}
      </div>

      {duplicateWarning && (
        <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{duplicateWarning}</span>
        </div>
      )}

      {/* File / Camera Input */}
      <div className="p-3 rounded-2xl border border-dashed border-[#f6d48f]/40 bg-black/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5 text-[#f6d48f]" />
            <span>{processing ? 'Compressing & Watermarking GPS...' : 'Capture Photo or Attach PDF Proof'}</span>
          </div>
          <div className="text-[10.5px] text-[#cdc3b6]">
            JPG, PNG, WebP, or PDF (max 8 MB) · Auto-compressed with GPS &amp; timestamp watermark (M.79)
          </div>
        </div>
        <label className="px-3.5 py-2 rounded-full lg-primary-btn font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5 shrink-0 justify-center">
          <Camera className="w-3.5 h-3.5" />
          <span>Choose / Capture</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            capture="environment"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {/* Live Preview of Compressed + Watermarked Proof */}
      {preview && (
        <div className="p-3 rounded-2xl bg-[#12100d] border border-emerald-400/35 flex flex-col sm:flex-row gap-3 items-start">
          {preview.mimeType.startsWith('image/') ? (
            <img
              src={preview.dataUrl}
              alt={preview.fileName}
              className="w-full sm:w-44 h-28 object-cover rounded-xl border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-full sm:w-36 h-24 rounded-xl bg-white/8 border border-white/15 flex flex-col items-center justify-center text-[#f6d48f] shrink-0">
              <FileText className="w-6 h-6" />
              <span className="text-[10px] font-mono mt-1">PDF Document</span>
            </div>
          )}
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="text-xs font-bold text-emerald-300 truncate">{preview.fileName}</div>
            <div className="text-[10.5px] font-mono text-[#cdc3b6]">
              Compressed Size: {(preview.sizeBytes / 1024).toFixed(1)} KB · Visibility:{' '}
              <strong className="text-[#f6d48f]">
                {defaultVisibilityForCategory(category) === 'gov-shared'
                  ? 'Shared with Gov Proof Dossier'
                  : 'Internal Finance Only (Hidden from Gov)'}
              </strong>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Proof title"
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Field observations / serial numbers / quantity note..."
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>
        </div>
      )}

      {includeSignature && (
        <DigitalSignaturePad
          signerName={signerName}
          onSignerNameChange={setSignerName}
          signerRole={signerRole}
          onSignerRoleChange={setSignerRole}
          value={signatureDataUrl}
          onChange={setSignatureDataUrl}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <label className="inline-flex items-center gap-2 text-[11px] text-[#cdc3b6] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={simulateOffline}
            onChange={(e) => setSimulateOffline(e.target.checked)}
            className="rounded accent-[#f6d48f]"
          />
          <CloudOff className="w-3.5 h-3.5 text-amber-300" />
          <span>Queue offline (rural low-signal mode)</span>
        </label>

        <button
          type="submit"
          disabled={processing}
          className="px-4 py-2 rounded-full lg-primary-btn font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${processing ? 'animate-spin' : ''}`} />
          <span>{simulateOffline ? 'Queue Proof Offline' : 'Save Authenticated Proof'}</span>
        </button>
      </div>
    </form>
  );
};
