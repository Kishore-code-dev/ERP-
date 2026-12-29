import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Plus,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import type { FieldOfficerAssignment } from './logic';
import {
  PRIVACY_CONFIG_EVENT,
  PrivacyControlConfig,
  loadPrivacyConfig,
  maskPhoneNumber,
} from '../privacy/dataPrivacyPolicy';
import { MediaProofUploader } from '../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../proof/ProofGalleryPanel';
import {
  EXPENSE_POLICY_CAPS_INR,
  evaluateExpenseClaimPolicy,
} from './fleetDispatchLogic';

export interface FieldAttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  gpsLabel: string;
  zone: string;
  hoursWorked: number;
  status: 'Checked In' | 'Completed';
}

export interface FieldExpenseClaim {
  id: string;
  claimRef: string;
  employeeName: string;
  category: 'Fuel' | 'Toll & Parking' | 'Travel' | 'Food' | 'Accommodation';
  tripOrSchool: string;
  amountINR: number;
  date: string;
  receiptRef: string;
  status: 'Submitted' | 'Verified by Fleet Ctrl' | 'Sent to RM-01 Finance';
}

const ATTENDANCE_STORAGE_KEY = 'enil_fleet_attendance_v1';
const EXPENSE_STORAGE_KEY = 'enil_fleet_expenses_v1';

const INITIAL_ATTENDANCE: FieldAttendanceRecord[] = [
  {
    id: 'att-1',
    employeeId: 'EMP-102',
    employeeName: 'Murugan P',
    role: 'Fleet Driver',
    date: '2026-12-29',
    checkInTime: '07:45',
    gpsLabel: '13.0067, 80.2206 (RW-CHN-01 Guindy)',
    zone: 'Chennai & North Zone',
    hoursWorked: 5.5,
    status: 'Checked In',
  },
  {
    id: 'att-2',
    employeeId: 'EMP-201',
    employeeName: 'Karthik Subramanian',
    role: 'Survey Officer',
    date: '2026-12-29',
    checkInTime: '08:15',
    checkOutTime: '16:45',
    gpsLabel: '13.0213, 80.2231 (GHSS Saidapet)',
    zone: 'Chennai & North Zone',
    hoursWorked: 8.5,
    status: 'Completed',
  },
  {
    id: 'att-3',
    employeeId: 'EMP-202',
    employeeName: 'Priya Venkatesan',
    role: 'Field Engineer',
    date: '2026-12-29',
    checkInTime: '08:30',
    gpsLabel: '12.9756, 80.2207 (GHSS Velachery)',
    zone: 'Chennai & North Zone',
    hoursWorked: 4.8,
    status: 'Checked In',
  },
];

const INITIAL_CLAIMS: FieldExpenseClaim[] = [
  {
    id: 'exp-1',
    claimRef: 'CLM-2026-401',
    employeeName: 'Murugan P',
    category: 'Fuel',
    tripOrSchool: 'TRP-2026-0101 (TN-01-BZ-4421)',
    amountINR: 1850,
    date: '2026-12-29',
    receiptRef: 'IOCL-INV-88210',
    status: 'Submitted',
  },
  {
    id: 'exp-2',
    claimRef: 'CLM-2026-402',
    employeeName: 'Velu S',
    category: 'Toll & Parking',
    tripOrSchool: 'TRP-2026-0102 (TN-58-AX-9012)',
    amountINR: 420,
    date: '2026-12-29',
    receiptRef: 'FASTAG-NH44-991',
    status: 'Sent to RM-01 Finance',
  },
];

