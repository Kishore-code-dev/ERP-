import React, { Suspense, lazy, useState, useEffect } from 'react';
import { HERO_PLATE_URL, UnifiedLoginGate } from './auth/UnifiedLoginGate';
import {
  PortalUserAccount,
  canManagePlatformPortals,
  canUserAccessPortal,
  filterAccessibleApprovals,
  filterAccessibleAuditLogs,
  filterAccessiblePortals,
  loadSavedSession,
  saveSession,
} from './auth/portalAuth';
import type { Portal, PortalModule, ApprovalItem, UserRole, AuditLog } from './types/portal';
import { INITIAL_PORTALS } from './data/initialPortals';
import { INITIAL_ROLES, INITIAL_APPROVALS, INITIAL_AUDIT_LOGS } from './data/initialData';
import { Layers } from 'lucide-react';

const Header = lazy(() => import('./components/Header').then((m) => ({ default: m.Header })));
const PortalHubView = lazy(() => import('./components/PortalHubView').then((m) => ({ default: m.PortalHubView })));
const PortalDetailView = lazy(() => import('./components/PortalDetailView').then((m) => ({ default: m.PortalDetailView })));
const RegisterPortalModal = lazy(() => import('./components/RegisterPortalModal').then((m) => ({ default: m.RegisterPortalModal })));
const AddModuleModal = lazy(() => import('./components/AddModuleModal').then((m) => ({ default: m.AddModuleModal })));
const PortalSwitcherModal = lazy(() => import('./components/PortalSwitcherModal').then((m) => ({ default: m.PortalSwitcherModal })));
const ApprovalsDrawer = lazy(() => import('./components/ApprovalsDrawer').then((m) => ({ default: m.ApprovalsDrawer })));
const CommandPalette = lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })));
const SuperAdminPortal = lazy(() => import('./superAdmin/SuperAdminPortal').then((m) => ({ default: m.SuperAdminPortal })));
const GovAuthorityPortal = lazy(() => import('./govAuthority/GovAuthorityPortal').then((m) => ({ default: m.GovAuthorityPortal })));
const MainContractorPortal = lazy(() => import('./mainContractor/MainContractorPortal').then((m) => ({ default: m.MainContractorPortal })));
const SubcontractorPortal = lazy(() => import('./subcontractor/SubcontractorPortal').then((m) => ({ default: m.SubcontractorPortal })));
const RegionalManagerPortal = lazy(() => import('./regionalManager/RegionalManagerPortal').then((m) => ({ default: m.RegionalManagerPortal })));
const DistrictManagerPortal = lazy(() => import('./districtManager/DistrictManagerPortal').then((m) => ({ default: m.DistrictManagerPortal })));
const SchoolManagementPortal = lazy(() => import('./schoolPortal/SchoolManagementPortal').then((m) => ({ default: m.SchoolManagementPortal })));
const WarehouseManagementPortal = lazy(() => import('./warehousePortal/WarehouseManagementPortal').then((m) => ({ default: m.WarehouseManagementPortal })));
const FieldEngineerPortal = lazy(() => import('./fieldEngineer/FieldEngineerPortal').then((m) => ({ default: m.FieldEngineerPortal })));
const FleetRoutePortal = lazy(() => import('./fleetPortal/FleetRoutePortal').then((m) => ({ default: m.FleetRoutePortal })));
import { QuickActionFloat } from './components/QuickActionFloat';

const WorkspaceFallback: React.FC = () => (
  <div className="w-full min-h-[260px] rounded-[26px] lg-glass flex items-center justify-center p-8">
    <div className="flex items-center gap-3 text-sm text-[#e7e0d6]">
      <span className="w-4 h-4 rounded-full border-2 border-[#f6d48f] border-t-transparent animate-spin" />
      <span>Loading workspace...</span>
    </div>
  </div>
);

