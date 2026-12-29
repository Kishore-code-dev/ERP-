import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  CheckCircle2,
  CloudOff,
  Download,
  Eye,
  FileText,
  Lock,
  MapPin,
  PenTool,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { PortalRoleBadge } from '../privacy/dataPrivacyPolicy';
import {
  PROOF_CATEGORY_LABELS,
  PROOF_VAULT_EVENT,
  ProofCategory,
  ProofMediaItem,
  filterProofForRole,
  filterProofForSchool,
  loadProofVault,
  saveProofVault,
  syncOfflineProofItems,
} from './proofVault';

interface ProofGalleryPanelProps {
  roleBadge: PortalRoleBadge;
  schoolFilter?: string;
  categoryFilter?: ProofCategory | ProofCategory[];
  title?: string;
  emptyMessage?: string;
  allowDelete?: boolean;
  columns?: 1 | 2;
  onSyncComplete?: (syncedCount: number) => void;
}

export const ProofGalleryPanel: React.FC<ProofGalleryPanelProps> = ({
  roleBadge,
  schoolFilter,
  categoryFilter,
  title = 'Authenticated Proof Vault',
  emptyMessage = 'No authenticated proof media uploaded yet. Capture a geo-tagged photo or PDF above to build the verifiable audit trail.',
  allowDelete = false,
  columns = 2,
  onSyncComplete,
}) => {
  const [vault, setVault] = useState<ProofMediaItem[]>(() => loadProofVault());
  const [inspectItem, setInspectItem] = useState<ProofMediaItem | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setVault(loadProofVault());
    window.addEventListener(PROOF_VAULT_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PROOF_VAULT_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    if (!inspectItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectItem]);

  const visibleItems = useMemo(() => {
    let scoped = filterProofForRole(vault, roleBadge);
    if (schoolFilter && schoolFilter.trim()) {
      scoped = filterProofForSchool(scoped, schoolFilter);
    }
    if (categoryFilter) {
      const allowed = Array.isArray(categoryFilter) ? categoryFilter : [categoryFilter];
      scoped = scoped.filter((item) => allowed.includes(item.category));
    }
    return scoped;
  }, [vault, roleBadge, schoolFilter, categoryFilter]);

  const offlineCount = useMemo(
    () => visibleItems.filter((item) => item.syncStatus === 'queued-offline').length,
    [visibleItems]
  );

  const handleSyncOffline = () => {
    const { updated, syncedCount } = syncOfflineProofItems(vault);
    if (syncedCount > 0) {
      saveProofVault(updated);
      setVault(updated);
      setSyncNotice(`Synced ${syncedCount} offline proof item${syncedCount === 1 ? '' : 's'} to the Authenticated Proof Vault.`);
      onSyncComplete?.(syncedCount);
      window.setTimeout(() => setSyncNotice(null), 4000);
    }
  };

  const handleDelete = (id: string) => {
    const next = vault.filter((item) => item.id !== id);
    saveProofVault(next);
    setVault(next);
    if (inspectItem?.id === id) setInspectItem(null);
  };

  return (
    <div className="rounded-[22px] bg-black/30 border border-white/14 p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-white font-bold">
          <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
          <span>{title}</span>
          <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#f6d48f] font-mono text-[10px]">
            {visibleItems.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {offlineCount > 0 && (
            <button
              type="button"
              onClick={handleSyncOffline}
              className="px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Sync Offline Queue ({offlineCount})</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1 text-[10px] text-[#cdc3b6] font-mono">
            <Lock className="w-3 h-3 text-[#f6d48f]" />
            {roleBadge === 'GA-01' || roleBadge === 'SM-01'
              ? 'Package O: Gov-Shared Proofs Only'
              : `Role Scope: ${roleBadge}`}
          </span>
        </div>
      </div>

      {syncNotice && (
        <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{syncNotice}</span>
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="p-5 rounded-2xl bg-black/25 border border-dashed border-white/12 text-center text-[#cdc3b6] text-[11px] flex flex-col items-center gap-1.5">
          <Camera className="w-5 h-5 text-[#f6d48f]/60" />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${columns === 2 ? 'md:grid-cols-2' : ''} gap-3`}>
          {visibleItems.map((item) => {
            const isImage = item.mimeType.startsWith('image/');
            return (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-[#13100d]/90 border border-white/14 hover:border-[#f6d48f]/40 transition-colors flex flex-col gap-2.5"
              >
                <div className="flex gap-3 items-start">
                  {isImage ? (
                    <button
                      type="button"
                      onClick={() => setInspectItem(item)}
                      aria-label={`Inspect photo ${item.title}`}
                      className="w-24 h-20 rounded-xl overflow-hidden border border-white/15 shrink-0 group relative bg-black"
                    >
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setInspectItem(item)}
                      aria-label={`Inspect document ${item.title}`}
                      className="w-24 h-20 rounded-xl bg-white/[0.06] border border-white/15 flex flex-col items-center justify-center text-[#f6d48f] shrink-0 hover:bg-white/10"
                    >
                      <FileText className="w-6 h-6" />
                      <span className="text-[9px] font-mono mt-1">PDF Proof</span>
                    </button>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#f3cd82]/15 text-[#f6d48f] border border-[#f6d48f]/30 text-[9.5px] font-bold">
                        {PROOF_CATEGORY_LABELS[item.category]}
                      </span>
                      {item.syncStatus === 'queued-offline' ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[9.5px] font-bold">
                          <CloudOff className="w-2.5 h-2.5" /> Offline Queue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/18 text-emerald-300 text-[9.5px] font-bold">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Synced
                        </span>
                      )}
                    </div>

                    <div className="font-bold text-white truncate" title={item.title}>
                      {item.title}
                    </div>
                    <div className="text-[10.5px] text-[#cdc3b6] truncate">
                      {item.schoolName} ({item.schoolCode})
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-mono text-[#b8ae9f]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#f6d48f]" />
                        {item.gpsCoords}
                      </span>
                      <span>{item.capturedAt}</span>
                    </div>
                  </div>
                </div>

                {item.signatureDataUrl && (
                  <div className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <PenTool className="w-3 h-3 text-[#f6d48f] shrink-0" />
                      <div className="truncate text-[10.5px] text-[#efe8de]">
                        Signed: <strong className="text-white">{item.signerName || 'Authorized Signatory'}</strong>
                        {item.signerRole ? <span className="text-[#cdc3b6]"> · {item.signerRole}</span> : null}
                      </div>
                    </div>
                    <img
                      src={item.signatureDataUrl}
                      alt={`Signature of ${item.signerName || 'signatory'}`}
                      className="h-7 w-20 object-contain rounded bg-[#1a1510] border border-white/10 shrink-0"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-[10px]">
                  <div className="flex items-center gap-2 font-mono text-[#cdc3b6]">
                    <span className="text-[#f6d48f] font-bold">{item.checksum}</span>
                    <span>· {item.uploaderBadge}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-sans font-semibold ${
                        item.visibility === 'gov-shared'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-rose-500/15 text-rose-200'
                      }`}
                    >
                      {item.visibility === 'gov-shared' ? 'Gov Shared' : 'Internal Only'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInspectItem(item)}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3 text-[#f6d48f]" /> Inspect
                    </button>
                    <a
                      href={item.dataUrl}
                      download={item.fileName}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Download className="w-3 h-3 text-[#f6d48f]" /> Save
                    </a>
                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete proof ${item.title}`}
                        className="p-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Portal Lightbox for Proof Inspection */}
      {inspectItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Proof inspection: ${inspectItem.title}`}
            className="fixed inset-0 z-[110] pointer-events-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setInspectItem(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#14110e] border border-[#f6d48f]/35 shadow-2xl p-5 space-y-4 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f3cd82]/18 text-[#f6d48f] border border-[#f6d48f]/35 text-[10px] font-bold">
                      {PROOF_CATEGORY_LABELS[inspectItem.category]}
                    </span>
                    <span className="font-mono text-[11px] text-emerald-300 font-bold">
                      {inspectItem.checksum}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{inspectItem.title}</h3>
                  <div className="text-[11px] text-[#cdc3b6]">
                    {inspectItem.schoolName} ({inspectItem.schoolCode}) · Uploaded by {inspectItem.uploadedBy} ({inspectItem.uploaderBadge})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectItem(null)}
                  aria-label="Close proof inspector"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {inspectItem.mimeType.startsWith('image/') ? (
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black flex justify-center">
                  <img
                    src={inspectItem.dataUrl}
                    alt={inspectItem.title}
                    className="max-h-[420px] w-auto object-contain"
                  />
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-black/40 border border-white/15 flex flex-col items-center gap-2 text-center">
                  <FileText className="w-10 h-10 text-[#f6d48f]" />
                  <div className="font-bold text-white">{inspectItem.fileName}</div>
                  <div className="text-[11px] text-[#cdc3b6]">
                    PDF Document · {(inspectItem.sizeBytes / 1024).toFixed(1)} KB
                  </div>
                  <a
                    href={inspectItem.dataUrl}
                    download={inspectItem.fileName}
                    className="mt-1 px-4 py-2 rounded-full lg-primary-btn font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF Proof
                  </a>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-[10px] uppercase tracking-wider text-[#f6d48f] font-bold">
                    Geo-Tag &amp; Audit Metadata
                  </div>
                  <div className="font-mono text-[11px] text-white">GPS: {inspectItem.gpsCoords}</div>
                  <div className="font-mono text-[11px] text-[#cdc3b6]">Captured: {inspectItem.capturedAt}</div>
                  <div className="text-[11px] text-[#efe8de] pt-1">{inspectItem.notes}</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#f6d48f] font-bold">
                    Digital Signature Acknowledgment
                  </div>
                  {inspectItem.signatureDataUrl ? (
                    <>
                      <img
                        src={inspectItem.signatureDataUrl}
                        alt="Captured digital signature"
                        className="w-full h-20 object-contain rounded-xl bg-[#181410] border border-white/12"
                      />
                      <div className="text-[11px] text-white font-semibold">
                        {inspectItem.signerName || 'Authorized Representative'}
                        {inspectItem.signerRole ? (
                          <span className="text-[#cdc3b6] font-normal"> — {inspectItem.signerRole}</span>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-[#cdc3b6]">
                      No wet/digital signature attached to this media item.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/12">
                <a
                  href={inspectItem.dataUrl}
                  download={inspectItem.fileName}
                  className="px-4 py-2 rounded-full lg-primary-btn font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download Verified Copy
                </a>
                <button
                  type="button"
                  onClick={() => setInspectItem(null)}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
