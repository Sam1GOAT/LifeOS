import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import {
  Copy,
  Check,
  ShieldCheck,
  CheckSquare,
  Square,
  FileText,
} from 'lucide-react';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';

interface AccessibleAppointmentWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface AccommodationItem {
  id: string;
  category: 'Physical & Mobility' | 'Sensory & Environment' | 'Communication & Cognitive';
  title: string;
  description: string;
}

const ACCOMMODATION_OPTIONS: AccommodationItem[] = [
  {
    id: 'acc-1',
    category: 'Physical & Mobility',
    title: 'Wheelchair Transfer & Accessible Exam Table',
    description: 'Exam room with space for a wheelchair and an adjustable-height exam table or transfer assistance.',
  },
  {
    id: 'acc-2',
    category: 'Physical & Mobility',
    title: 'Step-Free / Elevator Access',
    description: 'Accessible path without stairs via ramp or working elevator.',
  },
  {
    id: 'acc-3',
    category: 'Sensory & Environment',
    title: 'Low-Sensory / Quiet Waiting Area',
    description: 'Quiet sub-waiting area or dimmed lighting to prevent sensory overload.',
  },
  {
    id: 'acc-4',
    category: 'Sensory & Environment',
    title: 'Fragrance-Free Environment',
    description: 'Please minimize strong scents, perfumes, or scented sprays during the visit.',
  },
  {
    id: 'acc-5',
    category: 'Communication & Cognitive',
    title: 'Written Instructions & Extra Processing Time',
    description: 'Provide care instructions and next steps in clear written form with extra time for questions.',
  },
  {
    id: 'acc-6',
    category: 'Communication & Cognitive',
    title: 'Certified Sign Language (ASL) Interpreter',
    description: 'In-person or video remote sign language interpreter for the consultation.',
  },
];

export const AccessibleAppointmentWorkspace: React.FC<AccessibleAppointmentWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [patientName, setPatientName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectedAccommodations = ACCOMMODATION_OPTIONS.filter((a) => selectedIds.includes(a.id));
  const hasContent = selectedAccommodations.length > 0 || customNote.trim().length > 0;

  const generatedLetter = hasContent
    ? `To: Staff at ${clinicName.trim() || '[Clinic Name]'}
From: ${patientName.trim() || '[Your Name]'}
Regarding: Accessibility Requests for Appointment${appointmentDate.trim() ? ` on ${appointmentDate.trim()}` : ''}

Hello,

Ahead of my upcoming appointment, I am requesting the following access accommodations so my visit goes smoothly:

${selectedAccommodations.map((a, i) => `${i + 1}. [${a.category}] ${a.title}: ${a.description}`).join('\n\n')}${
        customNote.trim()
          ? `${selectedAccommodations.length > 0 ? '\n\n' : ''}Additional Request:\n- ${customNote.trim()}`
          : ''
      }

Thank you for confirming whether these accommodations can be arranged before my visit.

Sincerely,
${patientName.trim() || '[Your Name]'}`
    : '';

  const handleCopy = () => {
    if (!generatedLetter) return;
    IntelligenceEngineService.copyToClipboard(generatedLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={generatedLetter ? handleCopy : undefined}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Accommodation Selector */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="space-y-3 text-xs pb-3 border-b border-white/5">
            <span className="font-semibold text-white block">Your Appointment Details:</span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Your Name:</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Clinic Name:</label>
                <input
                  type="text"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="Enter clinic name"
                  className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Appointment Date & Time:</label>
              <input
                type="text"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                placeholder="e.g. Dec 12 at 2:00 PM"
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              />
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-semibold text-white block">
              Select Accommodations You Want to Communicate:
            </span>

            <div className="space-y-2">
              {ACCOMMODATION_OPTIONS.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleSelect(item.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'bg-emerald-950/20 border-emerald-500/40 text-white'
                        : 'bg-slate-900/50 border-white/5 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="mt-0.5 text-emerald-400 shrink-0">
                      {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-500" />}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{item.title}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Describe Your Own Access Need (Optional):</label>
              <textarea
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Describe any specific need in your own wording (no medical diagnoses are inferred or added)..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white resize-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Formatted Letter Preview */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Generated Accessibility Note</span>
              </h3>
            </div>

            {generatedLetter ? (
              <div className="p-5 rounded-2xl bg-[#060a12] border border-white/10 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto">
                {generatedLetter}
              </div>
            ) : (
              <div className="p-10 rounded-2xl bg-slate-900/40 border border-dashed border-white/10 text-center text-xs text-slate-500">
                Select one or more access needs or enter a custom request on the left to generate your editable note.
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> Uses only your stated needs
            </span>
            <button
              onClick={handleCopy}
              disabled={!generatedLetter}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-medium flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Note'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
