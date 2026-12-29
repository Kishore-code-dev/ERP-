import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ShieldAlert, Lock } from 'lucide-react';
import type {
  ContractorProfile,
  Department,
  Designation,
  DesignationHistoryEntry,
  District,
  EmployeeDocument,
  EmployeeRecord,
  EmploymentStatus,
  GpsVerificationStatus,
  MasterItem,
  OemProfile,
  PermissionAction,
  RegionalOffice,
  SARole,
  SAUser,
  School,
  SchoolDelta,
  SchoolRecord,
  SubcontractorProfile,
  SuperAdminSection,
  SuperAdminState,
  SystemConfigState,
  UdiseStatus,
  UserPermissionOverride,
  UserStatus,
  VendorProfile,
  Zone,
} from './types';
import { INITIAL_SUPER_ADMIN_STATE, LANG_LABELS } from './seedData';
import {
  createImmutableAuditEntry,
  evaluateAccessRequestDecision,
  reopenLockedAccessRequest,
} from './security';
import {
  changeUserAccountStatus,
  duplicateRole,
  migrateSuperAdminState,
  transferUserOrgUnit,
} from './uamLogic';
import {
  canDeleteDepartment,
  transferEmployeeDepartment,
} from './departmentLogic';
import {
  assignEmployeeDesignation,
  canDeleteDesignation,
  validateDesignationInput,
} from './designationLogic';
import {
  changeEmployeeStatus,
  linkEmployeeToUserAccount,
  validateEmployeeInput,
} from './employeeLogic';
import { canDeactivateZone } from './zoneLogic';
import { canDeactivateRegionalOffice } from './regionalOfficeLogic';
import { SuperAdminSidebar } from './SuperAdminSidebar';
import { DashboardView } from './views/DashboardView';
import { generateSchoolDataset } from './masterDistrictSchoolLogic';
import type { SurveySectionView } from '../surveyManagement/types';
import type { MwSectionView } from '../multiWarehouse/types';
import type { InstallationSectionView } from '../installationMgmt/types';
import type { LogisticsSectionView } from '../logisticsMgmt/types';
import type { CommSectionView } from '../commissioningMgmt/types';
import type { IotSectionView } from '../iotMonitoring/types';
import type { CmmsSectionView } from '../cmmsMgmt/types';
import type { WfcSectionView } from '../workforceCommercial/types';
import type { ExecMisSectionView } from '../executiveMis/types';
import type { ApiSectionView } from '../apiIntegration/types';
import {
  SEED_APPROVAL_WORKFLOWS,
  SEED_BOM_RECORDS,
  SEED_BOQ_RECORDS,
  SEED_BULK_JOBS,
  SEED_DOCUMENT_TEMPLATES,
  SEED_EQUIPMENT_CATALOG,
  SEED_FINANCIAL_YEARS,
  SEED_MATERIAL_CATALOG,
  SEED_NOTIFICATION_CHANNELS,
  SEED_NOTIFICATION_RULES,
  SEED_UOMS,
} from './masterConfigLogic';

const SharedMaintenanceModule = lazy(() => import('../maintenance/SharedMaintenanceModule').then((m) => ({ default: m.SharedMaintenanceModule })));
const UserManagementView = lazy(() => import('./views/UserManagementView').then((m) => ({ default: m.UserManagementView })));
const RolePermissionView = lazy(() => import('./views/RolePermissionView').then((m) => ({ default: m.RolePermissionView })));
const DataPrivacyMatrixView = lazy(() => import('./views/DataPrivacyMatrixView').then((m) => ({ default: m.DataPrivacyMatrixView })));
const OrganisationView = lazy(() => import('./views/OrganisationView').then((m) => ({ default: m.OrganisationView })));
const DepartmentMasterView = lazy(() => import('./views/DepartmentMasterView').then((m) => ({ default: m.DepartmentMasterView })));
const DesignationMasterView = lazy(() => import('./views/DesignationMasterView').then((m) => ({ default: m.DesignationMasterView })));
const EmployeeMasterView = lazy(() => import('./views/EmployeeMasterView').then((m) => ({ default: m.EmployeeMasterView })));
const ZoneMasterView = lazy(() => import('./views/ZoneMasterView').then((m) => ({ default: m.ZoneMasterView })));
const RegionalOfficeMasterView = lazy(() => import('./views/RegionalOfficeMasterView').then((m) => ({ default: m.RegionalOfficeMasterView })));
const DistrictMasterView = lazy(() => import('./views/DistrictMasterView').then((m) => ({ default: m.DistrictMasterView })));
const SchoolMasterView = lazy(() => import('./views/SchoolMasterView').then((m) => ({ default: m.SchoolMasterView })));
const UdiseMappingView = lazy(() => import('./views/UdiseMappingView').then((m) => ({ default: m.UdiseMappingView })));
const SchoolGpsMapView = lazy(() => import('./views/SchoolGpsMapView').then((m) => ({ default: m.SchoolGpsMapView })));
const ContractorSubcontractorView = lazy(() => import('./views/ContractorSubcontractorView').then((m) => ({ default: m.ContractorSubcontractorView })));
const VendorSupplierView = lazy(() => import('./views/VendorSupplierView').then((m) => ({ default: m.VendorSupplierView })));
const OemMasterView = lazy(() => import('./views/OemMasterView').then((m) => ({ default: m.OemMasterView })));
const CentralMasterDashboardView = lazy(() => import('./views/CentralMasterDashboardView').then((m) => ({ default: m.CentralMasterDashboardView })));
const MasterDataView = lazy(() => import('./views/MasterDataView').then((m) => ({ default: m.MasterDataView })));
const AccessRequestsView = lazy(() => import('./views/AccessRequestsView').then((m) => ({ default: m.AccessRequestsView })));
const SystemMonitoringView = lazy(() => import('./views/SystemMonitoringView').then((m) => ({ default: m.SystemMonitoringView })));
const AuditComplianceView = lazy(() => import('./views/AuditComplianceView').then((m) => ({ default: m.AuditComplianceView })));
const EquipmentMasterView = lazy(() => import('./views/EquipmentMasterView').then((m) => ({ default: m.EquipmentMasterView })));
const MaterialMasterView = lazy(() => import('./views/MaterialMasterView').then((m) => ({ default: m.MaterialMasterView })));
const BoqBomMasterView = lazy(() => import('./views/BoqBomMasterView').then((m) => ({ default: m.BoqBomMasterView })));
const UomMasterView = lazy(() => import('./views/UomMasterView').then((m) => ({ default: m.UomMasterView })));
const FinancialYearView = lazy(() => import('./views/FinancialYearView').then((m) => ({ default: m.FinancialYearView })));
const NotificationConfigView = lazy(() => import('./views/NotificationConfigView').then((m) => ({ default: m.NotificationConfigView })));
const ApprovalMatrixView = lazy(() => import('./views/ApprovalMatrixView').then((m) => ({ default: m.ApprovalMatrixView })));
const DocumentTemplatesView = lazy(() => import('./views/DocumentTemplatesView').then((m) => ({ default: m.DocumentTemplatesView })));
const ApplicationSettingsView = lazy(() => import('./views/ApplicationSettingsView').then((m) => ({ default: m.ApplicationSettingsView })));
const UserProfileView = lazy(() => import('./views/UserProfileView').then((m) => ({ default: m.UserProfileView })));
const GlobalSearchView = lazy(() => import('./views/GlobalSearchView').then((m) => ({ default: m.GlobalSearchView })));
const BulkImportExportView = lazy(() => import('./views/BulkImportExportView').then((m) => ({ default: m.BulkImportExportView })));
const CentralAdminDashboardView = lazy(() => import('./views/CentralAdminDashboardView').then((m) => ({ default: m.CentralAdminDashboardView })));
const SurveyManagementSuite = lazy(() => import('../surveyManagement/SurveyManagementSuite').then((m) => ({ default: m.SurveyManagementSuite })));
const MultiWarehouseSuite = lazy(() => import('../multiWarehouse/MultiWarehouseSuite').then((m) => ({ default: m.MultiWarehouseSuite })));
const InstallationMgmtSuite = lazy(() => import('../installationMgmt/InstallationMgmtSuite').then((m) => ({ default: m.InstallationMgmtSuite })));
const LogisticsMgmtSuite = lazy(() => import('../logisticsMgmt/LogisticsMgmtSuite').then((m) => ({ default: m.LogisticsMgmtSuite })));
const CommissioningMgmtSuite = lazy(() => import('../commissioningMgmt/CommissioningMgmtSuite').then((m) => ({ default: m.CommissioningMgmtSuite })));
const IotMonitoringSuite = lazy(() => import('../iotMonitoring/IotMonitoringSuite').then((m) => ({ default: m.IotMonitoringSuite })));
const CmmsMgmtSuite = lazy(() => import('../cmmsMgmt/CmmsMgmtSuite').then((m) => ({ default: m.CmmsMgmtSuite })));
const WorkforceCommercialSuite = lazy(() => import('../workforceCommercial/WorkforceCommercialSuite').then((m) => ({ default: m.WorkforceCommercialSuite })));
const ExecutiveMisSuite = lazy(() => import('../executiveMis/ExecutiveMisSuite').then((m) => ({ default: m.ExecutiveMisSuite })));
const ApiIntegrationSuite = lazy(() => import('../apiIntegration/ApiIntegrationSuite').then((m) => ({ default: m.ApiIntegrationSuite })));

const SectionFallback: React.FC = () => (
  <div className="w-full min-h-[220px] rounded-[24px] lg-glass flex items-center justify-center p-6">
    <div className="flex items-center gap-2.5 text-xs text-[#e7e0d6]">
      <span className="w-4 h-4 rounded-full border-2 border-[#f6d48f] border-t-transparent animate-spin" />
      <span>Loading module...</span>
    </div>
  </div>
);

const STORAGE_KEY = 'enil_super_admin_state_v1';

interface Props {
  onBackToHub: () => void;
}

