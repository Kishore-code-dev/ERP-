import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  LogOut,
  MapPin,
  Navigation,
  Plus,
  Route,
  ShieldCheck,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { ModuleScrollStrip } from '../components/ModuleScrollStrip';
import {
  DispatchPriority,
  DriverRecord,
  LogisticsMgmtState,
  LogisticsTrip,
  VehicleRecord,
} from '../logisticsMgmt/types';
import {
  detectTripResourceConflict,
  exportLogisticsCsv,
  loadLogisticsState,
  saveLogisticsState,
  validateVehicleCapacity,
} from '../logisticsMgmt/logic';
import {
  FieldOfficerAssignment,
  SOLAR_SCHOOL_CATALOG,
  WAREHOUSE_HUBS,
  assignOfficerToSchool,
  isComplianceExpiringSoon,
  loadFieldRoster,
  saveFieldRoster,
  validateNewDriver,
  validateNewVehicle,
} from './logic';
import {
  calculateEstimatedSolarPayloadKg,
  optimizeStopSequence,
  recommendOptimalDispatch,
  validateFleetDispatchCompliance,
} from './fleetDispatchLogic';
import { LiveGoogleFleetMap } from './LiveGoogleFleetMap';
import { FieldAttendanceExpensesView } from './FieldAttendanceExpensesView';
import { MultiAreaSurveyPlanner } from './MultiAreaSurveyPlanner';
import { validateSurveyEmployeeAssignment } from './surveyDeploymentLogic';
import {
  PRIVACY_CONFIG_EVENT,
  PrivacyControlConfig,
  loadPrivacyConfig,
  maskLicenseNumber,
  maskPhoneNumber,
} from '../privacy/dataPrivacyPolicy';
import { MediaProofUploader } from '../proof/MediaProofUploader';
import { ProofGalleryPanel } from '../proof/ProofGalleryPanel';

type FleetTab = 'live-map' | 'drivers' | 'vehicles' | 'dispatch' | 'employees' | 'attendance';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

