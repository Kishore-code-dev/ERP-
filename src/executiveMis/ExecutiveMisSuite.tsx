import React, { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Maximize2, RotateCcw } from 'lucide-react';
import {
  CustomReportTemplate,
  ExecMisSectionView,
  ExecMisState,
  MisGlobalFilters,
  MisRolePerspective,
} from './types';
import {
  ALL_SITE_STATUSES,
  DISTRICT_ROLLUPS,
  INITIAL_EXEC_MIS_STATE,
  ROLE_ZONE_SCOPE,
  SCHOOL_SITES,
  ZONE_ROLLUPS,
  applyMisFiltersToDistricts,
  applyMisFiltersToSchools,
  applyMisFiltersToZones,
  canViewFinancials,
} from './logic';
import { ExecOverviewView } from './views/ExecOverviewView';
import { ExecProgressView } from './views/ExecProgressView';
import { ExecSolarFinanceView } from './views/ExecSolarFinanceView';
import { ExecGisMapPanel, FullScreenControlRoom } from './views/ExecGisControlRoomView';
import { ExecReportsAlertsView } from './views/ExecReportsAlertsView';
import { ForecastDashboardAndGeoView } from './views/ForecastDashboardAndGeoView';
import { ForecastMgmtAndConfigView } from './views/ForecastMgmtAndConfigView';
import { ForecastScheduleAndRiskView } from './views/ForecastScheduleAndRiskView';
import { ForecastReportsView } from './views/ForecastReportsView';
import { AdvSolarEnergyView } from './views/AdvSolarEnergyView';
import { AdvIotAndMaintView } from './views/AdvIotAndMaintView';
import { AdvCommercialView } from './views/AdvCommercialView';
import {
  ANALYTICS_STORAGE_KEY,
  INITIAL_TARIFF_EMISSION_CONFIG,
} from './analyticsLogic';
import { IotWidgetId, TariffAndEmissionConfig } from './analyticsTypes';
import {
  FORECAST_PROJECTS_CATALOG,
  FORECAST_STORAGE_KEY,
  INITIAL_FORECAST_RECORDS,
  INITIAL_FORECAST_REVISIONS,
  filterForecasts,
  transitionForecastWorkflow,
} from './forecastLogic';
import {
  ForecastRevisionEntry,
  ForecastWorkflowStatus,
  ProjectForecastRecord,
} from './forecastTypes';

const STORAGE_KEY = 'enil_executive_mis_v1';

const ROLES: MisRolePerspective[] = [
  'CEO / Director',
  'Finance Manager',
  'Government Authority',
  'Super Administrator',
  'Project Manager',
  'Regional Manager',
  'District Manager',
  'IoT Monitoring Engineer',
  'Maintenance Manager',
  'School Administrator',
];

const QUICK_TABS: { id: ExecMisSectionView; label: string }[] = [
  { id: 'exec-state', label: 'State Overview' },
  { id: 'exec-zone', label: 'Zones' },
  { id: 'exec-district', label: 'Districts' },
  { id: 'exec-school', label: 'Schools & Plants' },
  { id: 'perf-lifecycle', label: 'Lifecycle' },
  { id: 'perf-gantt', label: 'Gantt Chart' },
  { id: 'perf-scurve', label: 'S-Curve & Delays' },
  { id: 'solar-live', label: 'Solar & IoT' },
  { id: 'fin-manpower', label: 'Manpower' },
  { id: 'fin-expenses', label: 'Expenses' },
  { id: 'fin-billing', label: 'Billing' },
  { id: 'gis-projects', label: 'GIS Map' },
  { id: 'rep-daily', label: 'Reports (17)' },
  { id: 'rep-builder', label: 'Report Builder' },
  { id: 'alert-center', label: 'Alerts' },
  { id: 'fc-dashboard', label: 'Completion Forecast' },
  { id: 'adv-solar-energy', label: 'Energy Analytics' },
  { id: 'adv-iot-analytics', label: 'IoT Analytics' },
  { id: 'adv-maint-analytics', label: 'Maint Analytics' },
  { id: 'adv-commercial', label: 'Commercial MIS' },
];

