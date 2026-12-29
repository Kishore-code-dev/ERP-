import React, { useState } from 'react';
import {
  Building2,
  Cpu,
  FileText,
  Camera,
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  Briefcase,
  School as SchoolIcon,
  Users,
  IndianRupee,
  AlertTriangle,
} from 'lucide-react';
import {
  FacilityMaintenanceRecord,
  OfficeAssetItem,
  OfficeDocument,
  RegionalOffice,
  SuperAdminState,
  ZoneProjectRecord,
} from '../types';
import { DEFAULT_UTILITIES_OPTIONS, RegionalOfficeMetrics } from '../regionalOfficeLogic';

const fmtInr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

interface FacilitiesTabProps {
  offices: RegionalOffice[];
  selectedOfficeId: string;
  onSelectOfficeId: (id: string) => void;
  onUpdateFacilities: (
    officeId: string,
    patch: Partial<RegionalOffice['facilities']>,
    auditNote: string
  ) => void;
  flash: (type: 'ok' | 'err', text: string) => void;
}

export const RegionalOfficeFacilitiesTab: React.FC<FacilitiesTabProps> = ({
  offices,
  selectedOfficeId,
  onSelectOfficeId,
  onUpdateFacilities,
  flash,
}) => {
  const office = offices.find((o) => o.id === selectedOfficeId) || offices[0];
  const [eqName, setEqName] = useState('');
  const [eqCat, setEqCat] = useState<'IT Equipment' | 'Office Asset'>('IT Equipment');
  const [eqQty, setEqQty] = useState('1');
  const [eqCond, setEqCond] = useState<OfficeAssetItem['condition']>('Operational');

  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState<OfficeDocument['docType']>('Lease Agreement');

  const [photoCaption, setPhotoCaption] = useState('');

  const [mCat, setMCat] = useState<FacilityMaintenanceRecord['category']>('Electrical');
  const [mDesc, setMDesc] = useState('');
  const [mVendor, setMVendor] = useState('');
  const [mCost, setMCost] = useState('');
  const [mDate, setMDate] = useState('2027-01-15');

  if (!office) return null;
  const f = office.facilities;

  const toggleUtility = (util: string) => {
    const exists = f.utilities.includes(util);
    const next = exists ? f.utilities.filter((u) => u !== util) : [...f.utilities, util];
    onUpdateFacilities(office.id, { utilities: next }, `${exists ? 'Removed' : 'Added'} utility "${util}"`);
    flash('ok', `Updated utilities for ${office.code}`);
  };

  const addEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim()) {
      flash('err', 'Please enter equipment or asset name.');
      return;
    }
    const item: OfficeAssetItem = {
      id: `eq-${Date.now()}`,
      name: eqName.trim(),
      category: eqCat,
      quantity: Math.max(1, Number(eqQty) || 1),
      condition: eqCond,
    };
    onUpdateFacilities(
      office.id,
      { equipment: [item, ...f.equipment] },
      `Added ${item.quantity}x ${item.name} (${item.category})`
    );
    setEqName('');
    setEqQty('1');
    flash('ok', `Added ${item.name} to ${office.code}.`);
  };

  const addDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) {
      flash('err', 'Please enter document filename or title.');
      return;
    }
    const doc: OfficeDocument = {
      id: `od-${Date.now()}`,
      name: docName.trim(),
      docType,
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeLabel: '1.1 MB',
    };
    onUpdateFacilities(
      office.id,
      { documents: [doc, ...f.documents] },
      `Uploaded ${doc.docType}: ${doc.name}`
    );
    setDocName('');
    flash('ok', `Recorded ${doc.name}.`);
  };

  const addPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoCaption.trim()) {
      flash('err', 'Please enter a photo caption.');
      return;
    }
    const photo = {
      id: `ph-${Date.now()}`,
      caption: photoCaption.trim(),
      addedAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateFacilities(
      office.id,
      { photos: [photo, ...f.photos] },
      `Added office photograph: ${photo.caption}`
    );
    setPhotoCaption('');
    flash('ok', 'Added office photo record.');
  };

  const addMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mDesc.trim() || !mVendor.trim()) {
      flash('err', 'Maintenance description and vendor are required.');
      return;
    }
    const rec: FacilityMaintenanceRecord = {
      id: `fm-${Date.now()}`,
      date: mDate,
      category: mCat,
      description: mDesc.trim(),
      vendor: mVendor.trim(),
      costInr: Math.max(0, Number(mCost) || 0),
      status: 'Scheduled',
    };
    onUpdateFacilities(
      office.id,
      { maintenanceRecords: [rec, ...f.maintenanceRecords] },
      `Scheduled ${rec.category} maintenance: ${rec.description}`
    );
    setMDesc('');
    setMVendor('');
    setMCost('');
    flash('ok', `Scheduled facility maintenance for ${office.code}.`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-400" />
            Office Infrastructure & Facilities
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Building ownership, capacity, IT assets, utilities, documents, photographs, and maintenance logs.
          </p>
        </div>
        <select
          aria-label="Select regional office for facilities"
          value={office.id}
          onChange={(e) => onSelectOfficeId(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
        >
          {offices.map((o) => (
            <option key={o.id} value={o.id}>
              {o.code} — {o.name}
            </option>
          ))}
        </select>
      </div>

      {/* Building & capacity summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Ownership', value: f.ownershipStatus, tone: f.ownershipStatus === 'Owned' ? 'text-emerald-300' : 'text-amber-300' },
          { label: 'Building Area', value: `${f.areaSqFt.toLocaleString()} sq ft`, tone: 'text-slate-100' },
          { label: 'Seat Capacity', value: String(f.capacitySeats), tone: 'text-blue-300' },
          { label: 'Workstations', value: String(f.workstations), tone: 'text-cyan-300' },
          { label: 'Meeting Rooms', value: String(f.meetingRooms), tone: 'text-purple-300' },
          { label: 'Assets & IT', value: String(f.equipment.reduce((s, x) => s + x.quantity, 0)), tone: 'text-emerald-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{kpi.label}</div>
            <div className={`text-lg font-extrabold mt-1 ${kpi.tone}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Building details & Utilities */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Building & Ownership Details</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${f.ownershipStatus === 'Owned' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border-amber-500/30'}`}>
              {f.ownershipStatus}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Building Name</div>
              <div className="text-slate-100 font-semibold mt-0.5">{f.buildingName}</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Owner / Landlord</div>
              <div className="text-slate-100 font-semibold mt-0.5">{f.landlordOrOwner || 'ENIL Infrastructure'}</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Location</div>
              <div className="text-slate-100 font-medium mt-0.5">{office.city}, {office.state}</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Lease Expiry</div>
              <div className="text-slate-100 font-medium mt-0.5">{f.ownershipStatus === 'Owned' ? 'N/A (Owned)' : f.leaseExpiryDate || 'TBD'}</div>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-slate-300 mb-2">Utilities & Facilities (click to toggle)</div>
            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_UTILITIES_OPTIONS.map((util) => {
                const active = f.utilities.includes(util);
                return (
                  <button
                    key={util}
                    type="button"
                    onClick={() => toggleUtility(util)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {util}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* IT Equipment & Office Assets */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            IT Equipment & Office Assets ({f.equipment.length})
          </h4>
          <form onSubmit={addEquipment} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Asset name"
              value={eqName}
              onChange={(e) => setEqName(e.target.value)}
              className="col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
            />
            <select
              aria-label="Asset category"
              value={eqCat}
              onChange={(e) => setEqCat(e.target.value as 'IT Equipment' | 'Office Asset')}
              className="col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option>IT Equipment</option>
              <option>Office Asset</option>
            </select>
            <input
              type="number"
              min={1}
              aria-label="Quantity"
              value={eqQty}
              onChange={(e) => setEqQty(e.target.value)}
              className="col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </form>
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {f.equipment.map((eq) => (
              <div key={eq.id} className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-[11px]">
                <div>
                  <div className="font-semibold text-slate-100">{eq.name}</div>
                  <div className="text-[10px] text-slate-400">{eq.category}{eq.serialOrTag ? ` • ${eq.serialOrTag}` : ''}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-slate-200 font-bold">×{eq.quantity}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${
                    eq.condition === 'Operational'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}>
                    {eq.condition}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <label htmlFor="eqCondSelect">Default condition for new item:</label>
            <select
              id="eqCondSelect"
              value={eqCond}
              onChange={(e) => setEqCond(e.target.value as OfficeAssetItem['condition'])}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-[10px] text-slate-200"
            >
              <option>Operational</option>
              <option>Under Maintenance</option>
              <option>Reserve</option>
            </select>
          </div>
        </div>

        {/* Documents & Photographs */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            Lease, Ownership & Compliance Documents
          </h4>
          <form onSubmit={addDocument} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Document filename (e.g. Lease_2026.pdf)"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className="col-span-6 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
            />
            <select
              aria-label="Document type"
              value={docType}
              onChange={(e) => setDocType(e.target.value as OfficeDocument['docType'])}
              className="col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
            >
              <option>Lease Agreement</option>
              <option>Ownership Deed</option>
              <option>Compliance Certificate</option>
              <option>Floor Plan</option>
              <option>Insurance</option>
            </select>
            <button type="submit" className="col-span-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-semibold">
              Save
            </button>
          </form>
          <div className="space-y-1.5">
            {f.documents.map((d) => (
              <div key={d.id} className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2 text-[11px]">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-100 truncate">{d.name}</div>
                  <div className="text-[10px] text-slate-400">{d.docType} • {d.uploadedAt}</div>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">{d.sizeLabel}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <h5 className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-sky-400" />
              Office Photographs ({f.photos.length})
            </h5>
            <form onSubmit={addPhoto} className="flex gap-2">
              <input
                type="text"
                placeholder="Photo caption (e.g. Conference Suite Wing B)"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
              />
              <button type="submit" className="px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 rounded-lg text-[11px] font-semibold">
                Add Photo
              </button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {f.photos.map((ph) => (
                <div key={ph.id} className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4 text-blue-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-200 truncate">{ph.caption}</div>
                    <div className="text-[10px] text-slate-400">{ph.addedAt}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Facility Maintenance Records */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            Facility Maintenance Records ({f.maintenanceRecords.length})
          </h4>
          <form onSubmit={addMaintenance} className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <select
                aria-label="Maintenance category"
                value={mCat}
                onChange={(e) => setMCat(e.target.value as FacilityMaintenanceRecord['category'])}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
              >
                <option>Electrical</option>
                <option>HVAC</option>
                <option>Civil</option>
                <option>Networking</option>
                <option>Security</option>
                <option>Housekeeping</option>
              </select>
              <input
                type="date"
                aria-label="Maintenance date"
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
              />
              <input
                type="number"
                min={0}
                placeholder="Cost (INR)"
                value={mCost}
                onChange={(e) => setMCost(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-100"
              />
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                placeholder="Work description"
                value={mDesc}
                onChange={(e) => setMDesc(e.target.value)}
                className="col-span-6 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
              />
              <input
                type="text"
                placeholder="Vendor"
                value={mVendor}
                onChange={(e) => setMVendor(e.target.value)}
                className="col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
              />
              <button type="submit" className="col-span-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-semibold">
                Log
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {f.maintenanceRecords.length === 0 ? (
              <div className="text-[11px] text-slate-500 py-6 text-center bg-slate-950/40 rounded-lg border border-dashed border-slate-800">
                No facility maintenance logs recorded for this office yet.
              </div>
            ) : (
              f.maintenanceRecords.map((rec) => (
                <div key={rec.id} className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-[11px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-100">{rec.description}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {rec.category} • {rec.vendor} • {rec.date}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border shrink-0 flex items-center gap-1 ${
                      rec.status === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : rec.status === 'In Progress'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}>
                      {rec.status === 'Completed' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      {rec.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-mono mt-1.5">{fmtInr(rec.costInr)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface OperationsTabProps {
  state: SuperAdminState;
  offices: RegionalOffice[];
  metricsMap: Map<string, RegionalOfficeMetrics>;
  selectedOfficeId: string;
  onSelectOfficeId: (id: string) => void;
}

const PROJ_STYLE: Record<ZoneProjectRecord['status'], string> = {
  Survey: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Installation: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Commissioning: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  Operational: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Maintenance: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export const RegionalOfficeOperationsTab: React.FC<OperationsTabProps> = ({
  state,
  offices,
  metricsMap,
  selectedOfficeId,
  onSelectOfficeId,
}) => {
  const office = offices.find((o) => o.id === selectedOfficeId) || offices[0];
  if (!office) return null;

  const metrics = metricsMap.get(office.id);
  const managedDistricts = state.districts.filter(
    (d) => office.districtIds.includes(d.id) || d.regionalOfficeId === office.id
  );
  const distSet = new Set(managedDistricts.map((d) => d.id));
  const assignedSchools = state.schools.filter((s) => distSet.has(s.districtId));
  const officeProjects = (state.zoneProjects || []).filter((p) => office.projectIds.includes(p.id));
  const workforce = (state.employees || []).filter((e) => office.assignedEmployeeIds.includes(e.id));
  const contractors = Array.from(new Set(officeProjects.map((p) => p.contractor).filter(Boolean)));
  const subcontractors = Array.from(
    new Set(officeProjects.map((p) => p.subcontractor).filter((s) => s && s !== 'Unassigned'))
  );
  const utilPct =
    office.finance.budgetInr > 0
      ? Math.min(100, Math.round((office.finance.invoicedInr / office.finance.budgetInr) * 100))
      : 0;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            Regional Office Operations & Billing Summary
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Projects, districts, schools, workforce, contractors, maintenance, approvals, and regional expenditure.
          </p>
        </div>
        <select
          aria-label="Select regional office for operations"
          value={office.id}
          onChange={(e) => onSelectOfficeId(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
        >
          {offices.map((o) => (
            <option key={o.id} value={o.id}>
              {o.code} — {o.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Assigned Projects', value: officeProjects.length, icon: <Briefcase className="w-3.5 h-3.5 text-blue-400" /> },
          { label: 'Managed Districts', value: managedDistricts.length, icon: <Building2 className="w-3.5 h-3.5 text-cyan-400" /> },
          { label: 'Assigned Schools', value: assignedSchools.length, icon: <SchoolIcon className="w-3.5 h-3.5 text-emerald-400" /> },
          { label: 'Workforce', value: workforce.length, icon: <Users className="w-3.5 h-3.5 text-purple-400" /> },
          { label: 'Maint. Requests', value: metrics?.maintenanceRequests || 0, icon: <Wrench className="w-3.5 h-3.5 text-amber-400" /> },
          { label: 'Pending Approvals', value: office.finance.pendingApprovals, icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> },
        ].map((k) => (
          <div key={k.label} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
              <span>{k.label}</span>
              {k.icon}
            </div>
            <div className="text-xl font-extrabold text-white mt-1.5">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Expenses & Billing Summary */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
            Regional Expenses & Billing Summary
          </h4>
          <span className="text-[11px] font-semibold text-slate-300">
            Budget Utilization: <span className="text-emerald-300 font-bold">{utilPct}%</span>
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Annual Budget</div>
            <div className="text-base font-extrabold text-slate-100 mt-1">{fmtInr(office.finance.budgetInr)}</div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Invoiced</div>
            <div className="text-base font-extrabold text-blue-300 mt-1">{fmtInr(office.finance.invoicedInr)}</div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Pending Verification</div>
            <div className="text-base font-extrabold text-amber-300 mt-1">{fmtInr(office.finance.pendingVerificationInr)}</div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Disbursed / Paid</div>
            <div className="text-base font-extrabold text-emerald-300 mt-1">{fmtInr(office.finance.paidInr)}</div>
          </div>
        </div>
        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full" style={{ width: `${utilPct}%` }} />
        </div>
      </div>

      {/* Projects & progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Assigned Projects & Installation Status ({officeProjects.length})
          </h4>
          {officeProjects.length === 0 ? (
            <div className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-800 rounded-lg">
              No projects linked to this regional office yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {officeProjects.map((p) => (
                <div key={p.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">
                          {p.code}
                        </span>
                        <span className="text-xs font-bold text-white">{p.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {p.capacityKw} kW • Contractor: {p.contractor} • Target: {p.targetDate}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${PROJ_STYLE[p.status]}`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    <div>
                      <div className="flex justify-between text-slate-400"><span>Survey</span><span className="text-slate-200 font-semibold">{p.surveyCompletionPct}%</span></div>
                      <div className="h-1.5 rounded-full bg-slate-800 mt-1"><div className="h-full bg-sky-400 rounded-full" style={{ width: `${p.surveyCompletionPct}%` }} /></div>
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-400"><span>Install</span><span className="text-slate-200 font-semibold">{p.installationProgressPct}%</span></div>
                      <div className="h-1.5 rounded-full bg-slate-800 mt-1"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${p.installationProgressPct}%` }} /></div>
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-400"><span>Commission</span><span className="text-slate-200 font-semibold">{p.commissioningProgressPct}%</span></div>
                      <div className="h-1.5 rounded-full bg-slate-800 mt-1"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.commissioningProgressPct}%` }} /></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contractors, Schools & Workforce Summary */}
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Contractor Associations</h4>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold mb-1">Main Contractors</div>
              <div className="flex flex-wrap gap-1.5">
                {contractors.length > 0 ? contractors.map((c) => (
                  <span key={c} className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[10px] text-slate-200">{c}</span>
                )) : <span className="text-[11px] text-slate-500">None mapped</span>}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold mb-1">Subcontractors</div>
              <div className="flex flex-wrap gap-1.5">
                {subcontractors.length > 0 ? subcontractors.map((c) => (
                  <span key={c} className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-300">{c}</span>
                )) : <span className="text-[11px] text-slate-500">None mapped</span>}
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Assigned Schools ({assignedSchools.length})
            </h4>
            {assignedSchools.length === 0 ? (
              <div className="text-[11px] text-slate-500">No schools linked yet.</div>
            ) : (
              assignedSchools.map((s) => (
                <div key={s.id} className="bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-2 text-[11px]">
                  <div className="font-semibold text-slate-100">{s.name}</div>
                  <div className="text-[10px] text-slate-400">{s.code} • {s.totalCapacityKw} kW • {s.buildings.reduce((sum, b) => sum + b.solarPlants.length, 0)} plant(s)</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
