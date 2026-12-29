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
    <div className="space-y-5">
      {/* Top KPI Spatial Glass Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <button
          onClick={() => onNavigate('users-all')}
          className="text-left p-5 rounded-[26px] lg-glass hover:border-white/45 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-white/80 font-medium">
            <span>{t.totalUsers}</span>
            <Users className="w-4 h-4 text-[#dcebf7]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1.5">{stats.total}</div>
          <div className="text-[11px] text-white/72 mt-1">{stats.pending} pending access</div>
        </button>

        <button
          onClick={() => onNavigate('users-active')}
          className="text-left p-5 rounded-[26px] lg-glass hover:border-white/45 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-white/80 font-medium">
            <span>{t.activeUsers}</span>
            <UserCheck className="w-4 h-4 text-[#fff1d0]" />
          </div>
          <div className="text-2xl font-bold text-[#fff1d0] font-mono tabular-nums mt-1.5">{stats.active}</div>
          <div className="text-[11px] text-white/72 mt-1">
            {stats.inactive} inactive · {stats.suspended} suspended
          </div>
        </button>

        <button
          onClick={() => onNavigate('roles-manage')}
          className="text-left p-5 rounded-[26px] lg-glass hover:border-white/45 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-white/80 font-medium">
            <span>{t.totalRoles}</span>
            <ShieldCheck className="w-4 h-4 text-[#dcebf7]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1.5">{state.roles.length}</div>
          <div className="text-[11px] text-[#c3ddf2] mt-1">Conflict check enforced</div>
        </button>

        <button
          onClick={() => onNavigate('access-pending')}
          className="text-left p-5 rounded-[26px] lg-glass hover:border-white/45 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-white/80 font-medium">
            <span>{t.pendingRequests}</span>
            <KeyRound className="w-4 h-4 text-[#f09067]" />
          </div>
          <div className="text-2xl font-bold text-[#f6c4ae] font-mono tabular-nums mt-1.5">{pendingReqCount}</div>
          <div className="text-[11px] text-white/72 mt-1">Self-approval blocked</div>
        </button>
      </div>

      {/* Hierarchy counts + Status row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-5 rounded-[26px] lg-glass">
          <div className="flex items-center justify-between text-xs font-medium text-white/80 mb-2.5">
            <span>{t.zonesDistrictsSchools}</span>
            <Building2 className="w-4 h-4 text-[#dcebf7]" />
          </div>
          <div className="flex items-baseline gap-5 font-mono tabular-nums">
            <div>
              <div className="text-xl font-bold text-white">{state.zones.length}</div>
              <div className="text-[11px] font-sans text-white/72">Zones</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">{state.districts.length}</div>
              <div className="text-[11px] font-sans text-white/72">Districts</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#fff1d0]">{(schoolCount ?? state.schools.length).toLocaleString('en-IN')}</div>
              <div className="text-[11px] font-sans text-white/72">Schools</div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-[26px] lg-glass">
          <div className="flex items-center justify-between text-xs font-medium text-white/80 mb-2.5">
            <span>Login Activity Overview</span>
            <LogIn className="w-4 h-4 text-[#fff1d0]" />
          </div>
          <div className="flex items-baseline gap-5 font-mono tabular-nums">
            <div>
              <div className="text-xl font-bold text-[#fff1d0]">{activeSessions}</div>
              <div className="text-[11px] font-sans text-white/72">Active Sessions</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#f6c4ae]">{failedLogins}</div>
              <div className="text-[11px] font-sans text-white/72">Failed Attempts</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">{state.loginLogs.length}</div>
              <div className="text-[11px] font-sans text-white/72">Recent Events</div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-[26px] lg-glass">
          <div className="flex items-center justify-between text-xs font-medium text-white/80 mb-2.5">
            <span>{t.systemStatus}</span>
            <Activity className="w-4 h-4 text-[#fff1d0]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="text-xl font-bold text-white font-mono">Operational</div>
              <div className="text-[11px] text-white/74 mt-0.5">
                {healthyIntegrations}/{state.integrations.length} integrations healthy · Audit lock ON
              </div>
            </div>
            <button
              onClick={() => onNavigate('monitor-integrations')}
              className="text-xs text-[#fff1d0] hover:text-white font-semibold flex items-center gap-1 shrink-0"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Middle grid: User distribution by role & Recent admin activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-[28px] lg-glass space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white">User Distribution by Role</h3>
            <span className="text-xs font-mono text-white/75 tabular-nums">{stats.total} users</span>
          </div>
          <div className="space-y-2.5 p-3.5 rounded-[20px] lg-tile">
            {roleDist.map((r, idx) => {
              const pct = stats.total > 0 ? Math.round((r.count / stats.total) * 100) : 0;
              return (
                <div key={r.code} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/95 font-medium">{r.name}</span>
                    <span className="font-mono text-white/75 tabular-nums">
                      {r.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-black/45 border border-white/12 p-[1px] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx % 2 === 0
                          ? 'bg-gradient-to-r from-[#f6d48f] via-[#fff1d0] to-[#ffffff]'
                          : 'bg-gradient-to-r from-[#72a1c7] via-[#c3ddf2] to-[#ffffff]'
                      }`}
                      style={{ width: `${Math.max(pct, r.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-5 rounded-[28px] lg-glass space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white">Recent Administrative Activities</h3>
            <button
              onClick={() => onNavigate('audit-logs')}
              className="text-xs text-[#fff1d0] hover:text-white font-semibold"
            >
              Read-only Audit Log
            </button>
          </div>
          <div className="space-y-2">
            {state.auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-[18px] lg-tile flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="text-white font-medium">{log.action}</div>
                  <div className="text-[11px] text-white/72 mt-0.5">
                    {log.actor} · {log.module}
                  </div>
                </div>
                <span className="text-[10.5px] font-mono text-white/70 shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Region & District Distribution + Custom Roles / Recent Permission Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-[28px] lg-glass space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white">User Distribution by Region &amp; District</h3>
            <span className="text-xs font-mono text-[#c3ddf2]">
              {state.roles.filter((r) => r.isCustom).length} custom role(s)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-white/75">By Region / Zone</div>
              {state.zones.map((z) => {
                const count = state.users.filter((u) => u.zoneIds.includes(z.id) || u.zoneIds.includes('ALL')).length;
                return (
                  <div key={z.id} className="flex items-center justify-between px-3 py-2 rounded-[14px] lg-tile">
                    <span className="text-white/95 truncate">{z.name}</span>
                    <span className="font-mono text-[#fff1d0] font-bold tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-white/75">By District</div>
              {state.districts.map((d) => {
                const count = state.users.filter((u) => u.districtIds.includes(d.id) || u.districtIds.includes('ALL')).length;
                return (
                  <div key={d.id} className="flex items-center justify-between px-3 py-2 rounded-[14px] lg-tile">
                    <span className="text-white/95 truncate">{d.name}</span>
                    <span className="font-mono text-[#c3ddf2] font-bold tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-[28px] lg-glass space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white">Recent Permission Changes</h3>
            <button onClick={() => onNavigate('audit-permissions')} className="text-xs text-[#fff1d0] hover:text-white font-semibold">
              Full History
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {state.auditLogs.filter((l) => l.category === 'permission_change').slice(0, 4).map((l) => (
              <div key={l.id} className="p-3 rounded-[18px] lg-tile flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-white font-medium">{l.action}</div>
                  <div className="text-[11px] text-white/72 mt-0.5">{l.actor} · Target: {l.target}</div>
                </div>
                <span className="text-[10.5px] font-mono text-white/70 shrink-0">{l.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inactive/Suspended summary & Explicit Restrictions Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-[28px] lg-glass space-y-3.5">
          <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
            <UserX className="w-4 h-4 text-[#fff1d0]" />
            <span>Account Status Breakdown</span>
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-[18px] lg-tile border-[#f6d48f]/28">
              <div className="text-lg font-bold font-mono text-[#fff1d0] tabular-nums">{stats.active}</div>
              <div className="text-[11px] text-white/80">Active</div>
            </div>
            <div className="p-3 rounded-[18px] lg-tile">
              <div className="text-lg font-bold font-mono text-white tabular-nums">{stats.inactive}</div>
              <div className="text-[11px] text-white/75">Inactive</div>
            </div>
            <div className="p-3 rounded-[18px] lg-tile border-[#f09067]/30">
              <div className="text-lg font-bold font-mono text-[#f6c4ae] tabular-nums">{stats.suspended}</div>
              <div className="text-[11px] text-white/80">Suspended</div>
            </div>
            <div className="p-3 rounded-[18px] lg-tile border-[#c3ddf2]/28">
              <div className="text-lg font-bold font-mono text-[#dcebf7] tabular-nums">{stats.pending}</div>
              <div className="text-[11px] text-white/80">Pending Access</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 p-5 rounded-[28px] lg-glass space-y-3.5">
          <h3 className="font-display text-sm font-bold text-[#fff1d0] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#f09067]" />
            <span>{t.restrictionsTitle}</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/90">
            {RESTRICTED_SUPER_ADMIN_ACTIONS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[14px] lg-tile"
              >
                <Lock className="w-3.5 h-3.5 text-[#fff1d0] shrink-0" />
                <span>Cannot {item.toLowerCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