export default function App() {
  const [portals, setPortals] = useState<Portal[]>(() => {
    try {
      const saved = localStorage.getItem('omnicenter_portals');
      if (saved) {
        let parsed: Portal[] = JSON.parse(saved);
        const deprecatedIds = new Set(['eoc', 'hct', 'cft', 'crm']);
        parsed = parsed.filter((p) => !deprecatedIds.has(p.id));
        const requiredIds = [
          'fleet-portal',
          'field-engineer',
          'warehouse-portal',
          'school-portal',
          'district-manager',
          'regional-manager',
          'subcontractor',
          'main-contractor',
          'gov-authority',
          'super-admin',
        ];
        for (const id of requiredIds) {
          if (!parsed.some((p) => p.id === id)) {
            const match = INITIAL_PORTALS.find((p) => p.id === id);
            if (match) parsed = [match, ...parsed];
          }
        }
        return parsed;
      }
    } catch {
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
      if (saved) {
        const parsed: ApprovalItem[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map((item) => item.id));
        const missingDefaults = INITIAL_APPROVALS.filter((item) => !existingIds.has(item.id));
        return missingDefaults.length > 0 ? [...missingDefaults, ...parsed] : parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_APPROVALS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [currentRole, setCurrentRole] = useState<UserRole>(INITIAL_ROLES[0]);
  const [language, setLanguage] = useState<'en' | 'ta' | 'hi'>('en');

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSwitcherModalOpen, setIsSwitcherModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isApprovalsDrawerOpen, setIsApprovalsDrawerOpen] = useState(false);
  const [addModulePortal, setAddModulePortal] = useState<Portal | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPortal]);

  useEffect(() => {
    try {
      localStorage.setItem('omnicenter_portals', JSON.stringify(portals));
    } catch {
      // Ignore quota error
    }
  }, [portals]);

  useEffect(() => {
    try {
      localStorage.setItem('omnicenter_approvals', JSON.stringify(approvals));
    } catch {
      // Ignore quota error
    }
  }, [approvals]);

  const handlePortalCreated = (newPortal: Portal, updatedPortals: Portal[]) => {
    setPortals(updatedPortals);
    setCurrentPortal(newPortal);
    setActiveModuleId('all');

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      portalId: newPortal.id,
      portalName: newPortal.name,
      timestamp: 'Just now',
      actor: authUser ? authUser.name : currentRole.name,
      action: `Registered and centerline initialized new portal [${newPortal.code}]`,
      module: newPortal.modules[0]?.name || 'Core Operations',
      status: 'success',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleModulesUpdated = (updatedPortals: Portal[]) => {
    setPortals(updatedPortals);
    if (currentPortal) {
      const refreshed = updatedPortals.find((p) => p.id === currentPortal.id);
      if (refreshed) setCurrentPortal(refreshed);
    }
  };

  const handleSelectPortalAndModule = (portal: Portal, module?: PortalModule) => {
    if (authUser && !canUserAccessPortal(authUser, portal.id)) return;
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
    setIsApprovalsDrawerOpen(false);
    setIsSwitcherModalOpen(false);
    setIsRegisterModalOpen(false);
  };

  if (!authUser) {
    return <UnifiedLoginGate onAuthenticated={handleAuthenticated} />;
  }

  const canManagePortals = canManagePlatformPortals(authUser);
  const accessiblePortals = filterAccessiblePortals(authUser, portals);
  const accessibleApprovals = filterAccessibleApprovals(authUser, approvals);
  const accessibleAuditLogs = filterAccessibleAuditLogs(authUser, auditLogs);

  const handleScopedApprovalsUpdate = (updatedVisible: ApprovalItem[]) => {
    const byId = new Map(updatedVisible.map((item) => [item.id, item]));
    setApprovals((prev) => prev.map((item) => byId.get(item.id) ?? item));
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#090807] text-[#fdfbf7] flex flex-col font-sans selection:bg-[#f6d48f] selection:text-[#090807] overflow-x-clip">
      {/* Ambient Spatial Bokeh Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center scale-110 blur-[26px] brightness-[0.64] saturate-[1.15]"
        style={{ backgroundImage: `url("${HERO_PLATE_URL}")` }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none lg-stage-vignette"
      />

      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Centralized Floating Spatial Glass Header */}
      <Suspense fallback={null}>
        <Header
          portals={accessiblePortals}
          currentPortal={currentPortal}
          onSelectPortal={(p) => {
            if (!p || canUserAccessPortal(authUser, p.id)) {
              setCurrentPortal(p);
              setActiveModuleId('all');
            }
          }}
          onOpenRegisterModal={() => {
            if (canManagePortals) setIsRegisterModalOpen(true);
          }}
          onOpenSwitcherModal={() => setIsSwitcherModalOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleApprovals={() => setIsApprovalsDrawerOpen(!isApprovalsDrawerOpen)}
          pendingApprovals={accessibleApprovals}
          currentUserRole={currentRole}
          allRoles={canManagePortals ? INITIAL_ROLES : []}
          onSelectRole={setCurrentRole}
          isHubView={currentPortal === null}
          onGoToHub={() => {
            setCurrentPortal(null);
            setActiveModuleId(undefined);
          }}
          authUser={authUser}
          onSignOut={handleSignOut}
          canManagePortals={canManagePortals}
          language={language}
          onLanguageChange={setLanguage}
        />
      </Suspense>

      {/* Edge-to-Edge Responsive Workspace Body */}
      <main className="relative z-10 flex-1 w-full px-3 sm:px-5 lg:px-7 xl:px-8 pt-[78px] sm:pt-[90px] pb-8">
        <Suspense fallback={<WorkspaceFallback />}>
        {currentPortal === null ? (
          <PortalHubView
            portals={accessiblePortals}
            onSelectPortal={(p) => {
              if (canUserAccessPortal(authUser, p.id)) {
                setCurrentPortal(p);
                setActiveModuleId('all');
              }
            }}
            onOpenRegisterModal={() => {
              if (canManagePortals) setIsRegisterModalOpen(true);
            }}
            pendingApprovals={accessibleApprovals}
            auditLogs={accessibleAuditLogs}
            onQuickAddModule={(p) => {
              if (canManagePortals) setAddModulePortal(p);
            }}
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
        ) : currentPortal.id === 'fleet-portal' ? (
          <FleetRoutePortal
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
            onOpenAddModule={() => {
              if (canManagePortals) setAddModulePortal(currentPortal);
            }}
            onOpenSwitcher={() => setIsSwitcherModalOpen(true)}
            approvals={accessibleApprovals}
            initialActiveModuleId={activeModuleId}
          />
        )}
        </Suspense>
      </main>

      {/* Floating Spatial Liquid-Glass Footer */}
      <footer className="relative z-10 w-full px-3 sm:px-5 lg:px-7 xl:px-8 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="w-full rounded-[24px] lg-glass px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-white/75">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full lg-tool flex items-center justify-center text-[#fff1d0]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-white">OmniCenter Suite</span>
            <span className="hidden md:inline text-white/35">·</span>
            <span className="hidden md:inline text-white/70">Single Web App Centralized Enterprise Dashboard</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
            <span className="text-white/75">Centerline Operations</span>
            <span className="text-white/35">·</span>
            <span className="text-[#fff1d0] font-medium">All Portals Synchronized</span>
            {canManagePortals && (
              <>
                <span className="text-white/35">·</span>
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="text-white hover:text-[#f6d48f] font-semibold transition-colors"
                >
                  Register New Portal
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* Modals & Drawers (loaded on demand) */}
      <Suspense fallback={null}>
        {canManagePortals && isRegisterModalOpen && (
          <RegisterPortalModal
            isOpen={isRegisterModalOpen}
            onClose={() => setIsRegisterModalOpen(false)}
            existingPortals={portals}
            onPortalCreated={handlePortalCreated}
          />
        )}

        {canManagePortals && addModulePortal && (
          <AddModuleModal
            isOpen={!!addModulePortal}
            onClose={() => setAddModulePortal(null)}
            portal={addModulePortal}
            allPortals={portals}
            onModuleAdded={handleModulesUpdated}
          />
        )}

        {isSwitcherModalOpen && (
          <PortalSwitcherModal
            isOpen={isSwitcherModalOpen}
            onClose={() => setIsSwitcherModalOpen(false)}
            portals={accessiblePortals}
            currentPortal={currentPortal}
            onSelectPortal={(p) => {
              if (!p || canUserAccessPortal(authUser, p.id)) {
                setCurrentPortal(p);
                setActiveModuleId('all');
              }
            }}
            onOpenRegisterModal={() => {
              if (canManagePortals) {
                setIsSwitcherModalOpen(false);
                setIsRegisterModalOpen(true);
              }
            }}
            onGoToHub={() => {
              setCurrentPortal(null);
              setActiveModuleId(undefined);
            }}
            canManagePortals={canManagePortals}
          />
        )}

        {isApprovalsDrawerOpen && (
          <ApprovalsDrawer
            isOpen={isApprovalsDrawerOpen}
            onClose={() => setIsApprovalsDrawerOpen(false)}
            approvals={accessibleApprovals}
            onUpdateApprovals={handleScopedApprovalsUpdate}
            scopeLabel={canManagePortals ? 'All Enterprise Portals' : authUser.title}
          />
        )}

        {isCommandPaletteOpen && (
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            portals={accessiblePortals}
            onSelectPortalAndModule={handleSelectPortalAndModule}
          />
        )}
      </Suspense>

      <QuickActionFloat
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onToggleApprovals={() => setIsApprovalsDrawerOpen((v) => !v)}
        onOpenSwitcher={() => setIsSwitcherModalOpen(true)}
        onGoToHub={() => {
          setCurrentPortal(null);
          setActiveModuleId(undefined);
        }}
        isHub={currentPortal === null}
        pendingApprovalsCount={accessibleApprovals.filter((a) => a.status === 'pending').length}
      />
    </div>
  );
}
