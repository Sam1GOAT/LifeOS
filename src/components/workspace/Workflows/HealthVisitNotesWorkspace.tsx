import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import {
  ClipboardList,
  User,
  Stethoscope,
  Plus,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';

interface HealthVisitNotesWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface VisitRecord {
  id: string;
  doctorName: string;
  specialty: string;
  clinic: string;
  visitDate: string;
  clinicalDirectives: { id: string; instruction: string; category: string; sourceSnippet: string }[];
  patientPersonalNotes: { id: string; note: string; category: string }[];
  followUpTasks: { id: string; task: string; dueDate: string; completed: boolean }[];
}

export const HealthVisitNotesWorkspace: React.FC<HealthVisitNotesWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [visits, setVisits] = useState<VisitRecord[]>(() =>
    LocalStoreService.load<VisitRecord[]>(STORAGE_KEYS.HEALTH_VISITS, [])
  );
  const [activeVisitId, setActiveVisitId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<VisitRecord[]>(STORAGE_KEYS.HEALTH_VISITS, []);
    return loaded[0]?.id || null;
  });

  // New Visit Form
  const [showNewVisit, setShowNewVisit] = useState(visits.length === 0);
  const [doctorName, setDoctorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [clinic, setClinic] = useState('');
  const [visitDate, setVisitDate] = useState('');

  // Entries for active visit
  const [newDirective, setNewDirective] = useState('');
  const [newDirectiveSource, setNewDirectiveSource] = useState('');
  const [newDirectiveCategory, setNewDirectiveCategory] = useState('Medication Order');
  const [newNote, setNewNote] = useState('');
  const [newFollowUp, setNewFollowUp] = useState('');
  const [newFollowUpDate, setNewFollowUpDate] = useState('');
  const [copied, setCopied] = useState(false);

  const persistVisits = (next: VisitRecord[]) => {
    setVisits(next);
    LocalStoreService.save(STORAGE_KEYS.HEALTH_VISITS, next);
  };

  const activeVisit = visits.find((v) => v.id === activeVisitId) || null;

  const handleCreateVisit = () => {
    if (!doctorName.trim() && !clinic.trim()) return;
    const created: VisitRecord = {
      id: `visit-${Date.now()}`,
      doctorName: doctorName.trim() || 'Provider Not Specified',
      specialty: specialty.trim() || 'General Visit',
      clinic: clinic.trim() || 'Clinic Not Specified',
      visitDate: visitDate.trim() || new Date().toLocaleDateString(),
      clinicalDirectives: [],
      patientPersonalNotes: [],
      followUpTasks: [],
    };
    const next = [created, ...visits];
    persistVisits(next);
    setActiveVisitId(created.id);
    setDoctorName('');
    setSpecialty('');
    setClinic('');
    setVisitDate('');
    setShowNewVisit(false);
  };

  const updateActiveVisit = (updater: (v: VisitRecord) => VisitRecord) => {
    if (!activeVisit) return;
    persistVisits(visits.map((v) => (v.id === activeVisit.id ? updater(v) : v)));
  };

  const handleAddDirective = () => {
    if (!newDirective.trim()) return;
    updateActiveVisit((v) => ({
      ...v,
      clinicalDirectives: [
        ...v.clinicalDirectives,
        {
          id: `dir-${Date.now()}`,
          instruction: newDirective.trim(),
          category: newDirectiveCategory,
          sourceSnippet: newDirectiveSource.trim() || newDirective.trim(),
        },
      ],
    }));
    setNewDirective('');
    setNewDirectiveSource('');
  };

  const handleAddFollowUp = () => {
    if (!newFollowUp.trim()) return;
    updateActiveVisit((v) => ({
      ...v,
      followUpTasks: [
        ...v.followUpTasks,
        {
          id: `f-${Date.now()}`,
          task: newFollowUp.trim(),
          dueDate: newFollowUpDate.trim() || 'TBD',
          completed: false,
        },
      ],
    }));
    setNewFollowUp('');
    setNewFollowUpDate('');
  };

  const handleAddPatientNote = () => {
    if (!newNote.trim()) return;
    updateActiveVisit((v) => ({
      ...v,
      patientPersonalNotes: [
        ...v.patientPersonalNotes,
        { id: `p-${Date.now()}`, note: newNote.trim(), category: 'Patient Note' },
      ],
    }));
    setNewNote('');
  };

  const handleExport = () => {
    if (!activeVisit) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Health Visit Record - ${activeVisit.doctorName}`,
      [
        {
          heading: 'Visit Metadata',
          content: `Provider: ${activeVisit.doctorName} (${activeVisit.specialty})\nFacility: ${activeVisit.clinic} | Date: ${activeVisit.visitDate}`,
        },
        {
          heading: 'Clinician-Provided Directives',
          content: activeVisit.clinicalDirectives.length
            ? activeVisit.clinicalDirectives
                .map((d) => `- [${d.category}] **${d.instruction}**\n  *Source*: "${d.sourceSnippet}"`)
                .join('\n\n')
            : 'None recorded.',
        },
        {
          heading: 'Patient Personal Notes',
          content: activeVisit.patientPersonalNotes.length
            ? activeVisit.patientPersonalNotes.map((p) => `- ${p.note}`).join('\n')
            : 'None recorded.',
        },
        {
          heading: 'Follow-Up Tasks',
          content: activeVisit.followUpTasks.length
            ? activeVisit.followUpTasks
                .map((t) => `- [${t.completed ? 'x' : ' '}] ${t.task} (Due: ${t.dueDate})`)
                .join('\n')
            : 'None recorded.',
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
        onExportMarkdown={activeVisit ? handleExport : undefined}
      />

      {/* Visit Selector & New Visit Trigger */}
      <div className="p-5 rounded-3xl glass-panel border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {visits.map((v) => (
            <button
              key={v.id}
              onClick={() => setActiveVisitId(v.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeVisit?.id === v.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-300 border border-white/5 hover:bg-slate-800'
              }`}
            >
              {v.visitDate} — {v.doctorName}
            </button>
          ))}
          {visits.length === 0 && (
            <span className="text-xs text-slate-400">No visit records saved yet.</span>
          )}
        </div>

        <button
          onClick={() => setShowNewVisit(!showNewVisit)}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Visit Record</span>
        </button>
      </div>

      {/* New Visit Form */}
      {showNewVisit && (
        <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-white">Create Healthcare Visit Record</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              placeholder="Provider / Clinician Name"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Specialty (Optional)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              placeholder="Clinic / Hospital Name"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowNewVisit(false)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300">
              Cancel
            </button>
            <button
              onClick={handleCreateVisit}
              disabled={!doctorName.trim() && !clinic.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
            >
              Create Visit Record
            </button>
          </div>
        </div>
      )}

      {activeVisit && (
        <>
          <div className="p-6 rounded-3xl glass-panel border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white">{activeVisit.doctorName}</h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-medium">
                    {activeVisit.specialty}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {activeVisit.clinic} • {activeVisit.visitDate}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 flex items-center gap-2"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Export Visit Summary'}</span>
              </button>
              <button
                onClick={() => {
                  const next = visits.filter((v) => v.id !== activeVisit.id);
                  persistVisits(next);
                  setActiveVisitId(next[0]?.id || null);
                }}
                className="p-2 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 hover:bg-rose-900/50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Clinician Directives + Follow-ups */}
            <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-emerald-400" />
                  <span>Clinician-Provided Information ({activeVisit.clinicalDirectives.length})</span>
                </h3>
                <UncertaintyBadge tier="source_text" />
              </div>

              <div className="space-y-3">
                {activeVisit.clinicalDirectives.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-2xl glass-card-subtle border border-emerald-500/20 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-semibold uppercase">
                        {d.category}
                      </span>
                      <button
                        onClick={() =>
                          updateActiveVisit((v) => ({
                            ...v,
                            clinicalDirectives: v.clinicalDirectives.filter((item) => item.id !== d.id),
                          }))
                        }
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-white leading-relaxed font-medium">{d.instruction}</p>
                    <div className="p-2 rounded-lg bg-slate-950/80 text-[11px] font-mono text-slate-400">
                      Source quote: "{d.sourceSnippet}"
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5 space-y-2 text-xs">
                <span className="font-semibold text-slate-300 block">Add Clinician Instruction:</span>
                <input
                  type="text"
                  value={newDirective}
                  onChange={(e) => setNewDirective(e.target.value)}
                  placeholder="Instruction given by clinician..."
                  className="w-full p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                />
                <div className="flex gap-2">
                  <select
                    value={newDirectiveCategory}
                    onChange={(e) => setNewDirectiveCategory(e.target.value)}
                    className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                  >
                    <option>Medication Order</option>
                    <option>Diagnostic Order</option>
                    <option>Diet & Activity</option>
                  </select>
                  <input
                    type="text"
                    value={newDirectiveSource}
                    onChange={(e) => setNewDirectiveSource(e.target.value)}
                    placeholder="Exact source note snippet (optional)"
                    className="w-full p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                  />
                  <button
                    onClick={handleAddDirective}
                    disabled={!newDirective.trim()}
                    className="px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Follow-up Tasks */}
              <div className="pt-3 border-t border-white/5 space-y-3">
                <span className="text-xs font-semibold text-white block">
                  Follow-up Tasks ({activeVisit.followUpTasks.length}):
                </span>
                {activeVisit.followUpTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() =>
                      updateActiveVisit((v) => ({
                        ...v,
                        followUpTasks: v.followUpTasks.map((item) =>
                          item.id === t.id ? { ...item, completed: !item.completed } : item
                        ),
                      }))
                    }
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      t.completed
                        ? 'bg-emerald-950/20 border-emerald-500/30 line-through text-slate-500'
                        : 'bg-slate-900/60 border-white/5 text-slate-200'
                    }`}
                  >
                    <span>{t.task}</span>
                    <span className="text-[10px] font-mono text-cyan-400">{t.dueDate}</span>
                  </div>
                ))}

                <div className="flex gap-2 text-xs">
                  <input
                    type="text"
                    value={newFollowUp}
                    onChange={(e) => setNewFollowUp(e.target.value)}
                    placeholder="Follow-up task..."
                    className="w-full p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                  />
                  <input
                    type="date"
                    value={newFollowUpDate}
                    onChange={(e) => setNewFollowUpDate(e.target.value)}
                    className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                  />
                  <button
                    onClick={handleAddFollowUp}
                    disabled={!newFollowUp.trim()}
                    className="px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Patient Personal Notes */}
            <div className="p-6 rounded-3xl glass-panel border border-indigo-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Your Personal Notes & Questions ({activeVisit.patientPersonalNotes.length})</span>
                </h3>
                <UncertaintyBadge tier="user_provided" />
              </div>

              <div className="space-y-3">
                {activeVisit.patientPersonalNotes.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl glass-card-subtle border border-indigo-500/20 flex items-start justify-between gap-2 text-xs"
                  >
                    <p className="text-slate-200 leading-relaxed">"{p.note}"</p>
                    <button
                      onClick={() =>
                        updateActiveVisit((v) => ({
                          ...v,
                          patientPersonalNotes: v.patientPersonalNotes.filter((item) => item.id !== p.id),
                        }))
                      }
                      className="text-slate-500 hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-3">
                <span className="text-xs font-semibold text-slate-300 block">
                  Add Personal Note or Unanswered Question:
                </span>
                <textarea
                  rows={3}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Write your own impressions or questions..."
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-600 resize-none"
                />
                <button
                  onClick={handleAddPatientNote}
                  disabled={!newNote.trim()}
                  className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Personal Note</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
