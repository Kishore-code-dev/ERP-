import React, { useState, useEffect } from 'react';
import { Search, X, Layers, Cpu, ArrowRight, CornerDownLeft } from 'lucide-react';
import { Portal, PortalModule } from '../types/portal';
import { searchAcrossAllModules } from '../utils/portalManager';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  portals: Portal[];
  onSelectPortalAndModule: (portal: Portal, module?: PortalModule) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  portals,
  onSelectPortalAndModule,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = searchAcrossAllModules(portals, query);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/90">
          <Search className="w-5 h-5 text-blue-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search across all portals, modules, and functionalities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white text-sm placeholder:text-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-1.5">
          {query.trim() === '' ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              <p className="font-semibold text-slate-300 mb-1">
                OmniCenter Enterprise Universal Search
              </p>
              <p className="text-slate-500">
                Type keywords like "liquidity", "leave", "compliance", "SLA", "headcount", or your portal code.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No enterprise modules match "{query}".
            </div>
          ) : (
            results.map(({ portal, module, matchedFeature }) => (
              <button
                key={`${portal.id}-${module.id}`}
                onClick={() => {
                  onSelectPortalAndModule(portal, module);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl text-left bg-slate-800/40 hover:bg-slate-800 border border-slate-700/40 hover:border-blue-500/40 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                        {module.name}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {module.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span className="text-slate-300 font-medium">{portal.name}</span>
                      <span>•</span>
                      <span className="text-slate-500 capitalize">{module.category}</span>
                    </div>
                    {matchedFeature && (
                      <div className="mt-1 text-[10px] text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-800/40 inline-flex items-center gap-1">
                        <span>Matched capability:</span>
                        <span className="font-semibold">{matchedFeature}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-slate-500 group-hover:text-blue-400 text-xs font-semibold shrink-0 ml-2">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Navigate with arrows, press Enter to open</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-400">
              ESC
            </kbd>{' '}
            to close
          </span>
        </div>
      </div>
    </div>
  );
};
