import React, { useState } from 'react';
import { UserCircle, ShieldCheck, KeyRound, Bell, CheckCircle2, LogIn } from 'lucide-react';
import { SAUser, SuperAdminState } from '../types';

interface Props {
  state: SuperAdminState;
  currentAdmin: SAUser;
  onUpdateProfile: (updated: SAUser, note: string) => void;
}

export const UserProfileView: React.FC<Props> = ({ state, currentAdmin, onUpdateProfile }) => {
  const emp = (state.employees || []).find((e) => e.linkedUserId === currentAdmin.id || e.empId === currentAdmin.empId);
  const dept = state.departments.find((d) => d.id === currentAdmin.departmentId);
  const desig = state.designations.find((d) => d.id === currentAdmin.designationId);
  const role = state.roles.find((r) => r.id === currentAdmin.roleId);

  const [name, setName] = useState(currentAdmin.name);
  const [phone, setPhone] = useState(currentAdmin.phone);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifInApp, setNotifInApp] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const myLogins = state.loginLogs.filter((l) => l.user.toLowerCase().includes(currentAdmin.name.split(' ')[0].toLowerCase()));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-blue-400" />
          <span>My Profile & Account Preferences</span>
        </h2>
        <p className="text-xs text-slate-400">
          Connected directly to Employee Master ({emp?.empId || currentAdmin.empId}) and User & Access Management ({role?.code}).
        </p>
      </div>

      {toast && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Identity Summary Card */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xl font-extrabold">
              {currentAdmin.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div className="text-base font-bold text-white">{currentAdmin.name}</div>
              <div className="font-mono text-[11px] text-blue-300">{currentAdmin.empId}</div>
              <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase">
                {currentAdmin.status}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <div className="flex justify-between"><span className="text-slate-400">System Role</span><span className="font-semibold text-white">{role?.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Department</span><span className="text-slate-200">{dept?.name || 'Platform IT'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Designation</span><span className="text-slate-200">{desig?.name || 'Super Admin'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Employee Type</span><span className="text-slate-200">{emp?.employeeType || 'Permanent'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Region Scope</span><span className="font-mono text-cyan-300">{currentAdmin.zoneIds.join(', ')}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Last Login</span><span className="font-mono text-slate-300">{currentAdmin.lastLogin}</span></div>
          </div>

          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>Platform Governance access enabled; business approval privileges remain blocked by policy.</span>
          </div>
        </div>

        {/* Editable Forms */}
        <div className="lg:col-span-2 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateProfile({ ...currentAdmin, name: name.trim() || currentAdmin.name, phone: phone.trim() || currentAdmin.phone }, 'Updated personal profile details');
              notify('Profile details updated and logged to audit trail');
            }}
            className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-white">Edit Authorised Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Mobile Number</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Email (Managed by Admin)</label>
                <input disabled value={currentAdmin.email} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Employee ID (Immutable)</label>
                <input disabled value={currentAdmin.empId} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 font-mono" />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">Save Profile Changes</button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newPwd.length < 8) return;
                setOldPwd(''); setNewPwd('');
                notify('Password policy check passed (simulated in UI)');
              }}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs"
            >
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5"><KeyRound className="w-4 h-4 text-amber-400" /> Change Password</h3>
              <input type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} placeholder="Current password" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New password (min 8 chars)" className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white" />
              <button type="submit" className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold">Update Password</button>
            </form>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5"><Bell className="w-4 h-4 text-cyan-400" /> Notification Preferences</h3>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/60 cursor-pointer">
                <span>In-app Security Alerts</span>
                <input type="checkbox" checked={notifInApp} onChange={(e) => setNotifInApp(e.target.checked)} className="accent-blue-600" />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/60 cursor-pointer">
                <span>Email Digest Notifications</span>
                <input type="checkbox" checked={notifEmail} onChange={(e) => setNotifEmail(e.target.checked)} className="accent-blue-600" />
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5"><LogIn className="w-4 h-4 text-emerald-400" /> Recent Login History</h3>
            {myLogins.map((l) => (
              <div key={l.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 text-[11px]">
                <span className="text-slate-200">{l.device} • <span className="font-mono text-slate-400">{l.ip}</span></span>
                <span className="font-mono text-emerald-300">{l.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
