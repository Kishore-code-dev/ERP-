import React, { useMemo, useState } from 'react';
import { UploadCloud, Download, CheckCircle2, AlertTriangle, FileSpreadsheet, History } from 'lucide-react';
import { BulkDataJobRecord, SuperAdminState } from '../types';
import {
  EQUIPMENT_CATEGORIES,
  MATERIAL_CATEGORIES,
  SEED_BULK_JOBS,
  SEED_EQUIPMENT_CATALOG,
  SEED_MATERIAL_CATALOG,
  validateBulkMasterCsv,
} from '../masterConfigLogic';
import { exportToCsv } from '../masterDistrictSchoolLogic';

interface Props {
  state: SuperAdminState;
  onLogBulkJob: (job: BulkDataJobRecord) => void;
}

const SAMPLE_CSV = `code,name,category,spec
EQ-PNL-600,Waaree 600Wp TOPCon BiN,Solar Panels,600 Wp Dual-Glass
EQ-PNL-545,Duplicate Existing Module,Solar Panels,545 Wp Mono
,Missing Code Row,Inverters,25 kW
EQ-NEW-99,Wrong Category Sample,Unknown Type,Standard`;

export const BulkImportExportView: React.FC<Props> = ({ state, onLogBulkJob }) => {
  const jobs = state.bulkJobs || SEED_BULK_JOBS;
  const equipment = state.equipmentCatalog || SEED_EQUIPMENT_CATALOG;
  const materials = state.materialCatalog || SEED_MATERIAL_CATALOG;

  const [tab, setTab] = useState<'import' | 'export'>('import');
  const [entity, setEntity] = useState<'Equipment' | 'Materials'>('Equipment');
  const [rawCsv, setRawCsv] = useState(SAMPLE_CSV);
  const [exportFormat, setExportFormat] = useState<'CSV' | 'Excel' | 'PDF'>('CSV');
  const [selectedCols, setSelectedCols] = useState<string[]>(['code', 'name', 'category', 'status']);
  const [toast, setToast] = useState<string | null>(null);

  const previewRows = useMemo(() => {
    const existingCodes = entity === 'Equipment' ? equipment.map((e) => e.code) : materials.map((m) => m.sku);
    const validCats = entity === 'Equipment' ? EQUIPMENT_CATEGORIES : MATERIAL_CATEGORIES;
    return validateBulkMasterCsv(rawCsv, existingCodes, validCats);
  }, [rawCsv, entity, equipment, materials]);

  const validCount = previewRows.filter((r) => r.status === 'Valid').length;
  const dupCount = previewRows.filter((r) => r.status === 'Duplicate').length;
  const invCount = previewRows.filter((r) => r.status === 'Invalid').length;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleDownloadTemplate = () => {
    exportToCsv(
      `ENIL_${entity}_Import_Template.csv`,
      ['code', 'name', 'category', 'spec'],
      [[
        entity === 'Equipment' ? 'EQ-EX-001' : 'MAT-EX-001',
        'Sample Item Name',
        entity === 'Equipment' ? 'Solar Panels' : 'Electrical Cables',
        'Technical specification',
      ]]
    );
    notify(`Downloaded ${entity} CSV template`);
  };

  const handleCommitImport = () => {
    if (previewRows.length === 0) return;
    onLogBulkJob({
      id: `bj-${Date.now()}`,
      time: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor: 'Aishvarya S',
      direction: 'Import',
      entity,
      format: 'CSV',
      totalRows: previewRows.length,
      successRows: validCount,
      failedRows: dupCount + invCount,
      status: dupCount + invCount === 0 ? 'Completed' : validCount > 0 ? 'Partial' : 'Failed',
      notes: `${validCount} valid imported (demo), ${dupCount} duplicate, ${invCount} invalid`,
    });
    notify(`Logged bulk import summary: ${validCount} valid, ${dupCount + invCount} skipped`);
  };

  const handleExportDataset = () => {
    const src =
      entity === 'Equipment'
        ? equipment.map((e) => ({ code: e.code, name: e.name, category: e.category, status: e.status, extra: e.ratedCapacity }))
        : materials.map((m) => ({ code: m.sku, name: m.name, category: m.category, status: m.status, extra: m.warehouseRef }));
    const rows = src.map((row) =>
      selectedCols.map((col) => (row as Record<string, string>)[col] || '')
    );
    if (exportFormat === 'CSV' || exportFormat === 'Excel') {
      exportToCsv(`ENIL_${entity}_Export.csv`, selectedCols, rows);
    }
    onLogBulkJob({
      id: `bj-${Date.now()}`,
      time: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor: 'Aishvarya S',
      direction: 'Export',
      entity,
      format: exportFormat,
      totalRows: rows.length,
      successRows: rows.length,
      failedRows: 0,
      status: 'Completed',
      notes: `Columns: ${selectedCols.join(', ')}`,
    });
    notify(`Exported ${rows.length} ${entity} record(s) as ${exportFormat}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-400" />
            <span>Bulk Data Import & Export</span>
          </h2>
          <p className="text-xs text-slate-400">
            CSV/Excel validation preview with duplicate & missing-field detection, custom column exports, and job history.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <button onClick={() => setTab('import')} className={`px-3.5 py-1.5 rounded-lg font-bold ${tab === 'import' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Bulk Import</button>
          <button onClick={() => setTab('export')} className={`px-3.5 py-1.5 rounded-lg font-bold ${tab === 'export' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>Bulk Export</button>
        </div>
      </div>

      {toast && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="text-slate-400 font-semibold">Target Dataset:</label>
        <select aria-label="Target dataset" value={entity} onChange={(e) => setEntity(e.target.value as any)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white">
          <option value="Equipment">Equipment Catalog ({equipment.length})</option>
          <option value="Materials">Material Catalog ({materials.length})</option>
        </select>
        {tab === 'import' && (
          <button onClick={handleDownloadTemplate} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Download Template
          </button>
        )}
      </div>

      {tab === 'import' ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5"><UploadCloud className="w-4 h-4 text-blue-400" /> Paste or Edit CSV Input</span>
              <span className="text-[11px] text-slate-400">Columns: code, name, category, spec</span>
            </div>
            <textarea rows={5} value={rawCsv} onChange={(e) => setRawCsv(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-[11px]" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-3 font-mono text-[11px]">
                <span className="text-emerald-300">Valid: {validCount}</span>
                <span className="text-amber-300">Duplicate: {dupCount}</span>
                <span className="text-rose-300">Invalid: {invCount}</span>
              </div>
              <button onClick={handleCommitImport} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold">
                Run Validated Import
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                <tr><th className="py-2 px-3">Row</th><th className="py-2 px-3">Code</th><th className="py-2 px-3">Name</th><th className="py-2 px-3">Category</th><th className="py-2 px-3">Validation Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {previewRows.map((r) => (
                  <tr key={r.rowNum}>
                    <td className="py-2 px-3 font-mono text-slate-400">#{r.rowNum}</td>
                    <td className="py-2 px-3 font-mono text-blue-300">{r.code || '—'}</td>
                    <td className="py-2 px-3 text-white">{r.name || '—'}</td>
                    <td className="py-2 px-3">{r.category || '—'}</td>
                    <td className="py-2 px-3">
                      {r.status === 'Valid' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">Valid</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300">
                          <AlertTriangle className="w-3 h-3" /> {r.status}: {r.issues.join('; ')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="font-bold text-white mb-2">Select Export Columns</div>
              <div className="flex flex-wrap gap-2">
                {['code', 'name', 'category', 'status', 'extra'].map((col) => {
                  const checked = selectedCols.includes(col);
                  return (
                    <label key={col} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer capitalize">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedCols((prev) =>
                            e.target.checked ? [...prev, col] : prev.length > 1 ? prev.filter((c) => c !== col) : prev
                          )
                        }
                        className="accent-emerald-600"
                      />
                      <span>{col}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="font-bold text-white mb-2">Export Format</div>
              <div className="flex gap-2">
                {(['CSV', 'Excel', 'PDF'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setExportFormat(fmt)}
                    className={`px-3.5 py-2 rounded-lg border font-bold ${exportFormat === fmt ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-300'}`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={handleExportDataset} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export Authorised {entity} Dataset
          </button>
        </div>
      )}

      {/* History */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
        <div className="font-bold text-slate-200 flex items-center gap-1.5"><History className="w-4 h-4 text-blue-400" /> Import / Export Activity History</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/70 text-[10px] uppercase font-bold text-slate-400">
              <tr><th className="py-2 px-3">Time</th><th className="py-2 px-3">Type</th><th className="py-2 px-3">Entity</th><th className="py-2 px-3">Result</th><th className="py-2 px-3">Notes</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">{j.time}</td>
                  <td className="py-2 px-3 font-semibold text-white">{j.direction} ({j.format})</td>
                  <td className="py-2 px-3">{j.entity}</td>
                  <td className="py-2 px-3 font-mono whitespace-nowrap">
                    <span className="text-emerald-300">{j.successRows} ok</span>
                    {j.failedRows > 0 && <span className="text-rose-300 ml-1.5">{j.failedRows} failed</span>}
                  </td>
                  <td className="py-2 px-3 text-slate-400">{j.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
