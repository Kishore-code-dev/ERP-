import React, { useState } from 'react';
import {
  X,
  Search,
  Building2,
  CheckCircle2,
  PlusCircle,
  Layers,
  ArrowRight,
  Shield,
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Enterprise Portal Switcher
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {portals.length} Connected Portals
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Centralized gateway to all business units, operational modules, and governance layers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Department Filters */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/40 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search portals by name, code, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <button
              onClick={() => {
                onGoToHub();
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span>Master Centerline Hub</span>
            </button>
          </div>

          {/* Department chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 uppercase">Filter:</span>
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedDept === dept
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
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
              <div
                key={portal.id}
                onClick={() => {
                  onSelectPortal(portal);
                  onClose();
                }}
                className={`group cursor-pointer rounded-xl p-4 border transition-all text-left relative overflow-hidden ${
                  isCurrent
                    ? 'bg-slate-800/90 border-blue-500/60 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/30'
                    : 'bg-slate-800/40 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800/70'
                }`}
              >
                {/* Top badges */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded font-bold bg-slate-900 text-blue-300 border border-slate-700">
                      {portal.code}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium truncate">
                      {portal.department}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {portal.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors mb-1">
                  {portal.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                  {portal.tagline}
                </p>

                {/* Modules chips */}
                <div className="mb-3 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-500">
                    Included Modules ({portal.modules.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {portal.modules.map((m) => (
                      <span
                        key={m.id}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-900/80 text-slate-300 border border-slate-700/60"
                      >
                        {m.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer metadata */}
                <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{portal.leadRole}</span>
                  </div>
                  <div className="flex items-center gap-1 text-blue-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <span>{isCurrent ? 'Current Portal' : 'Open Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Need to add your next portal? Provide its name and functionalities anytime.
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenRegisterModal();
            }}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Register New Portal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