interface Props {
  roster: FieldOfficerAssignment[];
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export const FieldAttendanceExpensesView: React.FC<Props> = ({ roster, onNotify }) => {
  const [privacyCfg, setPrivacyCfg] = useState<PrivacyControlConfig>(() => loadPrivacyConfig());
  const [attendance, setAttendance] = useState<FieldAttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_ATTENDANCE;
  });

  const [claims, setClaims] = useState<FieldExpenseClaim[]>(() => {
    try {
      const saved = localStorage.getItem(EXPENSE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_CLAIMS;
  });

  const [selectedEmpId, setSelectedEmpId] = useState<string>(roster[0]?.id || '');
  const [checkLocation, setCheckLocation] = useState<string>('13.0067, 80.2206 (RW-CHN-01 Guindy Hub)');

  const [claimEmp, setClaimEmp] = useState<string>(roster[0]?.name || 'Murugan P');
  const [claimCat, setClaimCat] = useState<FieldExpenseClaim['category']>('Fuel');
  const [claimRefTrip, setClaimRefTrip] = useState<string>('TRP-2026-0101');
  const [claimAmount, setClaimAmount] = useState<number>(650);
  const [claimReceipt, setClaimReceipt] = useState<string>('RCPT-2026-009');
  const [uploadedReceiptChecksum, setUploadedReceiptChecksum] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setPrivacyCfg(loadPrivacyConfig());
    window.addEventListener(PRIVACY_CONFIG_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_CONFIG_EVENT, sync);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(attendance));
    } catch {
      // ignore
    }
  }, [attendance]);

  useEffect(() => {
    try {
      localStorage.setItem(EXPENSE_STORAGE_KEY, JSON.stringify(claims));
    } catch {
      // ignore
    }
  }, [claims]);

  const handleGpsCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = roster.find((r) => r.id === selectedEmpId) || roster[0];
    if (!emp) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const nextRec: FieldAttendanceRecord = {
      id: `att-${Date.now()}`,
      employeeId: emp.empId,
      employeeName: emp.name,
      role: emp.role,
      date: new Date().toISOString().slice(0, 10),
      checkInTime: nowTime,
      gpsLabel: checkLocation.trim() || '13.0067, 80.2206 (Field Site)',
      zone: emp.zone,
      hoursWorked: 0.5,
      status: 'Checked In',
    };
    setAttendance((prev) => [nextRec, ...prev]);
    onNotify(`GPS Check-in logged for ${emp.name} (${emp.role}) at ${nowTime}.`);
  };

  const handleCheckOut = (id: string) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setAttendance((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, checkOutTime: nowTime, hoursWorked: Math.max(a.hoursWorked, 8.0), status: 'Completed' }
          : a
      )
    );
    onNotify('GPS Check-out recorded and timesheet hours calculated.');
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const policy = evaluateExpenseClaimPolicy(
      {
        category: claimCat,
        amountINR: claimAmount,
        receiptRef: claimReceipt,
        hasUploadedProof: Boolean(uploadedReceiptChecksum && claimReceipt.trim() === uploadedReceiptChecksum),
      },
      claims
    );
    if (!policy.allowed) {
      onNotify(policy.error || 'Expense claim blocked by policy guard.', 'err');
      return;
    }

    const nextClaim: FieldExpenseClaim = {
      id: `exp-${Date.now()}`,
      claimRef: `CLM-2026-${Math.floor(410 + Math.random() * 580)}`,
      employeeName: claimEmp,
      category: claimCat,
      tripOrSchool: claimRefTrip.trim() || 'General Field Duty',
      amountINR: claimAmount,
      date: new Date().toISOString().slice(0, 10),
      receiptRef: claimReceipt.trim().toUpperCase(),
      status: 'Submitted',
    };
    setClaims((prev) => [nextClaim, ...prev]);
    setUploadedReceiptChecksum(null);
    onNotify(
      policy.warning
        ? `Expense claim ${nextClaim.claimRef} (₹${claimAmount}) logged. ${policy.warning}`
        : `Expense claim ${nextClaim.claimRef} (₹${claimAmount}) logged for RM-01 finance verification.`
    );
  };

  const handleForwardToFinance = (id: string) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'Sent to RM-01 Finance' } : c))
    );
    onNotify('Claim forwarded to Regional Manager (RM-01) for independent finance approval (no self-approval).');
  };

  const totalClaimsINR = claims.reduce((sum, c) => sum + c.amountINR, 0);

  return (
    <div className="space-y-4">
      {/* Privacy Boundary Strip */}
      <div className="px-4 py-2.5 rounded-2xl bg-[#f3cd82]/10 border border-[#f6d48f]/30 text-[11px] text-[#fff1d0] flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#f6d48f] shrink-0" />
          <span>
            <strong>Annexure A Package K &amp; O Privacy Scope:</strong> Fleet &amp; Field Ops records GPS attendance and trip/field expense claims only. Final payout approval routes to Regional Manager (RM-01); primary EPC contract values &amp; staff payroll remain hidden.
          </span>
        </span>
        {privacyCfg.maskPersonalPii && (
          <span className="px-2 py-0.5 rounded-full bg-sky-500/18 text-sky-300 border border-sky-400/35 font-mono text-[10px] shrink-0">
            DPDP PII Masking ON
          </span>
        )}
      </div>

      {/* GPS Attendance & Timesheets (K.07–K.12) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-[24px] lg-glass overflow-hidden">
          <div className="p-4 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#f6d48f]" />
                Field &amp; Driver GPS Attendance Log (K.07–K.11)
              </h2>
              <p className="text-[11px] text-[#cdc3b6]">
                Geo-tagged check-in/out timestamps with automatic shift hour calculation.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#f6d48f]">
              {attendance.filter((a) => a.status === 'Checked In').length} On Duty Now
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="bg-black/25 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/10">
                <tr>
                  <th className="p-3">Employee / Role</th>
                  <th className="p-3">GPS Site Location</th>
                  <th className="p-3">In / Out</th>
                  <th className="p-3">Hours</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {attendance.map((rec) => {
                  const matched = roster.find((r) => r.empId === rec.employeeId);
                  return (
                    <tr key={rec.id} className="hover:bg-white/[0.03]">
                      <td className="p-3">
                        <div className="font-bold text-white">{rec.employeeName}</div>
                        <div className="text-[10px] text-[#cdc3b6]">
                          {rec.employeeId} · {rec.role}
                          {matched ? ` · ${maskPhoneNumber(matched.phone, privacyCfg.maskPersonalPii)}` : ''}
                        </div>
                      </td>
                      <td className="p-3 text-[11px] text-[#ebe5dc]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#f6d48f] shrink-0" />
                          {rec.gpsLabel}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-white">
                        {rec.checkInTime} → {rec.checkOutTime || 'Active'}
                      </td>
                      <td className="p-3 font-mono text-[#f6d48f] font-bold">{rec.hoursWorked.toFixed(1)}h</td>
                      <td className="p-3 text-right">
                        {rec.status === 'Checked In' ? (
                          <button
                            type="button"
                            onClick={() => handleCheckOut(rec.id)}
                            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/18 text-[10px] font-semibold text-white"
                          >
                            Check Out
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/18 text-emerald-300 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Logged
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={handleGpsCheckIn} className="p-4 rounded-[24px] lg-glass space-y-3 text-xs h-fit">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#f6d48f]" />
            Log GPS Field Check-In
          </h3>
          <div className="space-y-1">
            <label htmlFor="att-emp" className="text-[11px] text-[#cdc3b6]">Employee / Driver</label>
            <select
              id="att-emp"
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
            >
              {roster.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.role})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="att-gps" className="text-[11px] text-[#cdc3b6]">GPS Check-In Coordinates / Site</label>
            <input
              id="att-gps"
              value={checkLocation}
              onChange={(e) => setCheckLocation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
            />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-full lg-primary-btn font-bold text-xs">
            Record GPS Attendance Check-In
          </button>
        </form>
      </div>

      {/* Field & Trip Expense Claims (K.17–K.28) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-[24px] lg-glass overflow-hidden">
          <div className="p-4 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#f6d48f]" />
                Driver &amp; Field Expense Claims (K.17–K.28)
              </h2>
              <p className="text-[11px] text-[#cdc3b6]">
                Fuel, toll, parking, travel &amp; food claims verified and routed to Regional Finance (no self-approval).
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#f6d48f]">
              Total: ₹{totalClaimsINR.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="bg-black/25 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/10">
                <tr>
                  <th className="p-3">Claim / Staff</th>
                  <th className="p-3">Category &amp; Trip/School</th>
                  <th className="p-3">Receipt Ref</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3 text-right">Workflow Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {claims.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.03]">
                    <td className="p-3">
                      <div className="font-mono font-bold text-[#f6d48f]">{c.claimRef}</div>
                      <div className="text-[11px] text-white">{c.employeeName} · {c.date}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{c.category}</div>
                      <div className="text-[10px] text-[#cdc3b6]">{c.tripOrSchool}</div>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-[#ebe5dc]">{c.receiptRef}</td>
                    <td className="p-3 font-mono font-bold text-white">₹{c.amountINR.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right">
                      {c.status === 'Submitted' ? (
                        <button
                          type="button"
                          onClick={() => handleForwardToFinance(c.id)}
                          className="px-2.5 py-1 rounded-full lg-primary-btn text-[10px] font-bold"
                        >
                          Route to RM-01
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/18 text-emerald-300 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" /> {c.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={handleSubmitClaim} className="p-4 rounded-[24px] lg-glass space-y-3 text-xs h-fit">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#f6d48f]" />
            Submit Field Expense Claim
          </h3>
          <div className="space-y-1">
            <label htmlFor="exp-emp" className="text-[11px] text-[#cdc3b6]">Staff / Driver</label>
            <input
              id="exp-emp"
              value={claimEmp}
              onChange={(e) => setClaimEmp(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="exp-cat" className="text-[11px] text-[#cdc3b6]">Expense Type</label>
              <select
                id="exp-cat"
                value={claimCat}
                onChange={(e) => setClaimCat(e.target.value as FieldExpenseClaim['category'])}
                className="w-full px-2.5 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
              >
                <option value="Fuel">Fuel</option>
                <option value="Toll & Parking">Toll &amp; Parking</option>
                <option value="Travel">Travel</option>
                <option value="Food">Food</option>
                <option value="Accommodation">Accommodation</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="exp-amt" className="text-[11px] text-[#cdc3b6] flex items-center justify-between">
                <span>Amount (INR)</span>
                <span className="font-mono text-[10px] text-[#f6d48f]">
                  Cap: ₹{EXPENSE_POLICY_CAPS_INR[claimCat].toLocaleString('en-IN')}
                </span>
              </label>
              <input
                id="exp-amt"
                type="number"
                min={1}
                value={claimAmount}
                onChange={(e) => setClaimAmount(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white font-mono"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="exp-trip" className="text-[11px] text-[#cdc3b6]">Trip Ref / School</label>
            <input
              id="exp-trip"
              value={claimRefTrip}
              onChange={(e) => setClaimRefTrip(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="exp-rcpt" className="text-[11px] text-[#cdc3b6]">Receipt / Bill Ref (K.23)</label>
            <input
              id="exp-rcpt"
              value={claimReceipt}
              onChange={(e) => setClaimReceipt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white font-mono"
            />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-full lg-primary-btn font-bold text-xs">
            Submit Claim for Verification
          </button>
        </form>
      </div>

      {/* K.23 Authenticated Expense Receipt & Bill Photo/PDF Upload (Internal Finance Only) */}
      <div className="p-4 rounded-[24px] lg-glass space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-2.5">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#f6d48f]" />
              Expense Bill &amp; Fuel Receipt Proof Upload (K.23 / M.72)
            </h3>
            <p className="text-[11px] text-[#cdc3b6]">
              Attach fuel pump bills, FASTag toll slips, or hotel invoices. Automatically tagged <strong className="text-rose-200">Internal Finance Only</strong> — strictly excluded from Government Authority (GA-01) and School (SM-01) portals.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 text-[10px] font-bold">
            Hidden from Gov (Package O)
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
          <MediaProofUploader
            uploaderBadge="FL-01"
            uploaderName={claimEmp || 'Field Staff'}
            defaultCategory="expense-receipt"
            allowedCategories={['expense-receipt']}
            schoolCode={claimRefTrip || 'EXP-FIELD'}
            schoolName={`${claimCat} Claim — ${claimRefTrip || 'Fleet Ops'}`}
            tripRef={claimRefTrip}
            compact
            onUploaded={(item) => {
              setClaimReceipt(item.checksum);
              setUploadedReceiptChecksum(item.checksum);
              onNotify(
                `Receipt bill (${item.checksum}) uploaded to Internal Finance vault and linked to the claim form.`
              );
            }}
          />

          <ProofGalleryPanel
            roleBadge="FL-01"
            categoryFilter="expense-receipt"
            title="Uploaded Expense Bills & Receipts (Internal Only)"
            emptyMessage="No bill or receipt photos uploaded yet. Attach a fuel/toll receipt on the left to auto-fill its verified reference code."
            allowDelete
            columns={1}
            onSyncComplete={(n) => onNotify(`Synced ${n} offline expense receipt(s).`)}
          />
        </div>
      </div>
    </div>
  );
};
