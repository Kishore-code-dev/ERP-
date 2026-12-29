import React, { useEffect, useState } from 'react';
import { SharedMaintenanceModule } from '../maintenance/SharedMaintenanceModule';
import {
  LayoutDashboard,
  School,
  Sun,
  Activity,
  Hammer,
  PackageCheck,
  MessageSquareWarning,
  Wrench,
  ClipboardCheck,
  Handshake,
  BarChart3,
  FileText,
  Bell,
  Settings,
  LogOut,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Lock,
  WifiOff,
  Download,
  Printer,
  Plus,
} from 'lucide-react';
import {
  SmComplaintRecord,
  SmPermissionConfig,
  SmSection,
  SmState,
} from './types';
import {
  EMPTY_SM_STATE,
  SM_STATE_STORAGE_KEY,
  acknowledgeHandoverSafely,
  buildSmReportCsv,
  canModifyTechnicalReading,
  loadSmPermissions,
} from './logic';

interface Props {
  onBackToHub: () => void;
  onSignOut?: () => void;
}

const EmptyCard: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div className="p-8 rounded-[24px] lg-glass border border-dashed border-[#a39589]/40 text-center space-y-1.5">
    <div className="text-sm font-semibold font-display text-white">{title}</div>
    <p className="text-xs text-[#b5a89c]">{subtitle}</p>
  </div>
);

