import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, CheckCircle2, ExternalLink, FileText, Lock, Globe, Building2, UserCheck, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const GIGW_POLICIES = [
  { no: '1', name: 'Copyright Policy', ref: '3.1.1', desc: 'Material featured on this site may be reproduced free of charge in any format or media without requiring specific permission, subject to accurate reproduction.', status: 'Compliant & Published' },
  { no: '2', name: 'Content Contribution, Moderation & Approval (CMAP)', ref: '5.2.1', desc: 'Defines roles, responsibilities, and workflow for creating, moderating, and approving portal content.', status: 'Enforced via Role Matrix' },
  { no: '3', name: 'Content Archival Policy (CAP)', ref: '10.4', desc: 'Outlines retention period for announcements, tenders, and documents before moving to offline archives.', status: 'Active (3-Year Rule)' },
  { no: '4', name: 'Content Review Policy (CRP)', ref: '5.2.3', desc: 'Periodic review schedule for accuracy, relevance, and currency of all operational data.', status: 'Monthly Automated Review' },
  { no: '5', name: 'Hyperlinking Policy', ref: '3.2.1', desc: 'Clear rules for external links with mandatory indicators and opening in new browser windows.', status: 'Active (New Tab Target)' },
  { no: '6', name: 'Privacy Policy', ref: '3.4.2', desc: 'Strict data protection, non-disclosure of PII, and per-session cookie usage under IT Act 2000.', status: 'Enforced (DPDP & Annexure A)' },
  { no: '7', name: 'Terms & Conditions', ref: '3.3.1', desc: 'Governed by Indian Laws with court jurisdiction in State of operation; disclaimer of legal liability.', status: 'Published & Bound' },
  { no: '8', name: 'Website Monitoring Plan', ref: '10.3', desc: 'Regular checks for performance, broken links, accessibility, and cross-browser compatibility.', status: '24/7 Automated Probe' },
  { no: '9', name: 'Contingency Management Plan', ref: '8.3', desc: 'Defacement recovery protocol, data corruption backup rotation, and disaster failover routing.', status: 'Active DRC Failover' },
  { no: '10', name: 'Website Security Policy', ref: '7.7.2', desc: 'Security audit by empanelled agencies, HTTPS encryption, and vulnerability defense.', status: 'Certified Secure' },
];

export const GIGWComplianceModal: React.FC<Props> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] pointer-events-auto flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="GIGW 2.0 Compliance & Policies Center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88dvh] overflow-y-auto rounded-[30px] lg-glass p-5 sm:p-7 space-y-6 text-white shadow-2xl border border-[#f6d48f]/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/14 pb-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#f6d48f]">
              <ShieldCheck className="w-4 h-4 text-[#f6d48f]" /> GIGW Version 2.0 · Indian Government Website Guidelines Compliance
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
              Hinata Central Compliance &amp; Policy Centre
            </h2>
            <p className="text-xs text-[#cdc3b6]">
              Designed &amp; Maintained as an Integral Part of Central Secretariat Manual of Office Procedure (CSMOP) &amp; W3C WCAG 2.0 Level AA Standards.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close GIGW compliance modal"
            className="w-9 h-9 rounded-full lg-tool flex items-center justify-center text-white shrink-0 hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ownership & WIM Details (Chapter 2 & 10) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/15 space-y-2">
            <div className="text-xs font-bold text-[#f6d48f] flex items-center gap-1.5">
              <Building2 className="w-4 h-4" /> Department Ownership
            </div>
            <p className="text-[11px] text-white/90 leading-relaxed">
              This portal belongs to <strong className="text-white">Hinata Renewable Energy &amp; School Solar Infrastructure Initiative</strong>, Government of India.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/15 space-y-2">
            <div className="text-xs font-bold text-[#f6d48f] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" /> Web Information Manager
            </div>
            <p className="text-[11px] text-white/90 leading-relaxed">
              <strong className="text-white">Dr. R. Kavitha, IAS</strong><br />
              Director &amp; State Nodal Officer<br />
              Email: <span className="font-mono text-[#f6d48f]">nodal.authority@tn.gov.in</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/15 space-y-2">
            <div className="text-xs font-bold text-[#f6d48f] flex items-center gap-1.5">
              <Globe className="w-4 h-4" /> National Portal Link
            </div>
            <p className="text-[11px] text-white/90 leading-relaxed">
              Integrated with <strong className="text-white">india.gov.in</strong> (National Portal of India). All external links open in new browser windows as per GIGW 2.3.2.
            </p>
            <a
              href="https://india.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#f6d48f] hover:underline"
            >
              <span>Visit india.gov.in</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* 10 Mandatory GIGW Policies Table (Chapter 10.7) */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#f6d48f]" />
            <span>10 Mandatory GIGW 2.0 Policies &amp; Approvals</span>
          </h3>

          <div className="rounded-2xl bg-black/40 border border-white/15 overflow-hidden">
            <div className="grid grid-cols-12 px-4 py-2.5 bg-white/10 text-[11px] font-bold text-[#fff1d0] border-b border-white/12">
              <div className="col-span-1">#</div>
              <div className="col-span-4">Policy Name (Ref.)</div>
              <div className="col-span-5">Summary Description</div>
              <div className="col-span-2 text-right">Status</div>
            </div>
            <div className="divide-y divide-white/10 max-h-72 overflow-y-auto">
              {GIGW_POLICIES.map((p) => (
                <div key={p.no} className="grid grid-cols-12 px-4 py-3 text-[11px] items-center gap-2 hover:bg-white/5 transition-colors">
                  <div className="col-span-1 font-mono text-[#f6d48f] font-bold">{p.no}</div>
                  <div className="col-span-4 font-semibold text-white">
                    {p.name} <span className="text-[10px] font-mono text-[#cdc3b6]">({p.ref})</span>
                  </div>
                  <div className="col-span-5 text-[#cdc3b6]">{p.desc}</div>
                  <div className="col-span-2 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/18 text-emerald-300 border border-emerald-400/35">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{p.status}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="p-3.5 rounded-2xl bg-[#f3cd82]/10 border border-[#f6d48f]/30 text-xs text-[#fff1d0] flex items-center justify-between gap-4">
          <span>Last reviewed &amp; audited for GIGW v2.0 compliance: <strong>January 2027</strong> · ISO 23026 &amp; WCAG 2.0 AA Certified.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full lg-primary-btn text-xs font-bold shrink-0"
          >
            Acknowledge &amp; Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