export const FleetRoutePortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<LogisticsMgmtState>(() => loadLogisticsState());
  const [roster, setRoster] = useState<FieldOfficerAssignment[]>(() => loadFieldRoster());
  const [privacyCfg, setPrivacyCfg] = useState<PrivacyControlConfig>(() => loadPrivacyConfig());
  const [tab, setTab] = useState<FleetTab>('live-map');
  const [selectedTripId, setSelectedTripId] = useState<string>(() => loadLogisticsState().trips[0]?.id || '');
  const [selectedEpodStopId, setSelectedEpodStopId] = useState<string>('');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  // Driver form
  const [drvName, setDrvName] = useState('');
  const [drvPhone, setDrvPhone] = useState('');
  const [drvLic, setDrvLic] = useState('');
  const [drvLicExp, setDrvLicExp] = useState('2028-12-31');

  // Vehicle form
  const [vehReg, setVehReg] = useState('');
  const [vehType, setVehType] = useState('14ft Closed Container');
  const [vehModel, setVehModel] = useState('Tata LPT 912');
  const [vehLoad, setVehLoad] = useState(5000);
  const [vehInsExp, setVehInsExp] = useState('2028-06-30');
  const [vehPermitExp, setVehPermitExp] = useState('2028-12-31');

  // Trip dispatch builder
  const [dispWh, setDispWh] = useState('RW-CHN-01');
  const [dispVeh, setDispVeh] = useState(() => state.vehicles.find((v) => v.status === 'Available')?.id || state.vehicles[0]?.id || '');
  const [dispDrv, setDispDrv] = useState(() => state.drivers.find((d) => d.status === 'Available')?.id || state.drivers[0]?.id || '');
  const [dispWeight, setDispWeight] = useState(2600);
  const [dispPrio, setDispPrio] = useState<DispatchPriority>('High');
  const [dispSchoolCodes, setDispSchoolCodes] = useState<string[]>(['SCH-CHN-001', 'SCH-CHN-009', 'SCH-CHN-004']);

  // Employee & Officer assignment form
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState<FieldOfficerAssignment['role']>('Survey Officer');
  const [empPhone, setEmpPhone] = useState('');
  const [empZone, setEmpZone] = useState('Chennai & North Zone');
  const [empDistrict, setEmpDistrict] = useState('Chennai');
  const [assignSchoolPick, setAssignSchoolPick] = useState<Record<string, string>>({});

  useEffect(() => {
    saveLogisticsState(state);
  }, [state]);

  useEffect(() => {
    saveFieldRoster(roster);
  }, [roster]);

  useEffect(() => {
    const sync = () => setPrivacyCfg(loadPrivacyConfig());
    window.addEventListener(PRIVACY_CONFIG_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_CONFIG_EVENT, sync);
  }, []);

  const notify = (msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, msg });
    window.setTimeout(() => setToast(null), 3800);
  };

  const activeTrip = useMemo(
    () => state.trips.find((t) => t.id === selectedTripId) || state.trips[0],
    [state.trips, selectedTripId]
  );

  const activeVehicle = useMemo(
    () => state.vehicles.find((v) => v.id === activeTrip?.vehicleId),
    [state.vehicles, activeTrip]
  );

  const activeDriver = useMemo(
    () => state.drivers.find((d) => d.id === activeTrip?.driverId),
    [state.drivers, activeTrip]
  );

  const complianceAlertCount = useMemo(() => {
    let count = 0;
    for (const d of state.drivers) {
      const c = isComplianceExpiringSoon(d.licenceValidTill);
      if (c.expired || c.expiringSoon) count += 1;
    }
    for (const v of state.vehicles) {
      const c = isComplianceExpiringSoon(v.insuranceValidTill);
      if (c.expired || c.expiringSoon) count += 1;
    }
    return count;
  }, [state.drivers, state.vehicles]);

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateNewDriver(
      { name: drvName, phone: drvPhone, licenceNo: drvLic, licenceValidTill: drvLicExp },
      state.drivers
    );
    if (!check.valid) return notify(check.error || 'Invalid driver details.', 'err');

    const newDrv: DriverRecord = {
      id: `drv-${Date.now()}`,
      empId: `DRV-${101 + state.drivers.length}`,
      name: drvName.trim(),
      phone: drvPhone.trim(),
      licenceNo: drvLic.trim().toUpperCase(),
      licenceValidTill: drvLicExp,
      transporterId: state.transporters[0]?.id || 'trp-1',
      status: 'Available',
      tripsCompleted: 0,
    };
    setState((prev) => ({
      ...prev,
      drivers: [newDrv, ...prev.drivers],
      auditLog: [
        {
          id: `laud-${Date.now()}`,
          ts: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: 'Fleet & Route Controller',
          action: 'Registered Driver',
          target: `${newDrv.name} (${newDrv.empId})`,
        },
        ...prev.auditLog,
      ],
    }));
    setDrvName('');
    setDrvPhone('');
    setDrvLic('');
    notify(`Driver ${newDrv.name} (${newDrv.empId}) registered successfully.`);
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateNewVehicle(
      { regNo: vehReg, type: vehType, makeModel: vehModel, maxLoadKg: vehLoad, insuranceValidTill: vehInsExp },
      state.vehicles
    );
    if (!check.valid) return notify(check.error || 'Invalid vehicle details.', 'err');

    const cleanReg = vehReg.trim().toUpperCase();
    const newVeh: VehicleRecord = {
      id: `veh-${Date.now()}`,
      regNo: cleanReg,
      type: vehType.trim(),
      makeModel: vehModel.trim(),
      transporterId: state.transporters[0]?.id || 'trp-1',
      maxLoadKg: Number(vehLoad),
      rcValidTill: '2030-12-31',
      insuranceValidTill: vehInsExp,
      permitValidTill: vehPermitExp,
      status: 'Available',
      gpsDeviceId: `GPS-IND-${cleanReg.slice(-4)}`,
      gpsStatus: 'Simulated Online',
      lastPing: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setState((prev) => ({
      ...prev,
      vehicles: [newVeh, ...prev.vehicles],
      auditLog: [
        {
          id: `laud-${Date.now()}`,
          ts: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: 'Fleet & Route Controller',
          action: 'Registered Vehicle',
          target: `${newVeh.regNo} (${newVeh.maxLoadKg} kg)`,
        },
        ...prev.auditLog,
      ],
    }));
    setVehReg('');
    notify(`Vehicle ${newVeh.regNo} added to fleet registry.`);
  };

  const handleCreateOptimizedTrip = (e: React.FormEvent) => {
    e.preventDefault();
    const vehicle = state.vehicles.find((v) => v.id === dispVeh);
    const driver = state.drivers.find((d) => d.id === dispDrv);
    if (!vehicle || !driver) return notify('Select both a vehicle and a driver.', 'err');
    if (dispSchoolCodes.length === 0) return notify('Select at least one school delivery stop.', 'err');

    const compliance = validateFleetDispatchCompliance(vehicle, driver, dispWeight, state.trips);
    if (!compliance.allowed) {
      return notify(compliance.blockers[0] || 'Dispatch blocked by fleet compliance guard.', 'err');
    }

    const chosenSchools = SOLAR_SCHOOL_CATALOG.filter((s) => dispSchoolCodes.includes(s.schoolCode));
    const originHub = WAREHOUSE_HUBS[dispWh] || Object.values(WAREHOUSE_HUBS)[0];
    const optimized = optimizeStopSequence(originHub, chosenSchools, dispWeight);

    const newTrip: LogisticsTrip = {
      id: `trp-${Date.now()}`,
      tripRef: `TRP-2026-0${103 + state.trips.length}`,
      warehouseCode: dispWh,
      issueRef: `MIR-2026-0${90 + state.trips.length}`,
      challanNo: `DC-${Date.now().toString().slice(-4)}`,
      priority: dispPrio,
      transporterId: vehicle.transporterId,
      vehicleId: vehicle.id,
      driverId: driver.id,
      shipmentWeightKg: dispWeight,
      plannedStart: '2026-12-30 08:00',
      plannedEnd: '2026-12-30 16:30',
      distanceKm: Math.round(optimized.estimatedRoadKm),
      status: 'In Transit',
      createdBy: 'Fleet & Route Controller',
      approvedBy: 'Logistics Manager',
      loadingChecked: true,
      unloadingChecked: false,
      stops: optimized.orderedStops.map((s, idx) => ({
        id: `stp-${Date.now()}-${idx}`,
        schoolCode: s.schoolCode,
        schoolName: s.schoolName,
        zone: s.zone,
        district: s.district,
        lat: s.lat,
        lng: s.lng,
        plannedQty: s.defaultQty,
        deliveredQty: 0,
        uom: 'NOS',
        eta: `2026-12-30 ${String(9 + idx * 2).padStart(2, '0')}:30`,
        status: 'Pending',
        gpsVerified: false,
        ePodSigned: false,
      })),
    };

    setState((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      vehicles: prev.vehicles.map((v) => (v.id === vehicle.id ? { ...v, status: 'Assigned' } : v)),
      drivers: prev.drivers.map((d) => (d.id === driver.id ? { ...d, status: 'On Trip' } : d)),
    }));
    setSelectedTripId(newTrip.id);
    setTab('live-map');
    notify(
      `Dispatched ${newTrip.tripRef} (${optimized.estimatedRoadKm} km · Est. ₹${optimized.fuelCostInr} fuel) across ${optimized.orderedStops.length} optimized school stop(s).`
    );
  };

  const handleAutoSuggestDispatch = () => {
    const chosenSchools = SOLAR_SCHOOL_CATALOG.filter((s) => dispSchoolCodes.includes(s.schoolCode));
    if (chosenSchools.length === 0) {
      return notify('Select at least one school stop first so the optimizer can recommend a hub and truck.', 'err');
    }
    const rec = recommendOptimalDispatch(chosenSchools, state.vehicles, state.drivers, state.trips);
    setDispWh(rec.warehouseHub.code);
    setDispWeight(rec.estimatedPayloadKg);
    if (rec.recommendedVehicle) setDispVeh(rec.recommendedVehicle.id);
    if (rec.recommendedDriver) setDispDrv(rec.recommendedDriver.id);
    if (rec.warnings.length > 0) {
      notify(`Hub ${rec.warehouseHub.code} & ${rec.estimatedPayloadKg} kg payload calculated. ${rec.warnings[0]}`, 'err');
    } else {
      notify(
        `Optimal dispatch suggested: ${rec.warehouseHub.code} · ${rec.recommendedVehicle?.regNo} · ${rec.recommendedDriver?.name} · ${rec.routePlan.estimatedRoadKm} km (${rec.routePlan.estimatedDriveMinutes} min).`
      );
    }
  };

  const handleAddFieldEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empPhone.trim()) {
      return notify('Enter officer full name and contact phone number.', 'err');
    }
    const nextItem: FieldOfficerAssignment = {
      id: `fo-${Date.now()}`,
      empId: `ENIL-${String(70 + roster.length).padStart(3, '0')}`,
      name: empName.trim(),
      role: empRole,
      phone: empPhone.trim(),
      zone: empZone,
      district: empDistrict,
      assignedSchools: [],
      status: 'Active',
      lastUpdated: '2026-12-29',
    };
    setRoster((prev) => [nextItem, ...prev]);
    setEmpName('');
    setEmpPhone('');
    notify(`Added ${nextItem.name} (${nextItem.role}) to the field officer roster.`);
  };

  const navItems: { id: FleetTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'live-map', label: '1. Live Map & Best Routes', icon: <Navigation className="w-3.5 h-3.5" /> },
    { id: 'drivers', label: '2. Driver Management', icon: <Users className="w-3.5 h-3.5" />, badge: state.drivers.length },
    { id: 'vehicles', label: '3. Vehicle Fleet Registry', icon: <Truck className="w-3.5 h-3.5" />, badge: state.vehicles.length },
    { id: 'dispatch', label: '4. Multi-Stop Dispatch', icon: <Route className="w-3.5 h-3.5" />, badge: state.trips.length },
    { id: 'employees', label: '5. Employees & Officers', icon: <UserCheck className="w-3.5 h-3.5" />, badge: roster.length },
    { id: 'attendance', label: '6. Attendance & Claims', icon: <Clock className="w-3.5 h-3.5" /> },
  ];

  const totalPayloadTonnes = (state.vehicles.reduce((sum, v) => sum + v.maxLoadKg, 0) / 1000).toFixed(1);

  return (
    <div className="space-y-4">
      {/* Top Portal Banner */}
      <div className="rounded-[24px] lg-glass px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full lg-tool text-xs font-medium text-white shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Hub</span>
          </button>
          <div className="w-9 h-9 rounded-2xl bg-[#f6d48f]/15 border border-[#f6d48f]/35 text-[#f6d48f] flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white truncate">
                Fleet, Drivers &amp; Route Command
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f6d48f]/18 text-[#fff1d0] border border-[#f6d48f]/35">
                FL-01
              </span>
            </div>
            <div className="text-[11px] text-[#cdc3b6] truncate">
              Live Google Maps Vehicle Tracking · Optimal School Routes · Driver, Vehicle &amp; Officer Dispatch
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-[11px] text-[#efe8de]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#f6d48f]" />
            <span>{complianceAlertCount} Renewal Alert{complianceAlertCount === 1 ? '' : 's'}</span>
          </span>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full lg-tool text-xs font-medium text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Responsive Mobile/Tablet Horizontal Scroll Strip */}
      <div className="lg:hidden lg-sidebar rounded-[22px] p-3">
        <div className="px-2.5 py-1.5 mb-2 border-b border-white/14 flex items-center justify-between gap-2">
          <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">FLEET &amp; ROUTE COMMAND</div>
          <div className="text-[10px] text-[#cdc3b6]">
            {state.vehicles.length} Vehicles · {state.drivers.length} Drivers
          </div>
        </div>
        <ModuleScrollStrip
          ariaLabel="Fleet and Route Command navigation"
          navClassName="flex gap-1.5 overflow-x-auto pb-0.5"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] whitespace-nowrap transition-all ${
                tab === item.id
                  ? 'lg-primary-btn font-semibold'
                  : 'text-[#dfd7ce] font-medium bg-white/[0.06] hover:bg-white/12 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    tab === item.id ? 'bg-black/15 text-[#1b1409]' : 'bg-[#f3cd82]/20 text-[#f6d48f]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </ModuleScrollStrip>
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Main Split: Desktop Sidebar + Active Workspace */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <aside className="hidden lg:flex w-64 shrink-0 lg-sidebar rounded-[26px] p-3.5 flex-col gap-1.5 sticky top-24">
          <div className="px-3 py-2 mb-1 border-b border-white/12">
            <div className="text-[11px] font-extrabold tracking-widest text-[#f6d48f]">FLEET &amp; ROUTES</div>
            <div className="text-[10px] text-[#cdc3b6]">{totalPayloadTonnes}T Fleet · Google Maps Live</div>
          </div>
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all text-left ${
                  active
                    ? 'lg-primary-btn font-bold'
                    : 'text-[#dfd7ce] font-medium hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                      active ? 'bg-black/20 text-[#141008]' : 'bg-white/10 text-[#f6d48f]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-[22px] lg-glass">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">Active / Open Trips</div>
              <div className="text-2xl font-mono font-bold text-white mt-1">
                {state.trips.filter((t) => t.status !== 'Closed').length}
                <span className="text-xs font-normal text-[#b8ae9f] ml-1.5">/ {state.trips.length}</span>
              </div>
              <div className="text-[11px] text-[#f6d48f] mt-0.5">Live Google Routes active</div>
            </div>
            <div className="p-4 rounded-[22px] lg-glass">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">Drivers Roster</div>
              <div className="text-2xl font-mono font-bold text-white mt-1">
                {state.drivers.filter((d) => d.status === 'On Trip').length} On Trip
              </div>
              <div className="text-[11px] text-emerald-300 mt-0.5">
                {state.drivers.filter((d) => d.status === 'Available').length} available for dispatch
              </div>
            </div>
            <div className="p-4 rounded-[22px] lg-glass">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">Fleet Capacity</div>
              <div className="text-2xl font-mono font-bold text-[#f6d48f] mt-1">{totalPayloadTonnes} T</div>
              <div className="text-[11px] text-[#cdc3b6] mt-0.5">{state.vehicles.length} GPS-equipped trucks</div>
            </div>
            <div className="p-4 rounded-[22px] lg-glass">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#cdc3b6]">Assigned Field Staff</div>
              <div className="text-2xl font-mono font-bold text-white mt-1">{roster.length}</div>
              <div className="text-[11px] text-[#cdc3b6] mt-0.5">Survey, QA, Eng &amp; Drivers</div>
            </div>
          </div>

          {/* TAB 1: LIVE MAP & BEST ROUTES */}
          {tab === 'live-map' && activeTrip && (
            <div className="space-y-4">
              {/* Trip Selector Bar */}
              <div className="p-3.5 rounded-[22px] lg-glass flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#f6d48f] uppercase tracking-wider">Select Active Trip:</span>
                  {state.trips.map((t) => {
                    const drv = state.drivers.find((d) => d.id === t.driverId);
                    const veh = state.vehicles.find((v) => v.id === t.vehicleId);
                    const selected = t.id === activeTrip.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTripId(t.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          selected
                            ? 'lg-primary-btn'
                            : 'bg-white/6 border border-white/15 text-[#dfd7ce] hover:bg-white/12'
                        }`}
                      >
                        {t.tripRef} · {veh?.regNo || t.vehicleId} ({drv?.name || 'Driver'})
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setTab('dispatch')}
                  className="px-3.5 py-1.5 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-[#f6d48f]" />
                  <span>Plan New Multi-School Route</span>
                </button>
              </div>

              <LiveGoogleFleetMap trip={activeTrip} vehicle={activeVehicle} driver={activeDriver} />

              {/* Authenticated Delivery ePOD Photo & Digital Signature Capture (E.28–E.31) */}
              {activeTrip.stops.length > 0 && (() => {
                const activeStop =
                  activeTrip.stops.find((st) => st.id === selectedEpodStopId) || activeTrip.stops[0];
                return (
                  <div className="p-4 sm:p-5 rounded-[24px] lg-glass space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3">
                      <div>
                        <h2 className="text-sm font-bold text-white flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#f6d48f]" />
                          Delivery ePOD, Geo-Tagged Photo &amp; Headmaster Signature (E.28–E.31)
                        </h2>
                        <p className="text-[11px] text-[#cdc3b6]">
                          Capture delivery photo proof with burned-in GPS coordinates and Headmaster touch signature — syncs directly to the Government Proof Dossier (GA-01).
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white/8 border border-white/15 font-mono text-[10.5px] text-[#f6d48f]">
                        {activeTrip.tripRef} · {activeTrip.stops.filter((s) => s.ePodSigned).length}/{activeTrip.stops.length} Signed
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#cdc3b6]">Select Delivery Stop:</span>
                      {activeTrip.stops.map((st) => {
                        const isPicked = st.id === activeStop.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setSelectedEpodStopId(st.id)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all ${
                              isPicked
                                ? 'lg-primary-btn'
                                : 'bg-white/6 border border-white/15 text-[#dfd7ce] hover:bg-white/12'
                            }`}
                          >
                            <span>{st.schoolName}</span>
                            {st.ePodSigned && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                      <MediaProofUploader
                        uploaderBadge="FL-01"
                        uploaderName={activeDriver?.name || 'Fleet & Route Controller'}
                        defaultCategory="delivery-epod"
                        allowedCategories={['delivery-epod', 'equipment-qr']}
                        schoolCode={activeStop.schoolCode}
                        schoolName={activeStop.schoolName}
                        tripRef={activeTrip.tripRef}
                        includeSignature
                        defaultSignerRole="School Headmaster / Store In-Charge"
                        onUploaded={(item) => {
                          setState((prev) => ({
                            ...prev,
                            trips: prev.trips.map((tr) =>
                              tr.id !== activeTrip.id
                                ? tr
                                : {
                                    ...tr,
                                    stops: tr.stops.map((st) =>
                                      st.id !== activeStop.id
                                        ? st
                                        : {
                                            ...st,
                                            ePodSigned: true,
                                            gpsVerified: true,
                                            status: 'Delivered',
                                            deliveredQty: st.plannedQty,
                                            repName: item.signerName || 'School Headmaster',
                                          }
                                    ),
                                  }
                            ),
                          }));
                          notify(
                            `Authenticated ePOD (${item.checksum}) recorded for ${activeStop.schoolName} and shared to Gov Proof Dossier.`
                          );
                        }}
                      />

                      <ProofGalleryPanel
                        roleBadge="FL-01"
                        categoryFilter={['delivery-epod', 'equipment-qr']}
                        title="Captured Delivery ePOD & Equipment Proofs"
                        emptyMessage="No delivery ePOD proofs uploaded yet. Choose a school stop on the left, attach a delivery photo, capture the Headmaster's signature, and save."
                        allowDelete
                        columns={1}
                        onSyncComplete={(n) => notify(`Synced ${n} queued offline ePOD proof(s).`)}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 2: DRIVER MANAGEMENT */}
          {tab === 'drivers' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="xl:col-span-2 rounded-[24px] lg-glass overflow-hidden">
                <div className="p-4 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#f6d48f]" />
                      Driver Directory &amp; Licence Compliance ({state.drivers.length})
                    </h2>
                    <p className="text-[11px] text-[#cdc3b6]">
                      Track commercial licence renewals, live duty status, and completed solar delivery runs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      exportLogisticsCsv(
                        'enil-driver-register.csv',
                        ['Emp ID', 'Driver Name', 'Phone', 'Licence No', 'Valid Till', 'Status', 'Completed Trips'],
                        state.drivers.map((d) => [d.empId, d.name, d.phone, d.licenceNo, d.licenceValidTill, d.status, d.tripsCompleted])
                      )
                    }
                    className="px-3 py-1.5 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#f6d48f]" />
                    <span>Export CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/25 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/10">
                      <tr>
                        <th className="p-3">Driver</th>
                        <th className="p-3">Licence &amp; Validity</th>
                        <th className="p-3">Trips</th>
                        <th className="p-3">Duty Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {state.drivers.map((d) => {
                        const licCheck = isComplianceExpiringSoon(d.licenceValidTill);
                        return (
                          <tr key={d.id} className="hover:bg-white/4">
                            <td className="p-3">
                              <div className="font-bold text-white">{d.name}</div>
                              <div className="font-mono text-[10px] text-[#cdc3b6]">
                                {d.empId} · {maskPhoneNumber(d.phone, privacyCfg.maskPersonalPii)}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="font-mono text-[#efe8de]">
                                {maskLicenseNumber(d.licenceNo, privacyCfg.maskPersonalPii)}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-[#b8ae9f]">Exp: {d.licenceValidTill}</span>
                                {(licCheck.expired || licCheck.expiringSoon) && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                                    {licCheck.expired ? 'EXPIRED' : `${licCheck.daysRemaining}d left`}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-3 font-mono font-bold text-[#f6d48f]">{d.tripsCompleted}</td>
                            <td className="p-3">
                              <select
                                aria-label={`Status for ${d.name}`}
                                value={d.status}
                                onChange={(e) => {
                                  const next = e.target.value as DriverRecord['status'];
                                  setState((prev) => ({
                                    ...prev,
                                    drivers: prev.drivers.map((item) => (item.id === d.id ? { ...item, status: next } : item)),
                                  }));
                                  notify(`Updated ${d.name} duty status to ${next}.`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#14110f] border border-white/20 text-[11px] font-semibold text-white"
                              >
                                <option value="Available">Available</option>
                                <option value="On Trip">On Trip</option>
                                <option value="Leave">Leave</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <form onSubmit={handleAddDriver} className="p-4 rounded-[24px] lg-glass space-y-3 text-xs h-fit">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#f6d48f]" />
                  Register New Driver
                </h3>
                <div className="space-y-1">
                  <label htmlFor="drv-name" className="text-[11px] text-[#cdc3b6] font-medium">Full Name</label>
                  <input
                    id="drv-name"
                    value={drvName}
                    onChange={(e) => setDrvName(e.target.value)}
                    placeholder="e.g., Selvam K"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="drv-phone" className="text-[11px] text-[#cdc3b6] font-medium">Mobile Phone</label>
                  <input
                    id="drv-phone"
                    value={drvPhone}
                    onChange={(e) => setDrvPhone(e.target.value)}
                    placeholder="e.g., 98405-56677"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="drv-lic" className="text-[11px] text-[#cdc3b6] font-medium">Commercial Licence No.</label>
                  <input
                    id="drv-lic"
                    value={drvLic}
                    onChange={(e) => setDrvLic(e.target.value)}
                    placeholder="e.g., TN09-20260099111"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white font-mono placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="drv-exp" className="text-[11px] text-[#cdc3b6] font-medium">Licence Valid Till</label>
                  <input
                    id="drv-exp"
                    type="date"
                    value={drvLicExp}
                    onChange={(e) => setDrvLicExp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                  />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-full lg-primary-btn font-bold text-xs">
                  Add Driver to Fleet Roster
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: VEHICLE FLEET REGISTRY */}
          {tab === 'vehicles' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="xl:col-span-2 rounded-[24px] lg-glass overflow-hidden">
                <div className="p-4 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#f6d48f]" />
                      Solar Transport Fleet &amp; Compliance ({state.vehicles.length})
                    </h2>
                    <p className="text-[11px] text-[#cdc3b6]">
                      Payload limits, GPS tracker status, and RC / insurance / state permit validity.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      exportLogisticsCsv(
                        'enil-vehicle-fleet.csv',
                        ['Reg No', 'Type', 'Model', 'Max Load kg', 'Insurance Till', 'Permit Till', 'GPS Unit', 'Status'],
                        state.vehicles.map((v) => [v.regNo, v.type, v.makeModel, v.maxLoadKg, v.insuranceValidTill, v.permitValidTill, v.gpsDeviceId, v.status])
                      )
                    }
                    className="px-3 py-1.5 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#f6d48f]" />
                    <span>Export CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/25 text-[10px] uppercase tracking-wider text-[#cdc3b6] border-b border-white/10">
                      <tr>
                        <th className="p-3">Vehicle / Model</th>
                        <th className="p-3">Payload</th>
                        <th className="p-3">Insurance &amp; Permit</th>
                        <th className="p-3">GPS Unit</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {state.vehicles.map((v) => {
                        const insCheck = isComplianceExpiringSoon(v.insuranceValidTill);
                        return (
                          <tr key={v.id} className="hover:bg-white/4">
                            <td className="p-3">
                              <div className="font-mono font-bold text-white">{v.regNo}</div>
                              <div className="text-[10px] text-[#cdc3b6]">{v.type} · {v.makeModel}</div>
                            </td>
                            <td className="p-3 font-mono font-bold text-[#f6d48f]">{v.maxLoadKg.toLocaleString('en-IN')} kg</td>
                            <td className="p-3">
                              <div className="font-mono text-[10px] text-[#efe8de]">Ins: {v.insuranceValidTill}</div>
                              <div className="font-mono text-[10px] text-[#b8ae9f]">Permit: {v.permitValidTill}</div>
                              {(insCheck.expired || insCheck.expiringSoon) && (
                                <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                                  {insCheck.expired ? 'INS EXPIRED' : `Renews in ${insCheck.daysRemaining}d`}
                                </span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-[10px] text-emerald-300">{v.gpsDeviceId}</td>
                            <td className="p-3">
                              <select
                                aria-label={`Status for ${v.regNo}`}
                                value={v.status}
                                onChange={(e) => {
                                  const next = e.target.value as VehicleRecord['status'];
                                  setState((prev) => ({
                                    ...prev,
                                    vehicles: prev.vehicles.map((item) => (item.id === v.id ? { ...item, status: next } : item)),
                                  }));
                                  notify(`Vehicle ${v.regNo} set to ${next}.`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#14110f] border border-white/20 text-[11px] font-semibold text-white"
                              >
                                <option value="Available">Available</option>
                                <option value="Assigned">Assigned</option>
                                <option value="Maintenance">Maintenance</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <form onSubmit={handleAddVehicle} className="p-4 rounded-[24px] lg-glass space-y-3 text-xs h-fit">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#f6d48f]" />
                  Register New Vehicle
                </h3>
                <div className="space-y-1">
                  <label htmlFor="veh-reg" className="text-[11px] text-[#cdc3b6]">Registration Number</label>
                  <input
                    id="veh-reg"
                    value={vehReg}
                    onChange={(e) => setVehReg(e.target.value)}
                    placeholder="e.g., TN-22-XY-8899"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white font-mono placeholder:text-white/40"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="veh-type" className="text-[11px] text-[#cdc3b6]">Body Type</label>
                    <input
                      id="veh-type"
                      value={vehType}
                      onChange={(e) => setVehType(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="veh-model" className="text-[11px] text-[#cdc3b6]">Make &amp; Model</label>
                    <input
                      id="veh-model"
                      value={vehModel}
                      onChange={(e) => setVehModel(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="veh-load" className="text-[11px] text-[#cdc3b6]">Max Payload Capacity (kg)</label>
                  <input
                    id="veh-load"
                    type="number"
                    value={vehLoad}
                    onChange={(e) => setVehLoad(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="veh-ins" className="text-[11px] text-[#cdc3b6]">Insurance Valid</label>
                    <input
                      id="veh-ins"
                      type="date"
                      value={vehInsExp}
                      onChange={(e) => setVehInsExp(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="veh-perm" className="text-[11px] text-[#cdc3b6]">Permit Valid</label>
                    <input
                      id="veh-perm"
                      type="date"
                      value={vehPermitExp}
                      onChange={(e) => setVehPermitExp(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-full lg-primary-btn font-bold text-xs">
                  Add Vehicle to Fleet
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: MULTI-STOP TRIP DISPATCH */}
          {tab === 'dispatch' && (() => {
            const chosenSchools = SOLAR_SCHOOL_CATALOG.filter((s) => dispSchoolCodes.includes(s.schoolCode));
            const autoPayload = calculateEstimatedSolarPayloadKg(chosenSchools);
            const selVehicle = state.vehicles.find((v) => v.id === dispVeh);
            const selDriver = state.drivers.find((d) => d.id === dispDrv);
            const compliancePreview =
              selVehicle && selDriver
                ? validateFleetDispatchCompliance(selVehicle, selDriver, dispWeight, state.trips)
                : null;
            const originHub = WAREHOUSE_HUBS[dispWh] || Object.values(WAREHOUSE_HUBS)[0];
            const routePreview = optimizeStopSequence(originHub, chosenSchools, dispWeight);

            return (
              <form onSubmit={handleCreateOptimizedTrip} className="p-5 rounded-[24px] lg-glass space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Route className="w-4 h-4 text-[#f6d48f]" />
                      Plan &amp; Dispatch Multi-School Solar Delivery Run
                    </h2>
                    <p className="text-[11px] text-[#cdc3b6]">
                      Enforces licence/insurance/permit expiry gates, payload caps &amp; conflict guards, then computes the shortest 2-opt multi-stop route.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoSuggestDispatch}
                    className="px-3.5 py-2 rounded-full bg-[#f3cd82]/18 hover:bg-[#f3cd82]/28 border border-[#f6d48f]/45 text-[#fff1d0] font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#f6d48f]" />
                    <span>Auto-Suggest Best Hub, Truck, Driver &amp; Route</span>
                  </button>
                </div>

                {/* Live Compliance Gate & Route Intelligence Preview */}
                {compliancePreview && (
                  <div
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      compliancePreview.allowed
                        ? 'bg-emerald-500/10 border-emerald-400/35'
                        : 'bg-rose-500/12 border-rose-400/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold flex items-center gap-1.5 text-xs">
                        {compliancePreview.allowed ? (
                          <span className="text-emerald-300 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Dispatch Compliance Passed ({compliancePreview.utilizationPct}% truck load)
                          </span>
                        ) : (
                          <span className="text-rose-300 inline-flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            Dispatch Blocked ({compliancePreview.blockers.length} Compliance / Conflict Issue{compliancePreview.blockers.length === 1 ? '' : 's'})
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-[#f6d48f]">
                        Calc Solar Load: {autoPayload.toLocaleString('en-IN')} kg · Est. Route: {routePreview.estimatedRoadKm} km · {routePreview.estimatedDriveMinutes} min · ₹{routePreview.fuelCostInr.toLocaleString('en-IN')} fuel
                      </div>
                    </div>

                    {compliancePreview.blockers.length > 0 && (
                      <ul className="list-disc pl-5 text-[11px] text-rose-200 space-y-0.5">
                        {compliancePreview.blockers.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {compliancePreview.warnings.length > 0 && (
                      <div className="text-[11px] text-amber-200">
                        Heads-up: {compliancePreview.warnings.join(' · ')}
                      </div>
                    )}

                    {routePreview.orderedStops.length > 0 && (
                      <div className="text-[11px] text-[#efe8de] pt-1 border-t border-white/10">
                        <span className="text-[#f6d48f] font-bold">Optimized Stop Order: </span>
                        {originHub.code} →{' '}
                        {routePreview.orderedStops.map((s, i) => `#${i + 1} ${s.schoolName}`).join(' → ')}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#cdc3b6]">Origin Warehouse Hub</label>
                    <select
                      aria-label="Origin Warehouse Hub"
                      value={dispWh}
                      onChange={(e) => setDispWh(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                    >
                      {Object.values(WAREHOUSE_HUBS).map((wh) => (
                        <option key={wh.code} value={wh.code}>{wh.code} — {wh.district}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#cdc3b6]">Assign Vehicle</label>
                    <select
                      aria-label="Assign Vehicle"
                      value={dispVeh}
                      onChange={(e) => setDispVeh(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                    >
                      {state.vehicles.map((v) => (
                        <option key={v.id} value={v.id}>{v.regNo} ({v.maxLoadKg} kg · {v.status})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#cdc3b6]">Assign Driver</label>
                    <select
                      aria-label="Assign Driver"
                      value={dispDrv}
                      onChange={(e) => setDispDrv(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                    >
                      {state.drivers.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.status})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#cdc3b6] flex items-center justify-between">
                      <span>Payload Weight (kg)</span>
                      {autoPayload > 0 && dispWeight !== autoPayload && (
                        <button
                          type="button"
                          onClick={() => setDispWeight(autoPayload)}
                          className="text-[10px] text-[#f6d48f] underline"
                        >
                          Use {autoPayload} kg
                        </button>
                      )}
                    </label>
                    <input
                      aria-label="Payload Weight (kg)"
                      type="number"
                      value={dispWeight}
                      onChange={(e) => setDispWeight(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#cdc3b6]">Dispatch Priority</label>
                    <select
                      aria-label="Dispatch Priority"
                      value={dispPrio}
                      onChange={(e) => setDispPrio(e.target.value as DispatchPriority)}
                      className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Normal">Normal</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#f6d48f]">
                    Select Government School Delivery Stops ({dispSchoolCodes.length} selected · Est. {autoPayload.toLocaleString('en-IN')} kg)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {SOLAR_SCHOOL_CATALOG.map((school) => {
                      const checked = dispSchoolCodes.includes(school.schoolCode);
                      return (
                        <label
                          key={school.schoolCode}
                          className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-all ${
                            checked
                              ? 'bg-[#f6d48f]/14 border-[#f6d48f]/50 text-white'
                              : 'bg-black/25 border-white/12 text-[#dfd7ce] hover:border-white/25'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setDispSchoolCodes((prev) =>
                                prev.includes(school.schoolCode)
                                  ? prev.filter((c) => c !== school.schoolCode)
                                  : [...prev, school.schoolCode]
                              )
                            }
                            className="mt-0.5 accent-[#f6d48f]"
                          />
                          <div className="min-w-0">
                            <div className="font-bold truncate">{school.schoolName}</div>
                            <div className="text-[10px] text-[#cdc3b6] truncate">
                              {school.district} · {school.capacityKw} kWp · {school.defaultQty} Panels
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="text-[11px] text-[#cdc3b6] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#f6d48f]" />
                    <span>Stops are sequenced automatically via 2-opt shortest-path optimization before launching Google Maps.</span>
                  </div>
                  <button type="submit" className="px-5 py-2.5 rounded-full lg-primary-btn font-bold text-xs">
                    Validate, Dispatch &amp; Open Best Route
                  </button>
                </div>
              </form>
            );
          })()}

          {/* TAB 5: EMPLOYEE & OFFICER FIELD ROSTER */}
          {tab === 'employees' && (
            <div className="space-y-4">
              <MultiAreaSurveyPlanner
                roster={roster}
                onApplyRoster={(nextRoster, summary) => {
                  setRoster(nextRoster);
                  notify(
                    `Multi-area survey plan applied: ${summary.assignedSchoolsCount} schools clustered across ${summary.selectedAreas.length} districts (${summary.totalFieldKm} km total).`
                  );
                }}
              />
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="xl:col-span-2 rounded-[24px] lg-glass overflow-hidden">
                <div className="p-4 border-b border-white/12 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#f6d48f]" />
                      Employee &amp; Field Officer Assignment Matrix ({roster.length})
                    </h2>
                    <p className="text-[11px] text-[#cdc3b6]">
                      Assign survey officers, field engineers, QA inspectors, and drivers zone-by-zone &amp; school-by-school.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      exportLogisticsCsv(
                        'enil-field-officer-roster.csv',
                        ['Emp ID', 'Name', 'Role', 'Phone', 'Zone', 'District', 'Assigned Schools', 'Status'],
                        roster.map((r) => [r.empId, r.name, r.role, r.phone, r.zone, r.district, r.assignedSchools.join('; '), r.status])
                      )
                    }
                    className="px-3 py-1.5 rounded-full lg-tool text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#f6d48f]" />
                    <span>Export Roster CSV</span>
                  </button>
                </div>

                <div className="divide-y divide-white/10">
                  {roster.map((officer) => (
                    <div key={officer.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white">{officer.name}</span>
                          <span className="font-mono text-[10px] text-[#f6d48f]">{officer.empId}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#efe8de] text-[10px] font-semibold">
                            {officer.role}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">
                            {officer.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#cdc3b6]">
                          {officer.zone} · {officer.district} · {maskPhoneNumber(officer.phone, privacyCfg.maskPersonalPii)}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {officer.assignedSchools.length === 0 ? (
                            <span className="text-[10px] text-[#b8ae9f]">No schools assigned yet</span>
                          ) : (
                            officer.assignedSchools.map((sc) => (
                              <span
                                key={sc}
                                className="px-2 py-0.5 rounded-md bg-[#f6d48f]/12 border border-[#f6d48f]/30 text-[#fff1d0] text-[10px]"
                              >
                                {sc}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          aria-label={`Assign school to ${officer.name}`}
                          value={assignSchoolPick[officer.id] || SOLAR_SCHOOL_CATALOG[0].schoolName}
                          onChange={(e) =>
                            setAssignSchoolPick((prev) => ({ ...prev, [officer.id]: e.target.value }))
                          }
                          className="px-2.5 py-1.5 rounded-xl bg-[#14110f] border border-white/20 text-[11px] text-white max-w-[165px]"
                        >
                          {SOLAR_SCHOOL_CATALOG.map((s) => (
                            <option key={s.schoolCode} value={s.schoolName}>{s.schoolName}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const chosen = assignSchoolPick[officer.id] || SOLAR_SCHOOL_CATALOG[0].schoolName;
                            const schoolObj = SOLAR_SCHOOL_CATALOG.find((s) => s.schoolName === chosen);
                            const check = validateSurveyEmployeeAssignment(
                              officer,
                              schoolObj,
                              roster,
                              SOLAR_SCHOOL_CATALOG
                            );
                            if (!check.allowed) {
                              notify(check.blockers[0], 'err');
                              return;
                            }
                            setRoster((prev) => assignOfficerToSchool(prev, officer.id, chosen));
                            if (check.warnings.length > 0) {
                              notify(`Assigned ${officer.name} to ${chosen}. Advisory: ${check.warnings[0]}`);
                            } else {
                              notify(
                                `Assigned ${officer.name} to ${chosen} (${check.estimatedTravelKm} km travel · ${check.projectedShiftHours}h projected shift).`
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-full lg-primary-btn font-bold text-[11px]"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddFieldEmployee} className="p-4 rounded-[24px] lg-glass space-y-3 text-xs h-fit">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#f6d48f]" />
                  Onboard Field Officer / Employee
                </h3>
                <div className="space-y-1">
                  <label htmlFor="emp-name" className="text-[11px] text-[#cdc3b6]">Full Name</label>
                  <input
                    id="emp-name"
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    placeholder="e.g., Anitha Balasubramanian"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="emp-role" className="text-[11px] text-[#cdc3b6]">Operational Role</label>
                  <select
                    id="emp-role"
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value as FieldOfficerAssignment['role'])}
                    className="w-full px-3 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                  >
                    <option value="Survey Officer">Survey Officer</option>
                    <option value="Field Engineer">Field Engineer</option>
                    <option value="District Coordinator">District Coordinator</option>
                    <option value="QA Inspector">QA Inspector</option>
                    <option value="Fleet Driver">Fleet Driver</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="emp-phone" className="text-[11px] text-[#cdc3b6]">Contact Phone</label>
                  <input
                    id="emp-phone"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="e.g., +91 98401 77665"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/18 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="emp-zone" className="text-[11px] text-[#cdc3b6]">Zone</label>
                    <select
                      id="emp-zone"
                      value={empZone}
                      onChange={(e) => setEmpZone(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#14110f] border border-white/20 text-white"
                    >
                      <option value="Chennai & North Zone">Chennai &amp; North</option>
                      <option value="Madurai & South Zone">Madurai &amp; South</option>
                      <option value="Coimbatore & West Zone">Coimbatore &amp; West</option>
                      <option value="Trichy & Central Zone">Trichy &amp; Central</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="emp-dist" className="text-[11px] text-[#cdc3b6]">District</label>
                    <input
                      id="emp-dist"
                      value={empDistrict}
                      onChange={(e) => setEmpDistrict(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/18 text-white"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-full lg-primary-btn font-bold text-xs">
                  Add Officer to Roster
                </button>
              </form>
              </div>
            </div>
          )}

          {/* TAB 6: GPS ATTENDANCE & FIELD EXPENSE CLAIMS (PACKAGE K) */}
          {tab === 'attendance' && (
            <FieldAttendanceExpensesView roster={roster} onNotify={notify} />
          )}
        </div>
      </div>
    </div>
  );
};
