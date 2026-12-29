import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Building2,
  Compass,
  Layers,
  ArrowRight,
  AlertCircle,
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0a0908]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl rounded-[26px] lg-glass shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#a39589]/25 flex items-center justify-between bg-[#0a0908]/45">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full lg-tool flex items-center justify-center text-[#d6e9f7]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Register New Enterprise Portal</span>
                <span className="text-xs font-mono font-semibold text-[#d6e9f7]">
                  · Centerline Integrator
                </span>
              </h2>
              <p className="text-xs text-[#b5a89c]">
                Plug in your portal name, code, and module functionalities into the central web app
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#b5a89c] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Quick presets helper */}
          <div className="p-3.5 rounded-2xl lg-tile flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#dfd7ce]">
              <Compass className="w-4 h-4 text-[#f6d48f] shrink-0" />
              <span>Need inspiration? Auto-fill with a standard enterprise template:</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => loadPreset('supplyChain')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg lg-tile hover:bg-[#14110f]/80 text-white transition-colors"
              >
                Supply Chain
              </button>
              <button
                type="button"
                onClick={() => loadPreset('legal')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg lg-tile hover:bg-[#14110f]/80 text-white transition-colors"
              >
                Legal &amp; IP
              </button>
              <button
                type="button"
                onClick={() => loadPreset('manufacturing')}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg lg-tile hover:bg-[#14110f]/80 text-white transition-colors"
              >
                Plant Ops
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#e86a38]/20 border border-[#e86a38]/40 text-[#f6c4ae] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#e86a38]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Portal Core Identity */}
          <div className="space-y-4">
            <div className="text-xs font-bold tracking-wide text-[#d6e9f7] border-b border-[#a39589]/25 pb-1.5 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>1. Portal Centerline Identity</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Portal Full Name <span className="text-[#e86a38]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Global Supply Chain & Logistics"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!code && e.target.value) {
                      const letters = e.target.value
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 4);
                      setCode(`${letters}-0${existingPortals.length + 1}`);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Portal Code <span className="text-[#e86a38]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SCM-05"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white font-mono text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Department / Business Unit
                </label>
                <input
                  type="text"
                  placeholder="e.g. Supply Chain & Logistics"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Executive Lead Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chief Supply Chain Officer"
                  value={leadRole}
                  onChange={(e) => setLeadRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                Portal Purpose &amp; Tagline
              </label>
              <input
                type="text"
                placeholder="Brief summary of mission and scope for the enterprise dashboard"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
              />
            </div>
          </div>

          {/* Section 2: Initial Module & Functionalities */}
          <div className="space-y-4 pt-2">
            <div className="text-xs font-bold tracking-wide text-[#d6e9f7] border-b border-[#a39589]/25 pb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                <span>2. Initial Module &amp; Functional Capabilities</span>
              </div>
              <span className="text-[11px] text-[#b5a89c] font-normal">
                You can add more modules anytime
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Module Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fleet Logistics Gateway"
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                  Category
                </label>
                <select
                  value={moduleCategory}
                  onChange={(e) => setModuleCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs focus:outline-none focus:border-[#f6d48f] transition-colors"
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
              <label className="block text-xs font-semibold text-[#dfd7ce] mb-1">
                Module Functional Description
              </label>
              <textarea
                rows={2}
                placeholder="What does this module achieve in your business operations?"
                value={moduleDesc}
                onChange={(e) => setModuleDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors resize-none"
              />
            </div>

            {/* Functionalities list */}
            <div>
              <label className="block text-xs font-semibold text-[#dfd7ce] mb-1 flex items-center justify-between">
                <span>Functional Features &amp; Capabilities</span>
                <span className="text-[11px] text-[#b5a89c]">
                  {featureInputs.length} capabilities defined
                </span>
              </label>

              <div className="space-y-1.5 mb-2.5">
                {featureInputs.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3 py-1.5 rounded-xl lg-tile text-xs text-white/90"
                  >
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-[#b5a89c] hover:text-[#e86a38] p-1"
                      aria-label="Remove feature"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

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
                  className="flex-1 px-3 py-2 rounded-xl bg-[#0a0908]/70 border border-[#a39589]/35 text-white text-xs placeholder:text-[#8b8178] focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="px-3.5 py-2 rounded-xl lg-tile hover:bg-[#14110f]/80 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-[#a39589]/25 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl lg-tile hover:bg-white/10 text-xs font-semibold text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl lg-primary-btn text-xs font-bold flex items-center gap-2 transition-all"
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
