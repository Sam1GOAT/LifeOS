import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { CarePlanResult, CarePlanTask } from '../../../types/workflows';
import { LifeOSDocument } from '../../../types/document';
import { SourceCitation } from '../../../types/uncertainty';
import { SourceEvidenceDrawer } from '../../ui/SourceEvidenceDrawer';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import { UnderstandingCheck } from '../../ui/UnderstandingCheck';
import { parseCarePlanDocument } from '../../../services/workflowParsers';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  FileText,
  Upload,
  Sparkles,
  Calendar,
  Clock,
  AlertOctagon,
  Eye,
  Check,
  Copy,
  Trash2,
  Plus,
} from 'lucide-react';

interface CarePlanTranslatorWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const CarePlanTranslatorWorkspace: React.FC<CarePlanTranslatorWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const savedDocs = LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, []);
  const [inputText, setInputText] = useState('');
  const [docTitle, setDocTitle] = useState('Pasted Care Instructions');
  const [savedTasks, setSavedTasks] = useState<CarePlanTask[]>(() =>
    LocalStoreService.load<CarePlanTask[]>(STORAGE_KEYS.CAREPLAN_TASKS, [])
  );
  const [planResult, setPlanResult] = useState<CarePlanResult | null>(() => {
    const initialTasks = LocalStoreService.load<CarePlanTask[]>(STORAGE_KEYS.CAREPLAN_TASKS, []);
    if (initialTasks.length === 0) return null;
    return {
      patientName: 'Saved Care Checklist',
      hospitalOrClinic: 'Local Browser Storage',
      dischargeDate: new Date().toLocaleDateString(),
      overviewSummary: `${initialTasks.length} care checklist item(s) restored from your saved workspace.`,
      tasks: initialTasks,
      understandingCheck: initialTasks.slice(0, 3).map((t, i) => ({
        id: `chk-${i + 1}`,
        prompt: `In your own words, what should you do for "${t.taskTitle}" (${t.timing})?`,
        conceptTested: t.category,
        userResponse: '',
        referenceSourceSnippet: t.source.exactSnippet,
      })),
      clarificationsRequired: [],
      clinicianDisclaimer:
        'LifeOS organizes instructions strictly from the text you provided. Contact a qualified clinician or pharmacist if any instructions conflict.',
    };
  });

  const [selectedCitation, setSelectedCitation] = useState<SourceCitation | null>(null);
  const [activeTab, setActiveTab] = useState<'checklist' | 'verify' | 'source'>('checklist');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  // Manual task entry
  const [manualTitle, setManualTitle] = useState('');
  const [manualInstructions, setManualInstructions] = useState('');
  const [manualTiming, setManualTiming] = useState('Morning');

  const persistTasks = (tasks: CarePlanTask[]) => {
    setSavedTasks(tasks);
    LocalStoreService.save(STORAGE_KEYS.CAREPLAN_TASKS, tasks);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setDocTitle(file.name);
      setInputText(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportSavedDoc = (docId: string) => {
    const found = savedDocs.find((d) => d.id === docId);
    if (!found) return;
    setDocTitle(found.name);
    setInputText(found.extractedText);
  };

  const handleRunProcessing = () => {
    if (!inputText.trim()) return;
    const parsed = parseCarePlanDocument(inputText, docTitle);
    setPlanResult(parsed);
    persistTasks(parsed.tasks);
  };

  const handleToggleTask = (taskId: string) => {
    if (!planResult) return;
    const updated = planResult.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setPlanResult({ ...planResult, tasks: updated });
    persistTasks(updated);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!planResult) return;
    const updated = planResult.tasks.filter((t) => t.id !== taskId);
    setPlanResult({ ...planResult, tasks: updated });
    persistTasks(updated);
  };

  const handleAddManualTask = () => {
    if (!manualTitle.trim() || !manualInstructions.trim()) return;
    const newTask: CarePlanTask = {
      id: `task-manual-${Date.now()}`,
      taskTitle: manualTitle.trim(),
      category: 'Medication',
      instructions: manualInstructions.trim(),
      timing: manualTiming,
      dateOrFrequency: 'User Added',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'user-manual',
        documentTitle: 'User Manual Entry',
        page: 1,
        section: 'Manual Input',
        exactSnippet: manualInstructions.trim(),
      },
    };
    const nextTasks = [...(planResult?.tasks || savedTasks), newTask];
    setPlanResult((prev) =>
      prev
        ? { ...prev, tasks: nextTasks }
        : {
            patientName: 'Care Checklist',
            hospitalOrClinic: 'User Provided',
            dischargeDate: new Date().toLocaleDateString(),
            overviewSummary: `${nextTasks.length} care checklist item(s).`,
            tasks: nextTasks,
            understandingCheck: [],
            clarificationsRequired: [],
            clinicianDisclaimer: 'Contact a clinician or pharmacist if instructions are unclear.',
          }
    );
    persistTasks(nextTasks);
    setManualTitle('');
    setManualInstructions('');
  };

  const handleExport = () => {
    if (!planResult) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `CarePlan Protocol - ${planResult.patientName}`,
      [
        {
          heading: 'Overview & Source',
          content: `${planResult.hospitalOrClinic} | Date: ${planResult.dischargeDate}\n\n${planResult.overviewSummary}`,
        },
        {
          heading: 'Structured Action Items',
          content: planResult.tasks
            .map(
              (t) =>
                `- [${t.completed ? 'x' : ' '}] **${t.taskTitle}** (${t.timing} / ${t.dateOrFrequency}): ${t.instructions}\n  *Source*: "${t.source.exactSnippet}"`
            )
            .join('\n\n'),
        },
      ]
    );
    IntelligenceEngineService.copyToClipboard(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const warningTasks = (planResult?.tasks || []).filter((t) => t.category === 'Warning Signs');
  const filteredTasks = (planResult?.tasks || []).filter((t) => {
    if (filterCategory === 'all') return true;
    return t.category.toLowerCase().includes(filterCategory.toLowerCase());
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={planResult ? handleExport : undefined}
      />

      {/* Input & Document Upload Card */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Step 1: Paste or Upload Your Care / Discharge Instructions
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {savedDocs.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => handleImportSavedDoc(e.target.value)}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-slate-200"
              >
                <option value="" disabled>
                  Import from Document Vault...
                </option>
                {savedDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}

            <label className="text-xs px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium transition-all flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload .txt / .md</span>
              <input type="file" accept=".txt,.md,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <textarea
          rows={6}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste your hospital discharge instructions, medication schedule, follow-up clinic dates, and warning signs here..."
          className="w-full text-xs font-mono p-4 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate-400">
            Every extracted task links back verbatim to a sentence in your input text.
          </span>

          <button
            onClick={handleRunProcessing}
            disabled={!inputText.trim()}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            <Sparkles className="w-4 h-4" />
            <span>Parse Into Structured CarePlan</span>
          </button>
        </div>
      </div>

      {/* Results Workspace Area */}
      {planResult ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Summary Card */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                  Parsed Care Plan
                </span>
                <span className="text-xs text-slate-400">
                  {planResult.hospitalOrClinic} • {planResult.dischargeDate}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">{planResult.patientName}</h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1">{planResult.overviewSummary}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-xs text-slate-200 transition-colors flex items-center gap-2"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Plan (MD)'}</span>
              </button>
              <button
                onClick={() => {
                  setPlanResult(null);
                  persistTasks([]);
                }}
                className="px-3 py-2 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300 hover:bg-rose-900/50"
              >
                Clear Checklist
              </button>
            </div>
          </div>

          {/* Dynamic Warning Signs Extracted from User Text */}
          {warningTasks.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-3">
              <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="text-rose-300 font-semibold uppercase tracking-wider block">
                  Warning / Escalation Triggers Found in Your Document:
                </strong>
                {warningTasks.map((w) => (
                  <p key={w.id}>{w.instructions}</p>
                ))}
              </div>
            </div>
          )}

          {/* Clarifications Notice if any */}
          {planResult.clarificationsRequired.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
              <strong className="text-amber-300 block">Items Requiring Review:</strong>
              {planResult.clarificationsRequired.map((c, i) => (
                <p key={i}>{c}</p>
              ))}
            </div>
          )}

          {/* Navigation Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
            <button
              onClick={() => setActiveTab('checklist')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'checklist'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Care Checklist ({planResult.tasks.length})
            </button>
            <button
              onClick={() => setActiveTab('verify')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'verify'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Comprehension Check ({planResult.understandingCheck.length})
            </button>
            <button
              onClick={() => setActiveTab('source')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'source'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Submitted Source Text
            </button>
          </div>

          {activeTab === 'checklist' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 text-[11px] font-bold uppercase">Filter:</span>
                {['all', 'Medication', 'Diet & Activity', 'Follow-up', 'Warning Signs'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      filterCategory === cat
                        ? 'bg-white text-slate-950 font-bold'
                        : 'bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 rounded-2xl glass-card-subtle border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      task.completed
                        ? 'border-emerald-500/20 bg-emerald-950/10 opacity-70'
                        : 'border-white/10 hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        onClick={() => handleToggleTask(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-all shrink-0 ${
                          task.completed
                            ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                            : 'border-white/20 hover:border-cyan-400 bg-slate-900/80 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              task.completed ? 'line-through text-slate-400' : 'text-white'
                            }`}
                          >
                            {task.taskTitle}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                            {task.category}
                          </span>
                          <UncertaintyBadge tier={task.tier} />
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                          {task.instructions}
                        </p>

                        <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-0.5">
                          <span className="flex items-center gap-1 text-cyan-400 font-medium">
                            <Clock className="w-3.5 h-3.5" /> {task.timing}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <Calendar className="w-3.5 h-3.5" /> {task.dateOrFrequency}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => setSelectedCitation(task.source)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/10 hover:border-cyan-500/30 text-[11px] text-cyan-300 font-medium transition-all flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Source</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 rounded-xl bg-slate-900/80 hover:bg-rose-950/40 border border-white/10 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Manual Care Item */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-3">
                <span className="text-xs font-semibold text-slate-300 block">
                  Add a Custom Care Task:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    type="text"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="Task or medication name..."
                    className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={manualInstructions}
                    onChange={(e) => setManualInstructions(e.target.value)}
                    placeholder="Exact instructions..."
                    className="sm:col-span-2 p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualTiming}
                      onChange={(e) => setManualTiming(e.target.value)}
                      placeholder="Timing"
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/10 text-white"
                    />
                    <button
                      onClick={handleAddManualTask}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'verify' && (
            planResult.understandingCheck.length > 0 ? (
              <UnderstandingCheck questions={planResult.understandingCheck} />
            ) : (
              <div className="p-8 rounded-3xl glass-panel border border-white/10 text-center text-xs text-slate-400">
                Parse a care document first to generate comprehension questions linked to your instructions.
              </div>
            )
          )}

          {activeTab === 'source' && (
            <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Submitted Document Text</h3>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-xs font-mono text-slate-300 leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                {inputText || 'No raw text currently in the editor (tasks restored from saved storage).'}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Paste or upload your care instructions above and click <strong className="text-cyan-300">Parse Into Structured CarePlan</strong> to build an editable checklist with source links.
        </div>
      )}

      <SourceEvidenceDrawer
        isOpen={!!selectedCitation}
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};
