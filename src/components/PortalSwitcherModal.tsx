import React, { useState } from 'react';
import {
  X,
  Search,
  PlusCircle,
  Layers,
  ArrowRight,
  Activity,
  Users,
} from 'lucide-react';
import { Portal } from '../types/portal';

interface PortalSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  portals: Portal[];
  currentPortal: Portal | null;
  onSelectPortal: (portal: Portal | null) => void;
  onOpenRegisterModal: () => void;
  onGoToHub: () => void;
}

export const PortalSwitcherModal: React.FC<PortalSwitcherModalProps> = ({
  isOpen,
  onClose,
  portals,
  currentPortal,
  onSelectPortal,
  onOpenRegisterModal,
  onGoToHub,
}) => {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  if (!isOpen) return null;

  const departments = ['all', ...Array.from(new Set(portals.map((p) => p.department)))];

  const filteredPortals = portals.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.tagline.toLowerCase().includes(search.toLowerCase());

    const matchesDept = selectedDept === 'all' || p.department === selectedDept;

    return matchesSearch && matchesDept;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enterprise Portal Switcher"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0a0908]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-4xl rounded-[26px] lg-glass shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#a39589]/25 flex items-center justify-between bg-[#0a0908]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#f6d48f]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <span>Enterprise Portal Switcher</span>
                <span className="text-xs font-mono font-medium text-[#d6e9f7]">
                  · {portals.length} Connected
                </span>
              </h2>
              <p className="text-xs text-[#b5a89c]">
                Centralized gateway to all business units, operational modules, and governance layers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full lg-tool text-[#dfd7ce] hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Department Filters */}
        <div className="p-6 border-b border-[#a39589]/25 bg-[#0a0908]/35 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b5a89c]" />
              <input
                type="text"
                placeholder="Search portals by name, code, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0a0908]/75 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                onGoToHub();
                onClose();
              }}
              className="px-4 py-2 rounded-xl lg-tile hover:bg-[#14110f]/80 text-[#d6e9f7] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Activity className="w-3.5 h-3.5 text-[#8ec5e8]" />
              <span>Master Centerline Hub</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] font-semibold text-[#b5a89c] mr-1">Filter:</span>
            {departments.map((dept) => (
              <button
                type="button"
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedDept === dept
                    ? 'lg-primary-btn font-semibold'
                    : 'text-[#dfd7ce] hover:text-white hover:bg-white/10 border border-[#a39589]/25'
                }`}
              >
                {dept === 'all' ? 'All Portals' : dept}
              </button>
            ))}
          </div>
        </div>

        {/* Portal Cards Grid */}
        <div className="p-6 max-h-[55vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPortals.map((portal) => {
            const isCurrent = currentPortal?.id === portal.id;
            return (
              <button
                type="button"
                key={portal.id}
                onClick={() => {
                  onSelectPortal(portal);
                  onClose();
                }}
                className={`group rounded-2xl p-4 border transition-all text-left flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-[#14110f]/85 border-[#f6d48f]/60'
                    : 'lg-tile hover:bg-[#14110f]/65 hover:border-[#a39589]/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-mono font-bold text-[#d6e9f7] shrink-0">
                        {portal.code}
                      </span>
                      <span className="text-[#a39589]">·</span>
                      <span className="text-[11px] text-[#b5a89c] font-medium truncate">
                        {portal.department}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-semibold uppercase text-[#8ec5e8] shrink-0">
                      {portal.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-[#f6d48f] transition-colors mb-1">
                    {portal.name}
                  </h3>
                  <p className="text-xs text-[#dfd7ce] line-clamp-2 mb-3">
                    {portal.tagline}
                  </p>

                  <div className="mb-3 space-y-1">
                    <div className="text-[10.5px] font-semibold text-[#b5a89c]">
                      Included Modules ({portal.modules.length})
                    </div>
                    <div className="text-[11px] text-[#dfd7ce] leading-relaxed">
                      {portal.modules.map((m) => m.name).join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="w-full pt-2.5 border-t border-[#a39589]/25 flex items-center justify-between text-[11px] text-[#b5a89c]">
                  <div className="flex items-center gap-1.5 truncate">
                    <Users className="w-3.5 h-3.5 text-[#c97834] shrink-0" />
                    <span className="truncate">{portal.leadRole}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#f6d48f] font-semibold group-hover:translate-x-0.5 transition-transform shrink-0">
                    <span>{isCurrent ? 'Current Portal' : 'Open Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#a39589]/25 bg-[#0a0908]/50 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#b5a89c]">
            Add new division portals with custom modules and governance controls anytime.
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRegisterModal();
            }}
            className="px-4 py-2 rounded-full lg-primary-btn text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Register New Portal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
