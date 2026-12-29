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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="relative w-full max-w-2xl rounded-[26px] lg-glass shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Bar */}
        <div className="p-4 border-b border-white/14 flex items-center gap-3 bg-white/[0.04]">
          <Search className="w-5 h-5 text-[#f6d48f] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search across eligible portals, modules, and capabilities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white text-sm placeholder:text-[#b9ae9e] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#cdc3b6] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-1.5">
          {query.trim() === '' ? (
            <div className="p-6 text-center text-[#cdc3b6] text-xs">
              <p className="font-semibold text-white mb-1">
                OmniCenter Enterprise Universal Search
              </p>
              <p className="text-[#b9ae9e]">
                Search across your eligible portals, operational modules, or enter a portal code.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-[#b9ae9e] text-xs">
              No eligible modules match "{query}".
            </div>
          ) : (
            results.map(({ portal, module, matchedFeature }) => (
              <button
                key={`${portal.id}-${module.id}`}
                onClick={() => {
                  onSelectPortalAndModule(portal, module);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl text-left lg-tile hover:border-[#f3cd82]/45 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#f3cd82]/14 border border-[#f3cd82]/32 flex items-center justify-center text-[#f6d48f] shrink-0 mt-0.5">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-white group-hover:text-[#f6d48f] transition-colors">
                        {module.name}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white/10 text-[#dfd7ce] border border-white/14">
                        {module.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#cdc3b6] flex items-center gap-2">
                      <span className="text-[#ebe5dc] font-medium">{portal.name}</span>
                      <span>•</span>
                      <span className="text-[#b9ae9e] capitalize">{module.category}</span>
                    </div>
                    {matchedFeature && (
                      <div className="mt-1 text-[10px] text-[#f6d48f] bg-[#f3cd82]/12 px-2 py-0.5 rounded-full border border-[#f3cd82]/30 inline-flex items-center gap-1">
                        <span>Matched capability:</span>
                        <span className="font-semibold">{matchedFeature}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[#cdc3b6] group-hover:text-[#f6d48f] text-xs font-semibold shrink-0 ml-2 transition-colors">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t border-white/14 bg-white/[0.03] flex items-center justify-between text-[11px] text-[#b9ae9e] font-mono">
          <span>Navigate with arrows, press Enter to open</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/16 text-[#e7e0d6]">
              ESC
            </kbd>{' '}
            to close
          </span>
        </div>
      </div>
    </div>
  );
};
