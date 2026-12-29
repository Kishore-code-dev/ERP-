import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PortalHubView } from './components/PortalHubView';
import { PortalDetailView } from './components/PortalDetailView';
import { RegisterPortalModal } from './components/RegisterPortalModal';
import { AddModuleModal } from './components/AddModuleModal';
import { PortalSwitcherModal } from './components/PortalSwitcherModal';
import { ApprovalsDrawer } from './components/ApprovalsDrawer';
import { CommandPalette } from './components/CommandPalette';
import { SuperAdminPortal } from './superAdmin/SuperAdminPortal';
import { GovAuthorityPortal } from './govAuthority/GovAuthorityPortal';
import { MainContractorPortal } from './mainContractor/MainContractorPortal';
import { SubcontractorPortal } from './subcontractor/SubcontractorPortal';
import { RegionalManagerPortal } from './regionalManager/RegionalManagerPortal';
import { DistrictManagerPortal } from './districtManager/DistrictManagerPortal';
import { SchoolManagementPortal } from './schoolPortal/SchoolManagementPortal';
import { WarehouseManagementPortal } from './warehousePortal/WarehouseManagementPortal';
import { FieldEngineerPortal } from './fieldEngineer/FieldEngineerPortal';
import { UnifiedLoginGate } from './auth/UnifiedLoginGate';
import {
  PortalUserAccount,
  canUserAccessPortal,
  loadSavedSession,
  saveSession,
} from './auth/portalAuth';
import { Portal, PortalModule, ApprovalItem, UserRole, AuditLog } from './types/portal';
import { INITIAL_PORTALS } from './data/initialPortals';
import { INITIAL_ROLES, INITIAL_APPROVALS, INITIAL_AUDIT_LOGS } from './data/initialData';
import { Layers, Shield, Building2 } from 'lucide-react';