export const SuperAdminPortal: React.FC<Props> = ({ onBackToHub }) => {
  const [state, setState] = useState<SuperAdminState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return migrateSuperAdminState(JSON.parse(saved));
    } catch {
      // ignore
    }
    return INITIAL_SUPER_ADMIN_STATE;
  });

  const [activeSection, setActiveSection] = useState<SuperAdminSection>('dashboard');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  const currentAdmin = state.users.find((u) => u.isCurrentAdmin) || state.users[0];
  const t = LANG_LABELS[state.config.language];

  // Deterministic 9,500 school dataset kept in memory; only compact deltas persist in localStorage
  const allSchools = useMemo(
    () =>
      generateSchoolDataset(
        state.districts,
        state.regionalOffices || [],
        state.zones,
        state.schoolDeltas || {},
        state.customSchools || []
      ),
    [state.districts, state.regionalOffices, state.zones, state.schoolDeltas, state.customSchools]
  );

  const appendAudit = (
    prev: SuperAdminState,
    entry: Omit<SuperAdminState['auditLogs'][number], 'id' | 'timestamp'>
  ) => [createImmutableAuditEntry(entry), ...prev.auditLogs];

  const handleCreateUser = (user: SAUser) => {
    setState((prev) => ({
      ...prev,
      users: [user, ...prev.users],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'user_registration',
        module: 'User Registration',
        action: `Registered user account ${user.name} (${user.empId})`,
        target: user.email,
        severity: 'info',
      }),
    }));
  };

  const handleBulkCreateUsers = (users: SAUser[]) => {
    setState((prev) => ({
      ...prev,
      users: [...users, ...prev.users],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'user_registration',
        module: 'Bulk CSV Upload',
        action: `Bulk registered ${users.length} validated user account(s)`,
        target: users.map((u) => u.empId).join(', '),
        severity: 'info',
      }),
    }));
  };

  const handleUpdateUser = (user: SAUser, actionDesc: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? user : u)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'User Management',
        action: actionDesc,
        target: user.name,
        severity: 'info',
      }),
    }));
  };

  const handleChangeUserStatus = (userId: string, status: UserStatus, reason: string): string | null => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return 'User not found.';
    const res = changeUserAccountStatus(target, status, reason, currentAdmin.name);
    if (!res.allowed || !res.updated) return res.error || 'Status change blocked.';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? res.updated! : u)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'account_status',
        module: 'Account Lifecycle',
        action: `Changed status ${target.status.toUpperCase()} → ${status.toUpperCase()}`,
        target: `${target.name} (${target.empId})`,
        reason,
        severity: status === 'suspended' || status === 'inactive' ? 'warning' : 'info',
      }),
    }));
    return null;
  };

  const handleCreateRole = (name: string, code: string, description: string, responsibilities?: string) => {
    setState((prev) => {
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newRole: SARole = {
        id: `role-${Date.now()}`,
        name,
        code,
        description: description || 'Custom role created by Super Admin',
        responsibilities,
        isCustom: true,
        enabled: true,
        permissions: {},
        fieldRestrictions: [],
        conflictsChecked: true,
        modificationHistory: [{ id: `rh-${Date.now()}`, time: now, actor: currentAdmin.name, change: 'Custom role created' }],
      };
      return {
        ...prev,
        roles: [...prev.roles, newRole],
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Role Management',
          action: `Created custom role ${name} (${code})`,
          target: code,
          severity: 'info',
        }),
      };
    });
  };

  const handleUpdateRole = (role: SARole, changeNote: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) =>
        r.id === role.id
          ? {
              ...role,
              modificationHistory: [{ id: `rh-${Date.now()}`, time: now, actor: currentAdmin.name, change: changeNote }, ...(r.modificationHistory || [])],
            }
          : r
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'permission_change',
        module: 'Role Management',
        action: changeNote,
        target: role.code,
        severity: 'info',
      }),
    }));
  };

  const handleDuplicateRole = (sourceRoleId: string, newName: string, newCode: string) => {
    const src = state.roles.find((r) => r.id === sourceRoleId);
    if (!src || !newName.trim() || !newCode.trim()) return;
    const copy = duplicateRole(src, newName, newCode, currentAdmin.name);
    setState((prev) => ({
      ...prev,
      roles: [...prev.roles, copy],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'permission_change',
        module: 'Role Management',
        action: `Duplicated ${src.code} → ${copy.code}`,
        target: copy.name,
        severity: 'info',
      }),
    }));
  };

  const handleToggleRoleEnabled = (roleId: string, enabled: boolean) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => {
      const target = prev.roles.find((r) => r.id === roleId);
      if (!target) return prev;
      return {
        ...prev,
        roles: prev.roles.map((r) =>
          r.id === roleId
            ? {
                ...r,
                enabled,
                modificationHistory: [{ id: `rh-${Date.now()}`, time: now, actor: currentAdmin.name, change: `${enabled ? 'Enabled' : 'Disabled'} role` }, ...(r.modificationHistory || [])],
              }
            : r
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Role Management',
          action: `${enabled ? 'Enabled' : 'Disabled'} role ${target.name}`,
          target: target.code,
          severity: 'warning',
        }),
      };
    });
  };

  const handleTogglePermission = (roleId: string, module: string, action: PermissionAction) => {
    setState((prev) => {
      const role = prev.roles.find((r) => r.id === roleId);
      if (!role) return prev;
      const cur = !!role.permissions[module]?.[action];
      const updatedRole: SARole = {
        ...role,
        permissions: {
          ...role.permissions,
          [module]: {
            ...(role.permissions[module] || {}),
            [action]: !cur,
          },
        },
      };
      return {
        ...prev,
        roles: prev.roles.map((r) => (r.id === roleId ? updatedRole : r)),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Permission Matrix',
          action: `${!cur ? 'Enabled' : 'Disabled'} ${action} on ${module} for ${role.code}`,
          target: role.name,
          severity: 'warning',
        }),
      };
    });
  };

  const handleAssignRole = (userId: string, roleId: string) => {
    setState((prev) => {
      const user = prev.users.find((u) => u.id === userId);
      const role = prev.roles.find((r) => r.id === roleId);
      if (!user || !role) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, roleId } : u)),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'role_assignment',
          module: 'Role Assignments',
          action: `Assigned role ${role.name} to ${user.name}`,
          target: user.empId,
          severity: 'warning',
        }),
      };
    });
  };

  const handleAddUserOverride = (userId: string, override: UserPermissionOverride): string | null => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return 'User not found.';
    if (override.reason.trim().length < 4) return 'A clear justification (min 4 characters) is mandatory.';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, permissionOverrides: [override, ...(u.permissionOverrides || [])] } : u
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'permission_change',
        module: 'Individual Overrides',
        action: `Granted ${override.grantType} ${override.module}.${override.action} to ${user.name}`,
        target: user.empId,
        reason: override.reason,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleRemoveUserOverride = (userId: string, overrideId: string) => {
    setState((prev) => {
      const user = prev.users.find((u) => u.id === userId);
      if (!user) return prev;
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, permissionOverrides: (u.permissionOverrides || []).filter((o) => o.id !== overrideId) } : u
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Individual Overrides',
          action: `Revoked override ${overrideId} for ${user.name}`,
          target: user.empId,
          severity: 'info',
        }),
      };
    });
  };

  const handleAddZone = (z: Zone) => {
    setState((prev) => ({
      ...prev,
      zones: [...prev.zones, z],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Organisation Hierarchy',
        action: `Added zone ${z.name} (${z.code})`,
        target: z.code,
        severity: 'info',
      }),
    }));
  };

  const handleAddDistrict = (d: District) => {
    setState((prev) => ({
      ...prev,
      districts: [...prev.districts, d],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Organisation Hierarchy',
        action: `Added district ${d.name} (${d.code})`,
        target: d.code,
        severity: 'info',
      }),
    }));
  };

  const handleAddSchool = (s: School) => {
    setState((prev) => ({
      ...prev,
      schools: [...prev.schools, s],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Organisation Hierarchy',
        action: `Registered school ${s.name} (${s.code})`,
        target: s.code,
        severity: 'info',
      }),
    }));
  };

  const handleAddDepartment = (d: Department) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const enriched: Department = {
      ...d,
      enabled: d.enabled ?? true,
      createdAt: d.createdAt || today,
      updatedAt: today,
      activityLog: [
        { id: `da-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Registered department ${d.name} (${d.code})` },
        ...(d.activityLog || []),
      ],
    };
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, enriched],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Department Master',
        action: `Added department ${enriched.name} (${enriched.code})`,
        target: enriched.code,
        severity: 'info',
      }),
    }));
  };

  const handleUpdateDepartment = (d: Department, note: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((item) =>
        item.id === d.id
          ? {
              ...item,
              ...d,
              updatedAt: today,
              activityLog: [{ id: `da-${Date.now()}`, time: now, actor: currentAdmin.name, action: note }, ...(item.activityLog || [])],
            }
          : item
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Department Master',
        action: note,
        target: `${d.name} (${d.code})`,
        severity: 'info',
      }),
    }));
  };

  const handleToggleDepartmentStatus = (deptId: string, nextEnabled: boolean, reason: string) => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const target = prev.departments.find((d) => d.id === deptId);
      if (!target) return prev;
      return {
        ...prev,
        departments: prev.departments.map((d) =>
          d.id === deptId
            ? {
                ...d,
                enabled: nextEnabled,
                updatedAt: today,
                activityLog: [
                  {
                    id: `da-${Date.now()}`,
                    time: now,
                    actor: currentAdmin.name,
                    action: `${nextEnabled ? 'Activated' : 'Deactivated'} department — Reason: ${cleanReason}`,
                  },
                  ...(d.activityLog || []),
                ],
              }
            : d
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'org_assignment',
          module: 'Department Master',
          action: `${nextEnabled ? 'Activated' : 'Deactivated'} department ${target.name} (${target.code})`,
          target: target.code,
          reason: cleanReason,
          severity: nextEnabled ? 'info' : 'warning',
        }),
      };
    });
  };

  const handleDeleteDepartment = (deptId: string): string | null => {
    const dept = state.departments.find((d) => d.id === deptId);
    if (!dept) return 'Department not found.';
    const check = canDeleteDepartment(dept, state.users, state.designations, state.departments);
    if (!check.allowed) return check.reason || 'Deletion blocked to protect organisational integrity.';
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== deptId),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Department Master',
        action: `Deleted unreferenced department ${dept.name} (${dept.code})`,
        target: dept.code,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleTransferEmployeeDepartment = (userId: string, toDeptId: string, reason: string): string | null => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return 'Employee not found.';
    const toDept = state.departments.find((d) => d.id === toDeptId);
    if (!toDept) return 'Target department not found.';
    const res = transferEmployeeDepartment(user, toDeptId, reason, currentAdmin.name);
    if (!res.allowed || !res.updatedUser || !res.entry) return res.error || 'Department transfer blocked.';
    const fromDept = state.departments.find((d) => d.id === res.entry!.fromDepartmentId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? res.updatedUser! : u)),
      departmentTransfers: [res.entry!, ...(prev.departmentTransfers || [])],
      departments: prev.departments.map((d) => {
        if (d.id === res.entry!.fromDepartmentId) {
          return {
            ...d,
            updatedAt: today,
            activityLog: [
              { id: `da-out-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Transferred ${user.name} (${user.empId}) out to ${toDept.name}` },
              ...(d.activityLog || []),
            ],
          };
        }
        if (d.id === toDeptId) {
          return {
            ...d,
            updatedAt: today,
            activityLog: [
              { id: `da-in-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Transferred ${user.name} (${user.empId}) in from ${fromDept?.name || 'Unassigned'}` },
              ...(d.activityLog || []),
            ],
          };
        }
        return d;
      }),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Department Master',
        action: `Transferred ${user.name} (${fromDept?.code || 'N/A'} → ${toDept.code}); role & permissions unchanged`,
        target: user.empId,
        reason: res.entry!.reason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleAssignDeptHead = (deptId: string, userId: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const dept = prev.departments.find((d) => d.id === deptId);
      if (!dept) return prev;
      const headUser = userId ? prev.users.find((u) => u.id === userId) : undefined;
      const headName = headUser?.name || '';
      return {
        ...prev,
        departments: prev.departments.map((d) =>
          d.id === deptId
            ? {
                ...d,
                head: headName,
                headUserId: headUser?.id,
                updatedAt: today,
                activityLog: [
                  {
                    id: `da-${Date.now()}`,
                    time: now,
                    actor: currentAdmin.name,
                    action: headUser ? `Assigned ${headName} (${headUser.empId}) as Department Head` : 'Cleared Department Head assignment',
                  },
                  ...(d.activityLog || []),
                ],
              }
            : d
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'org_assignment',
          module: 'Department Master',
          action: headUser ? `Assigned ${headName} as Head of ${dept.name}` : `Cleared Head of ${dept.name}`,
          target: dept.code,
          severity: 'info',
        }),
      };
    });
  };

  const handleSaveDeptRoleMapping = (
    deptId: string,
    roleIds: string[],
    responsibilities: Record<string, string>,
    accessScope: string
  ) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const dept = prev.departments.find((d) => d.id === deptId);
      if (!dept) return prev;
      return {
        ...prev,
        departments: prev.departments.map((d) =>
          d.id === deptId
            ? {
                ...d,
                roleIds,
                roleResponsibilities: responsibilities,
                accessScope,
                updatedAt: today,
                activityLog: [
                  {
                    id: `da-${Date.now()}`,
                    time: now,
                    actor: currentAdmin.name,
                    action: `Updated role mapping (${roleIds.length} role(s)) & access scope`,
                  },
                  ...(d.activityLog || []),
                ],
              }
            : d
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Department Master',
          action: `Updated role-to-department mapping for ${dept.name} (no auto permission elevation)`,
          target: dept.code,
          severity: 'info',
        }),
      };
    });
  };

  const handleAddDesignation = (d: Designation) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const enriched: Designation = {
      ...d,
      enabled: d.enabled ?? true,
      createdAt: d.createdAt || today,
      updatedAt: today,
      activityLog: [
        { id: `dga-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Registered designation ${d.name} (${d.code})` },
        ...(d.activityLog || []),
      ],
    };
    setState((prev) => ({
      ...prev,
      designations: [...prev.designations, enriched],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Designation Master',
        action: `Created designation ${enriched.name} (${enriched.code})`,
        target: enriched.code,
        severity: 'info',
      }),
    }));
  };

  const handleUpdateDesignation = (d: Designation, note: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      designations: prev.designations.map((item) =>
        item.id === d.id
          ? {
              ...item,
              ...d,
              updatedAt: today,
              activityLog: [{ id: `dga-${Date.now()}`, time: now, actor: currentAdmin.name, action: note }, ...(item.activityLog || [])],
            }
          : item
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Designation Master',
        action: note,
        target: `${d.name} (${d.code})`,
        severity: 'info',
      }),
    }));
  };

  const handleToggleDesignationStatus = (desigId: string, nextEnabled: boolean, reason: string) => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const target = prev.designations.find((d) => d.id === desigId);
      if (!target) return prev;
      return {
        ...prev,
        designations: prev.designations.map((d) =>
          d.id === desigId
            ? {
                ...d,
                enabled: nextEnabled,
                updatedAt: today,
                activityLog: [
                  {
                    id: `dga-${Date.now()}`,
                    time: now,
                    actor: currentAdmin.name,
                    action: `${nextEnabled ? 'Activated' : 'Deactivated'} designation — Reason: ${cleanReason}`,
                  },
                  ...(d.activityLog || []),
                ],
              }
            : d
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'org_assignment',
          module: 'Designation Master',
          action: `${nextEnabled ? 'Activated' : 'Deactivated'} designation ${target.name} (${target.code})`,
          target: target.code,
          reason: cleanReason,
          severity: nextEnabled ? 'info' : 'warning',
        }),
      };
    });
  };

  const handleDeleteDesignation = (desigId: string): string | null => {
    const desig = state.designations.find((d) => d.id === desigId);
    if (!desig) return 'Designation not found.';
    const check = canDeleteDesignation(desig, state.users, state.designations);
    if (!check.allowed) return check.reason || 'Deletion blocked to protect audit integrity.';
    setState((prev) => ({
      ...prev,
      designations: prev.designations.filter((d) => d.id !== desigId),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Designation Master',
        action: `Deleted unreferenced designation ${desig.name} (${desig.code})`,
        target: desig.code,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleAssignEmployeeDesignation = (
    userId: string,
    toDesignationId: string,
    changeType: DesignationHistoryEntry['changeType'],
    reason: string,
    departmentId?: string
  ): string | null => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return 'Employee not found.';
    const toDesig = state.designations.find((d) => d.id === toDesignationId);
    if (!toDesig) return 'Target designation not found.';
    const res = assignEmployeeDesignation(user, toDesignationId, changeType, reason, currentAdmin.name, departmentId);
    if (!res.allowed || !res.updatedUser || !res.entry) return res.error || 'Assignment blocked.';
    const fromDesig = state.designations.find((d) => d.id === res.entry!.fromDesignationId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? res.updatedUser! : u)),
      designationHistory: [res.entry!, ...(prev.designationHistory || [])],
      designations: prev.designations.map((d) =>
        d.id === toDesignationId
          ? {
              ...d,
              updatedAt: today,
              historicalRecordsCount: (d.historicalRecordsCount || 0) + 1,
              activityLog: [
                {
                  id: `dga-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `${changeType}: assigned ${user.name} (${user.empId}) from ${fromDesig?.name || 'None'}`,
                },
                ...(d.activityLog || []),
              ],
            }
          : d
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Designation Master',
        action: `${changeType} ${user.name} (${fromDesig?.code || 'N/A'} → ${toDesig.code}); role & permissions unchanged`,
        target: user.empId,
        reason: res.entry!.reason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleUpdateReportingLine = (desigId: string, nextParentId: string): string | null => {
    const desig = state.designations.find((d) => d.id === desigId);
    if (!desig) return 'Designation not found.';
    const check = validateDesignationInput(
      { name: desig.name, code: desig.code, departmentId: desig.departmentId, reportingDesignationId: nextParentId || undefined },
      state.designations,
      desigId
    );
    if (!check.valid) return check.error || 'Circular reporting line blocked.';
    const parentObj = nextParentId ? state.designations.find((d) => d.id === nextParentId) : undefined;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      designations: prev.designations.map((d) =>
        d.id === desigId
          ? {
              ...d,
              reportingDesignationId: nextParentId || undefined,
              reportingAuthority: parentObj?.name || 'Board / Top Level',
              updatedAt: today,
              activityLog: [
                {
                  id: `dga-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `Updated reporting line to ${parentObj ? `${parentObj.name} (${parentObj.code})` : 'Top Level'}`,
                },
                ...(d.activityLog || []),
              ],
            }
          : d
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Designation Master',
        action: `Changed reporting hierarchy for ${desig.name} → ${parentObj?.code || 'TOP_LEVEL'}`,
        target: desig.code,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleSaveDesignationRoleMapping = (
    desigId: string,
    suggestedRoleIds: string[],
    roleResponsibilities: Record<string, string>,
    accessRecommendations: string
  ) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const target = prev.designations.find((d) => d.id === desigId);
      if (!target) return prev;
      return {
        ...prev,
        designations: prev.designations.map((d) =>
          d.id === desigId
            ? {
                ...d,
                suggestedRoleIds,
                roleResponsibilities,
                accessRecommendations,
                updatedAt: today,
                activityLog: [
                  {
                    id: `dga-${Date.now()}`,
                    time: now,
                    actor: currentAdmin.name,
                    action: `Updated suggested role mapping (${suggestedRoleIds.length} role(s)) — no auto permission grant`,
                  },
                  ...(d.activityLog || []),
                ],
              }
            : d
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'permission_change',
          module: 'Designation Master',
          action: `Updated designation-role suggestions for ${target.name} (no auto permission elevation)`,
          target: target.code,
          severity: 'info',
        }),
      };
    });
  };

  const handleAddEmployee = (emp: EmployeeRecord) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const enriched: EmployeeRecord = {
      ...emp,
      createdAt: emp.createdAt || today,
      updatedAt: today,
      history: emp.history?.length
        ? emp.history
        : [{ id: `eh-${Date.now()}`, category: 'Registration', summary: `Registered employee ${emp.empId}`, actor: currentAdmin.name, time: now }],
    };
    setState((prev) => ({
      ...prev,
      employees: [enriched, ...(prev.employees || [])],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_create',
        module: 'Employee Master',
        action: `Registered employee ${enriched.fullName} (${enriched.empId})`,
        target: enriched.empId,
        severity: 'info',
      }),
    }));
  };

  const handleBulkAddEmployees = (emps: EmployeeRecord[]) => {
    if (emps.length === 0) return;
    setState((prev) => ({
      ...prev,
      employees: [...emps, ...(prev.employees || [])],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_create',
        module: 'Employee Master',
        action: `Bulk imported ${emps.length} validated employee record(s)`,
        target: emps.map((e) => e.empId).join(', '),
        severity: 'info',
      }),
    }));
  };

  const handleUpdateEmployee = (emp: EmployeeRecord, note: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).map((item) =>
        item.id === emp.id
          ? {
              ...item,
              ...emp,
              updatedAt: today,
              history: [
                { id: `eh-${Date.now()}`, category: 'Profile Edit', summary: note, actor: currentAdmin.name, time: now },
                ...(item.history || []),
              ],
            }
          : item
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Employee Master',
        action: note,
        target: `${emp.fullName} (${emp.empId})`,
        severity: 'info',
      }),
    }));
  };

  const handleChangeEmployeeStatus = (
    empId: string,
    status: EmploymentStatus,
    reason: string,
    effectiveDate: string
  ): string | null => {
    const list = state.employees || [];
    const target = list.find((e) => e.id === empId);
    if (!target) return 'Employee not found.';
    const res = changeEmployeeStatus(target, status, reason, effectiveDate, currentAdmin.name);
    if (!res.allowed || !res.updated) return res.error || 'Status update blocked.';
    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).map((e) => (e.id === empId ? res.updated! : e)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'account_status',
        module: 'Employee Master',
        action: `Changed employment status ${target.status} → ${status} (historical records preserved)`,
        target: `${target.fullName} (${target.empId})`,
        reason,
        severity: status === 'Suspended' || status === 'Terminated' ? 'warning' : 'info',
      }),
    }));
    return null;
  };

  const handleReassignEmployee = (
    empId: string,
    patch: Partial<
      Pick<
        EmployeeRecord,
        | 'departmentId'
        | 'designationId'
        | 'reportingManagerId'
        | 'workLocation'
        | 'zoneIds'
        | 'districtIds'
        | 'projectIds'
        | 'schoolIds'
        | 'teamName'
        | 'responsibilities'
      >
    >,
    category: 'Department Transfer' | 'Designation Change' | 'Promotion' | 'Manager Change' | 'Assignment Change',
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'A clear justification (min 4 characters) is mandatory.';
    const list = state.employees || [];
    const target = list.find((e) => e.id === empId);
    if (!target) return 'Employee not found.';

    const nextDeptId = patch.departmentId ?? target.departmentId;
    const nextDesigId = patch.designationId ?? target.designationId;
    const nextMgrId = 'reportingManagerId' in patch ? patch.reportingManagerId : target.reportingManagerId;

    const check = validateEmployeeInput(
      {
        empId: target.empId,
        fullName: target.fullName,
        email: target.email,
        phone: target.phone,
        departmentId: nextDeptId,
        designationId: nextDesigId,
        reportingManagerId: nextMgrId || undefined,
      },
      list,
      empId
    );
    if (!check.valid) return check.error || 'Reassignment blocked.';

    const deptLabel = (id: string) => state.departments.find((d) => d.id === id)?.name || id;
    const desigLabel = (id: string) => state.designations.find((d) => d.id === id)?.name || id;
    const mgrLabel = (id?: string) => (id ? list.find((e) => e.id === id)?.fullName || id : 'Top Level');

    const parts: string[] = [];
    if (nextDeptId !== target.departmentId) parts.push(`Dept: ${deptLabel(target.departmentId)} → ${deptLabel(nextDeptId)}`);
    if (nextDesigId !== target.designationId) parts.push(`Desig: ${desigLabel(target.designationId)} → ${desigLabel(nextDesigId)}`);
    if ((nextMgrId || '') !== (target.reportingManagerId || '')) parts.push(`Manager: ${mgrLabel(target.reportingManagerId)} → ${mgrLabel(nextMgrId)}`);
    if (patch.workLocation && patch.workLocation !== target.workLocation) parts.push(`Location: ${patch.workLocation}`);
    if (patch.teamName !== undefined && patch.teamName !== target.teamName) parts.push(`Team: ${patch.teamName || 'Unassigned'}`);
    const summary = parts.length > 0 ? parts.join(' • ') : `Updated ${category.toLowerCase()}`;

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);

    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).map((e) =>
        e.id === empId
          ? {
              ...e,
              ...patch,
              departmentId: nextDeptId,
              designationId: nextDesigId,
              reportingManagerId: nextMgrId || undefined,
              updatedAt: today,
              history: [
                {
                  id: `eh-${Date.now()}`,
                  category,
                  summary,
                  effectiveDate: today,
                  reason: cleanReason,
                  actor: currentAdmin.name,
                  time: now,
                },
                ...(e.history || []),
              ],
            }
          : e
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Employee Master',
        action: `${category} for ${target.fullName}: ${summary} (login role & permissions unchanged)`,
        target: target.empId,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleLinkEmployeeAccount = (empId: string, userId: string | null) => {
    const list = state.employees || [];
    const target = list.find((e) => e.id === empId);
    if (!target) return;
    const user = userId ? state.users.find((u) => u.id === userId) || null : null;
    const updated = linkEmployeeToUserAccount(target, user, currentAdmin.name);
    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).map((e) => (e.id === empId ? updated : e)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Employee Master',
        action: user
          ? `Linked employee ${target.empId} to login account ${user.email} (RBAC unchanged)`
          : `Unlinked login account from employee ${target.empId}`,
        target: target.empId,
        severity: 'info',
      }),
    }));
  };

  const handleAddEmployeeDocument = (empId: string, doc: EmployeeDocument) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => {
      const target = (prev.employees || []).find((e) => e.id === empId);
      if (!target) return prev;
      return {
        ...prev,
        employees: (prev.employees || []).map((e) =>
          e.id === empId
            ? {
                ...e,
                documents: [doc, ...(e.documents || [])],
                updatedAt: today,
                history: [
                  {
                    id: `eh-${Date.now()}`,
                    category: 'Profile Edit',
                    summary: `Uploaded ${doc.category}: ${doc.name}`,
                    actor: currentAdmin.name,
                    time: now,
                  },
                  ...(e.history || []),
                ],
              }
            : e
        ),
        auditLogs: appendAudit(prev, {
          actor: currentAdmin.name,
          actorRole: 'SUPER_ADMIN',
          category: 'record_modify',
          module: 'Employee Master',
          action: `Attached ${doc.category} (${doc.name}) to ${target.fullName}`,
          target: target.empId,
          severity: 'info',
        }),
      };
    });
  };

  const handleAddZoneDetailed = (zone: Zone, assignedEmpIds: string[]) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const enriched: Zone = {
      ...zone,
      enabled: zone.enabled ?? true,
      createdAt: zone.createdAt || today,
      updatedAt: today,
      activityLog: [
        { id: `za-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Registered zone ${zone.name} (${zone.code})` },
      ],
    };
    setState((prev) => ({
      ...prev,
      zones: [...prev.zones, enriched],
      employees: (prev.employees || []).map((e) =>
        assignedEmpIds.includes(e.id) && !e.zoneIds.includes('ALL') && !e.zoneIds.includes(enriched.id)
          ? {
              ...e,
              zoneIds: [...e.zoneIds, enriched.id],
              updatedAt: today,
              history: [
                {
                  id: `eh-${Date.now()}-${e.id}`,
                  category: 'Assignment Change',
                  summary: `Mapped to new zone ${enriched.code} (${enriched.name})`,
                  actor: currentAdmin.name,
                  time: now,
                },
                ...e.history,
              ],
            }
          : e
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_create',
        module: 'Zone Master',
        action: `Created zone ${enriched.name} (${enriched.code}) with ${assignedEmpIds.length} mapped employee(s)`,
        target: enriched.code,
        severity: 'info',
      }),
    }));
  };

  const handleUpdateZoneDetailed = (zone: Zone, note: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      zones: prev.zones.map((z) =>
        z.id === zone.id
          ? {
              ...z,
              ...zone,
              updatedAt: today,
              activityLog: [{ id: `za-${Date.now()}`, time: now, actor: currentAdmin.name, action: note }, ...(z.activityLog || [])],
            }
          : z
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Zone Master',
        action: note,
        target: zone.code,
        severity: 'info',
      }),
    }));
  };

  const handleToggleZoneStatus = (zoneId: string, nextEnabled: boolean, reason: string): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'A clear justification (min 4 characters) is mandatory.';
    const target = state.zones.find((z) => z.id === zoneId);
    if (!target) return 'Zone not found.';
    if (!nextEnabled) {
      const check = canDeactivateZone(
        target,
        state.districts,
        state.schools,
        state.employees || [],
        state.zoneProjects || []
      );
      if (!check.allowed) return check.reason || 'Unresolved dependencies block deactivation.';
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      zones: prev.zones.map((z) =>
        z.id === zoneId
          ? {
              ...z,
              enabled: nextEnabled,
              updatedAt: today,
              activityLog: [
                {
                  id: `za-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `${nextEnabled ? 'Activated' : 'Deactivated'} zone — Reason: ${cleanReason}`,
                },
                ...(z.activityLog || []),
              ],
            }
          : z
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `${nextEnabled ? 'Activated' : 'Deactivated'} zone ${target.name} (${target.code})`,
        target: target.code,
        reason: cleanReason,
        severity: nextEnabled ? 'info' : 'warning',
      }),
    }));
    return null;
  };

  const handleAssignRegionalManager = (
    zoneId: string,
    managerName: string,
    managerEmpId: string | undefined,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Assignment justification (min 4 characters) is mandatory.';
    const target = state.zones.find((z) => z.id === zoneId);
    if (!target) return 'Zone not found.';
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      zones: prev.zones.map((z) =>
        z.id === zoneId
          ? {
              ...z,
              regionalManager: managerName,
              regionalManagerId: managerEmpId,
              updatedAt: today,
              activityLog: [
                {
                  id: `za-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `Assigned Regional Manager: ${managerName} (prev: ${z.regionalManager || 'Unassigned'})`,
                },
                ...(z.activityLog || []),
              ],
            }
          : z
      ),
      zonePersonnelHistory: [
        {
          id: `zph-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          zoneId,
          zoneName: target.name,
          personName: managerName,
          roleType: 'Regional Manager',
          summary: `Changed RM from ${target.regionalManager || 'Unassigned'} → ${managerName}`,
          reason: cleanReason,
        },
        ...(prev.zonePersonnelHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `Assigned ${managerName} as Regional Manager for ${target.name} (${target.code})`,
        target: target.code,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleTransferDistrict = (districtId: string, toZoneId: string, reason: string): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'A clear transfer reason (min 4 characters) is mandatory.';
    const dist = state.districts.find((d) => d.id === districtId);
    const toZone = state.zones.find((z) => z.id === toZoneId);
    if (!dist || !toZone) return 'District or target zone not found.';
    if (dist.zoneId === toZoneId) return `${dist.name} is already mapped to ${toZone.name}.`;
    const fromZone = state.zones.find((z) => z.id === dist.zoneId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      districts: prev.districts.map((d) => (d.id === districtId ? { ...d, zoneId: toZoneId } : d)),
      schools: prev.schools.map((s) => (s.districtId === districtId ? { ...s, zoneId: toZoneId } : s)),
      zones: prev.zones.map((z) =>
        z.id === dist.zoneId || z.id === toZoneId
          ? {
              ...z,
              updatedAt: today,
              activityLog: [
                {
                  id: `za-${Date.now()}-${z.id}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `District ${dist.name} transferred ${fromZone?.code || 'N/A'} → ${toZone.code}`,
                },
                ...(z.activityLog || []),
              ],
            }
          : z
      ),
      districtMappingHistory: [
        {
          id: `dmh-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          districtId,
          districtName: dist.name,
          action: 'Zone Transfer',
          fromValue: fromZone ? `${fromZone.name} (${fromZone.code})` : dist.zoneId,
          toValue: `${toZone.name} (${toZone.code})`,
          reason: cleanReason,
        },
        ...(prev.districtMappingHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `Transferred district ${dist.name} (and its schools) from ${fromZone?.code || 'N/A'} → ${toZone.code}`,
        target: dist.code,
        reason: cleanReason,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleAssignDistrictManager = (districtId: string, managerName: string, reason: string): string | null => {
    const cleanName = managerName.trim();
    const cleanReason = reason.trim();
    if (!cleanName) return 'District Manager name is required.';
    if (cleanReason.length < 4) return 'Reason / appointment note (min 4 characters) is mandatory.';
    const dist = state.districts.find((d) => d.id === districtId);
    if (!dist) return 'District not found.';
    const zone = state.zones.find((z) => z.id === dist.zoneId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      districts: prev.districts.map((d) => (d.id === districtId ? { ...d, districtManager: cleanName } : d)),
      districtMappingHistory: [
        {
          id: `dmh-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          districtId,
          districtName: dist.name,
          action: 'Manager Assigned',
          fromValue: dist.districtManager || 'Vacant',
          toValue: cleanName,
          reason: cleanReason,
        },
        ...(prev.districtMappingHistory || []),
      ],
      zonePersonnelHistory: [
        {
          id: `zph-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          zoneId: dist.zoneId,
          zoneName: zone?.name || dist.zoneId,
          personName: cleanName,
          roleType: 'District Manager',
          summary: `Assigned as District Manager for ${dist.name}`,
          reason: cleanReason,
        },
        ...(prev.zonePersonnelHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `Assigned ${cleanName} as District Manager of ${dist.name}`,
        target: dist.code,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleMapEmployeeToZone = (
    empId: string,
    toZoneId: string,
    mode: 'add' | 'transfer',
    fromZoneId: string,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const emp = (state.employees || []).find((e) => e.id === empId);
    const toZone = state.zones.find((z) => z.id === toZoneId);
    if (!emp || !toZone) return 'Employee or zone not found.';
    if (mode === 'transfer' && !fromZoneId) return 'Select the source zone to transfer from.';
    const nextZones =
      mode === 'transfer'
        ? Array.from(new Set([...emp.zoneIds.filter((z) => z !== fromZoneId), toZoneId]))
        : Array.from(new Set([...emp.zoneIds, toZoneId]));
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const summary =
      mode === 'transfer'
        ? `Transferred from ${state.zones.find((z) => z.id === fromZoneId)?.code || fromZoneId} → ${toZone.code}`
        : `Mapped to zone ${toZone.code} (${toZone.name})`;
    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).map((e) =>
        e.id === empId
          ? {
              ...e,
              zoneIds: nextZones,
              updatedAt: today,
              history: [
                {
                  id: `eh-${Date.now()}`,
                  category: 'Assignment Change',
                  summary,
                  effectiveDate: today,
                  reason: cleanReason,
                  actor: currentAdmin.name,
                  time: now,
                },
                ...e.history,
              ],
            }
          : e
      ),
      zonePersonnelHistory: [
        {
          id: `zph-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          zoneId: toZoneId,
          zoneName: toZone.name,
          personName: emp.fullName,
          roleType: 'Employee Transfer',
          summary,
          reason: cleanReason,
        },
        ...(prev.zonePersonnelHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `${emp.fullName}: ${summary}`,
        target: emp.empId,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleReassignProjectZone = (projectId: string, toZoneId: string, reason: string): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const proj = (state.zoneProjects || []).find((p) => p.id === projectId);
    const toZone = state.zones.find((z) => z.id === toZoneId);
    if (!proj || !toZone) return 'Project or zone not found.';
    if (proj.zoneId === toZoneId) return `Project ${proj.code} is already assigned to ${toZone.name}.`;
    const fromZone = state.zones.find((z) => z.id === proj.zoneId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      zoneProjects: (prev.zoneProjects || []).map((p) =>
        p.id === projectId ? { ...p, zoneId: toZoneId, updatedAt: today } : p
      ),
      zones: prev.zones.map((z) =>
        z.id === proj.zoneId || z.id === toZoneId
          ? {
              ...z,
              updatedAt: today,
              activityLog: [
                {
                  id: `za-${Date.now()}-${z.id}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `Project ${proj.code} reassigned ${fromZone?.code || 'N/A'} → ${toZone.code}`,
                },
                ...(z.activityLog || []),
              ],
            }
          : z
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Zone Master',
        action: `Reassigned project ${proj.code} from ${fromZone?.code || 'N/A'} → ${toZone.code}`,
        target: proj.code,
        reason: cleanReason,
        severity: 'warning',
      }),
    }));
    return null;
  };

  // --- Regional Office Master handlers ---
  const handleAddRegionalOffice = (office: RegionalOffice): string | null => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const zone = state.zones.find((z) => z.id === office.zoneId);
    setState((prev) => ({
      ...prev,
      regionalOffices: [office, ...(prev.regionalOffices || [])],
      regionalOfficeMappingHistory: [
        {
          id: `romh-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          action: 'Zone Change',
          entityName: `${office.name} (${office.code})`,
          fromValue: 'New Registration',
          toValue: `${zone?.name || office.zoneId} (${zone?.code || ''})`,
          reason: 'Initial regional office zone mapping',
        },
        ...(prev.regionalOfficeMappingHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_create',
        module: 'Regional Office Master',
        action: `Registered regional office ${office.name} (${office.code})`,
        target: office.code,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleUpdateRegionalOffice = (office: RegionalOffice, note: string): string | null => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const existing = (state.regionalOffices || []).find((o) => o.id === office.id);
    if (!existing) return 'Regional office not found.';
    const zoneChanged = existing.zoneId !== office.zoneId;
    const fromZone = state.zones.find((z) => z.id === existing.zoneId);
    const toZone = state.zones.find((z) => z.id === office.zoneId);
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) => (o.id === office.id ? office : o)),
      regionalOfficeMappingHistory: zoneChanged
        ? [
            {
              id: `romh-${Date.now()}`,
              time: now,
              actor: currentAdmin.name,
              action: 'Zone Change',
              entityName: `${office.name} (${office.code})`,
              fromValue: `${fromZone?.name || existing.zoneId} (${fromZone?.code || ''})`,
              toValue: `${toZone?.name || office.zoneId} (${toZone?.code || ''})`,
              reason: note,
            },
            ...(prev.regionalOfficeMappingHistory || []),
          ]
        : prev.regionalOfficeMappingHistory || [],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Regional Office Master',
        action: `Updated regional office ${office.code}: ${note}`,
        target: office.code,
        reason: note,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleToggleRegionalOfficeStatus = (
    officeId: string,
    nextEnabled: boolean,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const office = (state.regionalOffices || []).find((o) => o.id === officeId);
    if (!office) return 'Regional office not found.';
    if (!nextEnabled) {
      const check = canDeactivateRegionalOffice(
        office,
        state.districts,
        state.employees || [],
        state.zoneProjects || []
      );
      if (!check.allowed) return check.reason || 'Cannot deactivate while dependencies remain.';
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) =>
        o.id === officeId
          ? {
              ...o,
              enabled: nextEnabled,
              updatedAt: today,
              activityLog: [
                {
                  id: `roa-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `${nextEnabled ? 'Activated' : 'Deactivated'} office — ${cleanReason}`,
                },
                ...o.activityLog,
              ],
            }
          : o
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'account_status',
        module: 'Regional Office Master',
        action: `${nextEnabled ? 'Activated' : 'Deactivated'} regional office ${office.code}`,
        target: office.code,
        reason: cleanReason,
        severity: nextEnabled ? 'info' : 'warning',
      }),
    }));
    return null;
  };

  const handleChangeOfficeZone = (
    officeId: string,
    toZoneId: string,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const office = (state.regionalOffices || []).find((o) => o.id === officeId);
    const toZone = state.zones.find((z) => z.id === toZoneId);
    if (!office || !toZone) return 'Regional office or zone not found.';
    if (office.zoneId === toZoneId) return `${office.code} is already mapped to ${toZone.name}.`;
    const fromZone = state.zones.find((z) => z.id === office.zoneId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) =>
        o.id === officeId
          ? {
              ...o,
              zoneId: toZoneId,
              updatedAt: today,
              activityLog: [
                {
                  id: `roa-${Date.now()}`,
                  time: now,
                  actor: currentAdmin.name,
                  action: `Zone changed ${fromZone?.code || 'N/A'} → ${toZone.code}`,
                },
                ...o.activityLog,
              ],
            }
          : o
      ),
      regionalOfficeMappingHistory: [
        {
          id: `romh-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          action: 'Zone Change',
          entityName: `${office.name} (${office.code})`,
          fromValue: `${fromZone?.name || office.zoneId} (${fromZone?.code || ''})`,
          toValue: `${toZone.name} (${toZone.code})`,
          reason: cleanReason,
        },
        ...(prev.regionalOfficeMappingHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Regional Office Master',
        action: `Changed zone for ${office.code}: ${fromZone?.code || 'N/A'} → ${toZone.code}`,
        target: office.code,
        reason: cleanReason,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleTransferDistrictOffice = (
    districtId: string,
    toOfficeId: string,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const district = state.districts.find((d) => d.id === districtId);
    const toOffice = (state.regionalOffices || []).find((o) => o.id === toOfficeId);
    if (!district || !toOffice) return 'District or target regional office not found.';
    if (district.regionalOfficeId === toOfficeId) {
      return `${district.name} is already assigned to ${toOffice.code}.`;
    }
    const fromOffice = (state.regionalOffices || []).find((o) => o.id === district.regionalOfficeId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      districts: prev.districts.map((d) =>
        d.id === districtId ? { ...d, regionalOfficeId: toOfficeId, zoneId: toOffice.zoneId } : d
      ),
      regionalOffices: (prev.regionalOffices || []).map((o) => {
        if (o.id === fromOffice?.id) {
          return {
            ...o,
            districtIds: o.districtIds.filter((id) => id !== districtId),
            updatedAt: today,
            activityLog: [
              { id: `roa-${Date.now()}-out`, time: now, actor: currentAdmin.name, action: `Transferred district ${district.name} out to ${toOffice.code}` },
              ...o.activityLog,
            ],
          };
        }
        if (o.id === toOfficeId) {
          return {
            ...o,
            districtIds: Array.from(new Set([...o.districtIds, districtId])),
            updatedAt: today,
            activityLog: [
              { id: `roa-${Date.now()}-in`, time: now, actor: currentAdmin.name, action: `Mapped district ${district.name} from ${fromOffice?.code || 'Unassigned'}` },
              ...o.activityLog,
            ],
          };
        }
        return o;
      }),
      regionalOfficeMappingHistory: [
        {
          id: `romh-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          action: fromOffice ? 'District Transferred' : 'District Mapped',
          entityName: `${district.name} (${district.code})`,
          fromValue: fromOffice ? `${fromOffice.name} (${fromOffice.code})` : 'Unassigned',
          toValue: `${toOffice.name} (${toOffice.code})`,
          reason: cleanReason,
        },
        ...(prev.regionalOfficeMappingHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Regional Office Master',
        action: `Transferred district ${district.name} from ${fromOffice?.code || 'Unassigned'} → ${toOffice.code}`,
        target: district.code,
        reason: cleanReason,
        severity: 'warning',
      }),
    }));
    return null;
  };

  const handleAssignOfficeManager = (
    officeId: string,
    roleType: 'Regional Manager' | 'Assistant Regional Manager',
    empId: string | undefined,
    name: string,
    reason: string
  ): string | null => {
    const cleanName = name.trim();
    const cleanReason = reason.trim();
    if (!cleanName) return 'Manager name is required.';
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const office = (state.regionalOffices || []).find((o) => o.id === officeId);
    if (!office) return 'Regional office not found.';
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) =>
        o.id === officeId
          ? {
              ...o,
              ...(roleType === 'Regional Manager'
                ? { regionalManagerId: empId, regionalManagerName: cleanName }
                : { assistantManagerId: empId, assistantManagerName: cleanName }),
              assignedEmployeeIds: empId
                ? Array.from(new Set([...o.assignedEmployeeIds, empId]))
                : o.assignedEmployeeIds,
              updatedAt: today,
              activityLog: [
                { id: `roa-${Date.now()}`, time: now, actor: currentAdmin.name, action: `Assigned ${cleanName} as ${roleType}` },
                ...o.activityLog,
              ],
            }
          : o
      ),
      regionalPersonnelHistory: [
        {
          id: `roph-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          officeId,
          officeName: office.name,
          personName: cleanName,
          roleType,
          summary: `Assigned ${cleanName} as ${roleType} for ${office.code}`,
          reason: cleanReason,
        },
        ...(prev.regionalPersonnelHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Regional Office Master',
        action: `Assigned ${cleanName} as ${roleType} for ${office.code}`,
        target: office.code,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleAssignEmployeeToOffice = (
    empId: string,
    toOfficeId: string,
    mode: 'add' | 'transfer',
    fromOfficeId: string,
    reason: string
  ): string | null => {
    const cleanReason = reason.trim();
    if (cleanReason.length < 4) return 'Reason (min 4 characters) is mandatory.';
    const emp = (state.employees || []).find((e) => e.id === empId);
    const toOffice = (state.regionalOffices || []).find((o) => o.id === toOfficeId);
    if (!emp || !toOffice) return 'Employee or regional office not found.';
    const fromOffice = (state.regionalOffices || []).find((o) => o.id === fromOfficeId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) => {
        if (mode === 'transfer' && o.id === fromOfficeId && fromOfficeId !== toOfficeId) {
          return {
            ...o,
            assignedEmployeeIds: o.assignedEmployeeIds.filter((id) => id !== empId),
            updatedAt: today,
          };
        }
        if (o.id === toOfficeId) {
          return {
            ...o,
            assignedEmployeeIds: Array.from(new Set([...o.assignedEmployeeIds, empId])),
            updatedAt: today,
            activityLog: [
              { id: `roa-${Date.now()}`, time: now, actor: currentAdmin.name, action: `${mode === 'transfer' ? 'Transferred in' : 'Assigned'} ${emp.fullName}` },
              ...o.activityLog,
            ],
          };
        }
        return o;
      }),
      regionalPersonnelHistory: [
        {
          id: `roph-${Date.now()}`,
          time: now,
          actor: currentAdmin.name,
          officeId: toOfficeId,
          officeName: toOffice.name,
          personName: emp.fullName,
          roleType: mode === 'transfer' ? 'Employee Transfer' : 'Employee Assigned',
          summary:
            mode === 'transfer'
              ? `Transferred from ${fromOffice?.code || 'N/A'} → ${toOffice.code}`
              : `Assigned to ${toOffice.code}`,
          reason: cleanReason,
        },
        ...(prev.regionalPersonnelHistory || []),
      ],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Regional Office Master',
        action: `${emp.fullName}: ${mode === 'transfer' ? `Transferred ${fromOffice?.code || 'N/A'} → ${toOffice.code}` : `Assigned to ${toOffice.code}`}`,
        target: emp.empId,
        reason: cleanReason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleUpdateOfficeFacilities = (
    officeId: string,
    patch: Partial<RegionalOffice['facilities']>,
    auditNote: string
  ) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = now.slice(0, 10);
    const office = (state.regionalOffices || []).find((o) => o.id === officeId);
    if (!office) return;
    setState((prev) => ({
      ...prev,
      regionalOffices: (prev.regionalOffices || []).map((o) =>
        o.id === officeId
          ? {
              ...o,
              facilities: { ...o.facilities, ...patch },
              updatedAt: today,
              activityLog: [
                { id: `roa-${Date.now()}`, time: now, actor: currentAdmin.name, action: auditNote },
                ...o.activityLog,
              ],
            }
          : o
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_modify',
        module: 'Regional Office Master',
        action: `${office.code} facilities: ${auditNote}`,
        target: office.code,
        severity: 'info',
      }),
    }));
  };

  const handleToggleUnitEnabled = (type: 'zones' | 'districts' | 'schools' | 'departments' | 'designations', id: string) => {
    setState((prev) => ({
      ...prev,
      [type]: (prev[type] as Array<{ id: string; enabled?: boolean; name: string }>).map((item) =>
        item.id === id ? { ...item, enabled: item.enabled === false ? true : false } : item
      ),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Organisation Hierarchy',
        action: `Toggled active status on ${type} unit ${id}`,
        target: id,
        severity: 'warning',
      }),
    }));
  };

  const handleTransferUser = (
    userId: string,
    next: { zoneIds: string[]; districtIds: string[]; schoolIds: string[]; projects: string[] },
    reason: string
  ): string | null => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return 'User not found.';
    const res = transferUserOrgUnit(target, next, reason, currentAdmin.name);
    if (!res.allowed || !res.updated) return res.error || 'Transfer failed.';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? res.updated! : u)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'org_assignment',
        module: 'Organisation Transfer',
        action: `Transferred ${target.name} between organisational units`,
        target: target.empId,
        reason,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleAddMasterItem = (
    key: 'equipment' | 'materials' | 'suppliers' | 'contractors' | 'subcontractors' | 'faultCodes',
    item: MasterItem
  ) => {
    setState((prev) => ({
      ...prev,
      [key]: [item, ...prev[key]],
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'record_create',
        module: 'Master Data',
        action: `Added ${key} master record ${item.name} (${item.code})`,
        target: item.code,
        severity: 'info',
      }),
    }));
  };

  const handleAccessDecision = (reqId: string, decision: 'approved' | 'rejected', note?: string) => {
    const req = state.accessRequests.find((r) => r.id === reqId);
    if (!req) return 'Request not found.';
    const result = evaluateAccessRequestDecision(req, currentAdmin.id, currentAdmin.name, decision, note);
    if (!result.allowed || !result.updated) return result.error || 'Action blocked.';
    setState((prev) => ({
      ...prev,
      accessRequests: prev.accessRequests.map((r) => (r.id === reqId ? result.updated! : r)),
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'access_approval',
        module: 'Access Requests',
        action: `${decision === 'approved' ? 'Approved' : 'Rejected'} and locked ${reqId}`,
        target: req.targetUserName,
        reason: note,
        severity: 'info',
      }),
    }));
    return null;
  };

  const handleReopenRequest = (reqId: string, reason: string) => {
    const req = state.accessRequests.find((r) => r.id === reqId);
    if (!req) return 'Request not found.';
    const result = reopenLockedAccessRequest(req, currentAdmin.name, 'SUPER_ADMIN', reason);
    if (!result.allowed || !result.updated || !result.audit) return result.error || 'Reason required.';
    setState((prev) => ({
      ...prev,
      accessRequests: prev.accessRequests.map((r) => (r.id === reqId ? result.updated! : r)),
      auditLogs: [result.audit!, ...prev.auditLogs],
    }));
    return null;
  };

  const handleUpdateConfig = (next: SystemConfigState, note: string) => {
    setState((prev) => ({
      ...prev,
      config: next,
      auditLogs: appendAudit(prev, {
        actor: currentAdmin.name,
        actorRole: 'SUPER_ADMIN',
        category: 'admin_activity',
        module: 'System Configuration',
        action: note,
        target: 'System Config',
        severity: 'info',
      }),
    }));
  };

  const pendingReqCount = state.accessRequests.filter((r) => r.status === 'pending').length;
  const suspendedCount = state.users.filter((u) => u.status === 'suspended').length;
  const pendingUserCount = state.users.filter((u) => u.status === 'pending').length;

  return (
    <div className="space-y-5">
      {/* Portal Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[24px] px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e7e0d6] hover:text-white px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/14 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>
          <span className="text-white/20 hidden sm:inline">|</span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
              <span className="truncate">{state.config.appName} — {t.superAdmin}</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f3cd82]/16 text-[#f6d48f] border border-[#f3cd82]/35">
                SA-00
              </span>
            </div>
            <div className="text-[10px] text-[#cdc3b6] truncate">{state.org.name} • {state.config.language.toUpperCase()}</div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#f3cd82]/12 border border-[#f3cd82]/32 text-[#f6d48f]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>No Business Approval Authority</span>
          <Lock className="w-3 h-3 shrink-0" />
        </div>
      </div>

      {/* Main Sidebar + Content layout */}
      <div className="flex flex-col lg:flex-row gap-5">
        <SuperAdminSidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          pendingRequestsCount={pendingReqCount}
          suspendedUsersCount={suspendedCount}
          pendingUsersCount={pendingUserCount}
        />

        <div className="flex-1 min-w-0">
          <Suspense fallback={<SectionFallback />}>
          {activeSection === 'dashboard' && (
            <DashboardView state={state} schoolCount={allSchools.length} onNavigate={setActiveSection} />
          )}
          {activeSection.startsWith('users-') && (
            <UserManagementView
              state={state}
              section={activeSection}
              onCreateUser={handleCreateUser}
              onBulkCreateUsers={handleBulkCreateUsers}
              onUpdateUser={handleUpdateUser}
              onChangeStatus={handleChangeUserStatus}
              onSwitchSection={setActiveSection}
            />
          )}
          {activeSection.startsWith('roles-') && (
            <RolePermissionView
              state={state}
              section={activeSection}
              onCreateRole={handleCreateRole}
              onUpdateRole={handleUpdateRole}
              onDuplicateRole={handleDuplicateRole}
              onToggleRoleEnabled={handleToggleRoleEnabled}
              onTogglePermission={handleTogglePermission}
              onAssignRole={handleAssignRole}
              onAddUserOverride={handleAddUserOverride}
              onRemoveUserOverride={handleRemoveUserOverride}
              onGovPermAudit={(action, target) => {
                setState((prev) => ({
                  ...prev,
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'permission_change',
                    module: 'Portal Permission Policy',
                    action,
                    target,
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'org-departments' && (
            <DepartmentMasterView
              state={state}
              onAddDepartment={handleAddDepartment}
              onUpdateDepartment={handleUpdateDepartment}
              onToggleDepartmentStatus={handleToggleDepartmentStatus}
              onDeleteDepartment={handleDeleteDepartment}
              onTransferEmployee={handleTransferEmployeeDepartment}
              onAssignDeptHead={handleAssignDeptHead}
              onSaveDeptRoleMapping={handleSaveDeptRoleMapping}
            />
          )}
          {activeSection === 'org-designations' && (
            <DesignationMasterView
              state={state}
              onAddDesignation={handleAddDesignation}
              onUpdateDesignation={handleUpdateDesignation}
              onToggleDesignationStatus={handleToggleDesignationStatus}
              onDeleteDesignation={handleDeleteDesignation}
              onAssignEmployeeDesignation={handleAssignEmployeeDesignation}
              onUpdateReportingLine={handleUpdateReportingLine}
              onSaveDesignationRoleMapping={handleSaveDesignationRoleMapping}
            />
          )}
          {activeSection === 'org-employees' && (
            <EmployeeMasterView
              state={state}
              onAddEmployee={handleAddEmployee}
              onBulkAddEmployees={handleBulkAddEmployees}
              onUpdateEmployee={handleUpdateEmployee}
              onChangeEmployeeStatus={handleChangeEmployeeStatus}
              onReassignEmployee={handleReassignEmployee}
              onLinkAccount={handleLinkEmployeeAccount}
              onAddDocument={handleAddEmployeeDocument}
            />
          )}
          {activeSection === 'org-zones' && (
            <ZoneMasterView
              state={state}
              onAddZoneDetailed={handleAddZoneDetailed}
              onUpdateZoneDetailed={handleUpdateZoneDetailed}
              onToggleZoneStatus={handleToggleZoneStatus}
              onAssignRegionalManager={handleAssignRegionalManager}
              onTransferDistrict={handleTransferDistrict}
              onAssignDistrictManager={handleAssignDistrictManager}
              onMapEmployeeToZone={handleMapEmployeeToZone}
              onReassignProjectZone={handleReassignProjectZone}
            />
          )}
          {activeSection === 'org-regional-offices' && (
            <RegionalOfficeMasterView
              state={state}
              onAddOffice={handleAddRegionalOffice}
              onUpdateOffice={handleUpdateRegionalOffice}
              onToggleOfficeStatus={handleToggleRegionalOfficeStatus}
              onChangeOfficeZone={handleChangeOfficeZone}
              onTransferDistrictOffice={handleTransferDistrictOffice}
              onAssignOfficeManager={handleAssignOfficeManager}
              onAssignEmployeeToOffice={handleAssignEmployeeToOffice}
              onUpdateOfficeFacilities={handleUpdateOfficeFacilities}
            />
          )}
          {activeSection === 'org-districts' && (
            <DistrictMasterView
              state={state}
              schools={allSchools}
              onAddDistrict={(district) => {
                setState((prev) => ({
                  ...prev,
                  districts: [...prev.districts, district],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'District Master',
                    action: `Registered district ${district.name} (${district.code})`,
                    target: district.code,
                    severity: 'info',
                  }),
                }));
              }}
              onUpdateDistrict={(district, note) => {
                setState((prev) => ({
                  ...prev,
                  districts: prev.districts.map((d) => (d.id === district.id ? district : d)),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'District Master',
                    action: note,
                    target: district.code,
                    severity: 'info',
                  }),
                }));
              }}
              onToggleDistrictStatus={(districtId, enable, reason) => {
                setState((prev) => {
                  const target = prev.districts.find((d) => d.id === districtId);
                  if (!target) return prev;
                  return {
                    ...prev,
                    districts: prev.districts.map((d) => (d.id === districtId ? { ...d, enabled: enable } : d)),
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'record_modify',
                      module: 'District Master',
                      action: `${enable ? 'Activated' : 'Deactivated'} district ${target.name}`,
                      target: target.code,
                      reason,
                      severity: 'warning',
                    }),
                  };
                });
              }}
              onTransferDistrict={(districtId, toZoneId, toOfficeId, reason) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => {
                  const target = prev.districts.find((d) => d.id === districtId);
                  if (!target) return prev;
                  const fromZone = prev.zones.find((z) => z.id === target.zoneId)?.code || target.zoneId;
                  const toZone = prev.zones.find((z) => z.id === toZoneId)?.code || toZoneId;
                  return {
                    ...prev,
                    districts: prev.districts.map((d) =>
                      d.id === districtId ? { ...d, zoneId: toZoneId, regionalOfficeId: toOfficeId } : d
                    ),
                    districtMappingHistory: [
                      {
                        id: `dmh-${Date.now()}`,
                        time: now,
                        actor: currentAdmin.name,
                        districtId,
                        districtName: target.name,
                        action: 'Zone Transfer',
                        fromValue: fromZone,
                        toValue: toZone,
                        reason,
                      },
                      ...(prev.districtMappingHistory || []),
                    ],
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'org_assignment',
                      module: 'District Master',
                      action: `Transferred ${target.name} from ${fromZone} to ${toZone}`,
                      target: target.code,
                      reason,
                      severity: 'info',
                    }),
                  };
                });
              }}
            />
          )}
          {activeSection === 'org-schools' && (
            <SchoolMasterView
              state={state}
              schools={allSchools}
              onCreateSchool={(school: SchoolRecord) => {
                setState((prev) => ({
                  ...prev,
                  customSchools: [school, ...(prev.customSchools || [])],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'School Master',
                    action: `Registered school ${school.name} (${school.code})`,
                    target: school.code,
                    severity: 'info',
                  }),
                }));
              }}
              onUpdateSchoolDelta={(schoolId: string, schoolCode: string, delta: SchoolDelta, summary: string) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => {
                  const existing = prev.schoolDeltas?.[schoolId] || {};
                  return {
                    ...prev,
                    schoolDeltas: {
                      ...(prev.schoolDeltas || {}),
                      [schoolId]: {
                        ...existing,
                        ...delta,
                        updatedAt: now.slice(0, 10),
                        extraHistory: [
                          { id: `sh-${Date.now()}`, time: now, actor: currentAdmin.name, category: 'Edit', summary },
                          ...(existing.extraHistory || []),
                        ],
                      },
                    },
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'record_modify',
                      module: 'School Master',
                      action: summary,
                      target: schoolCode,
                      severity: 'info',
                    }),
                  };
                });
              }}
              onNavigateSection={(sec) => setActiveSection(sec)}
            />
          )}
          {activeSection === 'org-udise-mapping' && (
            <UdiseMappingView
              state={state}
              schools={allSchools}
              onToggleAllowDuplicates={(allow) => {
                setState((prev) => ({
                  ...prev,
                  udiseAllowDuplicates: allow,
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'UDISE Mapping',
                    action: `${allow ? 'Enabled' : 'Disabled'} authorised duplicate UDISE override`,
                    target: 'UDISE Policy',
                    severity: 'warning',
                  }),
                }));
              }}
              onMapUdise={(school, newCode, newStatus: UdiseStatus, reason, exceptionOverride) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => {
                  const existing = prev.schoolDeltas?.[school.id] || {};
                  return {
                    ...prev,
                    schoolDeltas: {
                      ...(prev.schoolDeltas || {}),
                      [school.id]: {
                        ...existing,
                        udiseCode: newCode,
                        udiseStatus: newStatus,
                        udiseExceptionApproved: exceptionOverride,
                        udiseVerifiedBy: newStatus === 'Verified' ? currentAdmin.name : existing.udiseVerifiedBy,
                        udiseVerifiedAt: newStatus === 'Verified' ? now.slice(0, 10) : existing.udiseVerifiedAt,
                        updatedAt: now.slice(0, 10),
                      },
                    },
                    udiseHistory: [
                      {
                        id: `uh-${Date.now()}`,
                        time: now,
                        actor: currentAdmin.name,
                        schoolId: school.id,
                        schoolCode: school.code,
                        schoolName: school.name,
                        previousCode: school.udiseCode,
                        newCode,
                        newStatus,
                        exceptionOverride,
                        reason,
                      },
                      ...(prev.udiseHistory || []),
                    ],
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'record_modify',
                      module: 'UDISE Mapping',
                      action: `UDISE updated ${school.udiseCode || 'Unmapped'} → ${newCode || 'Unmapped'} (${newStatus})`,
                      target: school.code,
                      reason,
                      severity: exceptionOverride ? 'warning' : 'info',
                    }),
                  };
                });
              }}
              onBulkMapUdise={(rows) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => {
                  const nextDeltas = { ...(prev.schoolDeltas || {}) };
                  const newHist = rows.map((r, i) => {
                    nextDeltas[r.schoolId] = {
                      ...(nextDeltas[r.schoolId] || {}),
                      udiseCode: r.newCode,
                      udiseStatus: 'Mapped',
                      updatedAt: now.slice(0, 10),
                    };
                    return {
                      id: `uh-b-${Date.now()}-${i}`,
                      time: now,
                      actor: currentAdmin.name,
                      schoolId: r.schoolId,
                      schoolCode: r.schoolCode,
                      schoolName: r.schoolName,
                      previousCode: r.prevCode,
                      newCode: r.newCode,
                      newStatus: 'Mapped' as UdiseStatus,
                      reason: 'Bulk CSV UDISE mapping upload',
                    };
                  });
                  return {
                    ...prev,
                    schoolDeltas: nextDeltas,
                    udiseHistory: [...newHist, ...(prev.udiseHistory || [])],
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'record_modify',
                      module: 'UDISE Mapping',
                      action: `Bulk mapped ${rows.length} UDISE records via CSV`,
                      target: 'Bulk Upload',
                      severity: 'info',
                    }),
                  };
                });
              }}
            />
          )}
          {activeSection === 'org-school-gps' && (
            <SchoolGpsMapView
              state={state}
              schools={allSchools}
              onUpdateSchoolGps={(school, latitude, longitude, status: GpsVerificationStatus, note) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => {
                  const existing = prev.schoolDeltas?.[school.id] || {};
                  return {
                    ...prev,
                    schoolDeltas: {
                      ...(prev.schoolDeltas || {}),
                      [school.id]: {
                        ...existing,
                        latitude,
                        longitude,
                        gpsStatus: status,
                        gpsVerifiedBy: currentAdmin.name,
                        gpsVerifiedAt: now.slice(0, 10),
                        updatedAt: now.slice(0, 10),
                      },
                    },
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'record_modify',
                      module: 'School GPS Mapping',
                      action: `Updated GPS for ${school.code} to ${latitude}, ${longitude} (${status})`,
                      target: school.code,
                      reason: note,
                      severity: 'info',
                    }),
                  };
                });
              }}
            />
          )}
          {activeSection.startsWith('org-') &&
            !['org-departments', 'org-designations', 'org-employees', 'org-zones', 'org-regional-offices', 'org-districts', 'org-schools', 'org-udise-mapping', 'org-school-gps'].includes(activeSection) && (
            <OrganisationView
              state={state}
              section={activeSection}
              onAddZone={handleAddZone}
              onAddDistrict={handleAddDistrict}
              onAddSchool={handleAddSchool}
              onAddDepartment={handleAddDepartment}
              onAddDesignation={handleAddDesignation}
              onToggleUnitEnabled={handleToggleUnitEnabled}
              onTransferUser={handleTransferUser}
            />
          )}
          {activeSection === 'master-dashboard' && (
            <CentralMasterDashboardView state={state} schools={allSchools} onNavigate={setActiveSection} />
          )}
          {(activeSection === 'master-contractors' || activeSection === 'master-subcontractors') && (
            <ContractorSubcontractorView
              key={activeSection}
              state={state}
              initialMode={activeSection === 'master-subcontractors' ? 'subcontractors' : 'contractors'}
              onAddContractor={(c: ContractorProfile) => {
                setState((prev) => ({
                  ...prev,
                  contractorProfiles: [c, ...(prev.contractorProfiles || [])],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'Contractor Master',
                    action: `Registered main contractor ${c.name} (${c.code})`,
                    target: c.code,
                    severity: 'info',
                  }),
                }));
              }}
              onToggleContractorStatus={(id, enable, reason) => {
                setState((prev) => ({
                  ...prev,
                  contractorProfiles: (prev.contractorProfiles || []).map((c) =>
                    c.id === id ? { ...c, enabled: enable, approvalStatus: enable ? 'Approved' : 'Suspended' } : c
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'Contractor Master',
                    action: `${enable ? 'Activated' : 'Deactivated'} main contractor`,
                    target: id,
                    reason,
                    severity: 'warning',
                  }),
                }));
              }}
              onAddSubcontractor={(s: SubcontractorProfile) => {
                setState((prev) => ({
                  ...prev,
                  subcontractorProfiles: [s, ...(prev.subcontractorProfiles || [])],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'Contractor Master',
                    action: `Registered subcontractor ${s.name} (${s.code})`,
                    target: s.code,
                    severity: 'info',
                  }),
                }));
              }}
              onToggleSubcontractorStatus={(id, enable, reason) => {
                setState((prev) => ({
                  ...prev,
                  subcontractorProfiles: (prev.subcontractorProfiles || []).map((s) =>
                    s.id === id ? { ...s, enabled: enable, approvalStatus: enable ? 'Approved' : 'Suspended' } : s
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'Contractor Master',
                    action: `${enable ? 'Activated' : 'Deactivated'} subcontractor`,
                    target: id,
                    reason,
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-suppliers' && (
            <VendorSupplierView
              state={state}
              onAddVendor={(v: VendorProfile) => {
                setState((prev) => ({
                  ...prev,
                  vendorProfiles: [v, ...(prev.vendorProfiles || [])],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'Vendor Master',
                    action: `Registered vendor ${v.name} (${v.category})`,
                    target: v.code,
                    severity: 'info',
                  }),
                }));
              }}
              onToggleVendorStatus={(id, enable, reason) => {
                setState((prev) => ({
                  ...prev,
                  vendorProfiles: (prev.vendorProfiles || []).map((v) =>
                    v.id === id ? { ...v, enabled: enable, approvalStatus: enable ? 'Approved' : 'Suspended' } : v
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'Vendor Master',
                    action: `${enable ? 'Activated' : 'Deactivated'} vendor`,
                    target: id,
                    reason,
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-oems' && (
            <OemMasterView
              state={state}
              onAddOem={(oem: OemProfile) => {
                setState((prev) => ({
                  ...prev,
                  oemProfiles: [oem, ...(prev.oemProfiles || [])],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'OEM Master',
                    action: `Registered OEM ${oem.name} (${oem.oemId})`,
                    target: oem.oemId,
                    severity: 'info',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-equipment' && (
            <EquipmentMasterView
              state={state}
              onAddEquipment={(eq) => {
                setState((prev) => ({
                  ...prev,
                  equipmentCatalog: [eq, ...(prev.equipmentCatalog || SEED_EQUIPMENT_CATALOG)],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'Equipment Master',
                    action: `Registered equipment ${eq.name} (${eq.code})`,
                    target: eq.code,
                    severity: 'info',
                  }),
                }));
              }}
              onUpdateEquipment={(eq, summary) => {
                setState((prev) => ({
                  ...prev,
                  equipmentCatalog: (prev.equipmentCatalog || SEED_EQUIPMENT_CATALOG).map((item) =>
                    item.id === eq.id ? eq : item
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'Equipment Master',
                    action: summary,
                    target: eq.code,
                    severity: 'info',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-materials' && (
            <MaterialMasterView
              state={state}
              onAddMaterial={(mat) => {
                setState((prev) => ({
                  ...prev,
                  materialCatalog: [mat, ...(prev.materialCatalog || SEED_MATERIAL_CATALOG)],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'Material Master',
                    action: `Registered material ${mat.name} (${mat.sku})`,
                    target: mat.sku,
                    severity: 'info',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-boq-bom' && (
            <BoqBomMasterView
              state={state}
              onSaveBoq={(boq, note) => {
                setState((prev) => {
                  const list = prev.boqRecords || SEED_BOQ_RECORDS;
                  const exists = list.some((b) => b.id === boq.id);
                  return {
                    ...prev,
                    boqRecords: exists ? list.map((b) => (b.id === boq.id ? boq : b)) : [boq, ...list],
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: exists ? 'record_modify' : 'record_create',
                      module: 'BOQ & BOM Master',
                      action: note,
                      target: boq.boqNumber,
                      severity: 'info',
                    }),
                  };
                });
              }}
              onSaveBom={(bom, note) => {
                setState((prev) => {
                  const list = prev.bomRecords || SEED_BOM_RECORDS;
                  const exists = list.some((b) => b.id === bom.id);
                  return {
                    ...prev,
                    bomRecords: exists ? list.map((b) => (b.id === bom.id ? bom : b)) : [bom, ...list],
                    auditLogs: appendAudit(prev, {
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: exists ? 'record_modify' : 'record_create',
                      module: 'BOQ & BOM Master',
                      action: note,
                      target: bom.bomNumber,
                      severity: 'info',
                    }),
                  };
                });
              }}
            />
          )}
          {activeSection === 'master-uom' && (
            <UomMasterView
              state={state}
              onAddUom={(uom) => {
                setState((prev) => ({
                  ...prev,
                  uomCatalog: [...(prev.uomCatalog || SEED_UOMS), uom],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_create',
                    module: 'UOM Master',
                    action: `Added custom UOM ${uom.name} (${uom.code})`,
                    target: uom.code,
                    severity: 'info',
                  }),
                }));
              }}
              onToggleUom={(uomId) => {
                setState((prev) => ({
                  ...prev,
                  uomCatalog: (prev.uomCatalog || SEED_UOMS).map((u) =>
                    u.id === uomId ? { ...u, enabled: !u.enabled } : u
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'record_modify',
                    module: 'UOM Master',
                    action: `Toggled activation on UOM ${uomId}`,
                    target: uomId,
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'master-faults' && (
            <MasterDataView
              state={state}
              section={activeSection}
              onAddMasterItem={handleAddMasterItem}
            />
          )}
          {activeSection.startsWith('access-') && (
            <AccessRequestsView
              state={state}
              section={activeSection}
              onDecision={handleAccessDecision}
              onReopen={handleReopenRequest}
            />
          )}
          {activeSection === 'config-financial-year' && (
            <FinancialYearView
              state={state}
              onAddFinancialYear={(fy) => {
                setState((prev) => ({
                  ...prev,
                  financialYears: [...(prev.financialYears || SEED_FINANCIAL_YEARS), fy],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Financial Year Config',
                    action: `Created financial year ${fy.name}`,
                    target: fy.name,
                    severity: 'info',
                  }),
                }));
              }}
              onSetCurrentFy={(fyId) => {
                setState((prev) => ({
                  ...prev,
                  financialYears: (prev.financialYears || SEED_FINANCIAL_YEARS).map((y) => ({
                    ...y,
                    isCurrent: y.id === fyId,
                    status: y.id === fyId ? 'Active' : y.status === 'Active' ? 'Closed' : y.status,
                  })),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Financial Year Config',
                    action: `Set active financial year to ${fyId}`,
                    target: fyId,
                    severity: 'warning',
                  }),
                }));
              }}
              onUpdatePeriodStatus={(fyId, periodId, nextStatus, reason) => {
                const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
                setState((prev) => ({
                  ...prev,
                  financialYears: (prev.financialYears || SEED_FINANCIAL_YEARS).map((y) =>
                    y.id === fyId
                      ? {
                          ...y,
                          periods: y.periods.map((p) =>
                            p.id === periodId ? { ...p, status: nextStatus, reportingLocked: nextStatus === 'Closed' } : p
                          ),
                          history: [{ id: `fyh-${Date.now()}`, time: now, actor: currentAdmin.name, summary: reason }, ...y.history],
                        }
                      : y
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Financial Year Config',
                    action: reason,
                    target: periodId,
                    severity: nextStatus === 'Open' ? 'warning' : 'info',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'config-notifications' && (
            <NotificationConfigView
              state={state}
              onToggleChannel={(chId) => {
                setState((prev) => ({
                  ...prev,
                  notificationChannels: (prev.notificationChannels || SEED_NOTIFICATION_CHANNELS).map((c) =>
                    c.id === chId ? { ...c, enabled: !c.enabled } : c
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Notification Config',
                    action: `Toggled notification channel ${chId}`,
                    target: chId,
                    severity: 'info',
                  }),
                }));
              }}
              onUpdateRule={(rule) => {
                setState((prev) => ({
                  ...prev,
                  notificationRules: (prev.notificationRules || SEED_NOTIFICATION_RULES).map((r) =>
                    r.id === rule.id ? rule : r
                  ),
                }));
              }}
            />
          )}
          {activeSection === 'config-workflow' && (
            <ApprovalMatrixView
              state={state}
              onUpdateWorkflow={(wf, note) => {
                setState((prev) => ({
                  ...prev,
                  approvalWorkflows: (prev.approvalWorkflows || SEED_APPROVAL_WORKFLOWS).map((w) =>
                    w.id === wf.id ? wf : w
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Approval Matrix',
                    action: note,
                    target: wf.code,
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'config-doc-templates' && (
            <DocumentTemplatesView
              state={state}
              onUpdateTemplate={(tpl, note) => {
                setState((prev) => ({
                  ...prev,
                  documentTemplatesFull: (prev.documentTemplatesFull || SEED_DOCUMENT_TEMPLATES).map((t) =>
                    t.id === tpl.id ? tpl : t
                  ),
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Document Templates',
                    action: note,
                    target: tpl.code,
                    severity: 'info',
                  }),
                }));
              }}
            />
          )}
          {(activeSection === 'config-general' || activeSection === 'config-lang-theme') && (
            <ApplicationSettingsView
              key={activeSection}
              state={state}
              initialTab={activeSection === 'config-lang-theme' ? 'appearance' : 'general'}
              onUpdateConfig={handleUpdateConfig}
              onUpdateAppSettings={(next, note) => {
                setState((prev) => ({
                  ...prev,
                  appSettings: next,
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Application Settings',
                    action: note,
                    target: 'Global Settings',
                    severity: 'warning',
                  }),
                }));
              }}
            />
          )}
          {activeSection === 'admin-central' && (
            <CentralAdminDashboardView state={state} allSchools={allSchools} onNavigate={setActiveSection} />
          )}
          {activeSection === 'admin-profile' && (
            <UserProfileView
              state={state}
              currentAdmin={currentAdmin}
              onUpdateProfile={(updated, note) => handleUpdateUser(updated, note)}
            />
          )}
          {activeSection === 'admin-search' && (
            <GlobalSearchView
              state={state}
              allSchools={allSchools}
              onNavigate={setActiveSection}
              onAddRecentSearch={(q) => {
                setState((prev) => ({
                  ...prev,
                  recentSearches: [q, ...(prev.recentSearches || []).filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8),
                }));
              }}
            />
          )}
          {activeSection === 'admin-bulk-io' && (
            <BulkImportExportView
              state={state}
              onLogBulkJob={(job) => {
                setState((prev) => ({
                  ...prev,
                  bulkJobs: [job, ...(prev.bulkJobs || SEED_BULK_JOBS)],
                  auditLogs: appendAudit(prev, {
                    actor: currentAdmin.name,
                    actorRole: 'SUPER_ADMIN',
                    category: 'admin_activity',
                    module: 'Bulk Import & Export',
                    action: `${job.direction} ${job.entity} (${job.successRows}/${job.totalRows} ok)`,
                    target: job.entity,
                    severity: job.failedRows > 0 ? 'warning' : 'info',
                  }),
                }));
              }}
            />
          )}
          {activeSection.startsWith('monitor-') && (
            <SystemMonitoringView state={state} section={activeSection} />
          )}
          {activeSection === 'privacy-matrix' && (
            <DataPrivacyMatrixView
              onPolicyChanged={(reason) => {
                setState((prev) => ({
                  ...prev,
                  auditLogs: [
                    createImmutableAuditEntry({
                      actor: currentAdmin.name,
                      actorRole: 'SUPER_ADMIN',
                      category: 'permission_change',
                      action: 'Updated Data Privacy Policy (Package O)',
                      module: 'Data Privacy & DPDP',
                      target: 'Cross-Portal Firewall',
                      reason,
                      severity: 'warning',
                    }),
                    ...prev.auditLogs,
                  ],
                }));
              }}
            />
          )}
          {activeSection.startsWith('audit-') && (
            <AuditComplianceView state={state} section={activeSection} />
          )}
          {activeSection.startsWith('survey-') && (() => {
            const surveyMap: Record<string, SurveySectionView> = {
              'survey-dashboard': 'dashboard',
              'survey-planning': 'planning',
              'survey-scheduling': 'scheduling',
              'survey-teams': 'teams',
              'survey-targets': 'targets',
              'survey-field': 'field-survey',
              'survey-offline': 'offline-sync',
              'survey-forms': 'forms',
              'survey-bom': 'bom-drawings',
              'survey-versions': 'doc-versions',
              'survey-submissions': 'submissions',
              'survey-verification': 'verification',
              'survey-approvals': 'approvals',
              'survey-corrections': 'corrections',
              'survey-resurveys': 'resurveys',
              'survey-delays': 'delays',
              'survey-reports': 'reports-pdf',
              'survey-certificates': 'certificates',
              'survey-productivity': 'productivity',
              'survey-mis': 'mis',
            };
            return <SurveyManagementSuite initialView={surveyMap[activeSection] || 'dashboard'} />;
          })()}
          {activeSection.startsWith('mw-') && (() => {
            const mwMap: Record<string, MwSectionView> = {
              'mw-dashboard': 'dashboard',
              'mw-warehouses': 'warehouses',
              'mw-locations': 'locations',
              'mw-staff': 'user-allocation',
              'mw-suppliers': 'suppliers',
              'mw-pos': 'purchase-orders',
              'mw-delivery': 'delivery-schedule',
              'mw-gate': 'gate-entry',
              'mw-challans': 'challans',
              'mw-inward': 'inward',
              'mw-grn': 'grn',
              'mw-quality': 'quality-inspection',
              'mw-accepted': 'accepted',
              'mw-rejected': 'rejected',
              'mw-damaged': 'damaged',
              'mw-shortages': 'shortages',
              'mw-excess': 'excess',
              'mw-batches': 'batches',
              'mw-serials': 'serials',
              'mw-barcodes': 'barcodes',
              'mw-qrcodes': 'qrcodes',
              'mw-scanner': 'scanner',
              'mw-racks': 'racks',
              'mw-opening': 'opening-stock',
              'mw-ledger': 'stock-ledger',
              'mw-available': 'available-stock',
              'mw-reserved': 'reserved-stock',
              'mw-min-alerts': 'min-stock-alerts',
              'mw-aging': 'aging-reports',
              'mw-issue-approvals': 'material-issues',
              'mw-gatepass': 'packing-gatepass',
              'mw-returns': 'returns-replacements',
              'mw-reconciliation': 'stock-control',
              'mw-mis': 'inventory-mis',
            };
            return <MultiWarehouseSuite initialView={mwMap[activeSection] || 'dashboard'} />;
          })()}
          {activeSection.startsWith('inst-') && (() => {
            const instMap: Record<string, InstallationSectionView> = {
              'inst-dashboard': 'dashboard',
              'inst-schedule': 'schedule',
              'inst-planning': 'school-planning',
              'inst-workforce': 'workforce',
              'inst-readiness': 'readiness',
              'inst-execution': 'execution',
              'inst-electrical-iot': 'electrical-iot',
              'inst-assets-qr': 'assets-qr',
              'inst-materials': 'materials',
              'inst-evidence': 'evidence',
              'inst-daily-reports': 'daily-reports',
              'inst-stoppages': 'stoppages-issues',
              'inst-inspections': 'inspections',
              'inst-rework': 'rework',
              'inst-approvals': 'completion-workflow',
              'inst-mis': 'reports-mis',
            };
            return <InstallationMgmtSuite initialView={instMap[activeSection] || 'dashboard'} />;
          })()}
          {activeSection.startsWith('log-') && (() => {
            const logMap: Record<string, LogisticsSectionView> = {
              'log-dashboard': 'dashboard',
              'log-pending': 'pending-deliveries',
              'log-schedule': 'planning-schedule',
              'log-fleet': 'fleet-masters',
              'log-routes': 'routes-trips',
              'log-gps': 'dispatch-tracking',
              'log-epod': 'delivery-epod',
              'log-exceptions': 'exceptions',
              'log-reverse': 'reverse-logistics',
              'log-expenses': 'expenses',
              'log-closure': 'trip-closure',
              'log-mis': 'reports-mis',
            };
            return <LogisticsMgmtSuite initialView={logMap[activeSection] || 'dashboard'} />;
          })()}
          {activeSection.startsWith('comm-') && (() => {
            const commMap: Record<string, CommSectionView> = {
              'comm-dashboard': 'dashboard',
              'comm-pending-handover': 'pending-handover',
              'comm-schedule': 'schedule-engineers',
              'comm-precomm': 'pre-comm-checklist',
              'comm-mechanical': 'mechanical-inspection',
              'comm-dc-ac': 'dc-ac-testing',
              'comm-ir-earth': 'insulation-earthing',
              'comm-protection': 'inverter-protection',
              'comm-grid-meter': 'grid-sync-meter',
              'comm-iot': 'iot-verification',
              'comm-field-dash': 'field-vs-dashboard',
              'comm-capa': 'failures-capa',
              'comm-alarms': 'recovery-alarms',
              'comm-trials': 'trial-runs',
              'comm-punch': 'punch-list',
              'comm-joint-insp': 'joint-inspection',
              'comm-certs': 'reports-certs',
              'comm-asbuilt': 'as-built-assets',
              'comm-recon': 'warranty-recon',
              'comm-training': 'training',
              'comm-dossier': 'handover-dossier',
              'comm-acceptance': 'final-acceptance',
              'comm-mis': 'mis',
            };
            return <CommissioningMgmtSuite initialView={commMap[activeSection] || 'dashboard'} actorName={currentAdmin.name} />;
          })()}
          {activeSection.startsWith('iot-') && (() => {
            const iotMap: Record<string, IotSectionView> = {
              'iot-dashboard': 'dashboard',
              'iot-offline': 'offline-dashboard',
              'iot-ticket-dash': 'ticket-dashboard',
              'iot-devices': 'devices',
              'iot-connectivity': 'connectivity',
              'iot-data': 'data-monitoring',
              'iot-alerts': 'alerts',
              'iot-tickets': 'tickets',
              'iot-assign': 'assignment',
              'iot-ack': 'acknowledgment',
              'iot-escalation': 'escalation',
              'iot-sla': 'sla-aging',
              'iot-recovery': 'recovery-closure',
              'iot-recurring': 'recurring-faults',
              'iot-mis': 'reports-mis',
              'iot-settings': 'settings',
            };
            return <IotMonitoringSuite initialView={iotMap[activeSection] || 'dashboard'} actorName={currentAdmin.name} />;
          })()}
          {activeSection.startsWith('cmms-') && (() => {
            const cmmsMap: Record<string, CmmsSectionView> = {
              'cmms-dashboard': 'dashboard',
              'cmms-assets': 'assets-lifecycle',
              'cmms-pm': 'pm-schedules',
              'cmms-wos': 'work-orders-complaints',
              'cmms-visits': 'visits-gps-diagnosis',
              'cmms-spares': 'spare-parts',
              'cmms-returns': 'replacements-returns',
              'cmms-warranty-amc': 'warranty-amc',
              'cmms-reliability': 'reliability-mttr-mtbf',
              'cmms-costs': 'maintenance-costs',
              'cmms-closure': 'closure-approval',
              'cmms-mis': 'reports-mis',
            };
            return <CmmsMgmtSuite initialView={cmmsMap[activeSection] || 'dashboard'} actorName={currentAdmin.name} />;
          })()}
          {activeSection.startsWith('wfc-') && (() => {
            const wfcMap: Record<string, WfcSectionView> = {
              'wfc-dashboard': 'workforce-dashboard',
              'wfc-employees': 'employees-skills',
              'wfc-teams': 'teams-deployment',
              'wfc-productivity': 'tasks-productivity',
              'wfc-attendance': 'attendance-timesheets',
              'wfc-expenses': 'expenses-claims',
              'wfc-advances': 'advances-settlement',
              'wfc-budgets': 'budgets-cost-centres',
              'wfc-contracts': 'contracts-milestones',
              'wfc-billing': 'billing-eligibility',
              'wfc-invoices': 'invoices-payments',
              'wfc-retention': 'retention-deposits',
              'wfc-cashflow': 'cashflow-finance-mis',
            };
            return <WorkforceCommercialSuite initialView={wfcMap[activeSection] || 'workforce-dashboard'} actorName={currentAdmin.name} />;
          })()}
          {activeSection === 'maintenance-shared' && (
            <SharedMaintenanceModule role="super-admin" actorName={currentAdmin.name} />
          )}
          {activeSection.startsWith('mis-') && (
            <ExecutiveMisSuite
              initialView={activeSection.slice(4) as ExecMisSectionView}
              actorName={currentAdmin.name}
            />
          )}
          {activeSection.startsWith('int-') && (
            <ApiIntegrationSuite
              initialView={activeSection.slice(4) as ApiSectionView}
              actorName={currentAdmin.name}
            />
          )}
          </Suspense>
        </div>
      </div>
    </div>
  );
};
