import React, { useMemo, useState } from 'react';
import { Search, Shield, ArrowUpRight, Clock } from 'lucide-react';
import { SchoolRecord, SuperAdminSection, SuperAdminState } from '../types';
import { runGlobalSearch } from '../masterConfigLogic';

interface Props {
  state: SuperAdminState;
  allSchools: SchoolRecord[];
  onNavigate: (sec: SuperAdminSection) => void;
  onAddRecentSearch: (q: string) => void;
}

const CATEGORIES = [
  'All',
  'Users',
  'Employees',
  'Departments',
  'Designations',
  'Zones',
  'Regional Offices',
  'Districts',
  'Schools',
  'Contractors',
  'Subcontractors',
  'Vendors',
  'OEMs',
  'Equipment',
  'Materials',
  'Projects',
  'Purchase Orders',
  'Documents',
];

export const GlobalSearchView: React.FC<Props> = ({
  state,
  allSchools,
  onNavigate,
  onAddRecentSearch,
}) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [status, setStatus] = useState('All');
  const [zoneId, setZoneId] = useState('All');

  const currentAdmin = state.users.find((u) => u.isCurrentAdmin) || state.users[0];
  const recent = state.recentSearches || ['WAAREE', 'CHENNAI', 'BOQ', 'EQ-INV-25', 'APEX'];

  const results = useMemo(
    () =>
      runGlobalSearch(state, allSchools, query, {
        category: cat,
        status,
        zoneId,
        allowedZoneIds: currentAdmin.zoneIds,
      }),
    [state, allSchools, query, cat, status, zoneId, currentAdmin.zoneIds]
  );

  const handleSearchCommit = (term: string) => {
    setQuery(term);
    if (term.trim().length >= 2) onAddRecentSearch(term.trim());
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" />
            <span>Global Search & Filtering</span>
          </h2>
          <p className="text-xs text-slate-400">
            Unified indexed search across users, organisation units, schools, partners, equipment, materials, projects & documents.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
          <Shield className="w-3.5 h-3.5" /> Scope: {currentAdmin.zoneIds.includes('ALL') ? 'All Zones (Authorised)' : currentAdmin.zoneIds.join(', ')}
        </span>
      </div>

      {/* Search Bar & Filters */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchCommit(query);
          }}
          className="relative"
        >
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by code, UDISE, SKU, employee ID, name, or document code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-blue-500 outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select aria-label="Filter category" value={cat} onChange={(e) => setCat(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Suspended">Suspended</option>
          </select>
          <select aria-label="Filter zone" value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white">
            <option value="All">All Authorised Zones</option>
            {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          <span className="ml-auto text-[11px] font-mono text-slate-400">{results.length} record(s) found</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-500 flex items-center gap-1 mr-1"><Clock className="w-3 h-3" /> Quick / Recent:</span>
          {recent.map((tag) => (
            <button
              key={tag}
              onClick={() => setQuery(tag)}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[10px]"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
            <tr>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Code / ID</th>
              <th className="py-2.5 px-3">Record</th>
              <th className="py-2.5 px-3">Details</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {results.slice(0, 60).map((r) => (
              <tr key={`${r.category}-${r.id}`} className="hover:bg-slate-800/40">
                <td className="py-2.5 px-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 whitespace-nowrap">
                    {r.category}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-mono text-blue-300 whitespace-nowrap">{r.code}</td>
                <td className="py-2.5 px-3 font-semibold text-white">{r.title}</td>
                <td className="py-2.5 px-3 text-slate-400">{r.subtitle}</td>
                <td className="py-2.5 px-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 capitalize">{r.status}</span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => onNavigate(r.targetSection as SuperAdminSection)}
                    aria-label={`Open ${r.title}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300"
                  >
                    Open <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {results.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No authorised records matched "{query}". Try a different keyword or clear filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
