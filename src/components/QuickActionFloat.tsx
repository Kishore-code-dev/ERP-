import React from 'react';
import { Command, Bell, Sliders, Home, Sparkles } from 'lucide-react';

interface QuickActionFloatProps {
  onOpenCommandPalette: () => void;
  onToggleApprovals: () => void;
  onOpenSwitcher: () => void;
  onGoToHub: () => void;
  isHub: boolean;
  pendingApprovalsCount: number;
}

export const QuickActionFloat: React.FC<QuickActionFloatProps> = ({
  onOpenCommandPalette,
  onToggleApprovals,
  onOpenSwitcher,
  onGoToHub,
  isHub,
  pendingApprovalsCount,
}) => {
  return (
    <aside aria-label="Quick Actions" className="fixed bottom-6 right-6 z-30 hidden sm:flex items-center gap-2 p-2 rounded-full lg-glass shadow-[0_12px_36px_rgba(0,0,0,0.65)] border border-[#f6d48f]/35 backdrop-blur-xl animate-fade-in">
      {!isHub && (
        <button
          onClick={onGoToHub}
          className="flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
          title="Return to Master Centerline Hub"
        >
          <Home className="w-4 h-4 text-[#f6d48f]" />
          <span>Hub</span>
        </button>
      )}

      <button
        onClick={onOpenCommandPalette}
        className="flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-gradient-to-r from-[#f6d48f] to-[#e39a4b] text-[#090807] hover:opacity-95 text-xs font-bold shadow-[0_4px_16px_rgba(246,212,143,0.4)] transition-all"
        title="Command Palette (Cmd+K)"
      >
        <Command className="w-4 h-4" />
        <span>Command (⌘K)</span>
      </button>

      <button
        onClick={onOpenSwitcher}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors relative"
        title="Switch Portal"
      >
        <Sliders className="w-4 h-4 text-[#f6d48f]" />
      </button>

      <button
        onClick={onToggleApprovals}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors relative"
        title="Approvals & Notifications Inbox"
      >
        <Bell className="w-4 h-4 text-[#f6d48f]" />
        {pendingApprovalsCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#e86a38] text-[10px] font-bold text-white flex items-center justify-center shadow-md">
            {pendingApprovalsCount}
          </span>
        )}
      </button>
    </aside>
  );
};
