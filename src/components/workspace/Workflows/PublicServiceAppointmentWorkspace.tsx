import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Printer,
  Check,
  Plus,
} from 'lucide-react';

interface PublicServiceAppointmentWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

type AppointmentType = 'DMV REAL ID' | 'Social Security Card' | 'Housing Authority Voucher';

interface DocumentRequirement {
  id: string;
  category: string;
  ruleTitle: string;
  acceptedExamples: string[];
  userHasIt: boolean;
  specialWarning?: string;
}

function getRequirementsFor(type: AppointmentType): DocumentRequirement[] {
  const templates: Record<AppointmentType, Omit<DocumentRequirement, 'userHasIt'>[]> = {
    'DMV REAL ID': [
      {
        id: 'doc-id',
        category: '1. Proof of Identity & Legal Presence',
        ruleTitle: 'One Original or Certified Document',
        acceptedExamples: ['Valid US Passport', 'Certified Birth Certificate', 'Permanent Resident Card'],
        specialWarning: 'Photocopies or phone photos are typically rejected.',
      },
      {
        id: 'doc-ssn',
        category: '2. Proof of Social Security Number',
        ruleTitle: 'Document displaying full SSN',
        acceptedExamples: ['Social Security Card', 'W-2 Form', '1099 Form'],
      },
      {
        id: 'doc-res-1',
        category: '3. Proof of Residency #1',
        ruleTitle: 'First document showing street address',
        acceptedExamples: ['Lease / Mortgage statement', 'Utility bill'],
      },
      {
        id: 'doc-res-2',
        category: '4. Proof of Residency #2',
        ruleTitle: 'Second document from a distinct source',
        acceptedExamples: ['Printed bank statement', 'Vehicle registration', 'Insurance bill'],
        specialWarning: 'Check whether your local office requires physical paper printouts rather than mobile apps.',
      },
    ],
    'Social Security Card': [
      {
        id: 'ssa-id',
        category: '1. Identity Document',
        ruleTitle: 'Unexpired Government Photo ID',
        acceptedExamples: ['Driver License', 'State ID', 'US Passport'],
      },
      {
        id: 'ssa-cit',
        category: '2. Citizenship / Immigration Evidence',
        ruleTitle: 'Original or Certified Record',
        acceptedExamples: ['US Birth Certificate', 'US Passport', 'DHS Work Authorization'],
      },
    ],
    'Housing Authority Voucher': [
      {
        id: 'hcv-inc',
        category: '1. Household Income Proof',
        ruleTitle: 'Recent consecutive pay stubs or benefit letters',
        acceptedExamples: ['Pay stubs (30–60 days)', 'SSI / SSDI / Unemployment award letter'],
      },
      {
        id: 'hcv-id',
        category: '2. Photo ID & Birth Records',
        ruleTitle: 'Identity for household members',
        acceptedExamples: ['State ID / Driver License', 'Birth certificates for dependents'],
      },
    ],
  };

  return templates[type].map((t) => ({ ...t, userHasIt: false }));
}