export const SchoolManagementPortal: React.FC<Props> = ({ onBackToHub, onSignOut }) => {
  const [state, setState] = useState<SmState>(() => {
    try {
      const saved = localStorage.getItem(SM_STATE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return EMPTY_SM_STATE;
  });

  const [perms, setPerms] = useState<SmPermissionConfig>(() => loadSmPermissions());
  const [section, setSection] = useState<SmSection>('dashboard');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // User-entered form states (all initially empty)
  const [schoolDraft, setSchoolDraft] = useState(state.school);
  const [plantDraft, setPlantDraft] = useState(state.plant);
  const [compCategory, setCompCategory] = useState<SmComplaintRecord['category']>('Solar Plant Issue');
  const [compTitle, setCompTitle] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [delivItem, setDelivItem] = useState('');
  const [delivDate, setDelivDate] = useState('');
  const [delivRemark, setDelivRemark] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docCat, setDocCat] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SM_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    setPerms(loadSmPermissions());
  }, [section]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const addAudit = (entity: string, action: string) => ({
    id: `SMA-${Date.now()}`,
    entity,
    action,
    actor: state.school.adminName || 'School Admin',
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });

  const handleSaveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.additional.modifySchoolInfo && !perms.actions.edit) {
      showMsg('err', 'Modifying school information requires Super Admin permission.');
      return;
    }
    setState((prev) => ({
      ...prev,
      school: schoolDraft,
      auditTrail: [addAudit('School Profile', 'Updated school details'), ...prev.auditTrail],
    }));
    showMsg('ok', 'School profile saved.');
  };

  const handleSavePlant = (e: React.FormEvent) => {
    e.preventDefault();
    const lockCheck = canModifyTechnicalReading();
    if (!perms.actions.edit) {
      showMsg('err', lockCheck.error);
      return;
    }
    setState((prev) => ({
      ...prev,
      plant: { ...plantDraft, iotConnected: false },
      auditTrail: [addAudit('Solar Plant', 'Updated plant metadata'), ...prev.auditTrail],
    }));
    showMsg('ok', 'Solar plant details saved.');
  };

  const handleRaiseComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create || !perms.actions.submit) {
      showMsg('err', 'Raising complaints is disabled by Super Admin.');
      return;
    }
    if (!compTitle.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      complaints: [
        {
          id: `CMP-${Date.now().toString().slice(-4)}`,
          category: compCategory,
          title: compTitle.trim(),
          description: compDesc.trim(),
          status: 'Open',
          assignedTeam: '',
          createdAt: now,
          history: [`${now} — Submitted`],
        },
        ...prev.complaints,
      ],
      auditTrail: [addAudit('Complaint', `Raised "${compTitle.trim()}"`), ...prev.auditTrail],
    }));
    setCompTitle('');
    setCompDesc('');
    showMsg('ok', 'Complaint recorded and retained in submission history.');
  };

  const handleAddDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!delivItem.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      deliveries: [
        {
          id: `DLV-${Date.now().toString().slice(-4)}`,
          itemName: delivItem.trim(),
          scheduleDate: delivDate || '—',
          status: 'Delivered',
          remarks: delivRemark.trim(),
          history: [`${now} — Logged`],
        },
        ...prev.deliveries,
      ],
      auditTrail: [addAudit('Delivery', `Logged delivery "${delivItem.trim()}"`), ...prev.auditTrail],
    }));
    setDelivItem('');
    setDelivDate('');
    setDelivRemark('');
    showMsg('ok', 'Delivery record added.');
  };

  const handleDeliveryAction = (
    id: string,
    status: 'Acknowledged' | 'Missing Reported' | 'Damaged Reported'
  ) => {
    if (!perms.actions.acknowledge) {
      showMsg('err', 'Acknowledge permission is disabled by Super Admin.');
      return;
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              acknowledgedBy: state.school.adminName || 'School Admin',
              acknowledgedAt: now,
              history: [`${now} — ${status}`, ...d.history],
            }
          : d
      ),
      auditTrail: [addAudit(id, `Delivery marked ${status}`), ...prev.auditTrail],
    }));
    showMsg('ok', `Delivery marked ${status} and logged.`);
  };

  const handleAckHandover = (id: string) => {
    if (!perms.actions.acknowledge) {
      showMsg('err', 'Acknowledge permission is disabled by Super Admin.');
      return;
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      handovers: prev.handovers.map((h) => {
        if (h.id !== id) return h;
        const safe = acknowledgeHandoverSafely(h.govtAcceptanceStatus);
        return {
          ...h,
          ...safe,
          history: [`${now} — School Acknowledged (Govt acceptance remains separate)`, ...h.history],
        };
      }),
      auditTrail: [addAudit(id, 'School acknowledged handover (Govt acceptance separate)'), ...prev.auditTrail],
    }));
    showMsg('ok', 'School acknowledgement saved. Government acceptance remains pending separately.');
  };

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.actions.create) {
      showMsg('err', 'Create permission is disabled by Super Admin.');
      return;
    }
    if (!docTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      documents: [
        {
          id: `DOC-${Date.now().toString().slice(-4)}`,
          category: docCat.trim() || 'General',
          title: docTitle.trim(),
          fileRef: 'Pending upload',
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.documents,
      ],
      auditTrail: [addAudit('Document', `Added "${docTitle.trim()}"`), ...prev.auditTrail],
    }));
    setDocTitle('');
    setDocCat('');
    showMsg('ok', 'Document reference added.');
  };

  const handleExportCsv = () => {
    if (!perms.actions.export) {
      showMsg('err', 'Export permission is disabled by Super Admin.');
      return;
    }
    const csv = buildSmReportCsv(state);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'school-solar-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showMsg('ok', 'Exported school report (CSV).');
  };

  const navItems: { id: SmSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: '1. Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'profile-school', label: '2. School Profile', icon: <School className="w-3.5 h-3.5" /> },
    { id: 'plant-overview', label: '3. Solar Plant Overview', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'live-monitoring', label: '4. Live Monitoring', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'installation', label: '5. Installation Track', icon: <Hammer className="w-3.5 h-3.5" /> },
    { id: 'deliveries', label: '6. Material Delivery', icon: <PackageCheck className="w-3.5 h-3.5" />, badge: state.deliveries.length || undefined },
    { id: 'complaints', label: '7. Complaints & Service', icon: <MessageSquareWarning className="w-3.5 h-3.5" />, badge: state.complaints.filter((c) => c.status !== 'Resolved').length || undefined },
    { id: 'maintenance', label: '8. Maintenance', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'inspections', label: '9. Inspection & Quality', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'handover', label: '10. Handover & Accept', icon: <Handshake className="w-3.5 h-3.5" /> },
    { id: 'reports', label: '11. Energy Reports', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'documents', label: '12. Documents', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'notifications', label: '13. Notifications', icon: <Bell className="w-3.5 h-3.5" /> },
    { id: 'account-settings', label: '14. Profile & Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  const openComplaints = state.complaints.filter((c) => c.status !== 'Resolved').length;
  const openMaintenance = state.maintenance.filter((m) => m.status !== 'Completed').length;

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg-glass rounded-[26px] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button onClick={onBackToHub} className="inline-flex items-center gap-1.5 text-xs text-[#dfd7ce] hover:text-white whitespace-nowrap">
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>
          <span className="text-[#a39589]/50">|</span>
          <div className="flex items-center gap-2.5">
            <School className="w-4 h-4 text-[#f6d48f] shrink-0" />
            <div>
              <div className="text-sm font-bold font-display text-white flex items-center gap-2">
                <span>School Management Portal</span>
                <span className="text-[11px] font-mono text-[#d6e9f7]">SM-01</span>
              </div>
              <div className="text-[11px] text-[#dfd7ce]">
                School: {state.school.schoolName || perms.assignedSchool || 'Not configured yet'}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#dfd7ce] whitespace-nowrap">
            <Lock className="w-3.5 h-3.5 text-[#f6d48f]" /> School isolated · Live data only
          </span>
          {onSignOut && (
            <button onClick={onSignOut} className="px-3 py-1.5 rounded-xl lg-tile hover:bg-[#14110f]/80 text-xs text-white inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-2xl lg-glass border text-xs flex items-center gap-2 ${feedback.type === 'err' ? 'border-[#e86a38]/45 text-[#f6c4ae]' : 'border-[#8ec5e8]/45 text-[#8ec5e8]'}`}>
          {feedback.type === 'err' ? <AlertTriangle className="w-4 h-4 text-[#e86a38]" /> : <CheckCircle2 className="w-4 h-4 text-[#8ec5e8]" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 lg-sidebar rounded-[22px] lg:rounded-[26px] p-3 lg:p-3.5 h-fit lg:sticky lg:top-24">
          <div className="px-2.5 lg:px-3 py-1.5 lg:py-2 mb-2 border-b border-white/16 flex items-center justify-between lg:block">
            <div className="text-[11px] font-bold tracking-widest text-[#f6d48f]">SCHOOL PORTAL</div>
            <div className="text-[11px] text-[#b5a89c]">14 Modules · Live RBAC</div>
          </div>
          <nav aria-label="School Portal Sidebar" className="flex lg:flex-col gap-1.5 lg:gap-0 lg:space-y-0.5 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto no-scrollbar pb-1 lg:pb-0 lg:pr-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-full lg:rounded-xl text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                  section === item.id ? 'lg-primary-btn font-semibold' : 'text-[#dfd7ce] bg-white/[0.06] lg:bg-transparent hover:bg-white/12 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 truncate">{item.icon}<span className="truncate">{item.label}</span></span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className={`font-mono tabular-nums text-[10px] font-bold ${section === item.id ? 'text-[#0a0908]' : 'text-[#e86a38]'}`}>{item.badge}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {section === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-2xl lg-tile">
                  <div className="text-[11px] font-medium text-[#b5a89c]">Installed Capacity</div>
                  <div className="text-2xl font-bold font-display tabular-nums text-white mt-1">{state.plant.capacityKw ? `${state.plant.capacityKw} kW` : '—'}</div>
                  <div className="text-[11px] text-[#b5a89c]">{state.plant.plantName || 'No plant recorded'}</div>
                </div>
                <div className="p-4 rounded-2xl lg-tile">
                  <div className="text-[11px] font-medium text-[#b5a89c]">Energy Today / Total</div>
                  <div className="text-2xl font-bold font-display tabular-nums text-[#d6e9f7] mt-1">—</div>
                  <div className="text-[11px] text-[#8b8178]">No IoT meter connected</div>
                </div>
                <div className="p-4 rounded-2xl lg-tile">
                  <div className="text-[11px] font-medium text-[#b5a89c]">Complaints / Maint.</div>
                  <div className="text-2xl font-bold font-display tabular-nums text-white mt-1">{openComplaints} / {openMaintenance}</div>
                  <div className="text-[11px] text-[#f6d48f]">Open requests</div>
                </div>
                <div className="p-4 rounded-2xl lg-tile">
                  <div className="text-[11px] font-medium text-[#b5a89c]">Handover Status</div>
                  <div className="text-lg font-bold font-display text-[#8ec5e8] mt-1">{state.handovers[0]?.schoolStatus || '—'}</div>
                  <div className="text-[11px] text-[#b5a89c]">{state.handovers.length} request(s)</div>
                </div>
              </div>
              <EmptyCard
                title={state.school.schoolName ? `School: ${state.school.schoolName}` : 'No school data recorded yet'}
                subtitle="Use School Profile, Solar Plant Overview, Material Delivery, or Complaints to record live entries. No default or simulated data is loaded."
              />
            </div>
          )}

          {section === 'profile-school' && (
            <form onSubmit={handleSaveSchool} className="p-5 rounded-[24px] lg-glass space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold font-display text-white">School Profile</h2>
                {!perms.additional.modifySchoolInfo && !perms.actions.edit && (
                  <span className="text-[11px] text-[#b5a89c] inline-flex items-center gap-1"><Lock className="w-3 h-3 text-[#f6d48f]" /> Read-only (Super Admin controlled)</span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    ['schoolName', 'School Name'],
                    ['schoolId', 'School Identification No.'],
                    ['regInfo', 'Registration Information'],
                    ['address', 'Address & Location'],
                    ['district', 'District'],
                    ['region', 'Region / Zone'],
                    ['adminName', 'School Administrator Name'],
                    ['contactPhone', 'Contact Phone'],
                    ['contactEmail', 'Contact Email'],
                    ['buildings', 'Buildings & Facilities'],
                    ['projectCode', 'Assigned Project Code'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="space-y-1">
                    <span className="text-[#b5a89c] text-[11px]">{label}</span>
                    <input
                      value={schoolDraft[key]}
                      onChange={(e) => setSchoolDraft({ ...schoolDraft, [key]: e.target.value })}
                      placeholder="Not set"
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]"
                    />
                  </label>
                ))}
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl lg-primary-btn font-bold">
                Save School Profile
              </button>
            </form>
          )}

          {section === 'plant-overview' && (
            <form onSubmit={handleSavePlant} className="p-5 rounded-[24px] lg-glass space-y-4 text-xs">
              <h2 className="text-lg font-bold font-display text-white">Solar Plant Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    ['plantName', 'Solar Plant Name / ID'],
                    ['capacityKw', 'Installed Capacity (kW)'],
                    ['installDate', 'Installation Date'],
                    ['commissioningDate', 'Commissioning Date'],
                    ['panelDetails', 'Solar Panel Details'],
                    ['inverterDetails', 'Inverter Details'],
                    ['equipmentInfo', 'Installed Equipment Info'],
                    ['warrantyInfo', 'Equipment Warranty Details'],
                    ['operationalStatus', 'Operational Status'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="space-y-1">
                    <span className="text-[#b5a89c] text-[11px]">{label}</span>
                    <input
                      value={plantDraft[key]}
                      onChange={(e) => setPlantDraft({ ...plantDraft, [key]: e.target.value })}
                      placeholder="Not set"
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]"
                    />
                  </label>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#a39589]/25">
                <span className="text-[11px] text-[#b5a89c] flex items-center gap-1"><Lock className="w-3 h-3 text-[#f6d48f]" /> Original technical readings remain read-only.</span>
                <button type="submit" className="px-4 py-2 rounded-xl lg-primary-btn font-bold">Save Plant Details</button>
              </div>
            </form>
          )}

          {section === 'live-monitoring' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white">Live Solar Monitoring</h2>
              <div className="p-8 rounded-[24px] lg-glass text-center space-y-3">
                <WifiOff className="w-8 h-8 text-[#b5a89c] mx-auto" />
                <div className="text-sm font-bold font-display text-white">No Sensors or IoT Devices Connected</div>
                <p className="text-xs text-[#b5a89c] max-w-md mx-auto">
                  Live power generation, daily/monthly/yearly/lifetime energy, inverter & string/MPPT status, and connectivity metrics will appear only when real school IoT hardware sends readings. No simulated or default data is displayed.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs max-w-2xl mx-auto">
                  {['Current Power', 'Daily Energy', 'Monthly Energy', 'Lifetime Total'].map((label) => (
                    <div key={label} className="p-3 rounded-xl lg-tile">
                      <div className="text-[10px] text-[#b5a89c]">{label}</div>
                      <div className="text-base font-mono text-[#8b8178] mt-1">—</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'installation' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white">Installation Tracking</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                {(
                  [
                    ['sitePrep', 'Site Preparation'],
                    ['structure', 'Structure Installation'],
                    ['panels', 'Solar Panel Installation'],
                    ['inverter', 'Inverter Installation'],
                    ['wiring', 'Electrical & Wiring'],
                    ['testing', 'Testing & Commissioning'],
                  ] as const
                ).map(([k, label]) => (
                  <div key={k} className="p-4 rounded-2xl lg-tile space-y-2">
                    <div className="flex justify-between"><span className="text-[#dfd7ce]">{label}</span><span className="font-mono text-[#f6d48f]">{state.installationStage[k]}%</span></div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#8ec5e8] to-[#f6d48f]" style={{ width: `${state.installationStage[k]}%` }} /></div>
                  </div>
                ))}
              </div>
              <EmptyCard title="No installation photos or contractor schedule recorded" subtitle="Updates will appear once recorded for this school." />
            </div>
          )}

          {section === 'deliveries' && (
            <div className="space-y-4 text-xs">
              <h2 className="text-lg font-bold font-display text-white">Material Delivery & Acknowledgement</h2>
              <form onSubmit={handleAddDelivery} className="p-4 rounded-[22px] lg-glass grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input value={delivItem} onChange={(e) => setDelivItem(e.target.value)} placeholder="Material item name..." className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <input type="date" value={delivDate} onChange={(e) => setDelivDate(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white focus:outline-none focus:border-[#f6d48f]" />
                <input value={delivRemark} onChange={(e) => setDelivRemark(e.target.value)} placeholder="Delivery remarks..." className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <button type="submit" className="px-3 py-1.5 rounded-xl lg-primary-btn font-bold inline-flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> Add Delivery</button>
              </form>
              {state.deliveries.length === 0 ? (
                <EmptyCard title="No material deliveries recorded" subtitle="Add a delivery record above to verify, acknowledge, or report missing/damaged items." />
              ) : (
                state.deliveries.map((d) => (
                  <div key={d.id} className="p-4 rounded-2xl lg-tile space-y-2">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div><strong className="text-white">{d.itemName}</strong> <span className="font-mono text-[#d6e9f7]">({d.id})</span> — Schedule: {d.scheduleDate}</div>
                      <span className="text-[11px] font-bold text-[#8ec5e8]">{d.status}</span>
                    </div>
                    {d.remarks && <div className="text-[#dfd7ce]">{d.remarks}</div>}
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleDeliveryAction(d.id, 'Acknowledged')} className="px-2.5 py-1 rounded-lg bg-[#2a221c] hover:bg-[#8ec5e8]/30 border border-[#8ec5e8]/40 text-white font-bold">Acknowledge</button>
                      <button onClick={() => handleDeliveryAction(d.id, 'Missing Reported')} className="px-2.5 py-1 rounded-lg bg-[#c97834]/25 border border-[#c97834]/50 text-[#f6d48f] font-bold">Report Missing</button>
                      <button onClick={() => handleDeliveryAction(d.id, 'Damaged Reported')} className="px-2.5 py-1 rounded-lg bg-[#e86a38]/20 border border-[#e86a38]/50 text-[#f6c4ae] font-bold">Report Damaged</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'complaints' && (
            <div className="space-y-4 text-xs">
              <h2 className="text-lg font-bold font-display text-white">Complaints & Service Requests</h2>
              <form onSubmit={handleRaiseComplaint} className="p-4 rounded-[22px] lg-glass grid grid-cols-1 sm:grid-cols-4 gap-2">
                <select value={compCategory} onChange={(e) => setCompCategory(e.target.value as any)} className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white focus:outline-none focus:border-[#f6d48f]">
                  <option>Solar Plant Issue</option>
                  <option>Inverter Problem</option>
                  <option>Equipment Damage</option>
                  <option>Generation Issue</option>
                  <option>Electrical / Wiring</option>
                  <option>Safety Concern</option>
                </select>
                <input value={compTitle} onChange={(e) => setCompTitle(e.target.value)} placeholder="Issue summary..." className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <input value={compDesc} onChange={(e) => setCompDesc(e.target.value)} placeholder="Description..." className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <button type="submit" className="px-3 py-1.5 rounded-xl lg-primary-btn font-bold">Raise Complaint</button>
              </form>
              {state.complaints.length === 0 ? (
                <EmptyCard title="No complaints or service requests yet" subtitle="All raised requests retain full immutable submission history." />
              ) : (
                state.complaints.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl lg-tile space-y-1.5">
                    <div className="flex justify-between">
                      <div className="font-bold text-white"><span className="font-mono text-[#d6e9f7]">{c.id}</span> · {c.title}</div>
                      <span className="text-[11px] font-bold text-[#f6d48f]">{c.category} · {c.status}</span>
                    </div>
                    {c.description && <p className="text-[#dfd7ce]">{c.description}</p>}
                    <div className="text-[10px] text-[#8b8178]">{c.history.join(' | ')}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'maintenance' && (
            <SharedMaintenanceModule
              role="school-portal"
              actorName={state.school.adminName || 'School Administrator'}
              scopeDistrict={state.school.district || undefined}
              scopeSchool={state.school.schoolName || undefined}
            />
          )}

          {section === 'inspections' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white">Inspection & Quality</h2>
              <EmptyCard title="No inspections scheduled yet" subtitle="Inspection reports, observations, corrective actions, and commissioning certificates will appear here." />
            </div>
          )}

          {section === 'handover' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white">Project Handover & Acceptance</h2>
              {state.handovers.length === 0 ? (
                <EmptyCard title="No handover requests available" subtitle="School acknowledgement does not automatically represent government acceptance." />
              ) : (
                state.handovers.map((h) => (
                  <div key={h.id} className="p-4 rounded-2xl lg-tile text-xs space-y-2">
                    <div className="flex justify-between">
                      <strong className="text-white">{h.id}</strong>
                      <span className="text-[#d6e9f7]">{h.schoolStatus} · {h.govtAcceptanceStatus}</span>
                    </div>
                    <button onClick={() => handleAckHandover(h.id)} className="px-3 py-1 rounded-xl lg-primary-btn font-bold">Acknowledge Handover</button>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-lg font-bold font-display text-white">Energy & Performance Reports</h2>
                <div className="flex gap-2">
                  <button onClick={handleExportCsv} className="px-3 py-1.5 rounded-xl lg-primary-btn text-xs font-semibold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Export CSV</button>
                  <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl lg-tool text-xs text-white inline-flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print / PDF</button>
                </div>
              </div>
              <EmptyCard title="No energy performance data available" subtitle="Daily, monthly, yearly, downtime, and inverter reports populate automatically once real IoT data is connected." />
            </div>
          )}

          {section === 'documents' && (
            <div className="space-y-4 text-xs">
              <h2 className="text-lg font-bold font-display text-white">Documents</h2>
              <form onSubmit={handleAddDocument} className="p-4 rounded-[22px] lg-glass grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Document title..." className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <input value={docCat} onChange={(e) => setDocCat(e.target.value)} placeholder="Category (e.g. Warranty)" className="px-2.5 py-1.5 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f]" />
                <button type="submit" className="px-3 py-1.5 rounded-xl lg-primary-btn font-bold">Add Document Ref</button>
              </form>
              {state.documents.length === 0 ? (
                <EmptyCard title="No documents uploaded yet" subtitle="School, equipment, warranty, inspection, and handover documents will appear here." />
              ) : (
                state.documents.map((d) => (
                  <div key={d.id} className="p-3.5 rounded-2xl lg-tile flex justify-between">
                    <div><strong className="text-white">{d.title}</strong> <span className="text-[#b5a89c]">({d.category})</span></div>
                    <span className="font-mono text-[#8b8178]">{d.uploadedAt}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white">Communication & Notifications</h2>
              <EmptyCard title="No notifications yet" subtitle="Schedule, delivery, plant fault, maintenance, inspection, and handover alerts will appear here." />
            </div>
          )}

          {section === 'account-settings' && (
            <div className="p-5 rounded-[24px] lg-glass space-y-4 text-xs">
              <h2 className="text-lg font-bold font-display text-white">User Profile & Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl lg-tile"><span className="text-[#b5a89c] text-[10px] block">Administrator</span><strong className="text-white">{state.school.adminName || 'Not set'}</strong></div>
                <div className="p-3 rounded-xl lg-tile"><span className="text-[#b5a89c] text-[10px] block">Assigned School</span><strong className="text-[#f6d48f]">{state.school.schoolName || perms.assignedSchool || 'Not assigned'}</strong></div>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-[#a39589]/25">
                <div className="flex items-center gap-3">
                  <select value={state.accountSettings.language} onChange={(e) => setState((prev) => ({ ...prev, accountSettings: { ...prev.accountSettings, language: e.target.value as any } }))} className="px-2.5 py-1 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white">
                    <option value="en">English</option><option value="ta">Tamil (தமிழ்)</option><option value="te">Telugu (తెలుగు)</option>
                  </select>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#dfd7ce]">
                    <input type="checkbox" checked={state.accountSettings.alertsEnabled} onChange={(e) => setState((prev) => ({ ...prev, accountSettings: { ...prev.accountSettings, alertsEnabled: e.target.checked } }))} className="accent-[#f6d48f]" />
                    <span>Notifications Enabled</span>
                  </label>
                </div>
                {onSignOut && <button onClick={onSignOut} className="px-3.5 py-1.5 rounded-xl bg-[#e86a38]/20 border border-[#e86a38]/50 text-[#f6c4ae] hover:text-white font-bold">Sign Out</button>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
