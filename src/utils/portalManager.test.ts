import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterPortals,
  searchAcrossAllModules,
  calculateEnterpriseHealthScore,
  validatePortalCode,
  registerNewPortal,
  addModuleToPortal,
  processApprovalDecision,
} from './portalManager';
import { Portal, ApprovalItem } from '../types/portal';

const mockPortals: Portal[] = [
  {
    id: 'eoc',
    name: 'Enterprise Operations & Core',
    code: 'EOC-01',
    tagline: 'Centerline mission-critical business processes',
    department: 'Executive Leadership',
    icon: 'Building2',
    leadRole: 'COO',
    activeUsersCount: 142,
    status: 'active',
    theme: {
      primary: '#3b82f6',
      badgeBg: 'bg-blue-500/10',
      badgeText: 'text-blue-400',
      borderAccent: 'border-blue-500/30',
      gradient: 'from-blue-600 to-indigo-600',
    },
    modules: [
      {
        id: 'eoc-mod-1',
        name: 'Enterprise KPI Centerline',
        code: 'EOC-KPI',
        description: 'Global corporate metrics and branch health indicators',
        icon: 'BarChart3',
        status: 'operational',
        category: 'analytics',
        features: ['Executive Metrics', 'Regional Compliance', 'Realtime Velocity'],
        metric: { label: 'Operational Index', value: '98.4%', change: '+1.8%', positive: true },
      },
      {
        id: 'eoc-mod-2',
        name: 'Resource Allocation Matrix',
        code: 'EOC-RES',
        description: 'Cross-functional budget and resource distribution',
        icon: 'Layers',
        status: 'operational',
        category: 'operations',
        features: ['Budget Distribution', 'Capacity Planning', 'Headcount Quotas'],
        metric: { label: 'Allocation Rate', value: '94.2%', change: '+3.1%', positive: true },
      },
    ],
    kpis: [],
    createdAt: '2026-01-01',
  },
  {
    id: 'fin',
    name: 'Corporate Finance & Treasury',
    code: 'CFT-02',
    tagline: 'Financial integrity, liquidity, and ledger auditability',
    department: 'Finance & Treasury',
    icon: 'DollarSign',
    leadRole: 'CFO',
    activeUsersCount: 88,
    status: 'active',
    theme: {
      primary: '#10b981',
      badgeBg: 'bg-emerald-500/10',
      badgeText: 'text-emerald-400',
      borderAccent: 'border-emerald-500/30',
      gradient: 'from-emerald-600 to-teal-600',
    },
    modules: [
      {
        id: 'fin-mod-1',
        name: 'General Ledger & Cash Flow',
        code: 'CFT-GL',
        description: 'Real-time liquidity and automated multi-currency reconciliation',
        icon: 'Receipt',
        status: 'needs_review',
        category: 'governance',
        features: ['Multi-currency Reconcile', 'Cash Runway Forecast', 'Tax Provisioning'],
        metric: { label: 'Net Liquidity', value: '$24.8M', change: '+12%', positive: true },
      },
    ],
    kpis: [],
    createdAt: '2026-01-02',
  },
];

test('filterPortals correctly filters by search term, department, and status', () => {
  // Test search by portal name
  const filteredByName = filterPortals(mockPortals, 'Finance', 'all', 'all');
  assert.equal(filteredByName.length, 1);
  assert.equal(filteredByName[0].code, 'CFT-02');

  // Test search by feature within module
  const filteredByFeature = filterPortals(mockPortals, 'Headcount Quotas', 'all', 'all');
  assert.equal(filteredByFeature.length, 1);
  assert.equal(filteredByFeature[0].id, 'eoc');

  // Test department filter
  const filteredByDept = filterPortals(mockPortals, '', 'Executive Leadership', 'all');
  assert.equal(filteredByDept.length, 1);
  assert.equal(filteredByDept[0].id, 'eoc');

  // Test status filter
  const filteredByStatus = filterPortals(mockPortals, '', 'all', 'maintenance');
  assert.equal(filteredByStatus.length, 0);
});

