import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Plus,
  Trash2,
  Printer,
  HelpCircle,
  Activity,
  Check,
} from 'lucide-react';

interface ClinicPrepBuddyWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface SymptomEntry {
  id: string;
  symptom: string;
  onsetDate: string;
  severity: number;
  triggers: string;
  whatRelievesIt: string;
}

interface DoctorQuestion {
  id: string;
  question: string;
  category: 'Diagnosis' | 'Medication' | 'Daily Living' | 'Tests';
  priority: 'High' | 'Medium';
}

export const ClinicPrepBuddyWorkspace: React.FC<ClinicPrepBuddyWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>(() =>
    LocalStoreService.load<SymptomEntry[]>(STORAGE_KEYS.SYMPTOMS, [])
  );
  const [questions, setQuestions] = useState<DoctorQuestion[]>(() =>
    LocalStoreService.load<DoctorQuestion[]>(STORAGE_KEYS.DOCTOR_QUESTIONS, [])
  );

  const [newSymptomName, setNewSymptomName] = useState('');
  const [newOnsetDate, setNewOnsetDate] = useState('');
  const [newTriggers, setNewTriggers] = useState('');
  const [newRelief, setNewRelief] = useState('');
  const [newSeverity, setNewSeverity] = useState(5);

  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionCategory, setNewQuestionCategory] = useState<DoctorQuestion['category']>('Diagnosis');
  const [newQuestionPriority, setNewQuestionPriority] = useState<DoctorQuestion['priority']>('High');
  const [copied, setCopied] = useState(false);

  const persistSymptoms = (next: SymptomEntry[]) => {
    setSymptoms(next);
    LocalStoreService.save(STORAGE_KEYS.SYMPTOMS, next);
  };

  const persistQuestions = (next: DoctorQuestion[]) => {
    setQuestions(next);
    LocalStoreService.save(STORAGE_KEYS.DOCTOR_QUESTIONS, next);
  };

  const handleAddSymptom = () => {
    if (!newSymptomName.trim()) return;
    const entry: SymptomEntry = {
      id: `sym-${Date.now()}`,
      symptom: newSymptomName.trim(),
      onsetDate: newOnsetDate.trim() || 'Date not specified',
      severity: newSeverity,
      triggers: newTriggers.trim() || 'Not specified',
      whatRelievesIt: newRelief.trim() || 'Not specified',
    };
    const next = [...symptoms, entry].sort((a, b) => a.onsetDate.localeCompare(b.onsetDate));
    persistSymptoms(next);
    setNewSymptomName('');
    setNewOnsetDate('');
    setNewTriggers('');
    setNewRelief('');
    setNewSeverity(5);
  };

  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) return;
    const q: DoctorQuestion = {
      id: `q-${Date.now()}`,
      question: newQuestionText.trim(),
      category: newQuestionCategory,
      priority: newQuestionPriority,
    };
    persistQuestions([...questions, q]);
    setNewQuestionText('');
  };

  const handleExportBrief = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Patient Appointment Preparation Brief`,
      [
        {
          heading: 'Chronological Symptom Timeline',
          content: symptoms.length
            ? symptoms
                .map(
                  (s, i) =>
                    `### ${i + 1}. ${s.symptom}\n- **Onset Date**: ${s.onsetDate}\n- **Severity**: ${s.severity}/10\n- **Triggers**: ${s.triggers}\n- **Relieved By**: ${s.whatRelievesIt}`
                )
                .join('\n\n')
            : 'No symptoms recorded.',
        },
        {
          heading: 'Prioritized Questions for Clinician',
          content: questions.length
            ? questions
                .map((q, i) => `${i + 1}. [${q.priority.toUpperCase()}] (${q.category}) ${q.question}`)
                .join('\n')
            : 'No questions recorded.',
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
        onExportMarkdown={symptoms.length || questions.length ? handleExportBrief : undefined}
      />

      {/* Intro Header */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-medium">
            Appointment Preparation
          </span>
          <h2 className="text-xl font-bold text-white mt-1">
            Build Your Symptom Timeline & Question Sheet
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-1">
            Record your actual symptoms, onset dates, triggers, and questions below to export a clean, editable summary for your visit.
          </p>
        </div>

        {(symptoms.length > 0 || questions.length > 0) && (
          <button
            onClick={handleExportBrief}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Printer className="w-4 h-4" />}
            <span>{copied ? 'Copied Brief!' : 'Export Appointment Brief'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Symptom Timeline */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Symptom Timeline ({symptoms.length})</span>
          </h3>

          {symptoms.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-dashed border-white/10 text-xs text-slate-500 text-center">
              No symptoms logged yet. Add your first symptom below.
            </div>
          ) : (
            <div className="space-y-3">
              {symptoms.map((s, idx) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl glass-card-subtle border border-white/10 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      {idx + 1}. {s.symptom}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                        Severity: {s.severity}/10
                      </span>
                      <button
                        onClick={() => persistSymptoms(symptoms.filter((item) => item.id !== s.id))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                    <div>
                      <span className="text-slate-500 block">Onset Date:</span>
                      <span className="text-slate-200">{s.onsetDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Triggers:</span>
                      <span className="text-slate-200">{s.triggers}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400">
                    <span className="text-slate-500">Relieved by: </span>
                    <span className="text-emerald-300">{s.whatRelievesIt}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Symptom Form */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-3 text-xs">
            <span className="font-semibold text-slate-300 block">Add Symptom Entry:</span>
            <input
              type="text"
              value={newSymptomName}
              onChange={(e) => setNewSymptomName(e.target.value)}
              placeholder="Describe symptom in your own words..."
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-600"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={newOnsetDate}
                onChange={(e) => setNewOnsetDate(e.target.value)}
                className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white"
              />
              <input
                type="text"
                value={newTriggers}
                onChange={(e) => setNewTriggers(e.target.value)}
                placeholder="What triggers/worsens it?"
                className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-600"
              />
            </div>
            <input
              type="text"
              value={newRelief}
              onChange={(e) => setNewRelief(e.target.value)}
              placeholder="What relieves it (optional)?"
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-600"
            />
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Severity: {newSeverity}/10</span>
              <input
                type="range"
                min="1"
                max="10"
                value={newSeverity}
                onChange={(e) => setNewSeverity(Number(e.target.value))}
                className="w-32 accent-cyan-400"
              />
              <button
                onClick={handleAddSymptom}
                disabled={!newSymptomName.trim()}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Doctor Questions */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>Questions for Your Clinician ({questions.length})</span>
          </h3>

          {questions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-dashed border-white/10 text-xs text-slate-500 text-center">
              No questions added yet. Record your questions below so you don&apos;t forget them during the appointment.
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl glass-card-subtle border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400">#{idx + 1}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {q.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          q.priority === 'High'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {q.priority} Priority
                      </span>
                      <button
                        onClick={() => persistQuestions(questions.filter((item) => item.id !== q.id))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-white font-medium leading-relaxed">"{q.question}"</p>
                </div>
              ))}
            </div>
          )}

          {/* Add Question Form */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-3 text-xs">
            <span className="font-semibold text-slate-300 block">Add Question:</span>
            <input
              type="text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="Write your question for the appointment..."
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-600"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <select
                  value={newQuestionCategory}
                  onChange={(e) => setNewQuestionCategory(e.target.value as DoctorQuestion['category'])}
                  className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                >
                  <option value="Diagnosis">Diagnosis</option>
                  <option value="Medication">Medication</option>
                  <option value="Tests">Tests</option>
                  <option value="Daily Living">Daily Living</option>
                </select>
                <select
                  value={newQuestionPriority}
                  onChange={(e) => setNewQuestionPriority(e.target.value as DoctorQuestion['priority'])}
                  className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                </select>
              </div>
              <button
                onClick={handleAddQuestion}
                disabled={!newQuestionText.trim()}
                className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
