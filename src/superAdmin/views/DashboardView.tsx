import React from 'react';
import {
  Users,
  UserCheck,
  UserX,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  Building2,
  Activity,
  Lock,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { SuperAdminSection, SuperAdminState } from '../types';
import { RESTRICTED_SUPER_ADMIN_ACTIONS, computeUserStats } from '../security';
import { LANG_LABELS } from '../seedData';

interface Props {
  state: SuperAdminState;
  schoolCount?: number;
  onNavigate: (section: SuperAdminSection) => void;
}

export const DashboardView: React.FC<Props> = ({ state, schoolCount, onNavigate }) => {
  const stats = computeUserStats(state.users);
  const t = LANG_LABELS[state.config.language];
  const pendingReqCount = state.accessRequests.filter((r) => r.status === 'pending').length;

  const roleDist = state.roles.map((r) => ({
    name: r.name,
    code: r.code,
    count: state.users.filter((u) => u.roleId === r.id).length,
  }));

  const healthyIntegrations = state.integrations.filter((i) => i.status === 'healthy').length;
  const failedLogins = state.loginLogs.filter((l) => l.status === 'failed').length;
  const activeSessions = state.loginLogs.filter((l) => l.status === 'active_session').length;

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <button
          onClick={() => onNavigate('users-all')}
          className="text-left p-4 rounded-[22px] lg-glass hover:border-[#f3cd82]/45 transition-all"
        >
          <div className="flex items-center justify-between text-[11px] text-[#cdc3b6] font-semibold uppercase tracking-wider">
            <span>{t.totalUsers}</span>
            <Users className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{stats.total}</div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">{stats.pending} pending access</div>
        </button>

        <button
          onClick={() => onNavigate('users-active')}
          className="text-left p-4 rounded-[22px] lg-glass hover:border-[#8ec6ff]/45 transition-all"
        >
          <div className="flex items-center justify-between text-[11px] text-[#cdc3b6] font-semibold uppercase tracking-wider">
            <span>{t.activeUsers}</span>
            <UserCheck className="w-4 h-4 text-[#8ec6ff]" />
          </div>
          <div className="text-2xl font-bold text-[#8ec6ff] font-mono mt-1">{stats.active}</div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">
            {stats.inactive} inactive • {stats.suspended} suspended
          </div>
        </button>

        <button
          onClick={() => onNavigate('roles-manage')}
          className="text-left p-4 rounded-[22px] lg-glass hover:border-[#f3cd82]/45 transition-all"
        >
          <div className="flex items-center justify-between text-[11px] text-[#cdc3b6] font-semibold uppercase tracking-wider">
            <span>{t.totalRoles}</span>
            <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{state.roles.length}</div>
          <div className="text-[10px] text-[#f6d48f] mt-0.5">Conflict check enforced</div>
        </button>

        <button
          onClick={() => onNavigate('access-pending')}
          className="text-left p-4 rounded-[22px] lg-glass hover:border-[#ff9b82]/45 transition-all"
        >
          <div className="flex items-center justify-between text-[11px] text-[#cdc3b6] font-semibold uppercase tracking-wider">
            <span>{t.pendingRequests}</span>
            <KeyRound className="w-4 h-4 text-[#ff9b82]" />
          </div>
          <div className="text-2xl font-bold text-[#ff9b82] font-mono mt-1">{pendingReqCount}</div>
          <div className="text-[10px] text-[#b9ae9e] mt-0.5">Self-approval blocked</div>
        </button>
      </div>

      {/* Hierarchy counts + Status row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-[22px] lg-glass">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#cdc3b6] uppercase tracking-wider mb-2">
            <span>{t.zonesDistrictsSchools}</span>
            <Building2 className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="flex items-baseline gap-4 font-mono">
            <div>
              <div className="text-xl font-bold text-white">{state.zones.length}</div>
              <div className="text-[10px] text-[#b9ae9e]">Zones</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">{state.districts.length}</div>
              <div className="text-[10px] text-[#b9ae9e]">Districts</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">{(schoolCount ?? state.schools.length).toLocaleString('en-IN')}</div>
              <div className="text-[10px] text-[#b9ae9e]">Schools</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-[22px] lg-glass">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#cdc3b6] uppercase tracking-wider mb-2">
            <span>Login Activity Overview</span>
            <LogIn className="w-4 h-4 text-[#f6d48f]" />
          </div>
          <div className="flex items-baseline gap-5 font-mono">
            <div>
              <div className="text-xl font-bold text-[#8ec6ff]">{activeSessions}</div>
              <div className="text-[10px] text-[#b9ae9e]">Active Sessions</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#ff9b82]">{failedLogins}</div>
              <div className="text-[10px] text-[#b9ae9e]">Failed Attempts</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#ebe5dc]">{state.loginLogs.length}</div>
              <div className="text-[10px] text-[#b9ae9e]">Recent Events</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-[22px] lg-glass">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#cdc3b6] uppercase tracking-wider mb-2">
            <span>{t.systemStatus}</span>
            <Activity className="w-4 h-4 text-[#8ec6ff]" />
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xl font-bold text-[#8ec6ff] font-mono">Operational</div>
              <div className="text-[10px] text-[#b9ae9e]">
                {healthyIntegrations}/{state.integrations.length} integrations healthy • Audit lock ON
              </div>
            </div>
            <button
              onClick={() => onNavigate('monitor-integrations')}
              className="text-[11px] text-[#f6d48f] hover:text-white font-semibold flex items-center gap-1 transition-colors"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Middle grid: User distribution by role & Recent admin activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-[24px] lg-glass space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">User Distribution by Role</h3>
            <span className="text-[10px] font-mono text-[#cdc3b6]">{stats.total} users</span>
          </div>
          <div className="space-y-2.5">
            {roleDist.map((r) => {
              const pct = stats.total > 0 ? Math.round((r.count / stats.total) * 100) : 0;
              return (
                <div key={r.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#ebe5dc] font-medium">{r.name}</span>
                    <span className="font-mono text-[#cdc3b6]">
                      {r.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f3cd82] to-[#c99748]"
                      style={{ width: `${Math.max(pct, r.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-5 rounded-[24px] lg-glass space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Recent Administrative Activities</h3>
            <button
              onClick={() => onNavigate('audit-logs')}
              className="text-[11px] text-[#f6d48f] hover:text-white font-semibold transition-colors"
            >
              Read-only Audit Log
            </button>
          </div>
          <div className="space-y-2">
            {state.auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl lg-tile flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <div className="text-white font-medium">{log.action}</div>
                  <div className="text-[10px] text-[#cdc3b6]">
                    {log.actor} • {log.module}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#b9ae9e] shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Region & District Distribution + Custom Roles / Recent Permission Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-[24px] lg-glass space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">User Distribution by Region & District</h3>
            <span className="text-[10px] font-mono text-[#f6d48f]">
              {state.roles.filter((r) => r.isCustom).length} custom / future role(s)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">By Region / Zone</div>
              {state.zones.map((z) => {
                const count = state.users.filter((u) => u.zoneIds.includes(z.id) || u.zoneIds.includes('ALL')).length;
                return (
                  <div key={z.id} className="flex items-center justify-between p-2.5 rounded-xl lg-tile">
                    <span className="text-[#ebe5dc] truncate">{z.name}</span>
                    <span className="font-mono text-[#f6d48f] font-bold">{count}</span>
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">By District</div>
              {state.districts.map((d) => {
                const count = state.users.filter((u) => u.districtIds.includes(d.id) || u.districtIds.includes('ALL')).length;
                return (
                  <div key={d.id} className="flex items-center justify-between p-2.5 rounded-xl lg-tile">
                    <span className="text-[#ebe5dc] truncate">{d.name}</span>
                    <span className="font-mono text-[#8ec6ff] font-bold">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-[24px] lg-glass space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Recent Permission Changes</h3>
            <button onClick={() => onNavigate('audit-permissions')} className="text-[11px] text-[#f6d48f] hover:text-white font-semibold transition-colors">
              Full History
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {state.auditLogs.filter((l) => l.category === 'permission_change').slice(0, 4).map((l) => (
              <div key={l.id} className="p-3 rounded-2xl lg-tile flex items-start justify-between gap-2">
                <div>
                  <div className="text-white font-medium">{l.action}</div>
                  <div className="text-[10px] text-[#cdc3b6]">{l.actor} • Target: {l.target}</div>
                </div>
                <span className="text-[10px] font-mono text-[#b9ae9e] shrink-0">{l.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inactive/Suspended summary & Explicit Restrictions Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-[24px] lg-glass space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <UserX className="w-4 h-4 text-[#f6d48f]" />
            <span>Account Status Breakdown</span>
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-[#8ec6ff]/10 border border-[#8ec6ff]/25">
              <div className="text-lg font-bold font-mono text-[#8ec6ff]">{stats.active}</div>
              <div className="text-[10px] text-[#dfd7ce]">Active</div>
            </div>
            <div className="p-3 rounded-2xl lg-tile">
              <div className="text-lg font-bold font-mono text-[#e7e0d6]">{stats.inactive}</div>
              <div className="text-[10px] text-[#b9ae9e]">Inactive</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#ff9b82]/10 border border-[#ff9b82]/25">
              <div className="text-lg font-bold font-mono text-[#ff9b82]">{stats.suspended}</div>
              <div className="text-[10px] text-[#dfd7ce]">Suspended</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#f3cd82]/10 border border-[#f3cd82]/25">
              <div className="text-lg font-bold font-mono text-[#f6d48f]">{stats.pending}</div>
              <div className="text-[10px] text-[#dfd7ce]">Pending Access</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 p-5 rounded-[24px] lg-glass border-[#f3cd82]/28 space-y-3">
          <h3 className="text-sm font-bold text-[#f6d48f] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#f6d48f]" />
            <span>{t.restrictionsTitle}</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#ebe5dc]">
            {RESTRICTED_SUPER_ADMIN_ACTIONS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 px-3 py-2 rounded-xl lg-tile"
              >
                <Lock className="w-3 h-3 text-[#f6d48f] shrink-0" />
                <span>Cannot {item.toLowerCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