test('searchAcrossAllModules scores and ranks matching modules accurately', () => {
  const results = searchAcrossAllModules(mockPortals, 'reconcile');
  assert.ok(results.length > 0);
  assert.equal(results[0].portal.code, 'CFT-02');
  assert.equal(results[0].module.code, 'CFT-GL');
  assert.equal(results[0].matchedFeature, 'Multi-currency Reconcile');
});

test('calculateEnterpriseHealthScore evaluates system score and module statuses', () => {
  const health = calculateEnterpriseHealthScore(mockPortals);
  assert.equal(health.totalPortals, 2);
  assert.equal(health.totalModules, 3);
  assert.equal(health.operationalModules, 2);
  assert.equal(health.alertModules, 1);
  assert.ok(health.score >= 0 && health.score <= 100);
});

test('validatePortalCode checks formatting and prevents duplicate codes', () => {
  const existingCodes = ['EOC-01', 'CFT-02'];
  
  const valid = validatePortalCode('scm-03', existingCodes);
  assert.equal(valid.isValid, true);
  assert.equal(valid.formattedCode, 'SCM-03');

  const duplicate = validatePortalCode('EOC-01', existingCodes);
  assert.equal(duplicate.isValid, false);
  assert.ok(duplicate.error?.includes('already in use'));

  const tooShort = validatePortalCode('A', existingCodes);
  assert.equal(tooShort.isValid, false);
});

test('registerNewPortal validates input and successfully registers new portal', () => {
  // Empty name should fail
  const emptyFail = registerNewPortal(mockPortals, {
    name: '',
    code: 'NEW-01',
    tagline: 'Test',
    department: 'Sales',
  });
  assert.equal(emptyFail.success, false);

  // Valid registration
  const result = registerNewPortal(mockPortals, {
    name: 'Supply Chain Logistics',
    code: 'SCL-04',
    tagline: 'End-to-end global freight and distribution centerline',
    department: 'Supply Chain',
    initialModule: {
      name: 'Freight Tracker',
      code: 'SCL-FT',
      description: 'Global port and customs clearing tracking',
      category: 'operations',
      features: ['Port Status', 'Container Geo-fence', 'Bill of Lading'],
    },
  });

  assert.equal(result.success, true);
  assert.ok(result.portal);
  assert.equal(result.portal.code, 'SCL-04');
  assert.equal(result.portal.modules.length, 1);
  assert.equal(result.portal.modules[0].features[0], 'Port Status');
  assert.equal(result.updatedPortals.length, mockPortals.length + 1);
});

test('addModuleToPortal appends new module with proper code and configuration', () => {
  const result = addModuleToPortal(mockPortals, 'eoc', {
    name: 'Crisis Escalation Command',
    code: 'EOC-CEC',
    description: 'Real-time enterprise incident coordination',
    category: 'governance',
    features: ['Incident Triage', 'On-call Dispatch', 'Post-mortem Logs'],
  });

  assert.equal(result.success, true);
  assert.ok(result.addedModule);
  assert.equal(result.addedModule.code, 'EOC-CEC');
  const target = result.updatedPortals.find((p) => p.id === 'eoc');
  assert.equal(target?.modules.length, 3);
});

test('processApprovalDecision updates approval status while keeping history', () => {
  const mockApprovals: ApprovalItem[] = [
    {
      id: 'appr-1',
      portalId: 'fin',
      portalName: 'Corporate Finance',
      title: 'Global Cloud Infrastructure Annual PO',
      requester: 'DevOps Lead',
      department: 'Engineering',
      amount: '$148,000',
      type: 'procurement',
      status: 'pending',
      date: '2026-03-24',
      priority: 'urgent',
    },
  ];

  const approved = processApprovalDecision(mockApprovals, 'appr-1', 'approved', 'Within Q1 OPEX quota');
  assert.equal(approved.affectedItem?.status, 'approved');
  assert.ok(approved.affectedItem?.details?.includes('Within Q1 OPEX quota'));
  assert.equal(approved.updatedApprovals[0].status, 'approved');

  const rejected = processApprovalDecision(mockApprovals, 'appr-1', 'rejected', 'Missing vendor quotation');
  assert.equal(rejected.affectedItem?.status, 'rejected');
  assert.ok(rejected.affectedItem?.details?.includes('Missing vendor quotation'));
});
