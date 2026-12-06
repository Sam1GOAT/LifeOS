import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  UserPlus,
  Users,
  Share2,
  Copy,
  Check,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';

interface StudyGroupMatcherWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface TimeSlot {
  day: string;
  startHour: number; // 0-23
  endHour: number; // 1-24
}

interface PeerCandidate {
  id: string;
  name: string;
  course: string;
  topicFocus: string;
  studyStyle: string;
  slots: TimeSlot[];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function computeSlotOverlap(userSlots: TimeSlot[], peerSlots: TimeSlot[]): { totalHours: number; sharedWindows: string[] } {
  let totalHours = 0;
  const sharedWindows: string[] = [];

  userSlots.forEach((u) => {
    peerSlots.forEach((p) => {
      if (u.day === p.day) {
        const start = Math.max(u.startHour, p.startHour);
        const end = Math.min(u.endHour, p.endHour);
        if (end > start) {
          totalHours += end - start;
          sharedWindows.push(`${u.day} ${start}:00–${end}:00`);
        }
      }
    });
  });

  return { totalHours, sharedWindows };
}

export const StudyGroupMatcherWorkspace: React.FC<StudyGroupMatcherWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [peers, setPeers] = useState<PeerCandidate[]>(() =>
    LocalStoreService.load<PeerCandidate[]>(STORAGE_KEYS.STUDY_PEERS, [])
  );

  // User's own study profile
  const [userCourse, setUserCourse] = useState('');
  const [userStyle, setUserStyle] = useState('Practice Problems & Discussion');
  const [userSlots, setUserSlots] = useState<TimeSlot[]>([]);
  const [userSlotDay, setUserSlotDay] = useState('Tue');
  const [userSlotStart, setUserSlotStart] = useState(16);
  const [userSlotEnd, setUserSlotEnd] = useState(18);

  // Add classmate/group form
  const [peerName, setPeerName] = useState('');
  const [peerCourse, setPeerCourse] = useState('');
  const [peerTopic, setPeerTopic] = useState('');
  const [peerStyle, setPeerStyle] = useState('Practice Problems & Discussion');
  const [peerDay, setPeerDay] = useState('Tue');
  const [peerStart, setPeerStart] = useState(16);
  const [peerEnd, setPeerEnd] = useState(19);

  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const persistPeers = (next: PeerCandidate[]) => {
    setPeers(next);
    LocalStoreService.save(STORAGE_KEYS.STUDY_PEERS, next);
  };

  const handleAddUserSlot = () => {
    if (userSlotEnd <= userSlotStart) return;
    setUserSlots([...userSlots, { day: userSlotDay, startHour: userSlotStart, endHour: userSlotEnd }]);
  };

  const handleAddPeer = () => {
    if (!peerName.trim() || peerEnd <= peerStart) return;
    const item: PeerCandidate = {
      id: `peer-${Date.now()}`,
      name: peerName.trim(),
      course: peerCourse.trim() || userCourse.trim() || 'Shared Course',
      topicFocus: peerTopic.trim() || 'General Exam Prep',
      studyStyle: peerStyle,
      slots: [{ day: peerDay, startHour: peerStart, endHour: peerEnd }],
    };
    const next = [item, ...peers];
    persistPeers(next);
    setSelectedPeerId(item.id);
    setPeerName('');
    setPeerTopic('');
  };

  const rankedPeers = peers
    .map((p) => {
      const overlap = computeSlotOverlap(userSlots, p.slots);
      const courseMatch =
        userCourse.trim() && p.course.toLowerCase().includes(userCourse.trim().toLowerCase()) ? 35 : 0;
      const styleMatch = p.studyStyle === userStyle ? 15 : 0;
      const timeScore = Math.min(50, overlap.totalHours * 15);
      const score = Math.min(100, courseMatch + styleMatch + timeScore);
      return { peer: p, overlap, score };
    })
    .sort((a, b) => b.score - a.score);

  const selectedEntry =
    rankedPeers.find((r) => r.peer.id === selectedPeerId) || rankedPeers[0] || null;

  const invitationSlip = selectedEntry
    ? `Study Session Invitation
Course: ${selectedEntry.peer.course}
Study Partner(s): ${selectedEntry.peer.name}
Focus Topic: ${selectedEntry.peer.topicFocus}
Format: ${selectedEntry.peer.studyStyle}
Mutual Schedule Overlap: ${
        selectedEntry.overlap.sharedWindows.length > 0
          ? selectedEntry.overlap.sharedWindows.join(', ')
          : 'No overlapping time slots yet — add your availability to match'
      }`
    : '';