export const ExecutiveMisSuite: React.FC<{ initialView?: ExecMisSectionView; actorName?: string }> = ({
  initialView = 'exec-state',
  actorName = 'Aishvarya S',
}) => {
  const [view, setView] = useState<ExecMisSectionView>(initialView);
  const [controlRoomOpen, setControlRoomOpen] = useState(initialView === 'control-room');
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);

  const [state, setState] = useState<ExecMisState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ExecMisState;
    } catch {
      // ignore
    }
    return INITIAL_EXEC_MIS_STATE;
  });

  const [forecasts, setForecasts] = useState<ProjectForecastRecord[]>(() => {
    try {
      const saved = localStorage.getItem(FORECAST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { records?: ProjectForecastRecord[] };
        if (parsed.records && parsed.records.length > 0) return parsed.records;
      }
    } catch {
      // ignore
    }
    return INITIAL_FORECAST_RECORDS;
  });

  const [forecastRevisions, setForecastRevisions] = useState<ForecastRevisionEntry[]>(() => {
    try {
      const saved = localStorage.getItem(FORECAST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { revisions?: ForecastRevisionEntry[] };
        if (parsed.revisions) return parsed.revisions;
      }
    } catch {
      // ignore
    }
    return INITIAL_FORECAST_REVISIONS;
  });

  const [selectedForecastId, setSelectedForecastId] = useState<string | null>(
    INITIAL_FORECAST_RECORDS[0].id
  );
  const [forecastProjectFilter, setForecastProjectFilter] = useState<string>('ALL');

  const [tariffConfig, setTariffConfig] = useState<TariffAndEmissionConfig>(() => {
    try {
      const saved = localStorage.getItem(ANALYTICS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { tariffConfig?: TariffAndEmissionConfig };
        if (parsed.tariffConfig) return parsed.tariffConfig;
      }
    } catch {
      // ignore
    }
    return INITIAL_TARIFF_EMISSION_CONFIG;
  });

  const [iotWidgets, setIotWidgets] = useState<IotWidgetId[]>(() => {
    try {
      const saved = localStorage.getItem(ANALYTICS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { iotWidgets?: IotWidgetId[] };
        if (parsed.iotWidgets && parsed.iotWidgets.length > 0) return parsed.iotWidgets;
      }
    } catch {
      // ignore
    }
    return ['telemetry-trend', 'inverter-summary', 'alarm-history', 'equipment-perf'];
  });

  const [filters, setFilters] = useState<MisGlobalFilters>({
    financialYear: 'FY 2026-27',
    dateRange: 'Last 30 Days',
    zoneId: 'ALL',
    districtId: 'ALL',
    schoolCode: 'ALL',
    status: 'ALL',
  });

  useEffect(() => {
    if (initialView === 'control-room') {
      setControlRoomOpen(true);
    } else {
      setView(initialView);
      setControlRoomOpen(false);
    }
  }, [initialView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(
        FORECAST_STORAGE_KEY,
        JSON.stringify({ records: forecasts, revisions: forecastRevisions })
      );
    } catch {
      // ignore
    }
  }, [forecasts, forecastRevisions]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ANALYTICS_STORAGE_KEY,
        JSON.stringify({ tariffConfig, iotWidgets })
      );
    } catch {
      // ignore
    }
  }, [tariffConfig, iotWidgets]);

  // Simulated auto-refresh inside Control Room
  useEffect(() => {
    if (!controlRoomOpen || !state.autoRefreshSim) return;
    const id = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' IST (Sim)',
      }));
    }, Math.max(5, state.refreshIntervalSec) * 1000);
    return () => window.clearInterval(id);
  }, [controlRoomOpen, state.autoRefreshSim, state.refreshIntervalSec]);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 3500);
  };

  // Enforce geographical scope for Regional/District Manager perspectives
  const scopedZoneId = ROLE_ZONE_SCOPE[state.role];
  const effectiveFilters: MisGlobalFilters = scopedZoneId
    ? { ...filters, zoneId: scopedZoneId }
    : filters;

  const filteredZones = applyMisFiltersToZones(ZONE_ROLLUPS, effectiveFilters);
  const filteredDistricts = applyMisFiltersToDistricts(DISTRICT_ROLLUPS, effectiveFilters);
  const filteredSchools = applyMisFiltersToSchools(SCHOOL_SITES, effectiveFilters);

  const filteredForecasts = filterForecasts(
    forecasts,
    {
      financialYear: effectiveFilters.financialYear,
      zoneId: effectiveFilters.zoneId,
      districtId: effectiveFilters.districtId,
      schoolCode: effectiveFilters.schoolCode,
      projectCode: forecastProjectFilter,
      workflowStatus: 'ALL',
    },
    state.role
  );

  const handleSaveForecast = (
    record: ProjectForecastRecord,
    isNew: boolean,
    revisionEntry: ForecastRevisionEntry
  ) => {
    setForecasts((prev) =>
      isNew ? [record, ...prev] : prev.map((f) => (f.id === record.id ? record : f))
    );
    setForecastRevisions((prev) => [revisionEntry, ...prev]);
    setState((prev) => ({
      ...prev,
      auditTrail: [
        {
          id: `au-${Date.now()}`,
          time: revisionEntry.timestamp,
          actor: actorName,
          action: revisionEntry.summary,
        },
        ...prev.auditTrail,
      ],
    }));
  };

  const handleForecastWorkflow = (
    forecastId: string,
    nextStatus: ForecastWorkflowStatus,
    remarks: string
  ) => {
    const target = forecasts.find((f) => f.id === forecastId);
    if (!target) return;
    const res = transitionForecastWorkflow({
      record: target,
      nextStatus,
      actorName,
      actorRole: state.role,
      remarks,
    });
    if (!res.ok) {
      notify(res.error, 'err');
      return;
    }
    setForecasts((prev) => prev.map((f) => (f.id === forecastId ? res.updated : f)));
    setForecastRevisions((prev) => [res.audit, ...prev]);
    notify(`Forecast ${target.forecastCode} updated to ${nextStatus}.`, 'ok');
  };

  const handleInspectForecast = (forecastId: string) => {
    setSelectedForecastId(forecastId);
    setView('fc-all');
  };

  const handleToggleKpi = (kpiId: string) => {
    setState((prev) => {
      const has = prev.visibleKpis.includes(kpiId);
      if (has && prev.visibleKpis.length <= 2) return prev;
      return {
        ...prev,
        visibleKpis: has ? prev.visibleKpis.filter((x) => x !== kpiId) : [...prev.visibleKpis, kpiId],
      };
    });
  };

  const handleToggleIotWidget = (widgetId: IotWidgetId) => {
    setIotWidgets((prev) => {
      const has = prev.includes(widgetId);
      if (has && prev.length <= 1) {
        notify('At least one monitoring widget must remain visible.', 'err');
        return prev;
      }
      return has ? prev.filter((id) => id !== widgetId) : [...prev, widgetId];
    });
  };

  const handleSaveTemplate = (tpl: CustomReportTemplate) => {
    setState((prev) => ({
      ...prev,
      templates: [tpl, ...prev.templates],
      auditTrail: [{ id: `au-${Date.now()}`, time: new Date().toISOString().slice(0, 16), actor: actorName, action: `Saved custom report template: ${tpl.name}` }, ...prev.auditTrail],
    }));
  };

  const handleRecordExport = (reportName: string, format: 'PDF' | 'Excel' | 'CSV', rows: number) => {
    setState((prev) => ({
      ...prev,
      reportHistory: [
        {
          id: `rh-${Date.now()}`,
          reportName,
          format,
          generatedBy: `${state.role} (${actorName})`,
          generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          scope: `${effectiveFilters.zoneId === 'ALL' ? 'All Zones' : filteredZones[0]?.name || 'Scoped'} • ${effectiveFilters.financialYear}`,
          status: 'Generated (Demo)',
          rows,
        },
        ...prev.reportHistory,
      ],
    }));
  };

  const handleAckAlert = (alertId: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId ? { ...a, acknowledged: true, acknowledgedBy: `${actorName} (${state.role})`, acknowledgedAt: now } : a
      ),
      auditTrail: [{ id: `au-${Date.now()}`, time: now, actor: actorName, action: `Acknowledged alert ${alertId}` }, ...prev.auditTrail],
    }));
    notify('Executive alert acknowledged and logged.', 'ok');
  };

  return (
    <div className="space-y-4">
      {controlRoomOpen && (
        <FullScreenControlRoom
          state={state}
          zones={filteredZones}
          schools={filteredSchools}
          onClose={() => setControlRoomOpen(false)}
          onUpdateState={(patch) => setState((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">State-Level Executive Dashboard &amp; Centralized MIS</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-200 border border-amber-500/30">Demonstration Data</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Consolidated executive rollups across 4 zones, 26 districts &amp; 9,500 schools • Last updated: <span className="font-mono text-emerald-300">{state.lastUpdated}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Executive MIS Role Perspective"
            value={state.role}
            onChange={(e) => {
              const nextRole = e.target.value as MisRolePerspective;
              setState((prev) => ({ ...prev, role: nextRole }));
              setFilters((f) => ({ ...f, districtId: 'ALL' }));
              if (!canViewFinancials(nextRole) && (view === 'fin-expenses' || view === 'fin-billing')) {
                setView('exec-state');
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs font-semibold text-emerald-200"
          >
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button
            onClick={() => setControlRoomOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Control Room
          </button>
        </div>
      </div>

      {toast && (
        <div className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border ${toast.kind === 'ok' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.msg}
        </div>
      )}

      {/* Global Filters Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/70 border border-slate-800 rounded-xl p-3 text-xs">
        <select aria-label="Financial Year Filter" value={filters.financialYear} onChange={(e) => setFilters((f) => ({ ...f, financialYear: e.target.value as MisGlobalFilters['financialYear'] }))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
          <option>FY 2026-27</option><option>FY 2025-26</option><option>All FY</option>
        </select>
        <select aria-label="Date Range Filter" value={filters.dateRange} onChange={(e) => setFilters((f) => ({ ...f, dateRange: e.target.value as MisGlobalFilters['dateRange'] }))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
          <option>Last 7 Days</option><option>Last 30 Days</option><option>Quarter to Date</option><option>Year to Date</option>
        </select>
        <select aria-label="Zone Filter" disabled={!!scopedZoneId} value={effectiveFilters.zoneId} onChange={(e) => setFilters((f) => ({ ...f, zoneId: e.target.value, districtId: 'ALL' }))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 disabled:opacity-60">
          <option value="ALL">All 4 Zones</option>
          {ZONE_ROLLUPS.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        <select aria-label="District Filter" value={filters.districtId} onChange={(e) => setFilters((f) => ({ ...f, districtId: e.target.value }))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
          <option value="ALL">All Districts</option>
          {DISTRICT_ROLLUPS.filter((d) => effectiveFilters.zoneId === 'ALL' || d.zoneId === effectiveFilters.zoneId).map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select aria-label="Project Status Filter" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
          <option value="ALL">All Project Statuses</option>
          {ALL_SITE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
        {view.startsWith('fc-') && (
          <select
            aria-label="Forecast Project Filter"
            value={forecastProjectFilter}
            onChange={(e) => setForecastProjectFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-emerald-200"
          >
            <option value="ALL">All Projects</option>
            {FORECAST_PROJECTS_CATALOG.map((p) => (
              <option key={p.code} value={p.code}>{p.name}</option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            setFilters({ financialYear: 'FY 2026-27', dateRange: 'Last 30 Days', zoneId: 'ALL', districtId: 'ALL', schoolCode: 'ALL', status: 'ALL' });
            setForecastProjectFilter('ALL');
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold ml-auto"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Quick Sub-Tab Bar */}
      <div className="flex flex-wrap gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-2">
        {QUICK_TABS.filter((t) => canViewFinancials(state.role) || (t.id !== 'fin-expenses' && t.id !== 'fin-billing')).map((t) => {
          const isActive = t.id === 'fc-dashboard' ? view.startsWith('fc-') : view === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setView(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                isActive ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {view.startsWith('fc-') && (
        <div className="flex flex-wrap gap-1.5 bg-slate-900/70 border border-emerald-500/25 rounded-xl px-3 py-2">
          {([
            { id: 'fc-dashboard', label: 'Forecast Dashboard' },
            { id: 'fc-all', label: 'All Forecasts' },
            { id: 'fc-create', label: 'Create Forecast' },
            { id: 'fc-geo-state', label: 'Geo Forecasting' },
            { id: 'fc-cmp-forecast', label: 'Baseline vs Forecast' },
            { id: 'fc-cmp-gantt', label: 'Deviation Gantt' },
            { id: 'fc-risk-overview', label: 'Delay & Risk Analysis' },
            { id: 'fc-rep-forecast', label: 'Forecast Reports' },
            { id: 'fc-rep-accuracy', label: 'Accuracy History' },
          ] as { id: ExecMisSectionView; label: string }[]).map((sub) => (
            <button
              key={sub.id}
              onClick={() => setView(sub.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                view === sub.id
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}

      {/* View Router */}
      {(view === 'exec-state' || view === 'exec-central' || view === 'exec-zone' || view === 'exec-district' || view === 'exec-school') && (
        <ExecOverviewView
          state={state}
          view={view}
          filters={effectiveFilters}
          zones={filteredZones}
          districts={filteredDistricts}
          schools={filteredSchools}
          onFilterChange={(p) => setFilters((f) => ({ ...f, ...p }))}
          onNavigate={setView}
          onToggleKpi={handleToggleKpi}
        />
      )}

      {view.startsWith('perf-') && (
        <ExecProgressView
          view={view as Parameters<typeof ExecProgressView>[0]['view']}
          zones={filteredZones}
          schools={filteredSchools}
        />
      )}

      {(view.startsWith('solar-') || view.startsWith('fin-')) && (
        <ExecSolarFinanceView
          role={state.role}
          view={view as Parameters<typeof ExecSolarFinanceView>[0]['view']}
          zones={filteredZones}
        />
      )}

      {view.startsWith('gis-') && (
        <ExecGisMapPanel
          schools={filteredSchools}
          zones={filteredZones}
          mode={view === 'gis-schools' ? 'schools' : view === 'gis-status' ? 'status' : 'projects'}
        />
      )}

      {(view.startsWith('rep-') || view.startsWith('alert-')) && (
        <ExecReportsAlertsView
          state={state}
          view={view as Parameters<typeof ExecReportsAlertsView>[0]['view']}
          actorName={actorName}
          onSaveTemplate={handleSaveTemplate}
          onRecordExport={handleRecordExport}
          onAckAlert={handleAckAlert}
          onNotify={notify}
        />
      )}

      {(view === 'fc-dashboard' || view.startsWith('fc-geo-')) && (
        <ForecastDashboardAndGeoView
          view={view as Parameters<typeof ForecastDashboardAndGeoView>[0]['view']}
          forecasts={filteredForecasts}
          onFilterChange={(p) => setFilters((f) => ({ ...f, ...p }))}
          onNavigate={setView}
          onInspectForecast={handleInspectForecast}
        />
      )}

      {(view === 'fc-all' || view === 'fc-create' || view === 'fc-drafts' || view === 'fc-submitted' || view === 'fc-approved' || view === 'fc-history') && (
        <ForecastMgmtAndConfigView
          view={view as Parameters<typeof ForecastMgmtAndConfigView>[0]['view']}
          forecasts={filteredForecasts}
          revisions={forecastRevisions}
          selectedForecastId={selectedForecastId}
          role={state.role}
          actorName={actorName}
          onSelectForecast={setSelectedForecastId}
          onSaveForecast={handleSaveForecast}
          onWorkflowAction={handleForecastWorkflow}
          onNavigate={setView}
          onNotify={notify}
        />
      )}

      {(view.startsWith('fc-cmp-') || view.startsWith('fc-risk-')) && (
        <ForecastScheduleAndRiskView
          view={view as Parameters<typeof ForecastScheduleAndRiskView>[0]['view']}
          forecasts={filteredForecasts}
          onInspectForecast={handleInspectForecast}
        />
      )}

      {view.startsWith('fc-rep-') && (
        <ForecastReportsView
          view={view as Parameters<typeof ForecastReportsView>[0]['view']}
          forecasts={filteredForecasts}
          state={state}
          onRecordExport={handleRecordExport}
          onNotify={notify}
        />
      )}

      {view === 'adv-solar-energy' && (
        <AdvSolarEnergyView
          zones={filteredZones}
          districts={filteredDistricts}
          schools={filteredSchools}
          config={tariffConfig}
          actorName={actorName}
          onUpdateConfig={(next) => {
            setTariffConfig(next);
            setState((prev) => ({
              ...prev,
              auditTrail: [
                {
                  id: `au-${Date.now()}`,
                  time: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  actor: actorName,
                  action: `Updated Tariff ₹${next.tariffPerKwhInr}/kWh & Emission Factor ${next.emissionFactorKgPerKwh} kg CO2/kWh`,
                },
                ...prev.auditTrail,
              ],
            }));
          }}
          onRecordExport={handleRecordExport}
          onNotify={notify}
        />
      )}

      {(view === 'adv-iot-analytics' || view === 'adv-maint-analytics') && (
        <AdvIotAndMaintView
          mode={view === 'adv-iot-analytics' ? 'iot' : 'maint'}
          role={state.role}
          zones={filteredZones}
          visibleWidgets={iotWidgets}
          onToggleWidget={handleToggleIotWidget}
          onRecordExport={handleRecordExport}
          onNotify={notify}
        />
      )}

      {view === 'adv-commercial' && (
        <AdvCommercialView
          role={state.role}
          zones={filteredZones}
          onRecordExport={handleRecordExport}
          onNotify={notify}
        />
      )}
    </div>
  );
};
