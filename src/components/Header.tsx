import React from 'react';
import {
  Search,
  Bell,
  PlusCircle,
  ChevronDown,
  Building2,
  CheckCircle2,
  Sliders,
  Shield,
  ShieldCheck,
  Command,
  LogOut,
  Layers,
} from 'lucide-react';
import { Portal, UserRole, ApprovalItem } from '../types/portal';
import { PortalUserAccount } from '../auth/portalAuth';
import { HinataLogo } from './HinataLogo';
import { PrivacyScopeModal } from '../privacy/PrivacyScopeModal';
import { GIGWComplianceModal } from './GIGWComplianceModal';
import type { PortalRoleBadge } from '../privacy/dataPrivacyPolicy';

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
  canManagePortals?: boolean;
  language?: 'en' | 'ta' | 'hi';
  onLanguageChange?: (lang: 'en' | 'ta' | 'hi') => void;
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
  canManagePortals = false,
  language = 'en',
  onLanguageChange,
}) => {
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = React.useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = React.useState(false);
  const [gigwModalOpen, setGigwModalOpen] = React.useState(false);

  const activeBadge = (authUser?.badge || 'SA-00') as PortalRoleBadge;

  const pendingCount = pendingApprovals.filter((a) => a.status === 'pending').length;
  const displayName = authUser ? authUser.name : currentUserRole.name;
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'EN';

  return (
    <header className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-0 z-40 w-full px-3 sm:px-5 lg:px-7 xl:px-8 pointer-events-none text-white">
      <div className="relative w-full pointer-events-auto rounded-[28px] sm:rounded-[30px] px-3 sm:px-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[28px] sm:rounded-[30px] overflow-hidden lg-bar pointer-events-none"
        />
        <div className="relative z-10 flex items-center justify-between h-[52px] sm:h-[60px] gap-2 sm:gap-4">
          {/* Left Brand & Active Portal Chip */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => {
                setPortalDropdownOpen(false);
                setRoleDropdownOpen(false);
                onGoToHub();
              }}
              className="flex items-center gap-2 sm:gap-2.5 text-left group transition-colors whitespace-nowrap shrink-0"
              aria-label="OmniCenter Home"
              title="Return to Master Centerline Hub"
            >
              <HinataLogo size="md" />
            </button>

            <div className="h-5 w-px bg-white/22 hidden md:block shrink-0" />

            {/* Current Portal Switcher Chip */}
            <div className="relative hidden md:block shrink-0">
              <button
                onClick={() => setPortalDropdownOpen(!portalDropdownOpen)}
                className="flex items-center gap-2 px-3.5 h-9 lg-chip text-xs font-medium text-white hover:bg-black/55 hover:border-white/35 transition-colors whitespace-nowrap"
                aria-expanded={portalDropdownOpen}
                aria-haspopup="true"
              >
                <Building2 className="w-3.5 h-3.5 text-[#fff1d0] shrink-0" />
                <span className="max-w-[160px] xl:max-w-[190px] truncate">
                  {isHubView || !currentPortal ? 'Master Centerline Hub' : currentPortal.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/75 shrink-0" />
              </button>

              {portalDropdownOpen && (
                <div
                  className="absolute left-0 mt-3 w-[min(18rem,calc(100vw-1.5rem))] rounded-[26px] lg-glass p-2.5 z-50"
                  onMouseLeave={() => setPortalDropdownOpen(false)}
                >
                  <div className="text-[11px] font-semibold text-white/80 px-3 py-1.5 tracking-wide">
                    Select Active Portal ({portals.length})
                  </div>
                  <button
                    onClick={() => {
                      onGoToHub();
                      setPortalDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-medium text-left transition-colors ${
                      isHubView
                        ? 'lg-active-pill font-semibold'
                        : 'text-white/90 hover:bg-white/12'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#fff1d0]" />
                      <div>
                        <div className="font-semibold">Master Centerline Hub</div>
                        <div className="text-[10px] text-white/70">All Eligible Portals</div>
                      </div>
                    </div>
                    {isHubView && <CheckCircle2 className="w-3.5 h-3.5 text-[#fff1d0]" />}
                  </button>

                  <div className="my-2 border-t border-white/18" />

                  <div className="max-h-60 overflow-y-auto space-y-1 p-1 rounded-2xl lg-tile">
                    {portals.map((p) => {
                      const isActive = !isHubView && currentPortal?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            onSelectPortal(p);
                            setPortalDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                            isActive
                              ? 'lg-active-pill font-semibold'
                              : 'text-white/90 hover:bg-white/12'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-[10px] font-mono text-[#fff1d0] shrink-0">
                              {p.code}
                            </span>
                            <span className="truncate">{p.name}</span>
                          </div>
                          <span className="text-[10px] text-white/70 ml-1 shrink-0 font-mono">
                            {p.modules.length}m
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {(canManagePortals || portals.length > 1) && (
                    <div className="mt-2 pt-2 border-t border-white/18 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setPortalDropdownOpen(false);
                          onOpenSwitcherModal();
                        }}
                        className="text-[11px] text-white/90 hover:text-white font-medium px-2 py-1 whitespace-nowrap"
                      >
                        View All Portals Grid
                      </button>
                      {canManagePortals && (
                        <button
                          onClick={() => {
                            setPortalDropdownOpen(false);
                            onOpenRegisterModal();
                          }}
                          className="text-[11px] lg-primary-btn font-semibold px-3 py-1 rounded-full whitespace-nowrap"
                        >
                          Register Portal
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Center: Recessed Spatial Search Capsule (lg+ to avoid tablet overlap) */}
          <div className="flex-1 min-w-0 max-w-md mx-2 hidden lg:block">
            <button
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between px-4 h-9 rounded-full lg-chip text-xs text-white/85 hover:text-white hover:bg-black/55 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0 truncate">
                <Search className="w-3.5 h-3.5 text-white/90 shrink-0" />
                <span className="truncate">Jump to portal, module, or metric...</span>
              </div>
              <div className="flex items-center gap-1 font-mono text-[10px] bg-white/16 px-1.5 py-0.5 rounded-full text-white border border-white/25 shrink-0 ml-2">
                <Command className="w-2.5 h-2.5" /> K
              </div>
            </button>
          </div>

          {/* Right Action Circular Tool Buttons & Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={onOpenCommandPalette}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full lg-tool text-white flex items-center justify-center lg:hidden shrink-0"
              aria-label="Search portals, modules, or metrics"
              title="Search (⌘K)"
            >
              <Search className="w-4 h-4" />
            </button>

            {canManagePortals && (
              <button
                onClick={onOpenRegisterModal}
                className="hidden lg:flex items-center gap-1.5 px-3.5 h-9 rounded-full lg-primary-btn text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Register Portal</span>
              </button>
            )}

            {/* GIGW 5.7 Multilingual Language Selector */}
            <div className="hidden sm:flex items-center gap-1 p-1 rounded-full lg-chip text-[10.5px] font-mono shrink-0">
              <button
                onClick={() => onLanguageChange?.('en')}
                className={`px-2 py-1 rounded-full font-bold transition-colors ${
                  language === 'en' ? 'bg-[#f6d48f] text-[#090807]' : 'text-white/80 hover:text-white'
                }`}
                title="English"
              >
                EN
              </button>
              <button
                onClick={() => onLanguageChange?.('ta')}
                className={`px-2 py-1 rounded-full font-bold transition-colors ${
                  language === 'ta' ? 'bg-[#f6d48f] text-[#090807]' : 'text-white/80 hover:text-white'
                }`}
                title="Tamil (தமிழ்)"
              >
                தமிழ்
              </button>
              <button
                onClick={() => onLanguageChange?.('hi')}
                className={`px-2 py-1 rounded-full font-bold transition-colors ${
                  language === 'hi' ? 'bg-[#f6d48f] text-[#090807]' : 'text-white/80 hover:text-white'
                }`}
                title="Hindi (हिन्दी)"
              >
                हिन्दी
              </button>
            </div>

            <button
              onClick={onToggleApprovals}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full lg-tool text-white flex items-center justify-center shrink-0"
              aria-label="Notifications & Eligible Approvals Inbox"
              title="Notifications & Eligible Approvals"
            >
              <Bell className="w-4 h-4" />
              {pendingCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#e86a38] text-[10px] font-bold text-white ring-2 ring-[#0a0908]">
                  {pendingCount}
                </span>
              )}
            </button>

            {(canManagePortals || portals.length > 1) && (
              <button
                onClick={onOpenSwitcherModal}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full lg-tool text-white flex items-center justify-center md:hidden shrink-0"
                aria-label="Open Portals Switcher"
                title="Open Portals Switcher"
              >
                <Sliders className="w-4 h-4" />
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 p-1 xl:pl-1.5 xl:pr-3 rounded-full lg-tool"
                aria-label="Active User Profile"
                aria-expanded={roleDropdownOpen}
                aria-haspopup="true"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#fff5dc] via-[#f6d48f] to-[#c97834] text-[#090807] shadow-[0_2px_10px_rgba(246,212,143,0.35)] flex items-center justify-center text-[11px] font-bold shrink-0">
                  {initials}
                </div>
                <div className="text-left hidden xl:block">
                  <div className="text-xs font-semibold text-white leading-tight whitespace-nowrap">
                    {displayName}
                  </div>
                  <div className="text-[10px] text-white/75 leading-tight whitespace-nowrap">
                    {authUser ? authUser.title : currentUserRole.title}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-white/75 hidden xl:block" />
              </button>

              {roleDropdownOpen && (
                <div
                  className="absolute right-0 mt-3 w-[min(16.5rem,calc(100vw-1.5rem))] rounded-[26px] lg-glass p-2.5 z-50"
                  onMouseLeave={() => setRoleDropdownOpen(false)}
                >
                  {canManagePortals && allRoles.length > 0 ? (
                    <>
                      <div className="text-[11px] font-semibold text-white/80 px-3 py-1.5 tracking-wide flex items-center justify-between">
                        <span>Active Executive Role</span>
                        <Shield className="w-3 h-3 text-[#fff1d0]" />
                      </div>
                      <div className="space-y-1 p-1 rounded-2xl lg-tile">
                        {allRoles.map((role) => {
                          const isCurrent = role.id === currentUserRole.id;
                          return (
                            <button
                              key={role.id}
                              onClick={() => {
                                onSelectRole(role);
                                setRoleDropdownOpen(false);
                              }}
                              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                                isCurrent
                                  ? 'lg-active-pill font-medium'
                                  : 'text-white/90 hover:bg-white/12'
                              }`}
                            >
                              <div className="w-6 h-6 rounded-full bg-white/18 border border-white/30 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                                {role.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                              </div>
                              <div className="flex-1 truncate">
                                <div className="font-semibold text-white truncate">{role.name}</div>
                                <div className="text-[10px] text-white/70 truncate">{role.title}</div>
                              </div>
                              {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-[#fff1d0] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2 p-2 rounded-2xl lg-tile">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-white/75 px-1">
                        <span>Role-Locked Session</span>
                        <span className="font-mono text-[#fff1d0]">{authUser?.badge || 'SCOPED'}</span>
                      </div>
                      <div className="px-1">
                        <div className="text-xs font-bold text-white truncate">{displayName}</div>
                        <div className="text-[11px] text-white/75 truncate">
                          {authUser?.title || currentUserRole.title}
                        </div>
                        {authUser?.email && (
                          <div className="text-[10.5px] font-mono text-[#c3ddf2] truncate mt-1">
                            {authUser.email}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-white/14 px-1 text-[10.5px] text-white/70">
                        Eligible scope: <strong className="text-white">{portals.map((p) => p.name).join(', ')}</strong>
                      </div>
                    </div>
                  )}
                  <div className="mt-2 pt-2 border-t border-white/14 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        setPrivacyModalOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#f3cd82]/16 hover:bg-[#f3cd82]/26 border border-[#f6d48f]/35 text-[11px] font-semibold text-[#fff1d0] transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#f6d48f]" />
                      <span>My Data Privacy Boundaries</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        setGigwModalOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-[11px] font-semibold text-white transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#f6d48f]" />
                      <span>GIGW v2.0 Compliance &amp; Policies</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {onSignOut && (
              <button
                onClick={onSignOut}
                className="flex items-center justify-center gap-1.5 w-9 sm:w-auto sm:px-3.5 h-9 rounded-full lg-tool hover:bg-[#e86a38]/30 hover:border-[#f09067]/55 text-white text-xs font-medium whitespace-nowrap shrink-0"
                title="Sign out of OmniCenter"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <PrivacyScopeModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        roleBadge={activeBadge}
        userName={displayName}
      />
      <GIGWComplianceModal
        isOpen={gigwModalOpen}
        onClose={() => setGigwModalOpen(false)}
      />
    </header>
  );
};
