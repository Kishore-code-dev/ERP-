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
  canManagePortals?: boolean;
}

export const PortalSwitcherModal: React.FC<PortalSwitcherModalProps> = ({
  isOpen,
  onClose,
  portals,
  currentPortal,
  onSelectPortal,
  onOpenRegisterModal,
  onGoToHub,
  canManagePortals = false,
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl rounded-[28px] lg-glass shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#f6d48f]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Enterprise Portal Switcher</span>
                <span className="text-xs font-mono text-[#f6d48f]">({portals.length})</span>
              </h2>
              <p className="text-xs text-white/70">
                Centralized gateway to your eligible business units and operational workspaces
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full lg-tool text-white flex items-center justify-center"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-5 sm:p-6 border-b border-white/14 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/60" />
              <input
                type="text"
                placeholder="Search portals by name, code, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 h-10 rounded-full bg-black/45 border border-white/18 text-white text-xs placeholder:text-white/45 focus:outline-none focus:border-[#f6d48f]"
              />
            </div>
            <button
              onClick={() => {
                onGoToHub();
                onClose();
              }}
              className="px-4 h-10 rounded-full lg-tool text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Activity className="w-3.5 h-3.5 text-[#f6d48f]" />
              <span>Master Centerline Hub</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedDept === dept
                    ? 'lg-primary-btn font-semibold'
                    : 'lg-tile text-white/80 hover:text-white'
                }`}
              >
                {dept === 'all' ? 'All Portals' : dept}
              </button>
            ))}
          </div>
        </div>

        {/* Portal Cards Grid */}
        <div className="p-5 sm:p-6 max-h-[55vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPortals.map((portal) => {
            const isCurrent = currentPortal?.id === portal.id;
            return (
              <div
                key={portal.id}
                onClick={() => {
                  onSelectPortal(portal);
                  onClose();
                }}
                className={`group cursor-pointer rounded-2xl p-4 border transition-all text-left ${
                  isCurrent
                    ? 'lg-tile border-[#f6d48f]/65 ring-1 ring-[#f6d48f]/35'
                    : 'lg-tile border-white/14 hover:border-white/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-mono font-bold text-[#f6d48f]">
                      {portal.code}
                    </span>
                    <span className="text-[11px] text-white/70 truncate">{portal.department}</span>
                  </div>
                  <span className="text-[10.5px] font-semibold capitalize text-[#c3ddf2]">
                    {portal.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-[#fff1d0] transition-colors mb-1">
                  {portal.name}
                </h3>
                <p className="text-xs text-white/70 line-clamp-2 mb-3">{portal.tagline}</p>

                <div className="pt-2.5 border-t border-white/12 flex items-center justify-between text-[11px] text-white/70">
                  <div className="flex items-center gap-1.5 truncate">
                    <Users className="w-3.5 h-3.5 text-white/60" />
                    <span className="truncate">{portal.leadRole}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#f6d48f] font-semibold shrink-0">
                    <span>{isCurrent ? 'Current Portal' : 'Open Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer (Admin Only) */}
        {canManagePortals && (
          <div className="px-6 py-4 border-t border-white/16 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-white/70">
              Register a new enterprise division portal directly into OmniCenter.
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenRegisterModal();
              }}
              className="px-4 h-9 rounded-full lg-primary-btn text-xs font-semibold flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register New Portal</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
