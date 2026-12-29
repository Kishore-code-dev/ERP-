import { Portal, PortalModule, ApprovalItem, PortalStatus } from '../types/portal';

/**
 * Filter portals by search keyword, department, and operational status
 */
export function filterPortals(
  portals: Portal[],
  search: string,
  departmentFilter: string,
  statusFilter: string
): Portal[] {
  const query = search.trim().toLowerCase();
  
  return portals.filter((p) => {
    // Search match
    const matchesSearch =
      query === '' ||
      p.name.toLowerCase().includes(query) ||
      p.code.toLowerCase().includes(query) ||
      p.tagline.toLowerCase().includes(query) ||
      p.department.toLowerCase().includes(query) ||
      p.modules.some(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.description.toLowerCase().includes(query) ||
          m.features.some((f) => f.toLowerCase().includes(query))
      );

    // Department match
    const matchesDept =
      departmentFilter === 'all' ||
      p.department.toLowerCase() === departmentFilter.toLowerCase();

    // Status match
    const matchesStatus =
      statusFilter === 'all' ||
      p.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });
}

/**
 * Search across all portals and modules with scoring
 */
export function searchAcrossAllModules(
  portals: Portal[],
  query: string
): Array<{
  portal: Portal;
  module: PortalModule;
  matchScore: number;
  matchedFeature?: string;
}> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: Array<{
    portal: Portal;
    module: PortalModule;
    matchScore: number;
    matchedFeature?: string;
  }> = [];

  for (const portal of portals) {
    for (const mod of portal.modules) {
      let score = 0;
      let matchedFeature: string | undefined;

      if (mod.name.toLowerCase().includes(q)) {
        score += 10;
      }
      if (mod.code.toLowerCase().includes(q)) {
        score += 8;
      }
      if (mod.description.toLowerCase().includes(q)) {
        score += 5;
      }
      if (portal.name.toLowerCase().includes(q)) {
        score += 3;
      }

      for (const feature of mod.features) {
        if (feature.toLowerCase().includes(q)) {
          score += 6;
          matchedFeature = feature;
          break;
        }
      }

      if (score > 0) {
        results.push({
          portal,
          module: mod,
          matchScore: score,
          matchedFeature,
        });
      }
    }
  }

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Calculate enterprise system health score across all portals & modules
 */
export function calculateEnterpriseHealthScore(portals: Portal[]): {
  score: number;
  totalPortals: number;
  activePortals: number;
  totalModules: number;
  operationalModules: number;
  alertModules: number;
} {
  const totalPortals = portals.length;
  const activePortals = portals.filter((p) => p.status === 'active').length;
  
  let totalModules = 0;
  let operationalModules = 0;
  let alertModules = 0;

  for (const portal of portals) {
    for (const mod of portal.modules) {
      totalModules++;
      if (mod.status === 'operational') {
        operationalModules++;
      } else if (mod.status === 'needs_review' || mod.status === 'degraded') {
        alertModules++;
      }
    }
  }

  // Base score 100 with penalties for non-operational modules
  const ratio = totalModules > 0 ? operationalModules / totalModules : 1;
  const rawScore = Math.round(ratio * 95 + (activePortals / (totalPortals || 1)) * 5);
  const score = Math.max(0, Math.min(100, rawScore));

  return {
    score,
    totalPortals,
    activePortals,
    totalModules,
    operationalModules,
    alertModules,
  };
}

/**
 * Validates and formats a unique portal code
 */
export function validatePortalCode(
  code: string,
  existingCodes: string[]
): { isValid: boolean; formattedCode: string; error?: string } {
  const clean = code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!clean || clean.length < 2) {
    return {
      isValid: false,
      formattedCode: clean,
      error: 'Portal code must be at least 2 alphanumeric characters.',
    };
  }

  const isDuplicate = existingCodes.some(
    (c) => c.toUpperCase() === clean.toUpperCase()
  );

  if (isDuplicate) {
    return {
      isValid: false,
      formattedCode: clean,
      error: `Portal code '${clean}' is already in use by another enterprise portal.`,
    };
  }

  return {
    isValid: true,
    formattedCode: clean,
  };
}

/**
 * Register a new portal into the centralized system
 */
