import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import {
  CheckCircle2,
  XCircle,
  GraduationCap,
  Clock,
  Plus,
  Trash2,
  HelpCircle,
} from 'lucide-react';

interface ScholarshipNavigatorWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface Scholarship {
  id: string;
  name: string;
  donor: string;
  amount: string;
  deadline: string;
  minGpa: number | null;
  eligibleMajors: string[];
  requiresFirstGen: boolean;
  minVolunteerHours: number | null;
  requiredDocs: string[];
  essayPrompt: string;
  sourceUrlSnippet: string;
}

interface StudentProfile {
  gpa: string;
  major: string;
  isFirstGen: string; // 'yes' | 'no' | ''
  volunteerHours: string;
}

export const ScholarshipNavigatorWorkspace: React.FC<ScholarshipNavigatorWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [scholarships, setScholarships] = useState<Scholarship[]>(() =>
    LocalStoreService.load<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, [])
  );
  const [profile, setProfile] = useState<StudentProfile>(() =>
    LocalStoreService.load<StudentProfile>(STORAGE_KEYS.SCHOLARSHIP_PROFILE, {
      gpa: '',
      major: '',
      isFirstGen: '',
      volunteerHours: '',
    })
  );
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []);
    return loaded[0]?.id || null;
  });

  // Add scholarship form
  const [showAdd, setShowAdd] = useState(scholarships.length === 0);
  const [name, setName] = useState('');
  const [donor, setDonor] = useState('');
  const [amount, setAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [minGpa, setMinGpa] = useState('');
  const [eligibleMajors, setEligibleMajors] = useState('');
  const [requiresFirstGen, setRequiresFirstGen] = useState(false);
  const [minVolunteerHours, setMinVolunteerHours] = useState('');
  const [requiredDocs, setRequiredDocs] = useState('');
  const [essayPrompt, setEssayPrompt] = useState('');
  const [sourceUrlSnippet, setSourceUrlSnippet] = useState('');

  const updateProfile = (patch: Partial<StudentProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    LocalStoreService.save(STORAGE_KEYS.SCHOLARSHIP_PROFILE, next);
  };

  const persistScholarships = (next: Scholarship[]) => {
    setScholarships(next);
    LocalStoreService.save(STORAGE_KEYS.SCHOLARSHIPS, next);
  };

  const handleAddScholarship = () => {
    if (!name.trim()) return;
    const item: Scholarship = {
      id: `sch-${Date.now()}`,
      name: name.trim(),
      donor: donor.trim() || 'Unspecified Sponsor',
      amount: amount.trim() || 'Amount not specified',
      deadline: deadline.trim() || 'No deadline entered',
      minGpa: minGpa ? Number(minGpa) : null,
      eligibleMajors: eligibleMajors
        ? eligibleMajors.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Any'],
      requiresFirstGen,
      minVolunteerHours: minVolunteerHours ? Number(minVolunteerHours) : null,
      requiredDocs: requiredDocs
        ? requiredDocs.split(',').map((d) => d.trim()).filter(Boolean)
        : [],
      essayPrompt: essayPrompt.trim(),
      sourceUrlSnippet: sourceUrlSnippet.trim() || 'No requirement source URL/snippet attached.',
    };
    const next = [item, ...scholarships];
    persistScholarships(next);
    setSelectedId(item.id);
    setName('');
    setDonor('');
    setAmount('');
    setDeadline('');
    setMinGpa('');
    setEligibleMajors('');
    setRequiresFirstGen(false);
    setMinVolunteerHours('');
    setRequiredDocs('');
    setEssayPrompt('');
    setSourceUrlSnippet('');
    setShowAdd(false);
  };

  const selectedSch = scholarships.find((s) => s.id === selectedId) || null;

  const parsedGpa = profile.gpa !== '' ? Number(profile.gpa) : null;
  const parsedVol = profile.volunteerHours !== '' ? Number(profile.volunteerHours) : null;

  const gpaStatus: 'met' | 'missing' | 'uncertain' =
    !selectedSch || selectedSch.minGpa === null
      ? 'uncertain'
      : parsedGpa === null
      ? 'uncertain'
      : parsedGpa >= selectedSch.minGpa
      ? 'met'
      : 'missing';

  const majorStatus: 'met' | 'missing' | 'uncertain' =
    !selectedSch
      ? 'uncertain'
      : selectedSch.eligibleMajors.some((m) => m.toLowerCase() === 'any')
      ? 'met'
      : !profile.major.trim()
      ? 'uncertain'
      : selectedSch.eligibleMajors.some((m) =>
          m.toLowerCase().includes(profile.major.trim().toLowerCase())
        )
      ? 'met'
      : 'missing';

  const firstGenStatus: 'met' | 'missing' | 'uncertain' =
    !selectedSch || !selectedSch.requiresFirstGen
      ? 'met'
      : profile.isFirstGen === ''
      ? 'uncertain'
      : profile.isFirstGen === 'yes'
      ? 'met'
      : 'missing';

  const volunteerStatus: 'met' | 'missing' | 'uncertain' =
    !selectedSch || selectedSch.minVolunteerHours === null
      ? 'met'
      : parsedVol === null
      ? 'uncertain'
      : parsedVol >= selectedSch.minVolunteerHours
      ? 'met'
      : 'missing';

  const renderBadge = (status: 'met' | 'missing' | 'uncertain') => {
    if (status === 'met') return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (status === 'missing') return <XCircle className="w-4 h-4 text-rose-400 shrink-0" />;
    return <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader feature={feature} onBack={onBack} />

      {/* Student Profile Input Deck */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Your Academic Profile (Optional — Enter What You Choose to Share)
            </h2>
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Scholarship</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Cumulative GPA:</label>
            <input
              type="number"
              step="0.05"
              min="0"
              max="4.0"
              value={profile.gpa}
              onChange={(e) => updateProfile({ gpa: e.target.value })}
              placeholder="e.g. 3.5"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Major / Field of Study:</label>
            <input
              type="text"
              value={profile.major}
              onChange={(e) => updateProfile({ major: e.target.value })}
              placeholder="e.g. Biology"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">First-Generation Student?</label>
            <select
              value={profile.isFirstGen}
              onChange={(e) => updateProfile({ isFirstGen: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            >
              <option value="">Not specified</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Volunteer Hours:</label>
            <input
              type="number"
              value={profile.volunteerHours}
              onChange={(e) => updateProfile({ volunteerHours: e.target.value })}
              placeholder="e.g. 40"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* Add Scholarship Form */}
      {showAdd && (
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-white">Add Scholarship to Compare</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Scholarship Name *"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={donor}
              onChange={(e) => setDonor(e.target.value)}
              placeholder="Sponsor / Organization"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Award Amount (e.g. $5,000)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="number"
              step="0.1"
              value={minGpa}
              onChange={(e) => setMinGpa(e.target.value)}
              placeholder="Min GPA (blank if none)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="number"
              value={minVolunteerHours}
              onChange={(e) => setMinVolunteerHours(e.target.value)}
              placeholder="Min Volunteer Hrs (blank if none)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={eligibleMajors}
              onChange={(e) => setEligibleMajors(e.target.value)}
              placeholder="Eligible Majors (comma-separated, or 'Any')"
              className="sm:col-span-2 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <label className="flex items-center gap-2 text-slate-300 px-2">
              <input
                type="checkbox"
                checked={requiresFirstGen}
                onChange={(e) => setRequiresFirstGen(e.target.checked)}
                className="accent-cyan-400"
              />
              <span>Requires First-Gen</span>
            </label>
            <input
              type="text"
              value={requiredDocs}
              onChange={(e) => setRequiredDocs(e.target.value)}
              placeholder="Required Docs (comma-separated, e.g. Transcript, Essay)"
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={essayPrompt}
              onChange={(e) => setEssayPrompt(e.target.value)}
              placeholder="Essay Prompt (optional)"
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={sourceUrlSnippet}
              onChange={(e) => setSourceUrlSnippet(e.target.value)}
              placeholder="Official eligibility source URL or quoted requirement rule"
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            {scholarships.length > 0 && (
              <button onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
            )}
            <button
              onClick={handleAddScholarship}
              disabled={!name.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
            >
              Save Scholarship
            </button>
          </div>
        </div>
      )}

      {scholarships.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Scholarships List */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-slate-300 block">
              Saved Scholarships ({scholarships.length}):
            </span>

            {scholarships.map((sch) => {
              const isSelected = selectedSch?.id === sch.id;
              return (
                <div
                  key={sch.id}
                  onClick={() => setSelectedId(sch.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-white">{sch.name}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = scholarships.filter((item) => item.id !== sch.id);
                        persistScholarships(next);
                        if (selectedId === sch.id) setSelectedId(next[0]?.id || null);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">{sch.donor} • {sch.amount}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Deadline: {sch.deadline}</span>
                    {sch.minGpa !== null && <span className="text-cyan-400 font-mono">Min GPA: {sch.minGpa}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Eligibility Audit */}
          {selectedSch && (
            <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono">
                  {selectedSch.donor}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedSch.name}</h2>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span className="text-emerald-400 font-bold">{selectedSch.amount}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-amber-300">
                    <Clock className="w-3.5 h-3.5" /> Deadline: {selectedSch.deadline}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-200 uppercase tracking-wider block">
                  Requirement-by-Requirement Evaluation:
                </span>

                <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {renderBadge(gpaStatus)}
                    <div>
                      <span className="font-semibold text-white">
                        GPA Requirement: {selectedSch.minGpa !== null ? selectedSch.minGpa : 'None stated'}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {parsedGpa !== null
                          ? `Your GPA: ${parsedGpa} (${gpaStatus === 'met' ? 'Apparently Met' : gpaStatus === 'missing' ? 'Below Threshold' : 'Unspecified'})`
                          : 'Enter your GPA above to evaluate'}
                      </span>
                    </div>
                  </div>
                  <UncertaintyBadge tier={gpaStatus === 'uncertain' ? 'uncertain' : 'calculated'} />
                </div>

                <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {renderBadge(majorStatus)}
                    <div>
                      <span className="font-semibold text-white">
                        Eligible Majors: {selectedSch.eligibleMajors.join(', ')}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {profile.major.trim() ? `Your major: ${profile.major}` : 'Enter your major above to evaluate'}
                      </span>
                    </div>
                  </div>
                  <UncertaintyBadge tier={majorStatus === 'uncertain' ? 'uncertain' : 'source_text'} />
                </div>

                {selectedSch.requiresFirstGen && (
                  <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {renderBadge(firstGenStatus)}
                      <div>
                        <span className="font-semibold text-white">First-Generation Status Required</span>
                        <span className="text-[11px] text-slate-400 block">
                          {profile.isFirstGen ? `Selected: ${profile.isFirstGen}` : 'Specify status above to evaluate'}
                        </span>
                      </div>
                    </div>
                    <UncertaintyBadge tier={firstGenStatus === 'uncertain' ? 'uncertain' : 'user_provided'} />
                  </div>
                )}

                {selectedSch.minVolunteerHours !== null && (
                  <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {renderBadge(volunteerStatus)}
                      <div>
                        <span className="font-semibold text-white">
                          Volunteer Hours Required: {selectedSch.minVolunteerHours}+ hrs
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          {parsedVol !== null ? `Your hours: ${parsedVol}` : 'Enter volunteer hours above'}
                        </span>
                      </div>
                    </div>
                    <UncertaintyBadge tier={volunteerStatus === 'uncertain' ? 'uncertain' : 'calculated'} />
                  </div>
                )}
              </div>

              {selectedSch.requiredDocs.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-2 text-xs">
                  <span className="font-semibold text-white block">Application Checklist:</span>
                  {selectedSch.requiredDocs.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedSch.essayPrompt && (
                <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 text-xs">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase block mb-1">
                    Essay Prompt:
                  </span>
                  <p className="text-slate-200">{selectedSch.essayPrompt}</p>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-900 border border-white/5 text-[11px] text-slate-400 font-mono">
                Source Requirement Reference: {selectedSch.sourceUrlSnippet}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
