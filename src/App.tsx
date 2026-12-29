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
import { Layers, Shield, Sparkles, Building2 } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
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

      {/* Enterprise Global Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-900/60 text-slate-400 py-6 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center text-white">
              <Layers className="w-3 h-3" />
            </div>
            <span className="font-bold text-slate-200">OmniCenter Suite</span>
            <span className="text-slate-600">|</span>
            <span>Single Web App Centralized Enterprise Dashboard</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>Centerline Architecture v3.4</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              All Portals Synchronized
            </span>
            <span>•</span>
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              + Register New Portal
            </button>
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