export function registerNewPortal(
  existingPortals: Portal[],
  portalInput: {
    name: string;
    code: string;
    tagline: string;
    department: string;
    icon?: string;
    leadRole?: string;
    status?: PortalStatus;
    initialModule?: {
      name: string;
      code: string;
      description: string;
      category: PortalModule['category'];
      features: string[];
    };
  }
): {
  success: boolean;
  error?: string;
  portal?: Portal;
  updatedPortals: Portal[];
} {
  const name = portalInput.name.trim();
  if (!name) {
    return { success: false, error: 'Portal name is required.', updatedPortals: existingPortals };
  }

  const existingCodes = existingPortals.map((p) => p.code);
  const codeValidation = validatePortalCode(portalInput.code, existingCodes);
  if (!codeValidation.isValid) {
    return {
      success: false,
      error: codeValidation.error,
      updatedPortals: existingPortals,
    };
  }

  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 30);
  const code = codeValidation.formattedCode;

  // Build default initial module if provided or standard baseline
  const initialModules: PortalModule[] = portalInput.initialModule
    ? [
        {
          id: `${id}-mod-1`,
          name: portalInput.initialModule.name.trim() || `${name} Management`,
          code: portalInput.initialModule.code.trim().toUpperCase() || `${code}-M1`,
          description: portalInput.initialModule.description || `Core operational functionality for ${name}.`,
          icon: 'Layers',
          status: 'operational',
          category: portalInput.initialModule.category || 'operations',
          features: portalInput.initialModule.features.length > 0
            ? portalInput.initialModule.features
            : ['Core Data Ingestion', 'Workstream Automation', 'Compliance Tracking'],
          metric: {
            label: 'Cycle Velocity',
            value: '99.8%',
            change: '+2.4%',
            positive: true,
          },
          records: [
            {
              id: `${id}-rec-1`,
              title: `Baseline Initialization for ${name}`,
              status: 'Completed',
              updatedAt: 'Just now',
              assignee: portalInput.leadRole || 'Portal Lead',
            },
          ],
        },
      ]
    : [
        {
          id: `${id}-mod-1`,
          name: `${name} Operations`,
          code: `${code}-M1`,
          description: `Primary operational control module for ${name}.`,
          icon: 'Layers',
          status: 'operational',
          category: 'operations',
          features: ['Workflow Automation', 'Real-time Tracking', 'Data Analytics'],
          metric: {
            label: 'Module Health',
            value: '100%',
            change: 'New',
            positive: true,
          },
        },
      ];

  const newPortal: Portal = {
    id,
    name,
    code,
    tagline: portalInput.tagline.trim() || `Centralized enterprise suite for ${portalInput.department}`,
    department: portalInput.department.trim() || 'General Operations',
    icon: portalInput.icon || 'Briefcase',
    leadRole: portalInput.leadRole || 'Department Director',
    activeUsersCount: 1,
    status: portalInput.status || 'active',
    theme: {
      primary: '#d6e9f7',
      badgeBg: 'bg-[#d6e9f7]/15',
      badgeText: 'text-[#d6e9f7]',
      borderAccent: 'border-[#d6e9f7]/35',
      gradient: 'from-[#182736] to-[#22364a]',
    },
    modules: initialModules,
    kpis: [
      {
        id: 'kpi-1',
        label: 'Operational Uptime',
        value: '99.9%',
        change: '+0.1%',
        period: '30d',
        trend: 'up',
      },
      {
        id: 'kpi-2',
        label: 'Active Throughput',
        value: '1.2k ops',
        change: '+14%',
        period: '7d',
        trend: 'up',
      },
    ],
    isCustom: true,
    createdAt: new Date().toISOString(),
  };

  return {
    success: true,
    portal: newPortal,
    updatedPortals: [newPortal, ...existingPortals],
  };
}

/**
 * Add a new module to an existing portal
 */
export function addModuleToPortal(
  portals: Portal[],
  portalId: string,
  newModuleInput: {
    name: string;
    code: string;
    description: string;
    category: PortalModule['category'];
    features: string[];
    icon?: string;
  }
): {
  success: boolean;
  error?: string;
  updatedPortals: Portal[];
  addedModule?: PortalModule;
} {
  const portalIndex = portals.findIndex((p) => p.id === portalId);
  if (portalIndex === -1) {
    return {
      success: false,
      error: `Portal with ID '${portalId}' not found.`,
      updatedPortals: portals,
    };
  }

  const name = newModuleInput.name.trim();
  if (!name) {
    return { success: false, error: 'Module name is required.', updatedPortals: portals };
  }

  const targetPortal = portals[portalIndex];
  const modId = `${portalId}-mod-${targetPortal.modules.length + 1}`;
  const code = newModuleInput.code.trim().toUpperCase() || `${targetPortal.code}-M${targetPortal.modules.length + 1}`;

  const addedModule: PortalModule = {
    id: modId,
    name,
    code,
    description: newModuleInput.description.trim() || `Operational module for ${name}`,
    icon: newModuleInput.icon || 'Cpu',
    status: 'operational',
    category: newModuleInput.category,
    features: newModuleInput.features.length > 0 ? newModuleInput.features : ['Feature Execution', 'Data Pipeline'],
    metric: {
      label: 'Performance Rate',
      value: '99.5%',
      change: '+1.2%',
      positive: true,
    },
    records: [
      {
        id: `${modId}-rec-init`,
        title: `Module ${name} provisioned in portal`,
        status: 'Active',
        updatedAt: 'Just now',
      },
    ],
  };

  const updatedPortal: Portal = {
    ...targetPortal,
    modules: [...targetPortal.modules, addedModule],
  };

  const updatedPortals = [...portals];
  updatedPortals[portalIndex] = updatedPortal;

  return {
    success: true,
    updatedPortals,
    addedModule,
  };
}

/**
 * Process approval decision across centralized governance
 */
export function processApprovalDecision(
  approvals: ApprovalItem[],
  approvalId: string,
  decision: 'approved' | 'rejected',
  notes?: string
): {
  updatedApprovals: ApprovalItem[];
  affectedItem?: ApprovalItem;
} {
  let affectedItem: ApprovalItem | undefined;

  const updatedApprovals = approvals.map((item) => {
    if (item.id === approvalId) {
      affectedItem = {
        ...item,
        status: decision,
        details: notes ? `${item.details || ''} [Decision Note: ${notes}]` : item.details,
      };
      return affectedItem;
    }
    return item;
  });

  return {
    updatedApprovals,
    affectedItem,
  };
}