export default function App() {
  const [portals, setPortals] = useState<Portal[]>(() => {
    try {
      const saved = localStorage.getItem('omnicenter_portals');
      if (saved) {
        let parsed: Portal[] = JSON.parse(saved);
        if (!parsed.some((p) => p.id === 'field-engineer')) {
          const fe = INITIAL_PORTALS.find((p) => p.id === 'field-engineer');
          if (fe) parsed = [fe, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'warehouse-portal')) {
          const wm = INITIAL_PORTALS.find((p) => p.id === 'warehouse-portal');
          if (wm) parsed = [wm, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'school-portal')) {
          const sm = INITIAL_PORTALS.find((p) => p.id === 'school-portal');
          if (sm) parsed = [sm, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'district-manager')) {
          const dm = INITIAL_PORTALS.find((p) => p.id === 'district-manager');
          if (dm) parsed = [dm, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'regional-manager')) {
          const rm = INITIAL_PORTALS.find((p) => p.id === 'regional-manager');
          if (rm) parsed = [rm, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'subcontractor')) {
          const sc = INITIAL_PORTALS.find((p) => p.id === 'subcontractor');
          if (sc) parsed = [sc, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'main-contractor')) {
          const mc = INITIAL_PORTALS.find((p) => p.id === 'main-contractor');
          if (mc) parsed = [mc, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'gov-authority')) {
          const ga = INITIAL_PORTALS.find((p) => p.id === 'gov-authority');
          if (ga) parsed = [ga, ...parsed];
        }
        if (!parsed.some((p) => p.id === 'super-admin')) {
          const sa = INITIAL_PORTALS.find((p) => p.id === 'super-admin');
          if (sa) parsed = [sa, ...parsed];
        }
        return parsed;
      }
    } catch (e) {
      // Fallback
    }
    return INITIAL_PORTALS;
  });

  const [authUser, setAuthUser] = useState<PortalUserAccount | null>(() => loadSavedSession());
  const [currentPortal, setCurrentPortal] = useState<Portal | null>(() => {
    const savedUser = loadSavedSession();
    if (!savedUser || !savedUser.portalId) return null;
    return INITIAL_PORTALS.find((p) => p.id === savedUser.portalId) || null;
  });
  const [activeModuleId, setActiveModuleId] = useState<string | undefined>(undefined);

  const [approvals, setApprovals] = useState<ApprovalItem[]>(() => {
    try {
      const saved = localStorage.getItem('omnicenter_approvals');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // Fallback
    }
    return INITIAL_APPROVALS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [currentRole, setCurrentRole] = useState<UserRole>(INITIAL_ROLES[0]);

  // Modal visibility states
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSwitcherModalOpen, setIsSwitcherModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isApprovalsDrawerOpen, setIsApprovalsDrawerOpen] = useState(false);
  const [addModulePortal, setAddModulePortal] = useState<Portal | null>(null);

  // Reset scroll to top on portal navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPortal]);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem('omnicenter_portals', JSON.stringify(portals));
    } catch (e) {
      // Ignore quota error
    }
  }, [portals]);

  useEffect(() => {
    try {
      localStorage.setItem('omnicenter_approvals', JSON.stringify(approvals));
    } catch (e) {
      // Ignore quota error
    }
  }, [approvals]);

  // Handlers
  const handlePortalCreated = (newPortal: Portal, updatedPortals: Portal[]) => {
    setPortals(updatedPortals);
    setCurrentPortal(newPortal);
    setActiveModuleId('all');

    // Add log
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      portalId: newPortal.id,
      portalName: newPortal.name,
      timestamp: 'Just now',
      actor: currentRole.name,
      action: `Registered and centerline initialized new portal [${newPortal.code}]`,
      module: newPortal.modules[0]?.name || 'Core Operations',
      status: 'success',
    };
    setAuditLogs([newLog, ...auditLogs]);
  };

  const handleModulesUpdated = (updatedPortals: Portal[]) => {
    setPortals(updatedPortals);
    if (currentPortal) {
      const refreshed = updatedPortals.find((p) => p.id === currentPortal.id);
      if (refreshed) setCurrentPortal(refreshed);
    }
  };

  const handleSelectPortalAndModule = (portal: Portal, module?: PortalModule) => {
    setCurrentPortal(portal);
    setActiveModuleId(module ? module.id : 'all');
  };

  const handleAuthenticated = (user: PortalUserAccount) => {
    saveSession(user);
    setAuthUser(user);
    const target = user.portalId ? portals.find((p) => p.id === user.portalId) || null : null;
    setCurrentPortal(target);
    setActiveModuleId(target ? 'all' : undefined);
  };

  const handleSignOut = () => {
    saveSession(null);
    setAuthUser(null);
    setCurrentPortal(null);
    setActiveModuleId(undefined);
  };

  if (!authUser) {
    return <UnifiedLoginGate onAuthenticated={handleAuthenticated} />;
  }

  const accessiblePortals = portals.filter((p) => canUserAccessPortal(authUser, p.id));
  const canManagePortals = authUser.allowedPortals.includes('*');

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#090807] text-[#fdfbf7] flex flex-col font-sans selection:bg-[#f6d48f]/30 selection:text-white">
      {/* Fixed Full-Bleed Architectural Golden Sunset Bokeh Backdrop (VisionOS Ambient Depth Layer) */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#0d0b0a] [transform:translateZ(0)] will-change-transform">
        <img
          src="/assets/aistudio/image_2754e040.png"
          alt=""
          decoding="async"
          className="w-full h-full object-cover object-center select-none blur-[14px] scale-[1.06] brightness-[0.82] contrast-[1.04] saturate-[1.08]"
        />
        <div className="absolute inset-0 lg-stage-vignette" />
      </div>

      {/* Centralized Global Header */}
      <Header
        portals={accessiblePortals}
        currentPortal={currentPortal}
        onSelectPortal={(p) => {
          setCurrentPortal(p);
          setActiveModuleId('all');
        }}
        onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
        onOpenSwitcherModal={() => setIsSwitcherModalOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onToggleApprovals={() => setIsApprovalsDrawerOpen(!isApprovalsDrawerOpen)}
        pendingApprovals={approvals}
        currentUserRole={currentRole}
        allRoles={INITIAL_ROLES}
        onSelectRole={setCurrentRole}
        isHubView={currentPortal === null}
        onGoToHub={() => {
          setCurrentPortal(null);
          setActiveModuleId(undefined);
        }}
        authUser={authUser}
        onSignOut={handleSignOut}
      />

      {/* Main Workspace Body */}
      <main className="relative z-10 flex-1 w-full px-3 sm:px-5 lg:px-7 xl:px-8 pt-[78px] sm:pt-[88px] pb-6">
        {currentPortal === null ? (
          <PortalHubView
            portals={accessiblePortals}
            onSelectPortal={(p) => {
              setCurrentPortal(p);
              setActiveModuleId('all');
            }}
            onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
            pendingApprovals={approvals}
            auditLogs={auditLogs}
            onQuickAddModule={(p) => setAddModulePortal(p)}
            canManagePortals={canManagePortals}
          />
        ) : currentPortal.id === 'super-admin' ? (
          <SuperAdminPortal
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'gov-authority' ? (
          <GovAuthorityPortal
            skipLogin
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'main-contractor' ? (
          <MainContractorPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'subcontractor' ? (
          <SubcontractorPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'regional-manager' ? (
          <RegionalManagerPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'district-manager' ? (
          <DistrictManagerPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'school-portal' ? (
          <SchoolManagementPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'warehouse-portal' ? (
          <WarehouseManagementPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : currentPortal.id === 'field-engineer' ? (
          <FieldEngineerPortal
            onSignOut={handleSignOut}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
          />
        ) : (
          <PortalDetailView
            portal={currentPortal}
            allPortals={accessiblePortals}
            onBackToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
            onOpenAddModule={() => setAddModulePortal(currentPortal)}
            onOpenSwitcher={() => setIsSwitcherModalOpen(true)}
            approvals={approvals}
            initialActiveModuleId={activeModuleId}
          />
        )}
      </main>

      {/* Enterprise Global Spatial Glass Footer */}
      <footer className="relative z-10 w-full px-3 sm:px-5 lg:px-7 xl:px-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 text-xs">
        <div className="w-full lg-bar rounded-[22px] sm:rounded-[24px] px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#ebe5de] text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <div className="w-7 h-7 rounded-full lg-tool flex items-center justify-center text-[#fff1d0] shrink-0">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold font-display text-white">OmniCenter Suite</span>
            <span className="text-white/35 hidden sm:inline">·</span>
            <span className="text-[#ded6ce] hidden md:inline">Single Web App Centralized Enterprise Dashboard</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 sm:gap-3 text-[11px] text-[#ded6ce]">
            <span>Centerline Operations</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="text-[#fff1d0] font-medium">All Portals Synchronized</span>
            {canManagePortals && (
              <>
                <span aria-hidden="true" className="text-white/35">·</span>
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="text-white hover:text-[#fae6ba] hover:underline font-semibold"
                >
                  Register New Portal
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <RegisterPortalModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        existingPortals={portals}
        onPortalCreated={handlePortalCreated}
      />

      {addModulePortal && (
        <AddModuleModal
          isOpen={!!addModulePortal}
          onClose={() => setAddModulePortal(null)}
          portal={addModulePortal}
          allPortals={portals}
          onModuleAdded={handleModulesUpdated}
        />
      )}

      <PortalSwitcherModal
        isOpen={isSwitcherModalOpen}
        onClose={() => setIsSwitcherModalOpen(false)}
        portals={accessiblePortals}
        currentPortal={currentPortal}
        onSelectPortal={(p) => {
          setCurrentPortal(p);
          setActiveModuleId('all');
        }}
        onOpenRegisterModal={() => {
          setIsSwitcherModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
        onGoToHub={() => {
          setCurrentPortal(null);
          setActiveModuleId(undefined);
        }}
      />

      <ApprovalsDrawer
        isOpen={isApprovalsDrawerOpen}
        onClose={() => setIsApprovalsDrawerOpen(false)}
        approvals={approvals}
        onUpdateApprovals={setApprovals}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        portals={accessiblePortals}
        onSelectPortalAndModule={handleSelectPortalAndModule}
      />
    </div>
  );
}