  const handleCopyInvite = () => {
    if (!invitationSlip) return;
    IntelligenceEngineService.copyToClipboard(invitationSlip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={invitationSlip ? handleCopyInvite : undefined}
      />

      <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-200 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-sky-300 block">Local Schedule Overlap Coordinator (No Fake Profiles)</strong>
          <span>
            LifeOS runs offline without a central student network. Enter your own availability and add real classmates you want to coordinate with to calculate true hour-by-hour overlap and generate a shareable invitation note.
          </span>
        </div>
      </div>

      {/* Your Availability & Preferences */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">Step 1: Your Course & Available Hours</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Course / Subject:</label>
            <input
              type="text"
              value={userCourse}
              onChange={(e) => setUserCourse(e.target.value)}
              placeholder="e.g. MATH 201 or Organic Chemistry"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Preferred Study Style:</label>
            <select
              value={userStyle}
              onChange={(e) => setUserStyle(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            >
              <option>Practice Problems & Discussion</option>
              <option>Quiet Silent Study (Pomodoro)</option>
              <option>Flashcard & Quiz Review</option>
            </select>
          </div>
        </div>

        {/* Add User Time Slot */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-white/5">
          <span className="text-slate-400">Add your free slot:</span>
          <select
            value={userSlotDay}
            onChange={(e) => setUserSlotDay(e.target.value)}
            className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
          >
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={23}
            value={userSlotStart}
            onChange={(e) => setUserSlotStart(Number(e.target.value))}
            className="w-16 p-2 rounded-xl bg-slate-900 border border-white/10 text-white font-mono"
          />
          <span className="text-slate-400">to</span>
          <input
            type="number"
            min={1}
            max={24}
            value={userSlotEnd}
            onChange={(e) => setUserSlotEnd(Number(e.target.value))}
            className="w-16 p-2 rounded-xl bg-slate-900 border border-white/10 text-white font-mono"
          />
          <button
            onClick={handleAddUserSlot}
            className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold"
          >
            + Add Slot
          </button>

          <div className="flex flex-wrap gap-1.5 ml-2">
            {userSlots.map((s, idx) => (
              <span
                key={idx}
                onClick={() => setUserSlots(userSlots.filter((_, i) => i !== idx))}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono cursor-pointer"
                title="Click to remove"
              >
                {s.day} {s.startHour}:00–{s.endHour}:00 ×
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Add Classmate / Candidate Form */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3 text-xs">
        <span className="font-semibold text-white block">Step 2: Add Classmate / Study Group Candidate</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={peerName}
            onChange={(e) => setPeerName(e.target.value)}
            placeholder="Classmate Name *"
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
          <input
            type="text"
            value={peerCourse}
            onChange={(e) => setPeerCourse(e.target.value)}
            placeholder="Course (defaults to yours)"
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
          <input
            type="text"
            value={peerTopic}
            onChange={(e) => setPeerTopic(e.target.value)}
            placeholder="Topic / Goal"
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={peerStyle}
            onChange={(e) => setPeerStyle(e.target.value)}
            className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
          >
            <option>Practice Problems & Discussion</option>
            <option>Quiet Silent Study (Pomodoro)</option>
            <option>Flashcard & Quiz Review</option>
          </select>
          <span className="text-slate-400">Their slot:</span>
          <select
            value={peerDay}
            onChange={(e) => setPeerDay(e.target.value)}
            className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
          >
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={23}
            value={peerStart}
            onChange={(e) => setPeerStart(Number(e.target.value))}
            className="w-16 p-2 rounded-xl bg-slate-900 border border-white/10 text-white font-mono"
          />
          <span className="text-slate-400">to</span>
          <input
            type="number"
            min={1}
            max={24}
            value={peerEnd}
            onChange={(e) => setPeerEnd(Number(e.target.value))}
            className="w-16 p-2 rounded-xl bg-slate-900 border border-white/10 text-white font-mono"
          />
          <button
            onClick={handleAddPeer}
            disabled={!peerName.trim()}
            className="ml-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Classmate
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {rankedPeers.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Ranked Schedule Matches ({rankedPeers.length})</span>
            </h3>
            {rankedPeers.map(({ peer, overlap, score }) => {
              const isSelected = selectedEntry?.peer.id === peer.id;
              return (
                <div
                  key={peer.id}
                  onClick={() => setSelectedPeerId(peer.id)}
                  className={`p-5 rounded-3xl border cursor-pointer transition-all space-y-2 ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{peer.name}</h4>
                      <span className="text-xs text-cyan-300">{peer.course}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono font-bold text-xs">
                        {score}% Fit
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          persistPeers(peers.filter((item) => item.id !== peer.id));
                        }}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-300">
                    <strong>Mutual Overlap: </strong>
                    <span className="text-emerald-300 font-mono">
                      {overlap.totalHours} hr(s){overlap.sharedWindows.length ? ` (${overlap.sharedWindows.join(', ')})` : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Style: {peer.studyStyle} • Topic: {peer.topicFocus}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Shareable Study Invitation</h3>
              </div>
              <div className="p-5 rounded-2xl bg-[#060a12] border border-white/10 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {invitationSlip}
              </div>
            </div>
            <button
              onClick={handleCopyInvite}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Invitation!' : 'Copy Invitation Text'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Add your available time slots and classmates above to compute true schedule overlap.
        </div>
      )}
    </div>
  );
};
