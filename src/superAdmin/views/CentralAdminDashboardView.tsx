import React from 'react';
import {
  Building2,
  Cpu,
  Package,
  CalendarRange,
  GitMerge,
  FileText,
  Bell,
  Users,
  ShieldCheck,
  ArrowRight,
  Database,
  Activity,
} from 'lucide-react';
import { SchoolRecord, SuperAdminSection, SuperAdminState } from '../types';
import {
  SEED_APPROVAL_WORKFLOWS,
  SEED_BOM_RECORDS,
  SEED_BOQ_RECORDS,
  SEED_DOCUMENT_TEMPLATES,
  SEED_EQUIPMENT_CATALOG,
  SEED_FINANCIAL_YEARS,
  SEED_NOTIFICATION_RULES,
  SEED_MATERIAL_CATALOG,
  SEED_UOMS,
} from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  allSchools: SchoolRecord[];
  onNavigate: (sec: SuperAdminSection) => void;
}

export const CentralAdminDashboardView: React.FC<Props> = ({ state, allSchools, onNavigate }) => {
  const eqCount = (state.equipmentCatalog || SEED_EQUIPMENT_CATALOG).length;
  const matCount = (state.materialCatalog || SEED_MATERIAL_CATALOG).length;
  const boqCount = (state.boqRecords || SEED_BOQ_RECORDS).length;
  const bomCount = (state.bomRecords || SEED_BOM_RECORDS).length;
  const uomCount = (state.uomCatalog || SEED_UOMS).length;
  const currentFy = (state.financialYears || SEED_FINANCIAL_YEARS).find((f) => f.isCurrent)?.name || 'FY 2026-27';
  const wfCount = (state.approvalWorkflows || SEED_APPROVAL_WORKFLOWS).length;
  const tplCount = (state.documentTemplatesFull || SEED_DOCUMENT_TEMPLATES).length;
  const notifCount = (state.notificationRules || SEED_NOTIFICATION_RULES).length;
  const activeUsers = state.users.filter((u) => u.status === 'active').length;
  const activeRoles = state.roles.filter((r) => r.enabled !== false).length;
  const pendingReqs = state.accessRequests.filter((r) => r.status === 'pending').length;

  const chartData = [
    { label: 'Equipment', val: eqCount, color: '#3b82f6' },
    { label: 'Materials', val: matCount, color: '#10b981' },
    { label: 'UOMs', val: uomCount, color: '#06b6d4' },
    { label: 'Workflows', val: wfCount, color: '#8b5cf6' },
    { label: 'Templates', val: tplCount, color: '#f59e0b' },
    { label: 'Notif Rules', val: notifCount, color: '#ec4899' },
  ];
  const maxVal = Math.max(...chartData.map((d) => d.val), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            <span>Centralised Administration Dashboard</span>
          </h2>
          <p className="text-xs text-slate-400">
            Unified Super Administrator command view spanning Organisation Hierarchy, Business Masters, System Configuration & Governance.
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap self-start md:self-center px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
          Active FY: {currentFy}
        </span>
      </div>

      {/* Organisation Overview */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase text-slate-400">Organisation Overview</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          {[
            { label: 'Zones', val: state.zones.length, sec: 'org-zones' },
            { label: 'Regional Off.', val: (state.regionalOffices || []).length, sec: 'org-regional-offices' },
            { label: 'Districts', val: state.districts.length, sec: 'org-districts' },
            { label: 'Schools', val: allSchools.length.toLocaleString('en-IN'), sec: 'org-schools' },
            { label: 'Departments', val: state.departments.length, sec: 'org-departments' },
            { label: 'Designations', val: state.designations.length, sec: 'org-designations' },
            { label: 'Employees', val: (state.employees || []).length, sec: 'org-employees' },
          ].map((k) => (
            <button
              key={k.label}
              onClick={() => onNavigate(k.sec as SuperAdminSection)}
              className="text-left p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition-colors"
            >
              <div className="text-[10px] text-slate-400 uppercase font-semibold">{k.label}</div>
              <div className="text-xl font-bold font-mono text-white mt-0.5">{k.val}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Business & Technical Master Overview */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase text-slate-400">Business & Technical Master Overview</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {[
            { label: 'Contractors', val: (state.contractorProfiles || []).length, sec: 'master-contractors', icon: Building2, color: 'text-blue-400' },
            { label: 'Subcontractors', val: (state.subcontractorProfiles || []).length, sec: 'master-subcontractors', icon: Building2, color: 'text-cyan-400' },
            { label: 'Vendors / Sup.', val: (state.vendorProfiles || []).length, sec: 'master-suppliers', icon: Package, color: 'text-emerald-400' },
            { label: 'OEMs', val: (state.oemProfiles || []).length, sec: 'master-oems', icon: Cpu, color: 'text-amber-400' },
            { label: 'Equipment', val: eqCount, sec: 'master-equipment', icon: Cpu, color: 'text-blue-300' },
            { label: 'Materials', val: matCount, sec: 'master-materials', icon: Package, color: 'text-emerald-300' },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <button
                key={k.label}
                onClick={() => onNavigate(k.sec as SuperAdminSection)}
                className="text-left p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-semibold">
                  <span>{k.label}</span>
                  <Icon className={`w-3.5 h-3.5 ${k.color}`} />
                </div>
                <div className="text-xl font-bold font-mono text-white mt-1">{k.val}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Configuration Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <button onClick={() => onNavigate('roles-manage')} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold"><span>Active Roles / Users</span><Users className="w-4 h-4 text-indigo-400" /></div>
          <div className="text-xl font-bold font-mono text-white mt-1">{activeRoles} / {activeUsers}</div>
          <div className="text-[10px] text-rose-300 mt-0.5">{pendingReqs} pending access requests</div>
        </button>
        <button onClick={() => onNavigate('config-workflow')} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500/40">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold"><span>Approval Workflows</span><GitMerge className="w-4 h-4 text-blue-400" /></div>
          <div className="text-xl font-bold font-mono text-white mt-1">{wfCount}</div>
          <div className="text-[10px] text-emerald-300 mt-0.5">No self-approval enforced</div>
        </button>
        <button onClick={() => onNavigate('config-doc-templates')} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold"><span>Document Templates</span><FileText className="w-4 h-4 text-emerald-400" /></div>
          <div className="text-xl font-bold font-mono text-white mt-1">{tplCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">BOQ: {boqCount} • BOM: {bomCount}</div>
        </button>
        <button onClick={() => onNavigate('config-notifications')} className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold"><span>Notification Rules</span><Bell className="w-4 h-4 text-amber-400" /></div>
          <div className="text-xl font-bold font-mono text-white mt-1">{notifCount}</div>
          <div className="text-[10px] text-amber-300 mt-0.5">External relays not connected</div>
        </button>
      </div>

      {/* Chart + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-blue-400" /> Configuration & Master Data Coverage</h3>
          <div className="space-y-3">
            {chartData.map((d) => (
              <div key={d.label} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-medium">{d.label}</span>
                  <span className="font-mono text-white font-bold">{d.val}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${Math.round((d.val / maxVal) * 100)}%`, backgroundColor: d.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> Recent Administrative Actions</h3>
            <button onClick={() => onNavigate('audit-logs')} className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
              Audit Log <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {state.auditLogs.slice(0, 6).map((l) => (
              <div key={l.id} className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-800 flex items-start justify-between gap-2 text-xs">
                <div>
                  <div className="text-slate-200 font-medium">{l.action}</div>
                  <div className="text-[10px] text-slate-400">{l.actor} • {l.module}</div>
                </div>
                <span className="font-mono text-[10px] text-slate-500 shrink-0">{l.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Module Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {[
          { label: 'BOQ & BOM Master', desc: 'Project costs & kits', sec: 'master-boq-bom', icon: FileText },
          { label: 'Financial Year', desc: `Default ${currentFy}`, sec: 'config-financial-year', icon: CalendarRange },
          { label: 'Global Search', desc: '17 indexed modules', sec: 'admin-search', icon: Database },
          { label: 'Bulk Import / Export', desc: 'CSV validation & logs', sec: 'admin-bulk-io', icon: Package },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <button
              key={q.label}
              onClick={() => onNavigate(q.sec as SuperAdminSection)}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 text-left flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-bold text-white">{q.label}</div>
                <div className="text-[10px] text-slate-400">{q.desc}</div>
              </div>
              <Icon className="w-4 h-4 text-blue-400 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
