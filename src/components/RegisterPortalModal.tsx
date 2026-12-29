import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Building2,
  Sparkles,
  Layers,
  ArrowRight,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Portal, PortalModule } from '../types/portal';
import { registerNewPortal } from '../utils/portalManager';

interface RegisterPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingPortals: Portal[];
  onPortalCreated: (newPortal: Portal, updatedPortals: Portal[]) => void;
}

export const RegisterPortalModal: React.FC<RegisterPortalModalProps> = ({
  isOpen,
  onClose,
  existingPortals,
  onPortalCreated,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [department, setDepartment] = useState('Operations & Technology');
  const [tagline, setTagline] = useState('');
  const [leadRole, setLeadRole] = useState('');
  const [status, setStatus] = useState<Portal['status']>('active');

  // Initial Module definition
  const [moduleName, setModuleName] = useState('');
  const [moduleCode, setModuleCode] = useState('');
  const [moduleDesc, setModuleDesc] = useState('');
  const [moduleCategory, setModuleCategory] = useState<PortalModule['category']>('operations');
  const [featureInputs, setFeatureInputs] = useState<string[]>([
    'Core Workflow Processing',
    'Real-time Operational Tracking',
    'Governance & SLA Monitoring',
  ]);
  const [newFeatureText, setNewFeatureText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddFeature = () => {
    if (newFeatureText.trim()) {
      setFeatureInputs([...featureInputs, newFeatureText.trim()]);
      setNewFeatureText('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFeatureInputs(featureInputs.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const result = registerNewPortal(existingPortals, {
      name,
      code,
      department,
      tagline: tagline || `Unified enterprise centerline portal for ${department}`,
      leadRole: leadRole || 'Department Executive',
      status,
      initialModule: moduleName.trim()
        ? {
            name: moduleName,
            code: moduleCode || `${code}-M1`,
            description: moduleDesc || `Core operational functionality for ${moduleName}`,
            category: moduleCategory,
            features: featureInputs.filter((f) => f.trim().length > 0),
          }
        : undefined,
    });

    if (!result.success || !result.portal) {
      setErrorMsg(result.error || 'Failed to register portal.');
      return;
    }

    onPortalCreated(result.portal, result.updatedPortals);
    onClose();
  };

  // Quick preset loader to help the user test in one click
  const loadPreset = (presetType: 'supplyChain' | 'legal' | 'manufacturing') => {
    if (presetType === 'supplyChain') {
      setName('Supply Chain & Freight Logistics');
      setCode('SCM-05');
      setDepartment('Supply Chain & Logistics');
      setTagline('Global multi-modal freight routing, customs compliance, and fleet telemetry');
      setLeadRole('Chief Supply Chain Officer');
      setModuleName('Container Fleet & Customs Gateway');
      setModuleCode('SCM-FLT');
      setModuleDesc('End-to-end container tracking, port terminal clearance, and demurrage alerts');
      setFeatureInputs([
        'Real-time Maritime & Air Cargo Telemetry',
        'Customs Automated EDI Clearing Pipeline',
        'Demurrage & Storage Surcharge Mitigation',
        'Multi-carrier Routing Rate Optimization',
      ]);
    } else if (presetType === 'legal') {
      setName('Legal, IP & Corporate Counsel');
      setCode('LGL-06');
      setDepartment('Legal & Corporate Affairs');
      setTagline('Patent portfolios, contract lifecycle repository, litigation tracker, and compliance');
      setLeadRole('General Counsel');
      setModuleName('Intellectual Property & Patents');
      setModuleCode('LGL-PAT');
      setModuleDesc('Global patent docketing, trademark renewals, and infringement monitoring');
      setFeatureInputs([
        'Global Patent Trademark Docketing Matrix',
        'Automated IP Infringement Crawlers',
        'Non-Disclosure Agreement (NDA) Generator',
        'Litigation Hold & Discovery Evidence Vault',
      ]);
    } else {
      setName('Smart Manufacturing & Plant Ops');
      setCode('MFG-07');
      setDepartment('Manufacturing & Plant Operations');
      setTagline('Factory floor IoT telemetry, predictive maintenance, and quality assurance control');
      setLeadRole('VP of Global Manufacturing');
      setModuleName('Plant IoT & Predictive Maintenance');
      setModuleCode('MFG-IOT');
      setModuleDesc('Real-time sensor telemetry, vibration anomaly alerts, and downtime reduction');
      setFeatureInputs([
        'Factory Sensor Telemetry Feeds',
        'Predictive Machine Vibration Analysis',
        'Scrap Rate & Quality Yield Optimization',
        'Shift Worker Safety & Incident Logging',
      ]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Register New Enterprise Portal
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Centerline Integrator
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Plug in your portal name, code, and module functionalities into the central web app
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Quick presets helper */}
          <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Need inspiration? Auto-fill with a standard enterprise template:</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => loadPreset('supplyChain')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors"
              >
                Supply Chain
              </button>
              <button
                type="button"
                onClick={() => loadPreset('legal')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors"
              >
                Legal & IP
              </button>
              <button
                type="button"
                onClick={() => loadPreset('manufacturing')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors"
              >
                Plant Ops
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Portal Core Identity */}
          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-400 border-b border-slate-800 pb-1.5 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>1. Portal Centerline Identity</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Portal Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Global Supply Chain & Logistics"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!code && e.target.value) {
                      // Auto suggest code
                      const letters = e.target.value
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 4);
                      setCode(`${letters}-0${existingPortals.length + 1}`);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Portal Code <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SCM-05"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Department / Business Unit
                </label>
                <input
                  type="text"
                  placeholder="e.g. Supply Chain & Logistics"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Executive Lead Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chief Supply Chain Officer"
                  value={leadRole}
                  onChange={(e) => setLeadRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Portal Purpose & Tagline
              </label>
              <input
                type="text"
                placeholder="Brief summary of mission and scope for the enterprise dashboard"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Section 2: Initial Module & Functionalities */}
          <div className="space-y-4 pt-2">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-800 pb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>2. Initial Module & Functional Capabilities</span>
              </div>
              <span className="text-[10px] text-slate-400 font-normal">
                You can add more modules anytime
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Module Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fleet Logistics Gateway"
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={moduleCategory}
                  onChange={(e) => setModuleCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="operations">Operations</option>
                  <option value="analytics">Analytics</option>
                  <option value="management">Management</option>
                  <option value="governance">Governance</option>
                  <option value="workflows">Workflows</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Module Functional Description
              </label>
              <textarea
                rows={2}
                placeholder="What does this module achieve in your business operations?"
                value={moduleDesc}
                onChange={(e) => setModuleDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>

            {/* Functionalities list */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Functional Features & Capabilities</span>
                <span className="text-[10px] text-slate-400">
                  {featureInputs.length} capabilities defined
                </span>
              </label>

              <div className="space-y-1.5 mb-2.5">
                {featureInputs.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/70 text-xs text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                      {feat}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-slate-400 hover:text-rose-400 p-1"
                      aria-label="Remove feature"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add feature input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add another functionality (e.g. Automated Clearing, Carrier Rate Bidding)..."
                  value={newFeatureText}
                  onChange={(e) => setNewFeatureText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
            >
              <span>Register & Launch Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
