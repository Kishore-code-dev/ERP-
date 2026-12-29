import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Building2,
  Database,
  KeyRound,
  Settings,
  Activity,
  FileLock2,
  ChevronDown,
  ChevronRight,
  Lock,
  Wrench,
  Briefcase,
  Compass,
  Warehouse,
  Hammer,
  Truck,
  ClipboardCheck,
  Radio,
  BarChart3,
  Network,
  Globe,
  Bell,
  Maximize2,
  TrendingUp,
  AlertTriangle,
  CalendarClock,
  GitCompare,
  Zap,
} from 'lucide-react';
import { SuperAdminSection } from './types';

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  section?: SuperAdminSection;
  children?: { label: string; section: SuperAdminSection; badge?: number }[];
}

interface SidebarProps {
  activeSection: SuperAdminSection;
  onSelectSection: (s: SuperAdminSection) => void;
  pendingRequestsCount: number;
  suspendedUsersCount: number;
  pendingUsersCount: number;
}

export const SuperAdminSidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  pendingRequestsCount,
  suspendedUsersCount,
  pendingUsersCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    users: true,
    roles: false,
    org: false,
    master: false,
    access: true,
    config: false,
    admin: false,
    monitor: false,
    audit: false,
    survey: false,
    multiWarehouse: false,
    installation: false,
    logistics: false,
    commissioning: false,
    iotMonitoring: false,
    cmms: false,
    workforceCommercial: false,
    execMis: false,
    execPerf: false,
    execSolar: false,
    execFinance: false,
    execGis: false,
    execReports: false,
    execAlerts: false,
    fcMgmt: false,
    fcGeo: false,
    fcCompare: false,
    fcRisk: false,
    fcReports: false,
    advAnalytics: false,
    apiIntegrations: false,
  });

  const groups: NavGroup[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
      section: 'dashboard',
    },
    {
      id: 'users',
      label: 'User Management',
      icon: <Users className="w-4 h-4" />,
      children: [
        { label: 'All Users', section: 'users-all' },
        { label: 'User Registration', section: 'users-create' },
        { label: 'Bulk CSV Upload', section: 'users-bulk' },
        { label: 'Account Lifecycle', section: 'users-lifecycle' },
        { label: 'Pending Access', section: 'users-pending', badge: pendingUsersCount },
        { label: 'Active Users', section: 'users-active' },
        { label: 'Suspended Users', section: 'users-suspended', badge: suspendedUsersCount },
      ],
    },
    {
      id: 'roles',
      label: 'Role & Permissions',
      icon: <ShieldCheck className="w-4 h-4" />,
      children: [
        { label: 'Role Management', section: 'roles-manage' },
        { label: 'Permission Matrix', section: 'roles-matrix' },
        { label: 'Role Assignments', section: 'roles-assignments' },
      ],
    },
    {
      id: 'org',
      label: 'Organisation Management',
      icon: <Building2 className="w-4 h-4" />,
      children: [
        { label: 'Organisation', section: 'org-details' },
        { label: 'Zones', section: 'org-zones' },
        { label: 'Regional Offices', section: 'org-regional-offices' },
        { label: 'Districts (26)', section: 'org-districts' },
        { label: 'Schools (9,500)', section: 'org-schools' },
        { label: 'UDISE Mapping', section: 'org-udise-mapping' },
        { label: 'School GPS Map', section: 'org-school-gps' },
        { label: 'Departments', section: 'org-departments' },
        { label: 'Designations', section: 'org-designations' },
        { label: 'Employees', section: 'org-employees' },
      ],
    },
    {
      id: 'master',
      label: 'Master Data & Config',
      icon: <Database className="w-4 h-4" />,
      children: [
        { label: 'Master Dashboard', section: 'master-dashboard' },
        { label: 'Equipment Master', section: 'master-equipment' },
        { label: 'Material Master', section: 'master-materials' },
        { label: 'BOQ & BOM Master', section: 'master-boq-bom' },
        { label: 'Units of Measurement', section: 'master-uom' },
        { label: 'Contractors', section: 'master-contractors' },
        { label: 'Subcontractors', section: 'master-subcontractors' },
        { label: 'Vendors & Suppliers', section: 'master-suppliers' },
        { label: 'OEM Master', section: 'master-oems' },
        { label: 'Fault Codes', section: 'master-faults' },
      ],
    },
    {
      id: 'access',
      label: 'Access Requests',
      icon: <KeyRound className="w-4 h-4" />,
      children: [
        { label: 'Pending Requests', section: 'access-pending', badge: pendingRequestsCount },
        { label: 'Role Changes', section: 'access-role-changes' },
        { label: 'Permission Changes', section: 'access-perm-changes' },
        { label: 'Access History', section: 'access-history' },
      ],
    },
    {
      id: 'config',
      label: 'System Configuration',
      icon: <Settings className="w-4 h-4" />,
      children: [
        { label: 'Financial Year', section: 'config-financial-year' },
        { label: 'Notification Config', section: 'config-notifications' },
        { label: 'Approval Matrix', section: 'config-workflow' },
        { label: 'Document Templates', section: 'config-doc-templates' },
        { label: 'Application Settings', section: 'config-general' },
        { label: 'Language & Themes', section: 'config-lang-theme' },
      ],
    },
    {
      id: 'admin',
      label: 'Administration',
      icon: <Briefcase className="w-4 h-4" />,
      children: [
        { label: 'Central Admin Dashboard', section: 'admin-central' },
        { label: 'User Profile', section: 'admin-profile' },
        { label: 'Global Search', section: 'admin-search' },
        { label: 'Bulk Import & Export', section: 'admin-bulk-io' },
      ],
    },
    {
      id: 'monitor',
      label: 'System Monitoring',
      icon: <Activity className="w-4 h-4" />,
      children: [
        { label: 'User Activity', section: 'monitor-activity' },
        { label: 'Login Activity', section: 'monitor-login' },
        { label: 'Module Usage', section: 'monitor-usage' },
        { label: 'Integration Status', section: 'monitor-integrations' },
      ],
    },
    {
      id: 'audit',
      label: 'Audit & Compliance',
      icon: <FileLock2 className="w-4 h-4" />,
      children: [
        { label: 'Audit Logs', section: 'audit-logs' },
        { label: 'Permission History', section: 'audit-permissions' },
        { label: 'Administrative Activities', section: 'audit-admin' },
      ],
    },
    {
      id: 'survey',
      label: 'Survey Management',
      icon: <Compass className="w-4 h-4" />,
      children: [
        { label: 'Survey Dashboard', section: 'survey-dashboard' },
        { label: 'School-wise Planning', section: 'survey-planning' },
        { label: 'Scheduling & Map', section: 'survey-scheduling' },
        { label: 'Teams & Engineers', section: 'survey-teams' },
        { label: 'Daily Targets', section: 'survey-targets' },
        { label: 'Field Survey & GPS', section: 'survey-field' },
        { label: 'Offline & Sync Queue', section: 'survey-offline' },
        { label: 'Configurable Forms', section: 'survey-forms' },
        { label: 'Site BOM & Drawings', section: 'survey-bom' },
        { label: 'Document Versions', section: 'survey-versions' },
        { label: 'Submissions', section: 'survey-submissions' },
        { label: 'Supervisor Verify', section: 'survey-verification' },
        { label: 'Technical Approvals', section: 'survey-approvals' },
        { label: 'Corrections & Rejects', section: 'survey-corrections' },
        { label: 'Resurveys', section: 'survey-resurveys' },
        { label: 'Delay Tracking', section: 'survey-delays' },
        { label: 'PDF Survey Reports', section: 'survey-reports' },
        { label: 'Completion Certificates', section: 'survey-certificates' },
        { label: 'Engineer Productivity', section: 'survey-productivity' },
        { label: 'Zone/District/School MIS', section: 'survey-mis' },
      ],
    },
    {
      id: 'multiWarehouse',
      label: 'Multi-Warehouse Mgmt',
      icon: <Warehouse className="w-4 h-4" />,
      children: [
        { label: 'Warehouse Dashboard', section: 'mw-dashboard' },
        { label: '4 Regional Hubs', section: 'mw-warehouses' },
        { label: 'Location Master & Map', section: 'mw-locations' },
        { label: 'Staff Allocation', section: 'mw-staff' },
        { label: 'Supplier Master', section: 'mw-suppliers' },
        { label: 'PO Reference Tracking', section: 'mw-pos' },
        { label: 'Expected Deliveries', section: 'mw-delivery' },
        { label: 'Gate Entry & Vehicles', section: 'mw-gate' },
        { label: 'Delivery Challans', section: 'mw-challans' },
        { label: 'Material Inward & Verify', section: 'mw-inward' },
        { label: 'GRN Management', section: 'mw-grn' },
        { label: 'Quality Inspection', section: 'mw-quality' },
        { label: 'Accepted Stock', section: 'mw-accepted' },
        { label: 'Rejected Stock', section: 'mw-rejected' },
        { label: 'Damaged Stock', section: 'mw-damaged' },
        { label: 'Shortages', section: 'mw-shortages' },
        { label: 'Excess Approval Gate', section: 'mw-excess' },
        { label: 'Batch Tracking', section: 'mw-batches' },
        { label: 'Unique Serial Numbers', section: 'mw-serials' },
        { label: 'Barcode Labels', section: 'mw-barcodes' },
        { label: 'QR Code Labels', section: 'mw-qrcodes' },
        { label: 'Scanner Workflow', section: 'mw-scanner' },
        { label: 'Racks, Levels & Bins', section: 'mw-racks' },
        { label: 'Opening Stock', section: 'mw-opening' },
        { label: 'Stock Ledger', section: 'mw-ledger' },
        { label: 'Available Stock & Alerts', section: 'mw-available' },
        { label: 'Reserved Stock (BOM)', section: 'mw-reserved' },
        { label: 'Min Levels & Shortages', section: 'mw-min-alerts' },
        { label: 'Material Aging', section: 'mw-aging' },
        { label: 'Issue Approvals & Bins', section: 'mw-issue-approvals' },
        { label: 'Packing & Gate Pass', section: 'mw-gatepass' },
        { label: 'Returns & Replacements', section: 'mw-returns' },
        { label: 'Verification & Adjust', section: 'mw-reconciliation' },
        { label: 'Consolidated Inventory MIS', section: 'mw-mis' },
      ],
    },
    {
      id: 'installation',
      label: 'Installation Mgmt',
      icon: <Hammer className="w-4 h-4" />,
      children: [
        { label: 'Installation Dashboard', section: 'inst-dashboard' },
        { label: 'Master Schedule (Gantt)', section: 'inst-schedule' },
        { label: 'School-wise Planning', section: 'inst-planning' },
        { label: 'Workforce Allocation', section: 'inst-workforce' },
        { label: 'Site Readiness & Perms', section: 'inst-readiness' },
        { label: 'Execution (19 Stages)', section: 'inst-execution' },
        { label: 'SPD, Grid & IoT Gateway', section: 'inst-electrical-iot' },
        { label: 'Assets & QR Mapping', section: 'inst-assets-qr' },
        { label: 'BOM vs Actual Materials', section: 'inst-materials' },
        { label: 'Evidence Gallery', section: 'inst-evidence' },
        { label: 'Daily Activity Reports', section: 'inst-daily-reports' },
        { label: 'Stoppages & Site Issues', section: 'inst-stoppages' },
        { label: 'QA & Safety Checklists', section: 'inst-inspections' },
        { label: 'Rework Tracking', section: 'inst-rework' },
        { label: 'Approvals & Completion', section: 'inst-approvals' },
        { label: 'Installation MIS & Rules', section: 'inst-mis' },
      ],
    },
    {
      id: 'logistics',
      label: 'Logistics & Delivery',
      icon: <Truck className="w-4 h-4" />,
      children: [
        { label: 'Logistics Dashboard', section: 'log-dashboard' },
        { label: 'Pending Deliveries', section: 'log-pending' },
        { label: 'School Scheduling', section: 'log-schedule' },
        { label: 'Fleet, Capacity & Drivers', section: 'log-fleet' },
        { label: 'GIS Routes & Trips', section: 'log-routes' },
        { label: 'GPS Tracking (Sim)', section: 'log-gps' },
        { label: 'ePOD & Signatures', section: 'log-epod' },
        { label: 'Failed, Damage & Short', section: 'log-exceptions' },
        { label: 'Reverse Logistics', section: 'log-reverse' },
        { label: 'Trip Expenses & Approve', section: 'log-expenses' },
        { label: 'Trip Closure Gate', section: 'log-closure' },
        { label: 'Logistics MIS Reports', section: 'log-mis' },
      ],
    },
    {
      id: 'commissioning',
      label: 'Testing & Commissioning',
      icon: <ClipboardCheck className="w-4 h-4" />,
      children: [
        { label: 'Comm Dashboard', section: 'comm-dashboard' },
        { label: 'Pending Handover', section: 'comm-pending-handover' },
        { label: 'Schedule & Engineers', section: 'comm-schedule' },
        { label: 'Pre-Comm Checklist', section: 'comm-precomm' },
        { label: 'Mechanical Insp.', section: 'comm-mechanical' },
        { label: 'DC & AC Tests', section: 'comm-dc-ac' },
        { label: 'IR & Earthing', section: 'comm-ir-earth' },
        { label: 'Inverter & Protection', section: 'comm-protection' },
        { label: 'Grid Sync & Meter', section: 'comm-grid-meter' },
        { label: 'IoT Verify (Sim)', section: 'comm-iot' },
        { label: 'Field vs Dashboard', section: 'comm-field-dash' },
        { label: 'Failures & CAPA', section: 'comm-capa' },
        { label: 'Alarms & Auto-Tkt', section: 'comm-alarms' },
        { label: 'Trial Runs', section: 'comm-trials' },
        { label: 'Punch List', section: 'comm-punch' },
        { label: 'Joint Inspection', section: 'comm-joint-insp' },
        { label: 'Reports & Certificates', section: 'comm-certs' },
        { label: 'As-Built & Assets', section: 'comm-asbuilt' },
        { label: 'Material Recon', section: 'comm-recon' },
        { label: 'Customer Training', section: 'comm-training' },
        { label: 'Handover Dossier', section: 'comm-dossier' },
        { label: 'Final Acceptance', section: 'comm-acceptance' },
        { label: 'Commissioning MIS', section: 'comm-mis' },
      ],
    },
    {
      id: 'iotMonitoring',
      label: 'IoT Monitoring & Tickets',
      icon: <Radio className="w-4 h-4" />,
      children: [
        { label: 'Device Health Overview', section: 'iot-dashboard' },
        { label: 'Offline Device Dash', section: 'iot-offline' },
        { label: 'Ticket Status Dash', section: 'iot-ticket-dash' },
        { label: 'All Registered Devices', section: 'iot-devices' },
        { label: 'Connectivity & HB', section: 'iot-connectivity' },
        { label: 'Stale & Missing Data', section: 'iot-data' },
        { label: 'Automated Alerts', section: 'iot-alerts' },
        { label: 'All Tickets', section: 'iot-tickets' },
        { label: 'Assign & Dedup Rules', section: 'iot-assign' },
        { label: 'Acknowledgment Queue', section: 'iot-ack' },
        { label: 'Escalation Matrix', section: 'iot-escalation' },
        { label: 'SLA & Ticket Aging', section: 'iot-sla' },
        { label: 'Recovery & Auto-Close', section: 'iot-recovery' },
        { label: 'Recurring Faults', section: 'iot-recurring' },
        { label: 'Offline & Ticket MIS', section: 'iot-mis' },
        { label: 'Monitoring Settings', section: 'iot-settings' },
      ],
    },
    {
      id: 'cmms',
      label: 'CMMS & Maintenance',
      icon: <Wrench className="w-4 h-4" />,
      children: [
        { label: 'CMMS Overview', section: 'cmms-dashboard' },
        { label: 'Assets & Lifecycle', section: 'cmms-assets' },
        { label: 'PM Schedules', section: 'cmms-pm' },
        { label: 'Work Orders & Tickets', section: 'cmms-wos' },
        { label: 'GPS Visits & Diag', section: 'cmms-visits' },
        { label: 'Spare Parts Approval', section: 'cmms-spares' },
        { label: 'Replacements & RMA', section: 'cmms-returns' },
        { label: 'Warranty & AMC', section: 'cmms-warranty-amc' },
        { label: 'RCA, MTTR & MTBF', section: 'cmms-reliability' },
        { label: 'Maintenance Costs', section: 'cmms-costs' },
        { label: 'Service Closure Gate', section: 'cmms-closure' },
        { label: 'Maintenance MIS', section: 'cmms-mis' },
        { label: 'Maintenance Console', section: 'maintenance-shared' },
      ],
    },
    {
      id: 'workforceCommercial',
      label: 'Workforce & Commercial',
      icon: <Briefcase className="w-4 h-4" />,
      children: [
        { label: 'Workforce Dashboard', section: 'wfc-dashboard' },
        { label: 'Employee Profiles', section: 'wfc-employees' },
        { label: 'Teams & Deployment', section: 'wfc-teams' },
        { label: 'Tasks & Productivity', section: 'wfc-productivity' },
        { label: 'GPS Attendance', section: 'wfc-attendance' },
        { label: 'Expense Claims', section: 'wfc-expenses' },
        { label: 'Advances & Settle', section: 'wfc-advances' },
        { label: 'Budgets & Cost Ctr', section: 'wfc-budgets' },
        { label: 'Contracts & Milestones', section: 'wfc-contracts' },
        { label: 'Billing Eligibility', section: 'wfc-billing' },
        { label: 'Invoices & Payments', section: 'wfc-invoices' },
        { label: 'Retention & Deposits', section: 'wfc-retention' },
        { label: 'Cash Flow & MIS', section: 'wfc-cashflow' },
      ],
    },
    {
      id: 'execMis',
      label: 'Executive Dashboard',
      icon: <BarChart3 className="w-4 h-4" />,
      children: [
        { label: 'State-Level Overview', section: 'mis-exec-state' },
        { label: 'Central Project Overview', section: 'mis-exec-central' },
        { label: 'Zone-Wise Dashboard', section: 'mis-exec-zone' },
        { label: 'District-Wise Dashboard', section: 'mis-exec-district' },
        { label: 'School-Wise Dashboard', section: 'mis-exec-school' },
      ],
    },
    {
      id: 'execPerf',
      label: 'Project Performance',
      icon: <Activity className="w-4 h-4" />,
      children: [
        { label: 'Project Lifecycle', section: 'mis-perf-lifecycle' },
        { label: 'Survey Progress', section: 'mis-perf-survey' },
        { label: 'Material & Warehouse', section: 'mis-perf-warehouse' },
        { label: 'Installation Progress', section: 'mis-perf-installation' },
        { label: 'Commissioning Progress', section: 'mis-perf-commissioning' },
        { label: 'Handover Progress', section: 'mis-perf-handover' },
        { label: 'Milestone Tracking', section: 'mis-perf-milestones' },
        { label: 'Schedule & Gantt Chart', section: 'mis-perf-gantt' },
        { label: 'S-Curve & Delay Analysis', section: 'mis-perf-scurve' },
      ],
    },
    {
      id: 'execSolar',
      label: 'Solar Operations (MIS)',
      icon: <Radio className="w-4 h-4" />,
      children: [
        { label: 'Live Monitoring Summary', section: 'mis-solar-live' },
        { label: 'Device Health Summary', section: 'mis-solar-devices' },
        { label: 'Ticketing Overview', section: 'mis-solar-tickets' },
        { label: 'Maintenance Overview', section: 'mis-solar-maintenance' },
      ],
    },
    {
      id: 'execFinance',
      label: 'Resource & Finance',
      icon: <Briefcase className="w-4 h-4" />,
      children: [
        { label: 'Manpower Summary', section: 'mis-fin-manpower' },
        { label: 'Expense Overview', section: 'mis-fin-expenses' },
        { label: 'Billing & Payments', section: 'mis-fin-billing' },
      ],
    },
    {
      id: 'execGis',
      label: 'GIS Monitoring',
      icon: <Globe className="w-4 h-4" />,
      children: [
        { label: 'Project Location Map', section: 'mis-gis-projects' },
        { label: 'School Location Map', section: 'mis-gis-schools' },
        { label: 'Geographic Project Status', section: 'mis-gis-status' },
      ],
    },
    {
      id: 'execReports',
      label: 'Reports & MIS',
      icon: <FileLock2 className="w-4 h-4" />,
      children: [
        { label: 'Daily Reports', section: 'mis-rep-daily' },
        { label: 'Weekly Reports', section: 'mis-rep-weekly' },
        { label: 'Monthly Reports', section: 'mis-rep-monthly' },
        { label: 'Annual Reports', section: 'mis-rep-annual' },
        { label: 'School Reports', section: 'mis-rep-school' },
        { label: 'District Reports', section: 'mis-rep-district' },
        { label: 'Zone Reports', section: 'mis-rep-zone' },
        { label: 'Custom Report Builder', section: 'mis-rep-builder' },
        { label: 'Report Templates', section: 'mis-rep-templates' },
        { label: 'Scheduled Reports', section: 'mis-rep-scheduled' },
        { label: 'Report History', section: 'mis-rep-history' },
      ],
    },
    {
      id: 'execAlerts',
      label: 'Management Alerts',
      icon: <Bell className="w-4 h-4" />,
      children: [
        { label: 'Notification Centre', section: 'mis-alert-center' },
        { label: 'Critical Alerts', section: 'mis-alert-critical' },
        { label: 'Project Delays', section: 'mis-alert-delays' },
        { label: 'Pending Approvals', section: 'mis-alert-approvals' },
        { label: 'Escalations', section: 'mis-alert-escalations' },
      ],
    },
    {
      id: 'controlRoom',
      label: 'Control Room Mode',
      icon: <Maximize2 className="w-4 h-4" />,
      section: 'mis-control-room',
    },
    {
      id: 'fcDashboard',
      label: 'Forecast Dashboard',
      icon: <TrendingUp className="w-4 h-4" />,
      section: 'mis-fc-dashboard',
    },
    {
      id: 'fcMgmt',
      label: 'Forecast Management',
      icon: <CalendarClock className="w-4 h-4" />,
      children: [
        { label: 'All Forecasts', section: 'mis-fc-all' },
        { label: 'Create Forecast', section: 'mis-fc-create' },
        { label: 'Draft Forecasts', section: 'mis-fc-drafts' },
        { label: 'Submitted Forecasts', section: 'mis-fc-submitted' },
        { label: 'Approved Forecasts', section: 'mis-fc-approved' },
        { label: 'Forecast History', section: 'mis-fc-history' },
      ],
    },
    {
      id: 'fcGeo',
      label: 'Geographic Forecasting',
      icon: <Compass className="w-4 h-4" />,
      children: [
        { label: 'State-Level Forecast', section: 'mis-fc-geo-state' },
        { label: 'Zone-Wise Forecast', section: 'mis-fc-geo-zone' },
        { label: 'District-Wise Forecast', section: 'mis-fc-geo-district' },
        { label: 'School-Wise Forecast', section: 'mis-fc-geo-school' },
      ],
    },
    {
      id: 'fcCompare',
      label: 'Schedule Comparison',
      icon: <GitCompare className="w-4 h-4" />,
      children: [
        { label: 'Baseline vs Actual', section: 'mis-fc-cmp-actual' },
        { label: 'Baseline vs Forecast', section: 'mis-fc-cmp-forecast' },
        { label: 'Milestone Comparison', section: 'mis-fc-cmp-milestones' },
        { label: 'Gantt Chart', section: 'mis-fc-cmp-gantt' },
      ],
    },
    {
      id: 'fcRisk',
      label: 'Delay & Risk Analysis',
      icon: <AlertTriangle className="w-4 h-4" />,
      children: [
        { label: 'Delayed Projects', section: 'mis-fc-risk-delayed' },
        { label: 'Pending Activities', section: 'mis-fc-risk-pending' },
        { label: 'Delay Reasons', section: 'mis-fc-risk-reasons' },
        { label: 'Completion Risk Overview', section: 'mis-fc-risk-overview' },
      ],
    },
    {
      id: 'fcReports',
      label: 'Forecast Reports',
      icon: <FileLock2 className="w-4 h-4" />,
      children: [
        { label: 'Completion Forecast Reports', section: 'mis-fc-rep-forecast' },
        { label: 'Schedule Deviation Reports', section: 'mis-fc-rep-deviation' },
        { label: 'Forecast Accuracy', section: 'mis-fc-rep-accuracy' },
        { label: 'Export History', section: 'mis-fc-rep-history' },
      ],
    },
    {
      id: 'advAnalytics',
      label: 'Advanced Analytics',
      icon: <Zap className="w-4 h-4" />,
      children: [
        { label: 'Solar Energy Analytics', section: 'mis-adv-solar-energy' },
        { label: 'IoT & Equipment Analytics', section: 'mis-adv-iot-analytics' },
        { label: 'Maintenance Analytics', section: 'mis-adv-maint-analytics' },
        { label: 'Commercial Analytics', section: 'mis-adv-commercial' },
      ],
    },
    {
      id: 'apiIntegrations',
      label: 'API & Integrations',
      icon: <Network className="w-4 h-4" />,
      children: [
        { label: 'Integration Overview', section: 'int-dash-overview' },
        { label: 'API Health', section: 'int-dash-health' },
        { label: 'API Registry', section: 'int-api-registry' },
        { label: 'API Gateway', section: 'int-api-gateway' },
        { label: 'Authentication (Masked)', section: 'int-api-auth' },
        { label: 'Authorization (RBAC)', section: 'int-api-authz' },
        { label: 'Version Management', section: 'int-api-versions' },
        { label: 'Rate Limiting', section: 'int-api-ratelimit' },
        { label: 'Request Validation', section: 'int-api-validation' },
        { label: 'Response Standard', section: 'int-api-response-std' },
        { label: 'Webhook Registry', section: 'int-wh-registry' },
        { label: 'Webhook Events', section: 'int-wh-events' },
        { label: 'Delivery History', section: 'int-wh-history' },
        { label: 'Failed Webhooks', section: 'int-wh-failed' },
        { label: 'Web Application APIs', section: 'int-app-web' },
        { label: 'Android APIs', section: 'int-app-android' },
        { label: 'iOS APIs', section: 'int-app-ios' },
        { label: 'IoT Platform API', section: 'int-app-iot' },
        { label: 'School Master Sync', section: 'int-app-school-master' },
        { label: 'Government System (1)', section: 'int-ext-gov' },
        { label: 'ERP & Accounting (1)', section: 'int-ext-erp' },
        { label: 'GIS Map API', section: 'int-loc-gis' },
        { label: 'Routing API', section: 'int-loc-routing' },
        { label: 'GPS Tracking API', section: 'int-loc-gps' },
        { label: 'SMS Gateway', section: 'int-comm-sms' },
        { label: 'OTP Service', section: 'int-comm-otp' },
        { label: 'Email Service', section: 'int-comm-email' },
        { label: 'WhatsApp Business', section: 'int-comm-whatsapp' },
        { label: 'Push Notifications', section: 'int-comm-push' },
        { label: 'External Data Export', section: 'int-dx-export' },
        { label: 'Bulk Data Import', section: 'int-dx-import' },
        { label: 'Field Mapping', section: 'int-dx-mapping' },
        { label: 'API Error Logs', section: 'int-mon-errors' },
        { label: 'Retry Management', section: 'int-mon-retry' },
        { label: 'API Performance', section: 'int-mon-perf' },
        { label: 'OpenAPI / Swagger', section: 'int-doc-openapi' },
        { label: 'Third-Party Docs', section: 'int-doc-third-party' },
        { label: 'Integration Testing', section: 'int-test-scenarios' },
      ],
    },
  ];

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (section: SuperAdminSection) => {
    onSelectSection(section);
    setMobileOpen(false);
  };

  const activeLabel =
    groups.find((g) => g.section === activeSection)?.label ||
    groups
      .flatMap((g) => g.children || [])
      .find((c) => c.section === activeSection)?.label ||
    'Dashboard';

  return (
    <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[24px] lg:rounded-[30px] p-3 lg:p-3.5 flex flex-col h-fit lg:sticky lg:top-24">
      <div className="px-2 sm:px-2.5 py-1.5 lg:py-2.5 lg:mb-2 lg:border-b border-white/18 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-display text-xs font-bold tracking-tight text-white">
            Super Admin
          </div>
          <div className="text-[11px] text-white/72 truncate">
            <span className="lg:hidden">{activeLabel}</span>
            <span className="hidden lg:inline">Platform Governance</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="text-[#fff1d0] hidden lg:inline-flex"
            title="Restricted: No Business Approval Authority"
          >
            <Lock className="w-3.5 h-3.5" />
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full lg-active-pill text-[11px] font-semibold"
          >
            <span>{mobileOpen ? 'Close Menu' : 'All Modules'}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <nav
        aria-label="Super Admin Sidebar"
        className={`${mobileOpen ? 'block mt-2.5 pt-2.5 border-t border-white/18' : 'hidden'} lg:block space-y-1 max-h-[60vh] lg:max-h-[76vh] overflow-y-auto pr-1`}
      >
        {groups.map((group) => {
          if (!group.children && group.section) {
            const active = activeSection === group.section;
            return (
              <button
                key={group.id}
                onClick={() => handleSelect(group.section!)}
                className={`relative w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-medium transition-all ${
                  active
                    ? 'lg-active-pill font-semibold'
                    : 'text-white/85 hover:bg-white/12 hover:text-white border border-transparent'
                }`}
              >
                <span className={`shrink-0 ${active ? 'text-[#fff1d0]' : 'text-white/75'}`}>{group.icon}</span>
                <span className="truncate">{group.label}</span>
              </button>
            );
          }

          const hasActiveChild = group.children?.some((c) => c.section === activeSection);
          const isOpen = openGroups[group.id] || hasActiveChild;

          return (
            <div key={group.id} className="space-y-0.5">
              <button
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isOpen}
                className={`relative w-full flex items-center justify-between px-3 py-2 rounded-full text-xs font-medium transition-all ${
                  hasActiveChild
                    ? 'lg-active-pill font-semibold'
                    : 'text-white/85 hover:bg-white/12 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={`shrink-0 ${hasActiveChild ? 'text-[#fff1d0]' : 'text-white/75'}`}>{group.icon}</span>
                  <span className="truncate">{group.label}</span>
                </span>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-white/70 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
                )}
              </button>

              {isOpen && group.children && (
                <div className="ml-3.5 pl-2.5 border-l border-white/18 space-y-0.5 py-0.5">
                  {group.children.map((child) => {
                    const active = activeSection === child.section;
                    return (
                      <button
                        key={child.section}
                        onClick={() => handleSelect(child.section)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-full text-[11.5px] font-medium transition-colors text-left ${
                          active
                            ? 'lg-active-pill font-semibold'
                            : 'text-white/82 hover:text-white hover:bg-white/12 border border-transparent'
                        }`}
                      >
                        <span className="truncate">{child.label}</span>
                        {typeof child.badge === 'number' && child.badge > 0 && (
                          <span className="text-[11px] font-mono font-semibold text-[#fff1d0] ml-1 shrink-0">
                            {child.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