export const PublicServiceAppointmentWorkspace: React.FC<PublicServiceAppointmentWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [selectedType, setSelectedType] = useState<AppointmentType>('DMV REAL ID');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [situationSummary, setSituationSummary] = useState('');
  const [reqs, setReqs] = useState<DocumentRequirement[]>(() => getRequirementsFor('DMV REAL ID'));
  const [customDocTitle, setCustomDocTitle] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleHasDoc = (id: string) => {
    setReqs(reqs.map((r) => (r.id === id ? { ...r, userHasIt: !r.userHasIt } : r)));
  };

  const handleSwitchType = (type: AppointmentType) => {
    setSelectedType(type);
    setReqs(getRequirementsFor(type));
  };

  const handleAddCustomReq = () => {
    if (!customDocTitle.trim()) return;
    setReqs([
      ...reqs,
      {
        id: `custom-${Date.now()}`,
        category: `${reqs.length + 1}. Custom Requirement`,
        ruleTitle: customDocTitle.trim(),
        acceptedExamples: ['User added requirement'],
        userHasIt: false,
      },
    ]);
    setCustomDocTitle('');
  };

  const missingCount = reqs.filter((r) => !r.userHasIt).length;

  const handleExportChecklist = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Public Service Appointment Prep - ${selectedType}`,
      [
        {
          heading: 'Appointment Logistics',
          content: `Type: ${selectedType}\nOffice: ${officeLocation.trim() || 'Not specified'}\nDate & Time: ${appointmentDate.trim() || 'Not specified'}\nSituation Summary: ${situationSummary.trim() || 'None entered'}`,
        },
        {
          heading: 'Document Readiness Checklist',
          content: reqs
            .map(
              (r) =>
                `- [${r.userHasIt ? 'x' : ' '}] **${r.category}**: ${r.ruleTitle} (${r.acceptedExamples.join(', ')})`
            )
            .join('\n'),
        },
      ]
    );
    IntelligenceEngineService.copyToClipboard(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={handleExportChecklist}
      />

      {/* Appointment Type Picker */}
      <div className="flex flex-wrap items-center gap-2">
        {(['DMV REAL ID', 'Social Security Card', 'Housing Authority Voucher'] as AppointmentType[]).map((type) => (
          <button
            key={type}
            onClick={() => handleSwitchType(type)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold transition-all ${
              selectedType === type
                ? 'bg-sky-500 text-slate-950 font-bold shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Editable Logistics */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3 text-xs">
        <span className="font-semibold text-white block">Your Appointment Details:</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={officeLocation}
            onChange={(e) => setOfficeLocation(e.target.value)}
            placeholder="Office Name / Street Address"
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
          <input
            type="text"
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            placeholder="Appointment Date & Time"
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
        </div>
        <textarea
          rows={2}
          value={situationSummary}
          onChange={(e) => setSituationSummary(e.target.value)}
          placeholder="Briefly describe your situation or key questions to bring to the counter..."
          className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white resize-none"
        />
      </div>

      {/* Readiness Banner */}
      <div
        className={`p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          missingCount === 0
            ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
            : 'bg-amber-950/20 border-amber-500/40 text-amber-200'
        }`}
      >
        <div className="flex items-start gap-3.5">
          {missingCount === 0 ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          )}
          <div>
            <h3 className="text-base font-bold text-white">
              {missingCount === 0
                ? 'All Listed Documents Marked Ready'
                : `${missingCount} Required Item(s) Still Unchecked`}
            </h3>
            <p className="text-xs mt-0.5">
              Verify which physical documents you currently have before traveling to your appointment.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportChecklist}
          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 hover:border-sky-500/40 text-xs font-semibold text-white flex items-center gap-2 shrink-0"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Printer className="w-4 h-4" />}
          <span>{copied ? 'Copied Checklist!' : 'Export Checklist'}</span>
        </button>
      </div>

      {/* Checklist */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-sky-400" />
          <span>Document Checklist ({reqs.length} Items)</span>
        </h3>

        <div className="space-y-3">
          {reqs.map((r) => (
            <div
              key={r.id}
              className={`p-4 rounded-2xl border transition-all ${
                r.userHasIt
                  ? 'bg-emerald-950/15 border-emerald-500/30'
                  : 'bg-slate-900/60 border-amber-500/30'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white block">{r.category}</span>
                  <span className="text-[11px] text-slate-300 font-medium">{r.ruleTitle}</span>
                  <div className="text-[11px] text-slate-400 pt-1">
                    Examples: {r.acceptedExamples.join(' • ')}
                  </div>
                </div>

                <button
                  onClick={() => toggleHasDoc(r.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                    r.userHasIt
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-amber-300 border border-amber-500/30 hover:bg-slate-700'
                  }`}
                >
                  {r.userHasIt ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  <span>{r.userHasIt ? 'Packed' : 'Missing'}</span>
                </button>
              </div>

              {r.specialWarning && (
                <div className="mt-3 p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{r.specialWarning}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-2 text-xs pt-2">
          <input
            type="text"
            value={customDocTitle}
            onChange={(e) => setCustomDocTitle(e.target.value)}
            placeholder="Add another required item or question..."
            className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
          <button
            onClick={handleAddCustomReq}
            disabled={!customDocTitle.trim()}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-slate-950 font-semibold flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
};
