import React from 'react';
import {
  Layers,
  Search,
  Bell,
  PlusCircle,
  ChevronDown,
  Building2,
  CheckCircle2,
  Sliders,
  Shield,
  Command,
  LogOut,
} from 'lucide-react';
import { Portal, UserRole, ApprovalItem } from '../types/portal';
import { PortalUserAccount } from '../auth/portalAuth';

interface HeaderProps {
  portals: Portal[];
  currentPortal: Portal | null;
  onSelectPortal: (portal: Portal | null) => void;
  onOpenRegisterModal: () => void;
  onOpenSwitcherModal: () => void;
  onOpenCommandPalette: () => void;
  onToggleApprovals: () => void;
  pendingApprovals: ApprovalItem[];
  currentUserRole: UserRole;
  allRoles: UserRole[];
  onSelectRole: (role: UserRole) => void;
  isHubView: boolean;
  onGoToHub: () => void;
  authUser?: PortalUserAccount | null;
  onSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  portals,
  currentPortal,
  onSelectPortal,
  onOpenRegisterModal,
  onOpenSwitcherModal,
  onOpenCommandPalette,
  onToggleApprovals,
  pendingApprovals,
  currentUserRole,
  allRoles,
  onSelectRole,
  isHubView,
  onGoToHub,
  authUser,
  onSignOut,
}) => {
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = React.useState(false);

  const pendingCount = pendingApprovals.filter((a) => a.status === 'pending').length;

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left Brand & Centerline Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={onGoToHub}
              className="flex items-center gap-2.5 text-left group transition-all"
              title="Return to Master Centerline Hub"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base tracking-tight text-white group-hover:text-blue-300 transition-colors">
                    OmniCenter
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    Centerline
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  Enterprise Multi-Portal Suite
                </p>
              </div>
            </button>

            {/* Separator */}
            <div className="h-6 w-px bg-slate-700/60 hidden md:block" />

            {/* Current Portal Indicator & Switcher Button */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setPortalDropdownOpen(!portalDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                  !isHubView && currentPortal
                    ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-slate-600'
                    : 'bg-blue-950/40 border-blue-500/40 text-blue-300 hover:bg-blue-950/60'
                }`}
                aria-expanded={portalDropdownOpen}
                aria-haspopup="true"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                <span className="max-w-[160px] truncate">
                  {isHubView || !currentPortal ? 'Master Centerline Hub' : currentPortal.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {portalDropdownOpen && (
                <div
                  className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onMouseLeave={() => setPortalDropdownOpen(false)}
                >
                  <div className="text-[11px] font-semibold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    Select Active Portal ({portals.length})
                  </div>
                  <button
                    onClick={() => {
                      onGoToHub();
                      setPortalDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                      isHubView
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-400" />
                      <div>
                        <div className="font-semibold">Master Centerline Hub</div>
                        <div className="text-[10px] text-slate-400">All Enterprise Portals</div>
                      </div>
                    </div>
                    {isHubView && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                  </button>

                  <div className="my-1.5 border-t border-slate-800" />

                  <div className="max-h-60 overflow-y-auto space-y-1">
                    {portals.map((p) => {
                      const isActive = !isHubView && currentPortal?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            onSelectPortal(p);
                            setPortalDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                            isActive
                              ? 'bg-blue-600/20 text-blue-200 border border-blue-500/30 font-semibold'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              {p.code}
                            </span>
                            <span className="truncate">{p.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 ml-1">
                            {p.modules.length} mods
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setPortalDropdownOpen(false);
                        onOpenSwitcherModal();
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 font-medium px-2 py-1"
                    >
                      View All Portals Grid
                    </button>
                    <button
                      onClick={() => {
                        setPortalDropdownOpen(false);
                        onOpenRegisterModal();
                      }}
                      className="text-[11px] bg-blue-600 hover:bg-blue-500 text-white font-medium px-2.5 py-1 rounded-md"
                    >
                      + Register Portal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Command Palette Trigger / Global Search */}
          <div className="flex-1 max-w-md mx-2 hidden sm:block">
            <button
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/80 text-xs text-slate-400 hover:border-slate-600 hover:text-slate-200 transition-all shadow-inner"
            >
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>Jump to portal, module, or metric...</span>
              </div>
              <div className="flex items-center gap-1 font-mono text-[10px] bg-slate-700/60 px-1.5 py-0.5 rounded text-slate-300 border border-slate-600/50">
                <Command className="w-2.5 h-2.5" /> K
              </div>
            </button>
          </div>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2.5">
            {/* Quick Register Portal Button (Super Admin / full access) */}
            {(!authUser || authUser.allowedPortals.includes('*')) && (
              <button
                onClick={onOpenRegisterModal}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all active:scale-95"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Register Portal</span>
              </button>
            )}

            {/* Central Governance Approvals Inbox Button */}
            <button
              onClick={onToggleApprovals}
              className="relative p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
              aria-label="Central Enterprise Approvals Inbox"
              title="Central Enterprise Approvals Inbox"
            >
              <Bell className="w-4 h-4" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Switcher Button for Mobile */}
            <button
              onClick={onOpenSwitcherModal}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 md:hidden"
              aria-label="Open Portals Switcher"
              title="Open Portals Switcher"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all"
                aria-expanded={roleDropdownOpen}
                aria-haspopup="true"
              >
                <img
                  src={currentUserRole.avatar}
                  alt={currentUserRole.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-600"
                />
                <div className="text-left hidden xl:block">
                  <div className="text-xs font-semibold text-slate-200 leading-tight">
                    {authUser ? authUser.name : currentUserRole.name}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight">
                    {authUser ? authUser.title : currentUserRole.title}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
              </button>

              {roleDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onMouseLeave={() => setRoleDropdownOpen(false)}
                >
                  <div className="text-[11px] font-semibold text-slate-400 px-3 py-1.5 uppercase tracking-wider flex items-center justify-between">
                    <span>Active Executive Role</span>
                    <Shield className="w-3 h-3 text-slate-500" />
                  </div>
                  <div className="space-y-1">
                    {allRoles.map((role) => {
                      const isCurrent = role.id === currentUserRole.id;
                      return (
                        <button
                          key={role.id}
                          onClick={() => {
                            onSelectRole(role);
                            setRoleDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                            isCurrent
                              ? 'bg-blue-600/20 text-blue-200 border border-blue-500/30 font-medium'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <img
                            src={role.avatar}
                            alt={role.name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <div className="flex-1 truncate">
                            <div className="font-semibold text-slate-200 truncate">{role.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">{role.title}</div>
                          </div>
                          {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {onSignOut && (
              <button
                onClick={onSignOut}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/80 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold transition-colors"
                title="Sign out of OmniCenter"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
