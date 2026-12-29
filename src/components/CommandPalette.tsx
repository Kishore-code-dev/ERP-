import React, { useState, useEffect } from 'react';
import { Search, X, Cpu, ArrowRight } from 'lucide-react';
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="OmniCenter Command Search"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0a0908]/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
    >
      <div className="relative w-full max-w-2xl rounded-[24px] lg-glass shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Bar */}
        <div className="p-4 border-b border-[#a39589]/25 flex items-center gap-3 bg-[#0a0908]/55">
          <Search className="w-5 h-5 text-[#f6d48f] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search across all portals, modules, and functionalities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white text-sm placeholder:text-[#8b8178] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full lg-tool text-[#dfd7ce] hover:text-white"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-1.5">
          {query.trim() === '' ? (
            <div className="p-6 text-center text-[#b5a89c] text-xs">
              <p className="font-semibold text-white mb-1 font-display text-sm">
                OmniCenter Universal Search
              </p>
              <p className="text-[#b5a89c]">
                Search keywords like &ldquo;forecast&rdquo;, &ldquo;solar&rdquo;, &ldquo;billing&rdquo;, &ldquo;compliance&rdquo;, or a portal code.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-[#b5a89c] text-xs">
              No enterprise modules match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map(({ portal, module, matchedFeature }) => (
              <button
                type="button"
                key={`${portal.id}-${module.id}`}
                onClick={() => {
                  onSelectPortalAndModule(portal, module);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl text-left lg-tile hover:bg-[#14110f]/75 hover:border-[#f6d48f]/45 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#14110f] border border-[#a39589]/35 flex items-center justify-center text-[#f6d48f] shrink-0 mt-0.5">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-white group-hover:text-[#f6d48f] transition-colors">
                        {module.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#d6e9f7]">
                        {module.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#b5a89c] flex items-center gap-2">
                      <span className="text-[#dfd7ce] font-medium">{portal.name}</span>
                      <span>·</span>
                      <span className="capitalize">{module.category}</span>
                    </div>
                    {matchedFeature && (
                      <div className="mt-1 text-[10.5px] text-[#8ec5e8]">
                        Matched capability: <span className="font-semibold">{matchedFeature}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[#b5a89c] group-hover:text-[#f6d48f] text-xs font-semibold shrink-0 ml-2">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t border-[#a39589]/25 bg-[#0a0908]/55 flex items-center justify-between text-[11px] text-[#b5a89c] font-mono">
          <span>Select a result to navigate directly</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-[#0a0908] rounded border border-[#a39589]/35 text-[#dfd7ce]">
              ESC
            </kbd>{' '}
            to close
          </span>
        </div>
      </div>
    </div>
  );
};
