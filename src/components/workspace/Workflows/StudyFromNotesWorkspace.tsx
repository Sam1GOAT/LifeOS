import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LifeOSDocument } from '../../../types/document';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import {
  generateStudyBatchesFromNotes,
  GeneratedStudyBatch,
} from '../../../services/workflowParsers';
import {
  BookOpen,
  Sparkles,
  RotateCw,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  FolderPlus,
  FileText,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Upload,
  Trash2,
} from 'lucide-react';

interface StudyFromNotesWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface NoteFile {
  id: string;
  subject: string;
  title: string;
  content: string;
  topicBatches: GeneratedStudyBatch[];
}

export const StudyFromNotesWorkspace: React.FC<StudyFromNotesWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const savedDocs = LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, []);
  const [files, setFiles] = useState<NoteFile[]>(() =>
    LocalStoreService.load<NoteFile[]>(STORAGE_KEYS.STUDY_NOTE_FILES, [])
  );
  const [activeFileId, setActiveFileId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<NoteFile[]>(STORAGE_KEYS.STUDY_NOTE_FILES, []);
    return loaded[0]?.id || null;
  });

  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  const [viewAllMode, setViewAllMode] = useState(false);

  const [activeTab, setActiveTab] = useState<'flashcards' | 'quiz' | 'topics'>('flashcards');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<string, boolean>>({});

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const [showAddFile, setShowAddFile] = useState(files.length === 0);
  const [newSubject, setNewSubject] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const persistFiles = (next: NoteFile[]) => {
    setFiles(next);
    LocalStoreService.save(STORAGE_KEYS.STUDY_NOTE_FILES, next);
  };

  const activeFile = files.find((f) => f.id === activeFileId) || null;

  const displayedBatches = activeFile
    ? viewAllMode
      ? activeFile.topicBatches
      : activeFile.topicBatches.slice(0, currentBatchIndex + 1)
    : [];

  const allDisplayedFlashcards = displayedBatches.flatMap((b) => b.flashcards);
  const allDisplayedQuestions = displayedBatches.flatMap((b) => b.questions);

  const handleGenerateNextBatch = () => {
    if (!activeFile) return;
    if (currentBatchIndex < activeFile.topicBatches.length - 1) {
      setCurrentBatchIndex((prev) => prev + 1);
    } else {
      setLimitReached(true);
    }
  };

  const handleSwitchFile = (fileId: string) => {
    setActiveFileId(fileId);
    setCurrentBatchIndex(0);
    setLimitReached(false);
    setViewAllMode(false);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!newTitle.trim()) setNewTitle(file.name.replace(/\.[^.]+$/, ''));
      setNewContent(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateFile = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    const topicBatches = generateStudyBatchesFromNotes(newContent);
    const newDoc: NoteFile = {
      id: `note-${Date.now()}`,
      subject: newSubject.trim() || 'General',
      title: newTitle.trim(),
      content: newContent.trim(),
      topicBatches,
    };

    const next = [newDoc, ...files];
    persistFiles(next);
    handleSwitchFile(newDoc.id);
    setShowAddFile(false);
    setNewSubject('');
    setNewTitle('');
    setNewContent('');
  };

  const handleDeleteFile = (id: string) => {
    const next = files.filter((f) => f.id !== id);
    persistFiles(next);
    if (activeFileId === id) {
      handleSwitchFile(next[0]?.id || '');
      if (next.length === 0) setActiveFileId(null);
    }
  };

  const currentFlashcard = allDisplayedFlashcards[currentCardIndex];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader feature={feature} onBack={onBack} />

      {/* Multi-File Notebook Switcher */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Your Study Notebooks ({files.length} Saved File(s))
              </h2>
              <p className="text-xs text-slate-400">
                Store notes for different subjects separately. Flashcards and quizzes are extracted strictly from your text.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddFile(!showAddFile)}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
          >
            <FolderPlus className="w-4 h-4" />
            <span>+ Add Subject Note File</span>
          </button>
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5">
            {files.map((file) => {
              const isActive = file.id === activeFile?.id;
              return (
                <div
                  key={file.id}
                  onClick={() => handleSwitchFile(file.id)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/20'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{file.title}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-cyan-600/40 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {file.subject}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(file.id);
                    }}
                    className={`ml-1 ${isActive ? 'text-slate-900 hover:text-rose-800' : 'text-slate-500 hover:text-rose-400'}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Add File Drawer Form */}
        {showAddFile && (
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">Create Study Note File:</span>
              <div className="flex items-center gap-2">
                {savedDocs.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = savedDocs.find((d) => d.id === e.target.value);
                      if (found) {
                        setNewTitle(found.name);
                        setNewSubject(found.category);
                        setNewContent(found.extractedText);
                      }
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-200"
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

                <label className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload .txt/.md</span>
                  <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="hidden" />
                </label>

                {files.length > 0 && (
                  <button onClick={() => setShowAddFile(false)} className="text-xs text-slate-500 hover:text-white">
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Subject (e.g. Biology, History, Physics)..."
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                placeholder="File Title (e.g. Chapter 4 Notes)..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white"
              />
            </div>
            <textarea
              rows={6}
              placeholder="Paste your structured notes (separate topics with blank lines, use 'Term: definition' or clear sentences for best extraction)..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono text-white resize-y"
            />
            <button
              onClick={handleCreateFile}
              disabled={!newTitle.trim() || !newContent.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save & Extract Study Material</span>
            </button>
          </div>
        )}
      </div>

      {activeFile ? (
        <>
          {/* Progressive Generation Action Bar */}
          <div className="p-5 rounded-3xl glass-panel border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{activeFile.title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 font-mono">
                  Batch {Math.min(currentBatchIndex + 1, activeFile.topicBatches.length)} of{' '}
                  {activeFile.topicBatches.length}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Each generation step uncovers the next topic block from your notes until all topics are exhausted.
              </p>
            </div>

            {!limitReached && !viewAllMode ? (
              <button
                onClick={handleGenerateNextBatch}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate Next Topic Questions & Flashcards</span>
              </button>
            ) : (
              <button
                onClick={() => setViewAllMode(!viewAllMode)}
                className="px-4 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-semibold transition-all flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>{viewAllMode ? 'Return to Step-by-Step' : 'View All Generated Cards & Quizzes'}</span>
              </button>
            )}
          </div>

          {limitReached && (
            <div className="p-5 rounded-3xl bg-indigo-950/40 border border-indigo-500/40 text-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Limit Reached: All topics from this note have been generated!
                  </h4>
                  <p className="text-xs text-indigo-300">
                    Want to view all generated flashcards and questions at one time?
                  </p>
                </div>
              </div>

              <button
                onClick={() => setViewAllMode(true)}
                className="px-4 py-2 rounded-xl bg-indigo-500 text-slate-950 font-bold text-xs shrink-0 hover:bg-indigo-400"
              >
                View All ({allDisplayedFlashcards.length} Cards, {allDisplayedQuestions.length} Questions)
              </button>
            </div>
          )}

          {/* View Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
            <button
              onClick={() => setActiveTab('flashcards')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'flashcards'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Flashcards ({allDisplayedFlashcards.length})
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'quiz'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Practice Quiz ({allDisplayedQuestions.length})
            </button>
            <button
              onClick={() => setActiveTab('topics')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'topics'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Topic Segments ({displayedBatches.length})
            </button>
          </div>

          {activeTab === 'flashcards' && (
            currentFlashcard ? (
              <div className="max-w-xl mx-auto space-y-4">
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className={`relative min-h-64 rounded-3xl glass-panel p-8 border cursor-pointer flex flex-col justify-between select-none transition-all text-center group ${
                    isFlipped ? 'border-emerald-500/40' : 'border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono">
                      Card {currentCardIndex + 1} of {allDisplayedFlashcards.length}
                    </span>
                    <span className="text-[11px] text-cyan-400 flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                      Click to flip
                    </span>
                  </div>

                  <div className="my-6">
                    {!isFlipped ? (
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                          Front:
                        </span>
                        <p className="text-base font-semibold text-white leading-relaxed">
                          {currentFlashcard.front}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                          Answer:
                        </span>
                        <p className="text-base font-medium text-emerald-200 leading-relaxed">
                          {currentFlashcard.back}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span>Source: {currentFlashcard.source}</span>
                    {masteredCards[currentFlashcard.front] && (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      setMasteredCards((prev) => ({ ...prev, [currentFlashcard.front]: false }));
                      if (currentCardIndex < allDisplayedFlashcards.length - 1) {
                        setCurrentCardIndex(currentCardIndex + 1);
                        setIsFlipped(false);
                      }
                    }}
                    className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-xs text-rose-300 font-medium flex items-center justify-center gap-1.5"
                  >
                    <ThumbsDown className="w-3.5 h-3.5 text-rose-400" />
                    <span>Needs Practice</span>
                  </button>

                  <button
                    onClick={() => {
                      setMasteredCards((prev) => ({ ...prev, [currentFlashcard.front]: true }));
                      if (currentCardIndex < allDisplayedFlashcards.length - 1) {
                        setCurrentCardIndex(currentCardIndex + 1);
                        setIsFlipped(false);
                      }
                    }}
                    className="flex-1 py-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-xs text-emerald-300 font-medium flex items-center justify-center gap-1.5"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mastered</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentCardIndex((prev) => (prev > 0 ? prev - 1 : allDisplayedFlashcards.length - 1));
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentCardIndex((prev) => (prev < allDisplayedFlashcards.length - 1 ? prev + 1 : 0));
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-3xl glass-panel border border-white/10 text-center text-xs text-slate-400">
                No flashcards could be extracted from this short segment. Add more detail or use "Term: Definition" lines.
              </div>
            )
          )}

          {activeTab === 'quiz' && (
            allDisplayedQuestions.length === 0 ? (
              <div className="p-8 rounded-3xl glass-panel border border-white/10 text-center text-xs text-slate-400">
                Not enough distinct concepts in the current segment to generate multiple-choice questions yet. Try generating the next topic batch or adding more definitions.
              </div>
            ) : (
              <div className="space-y-4">
                {allDisplayedQuestions.map((q, idx) => {
                  const selected = quizAnswers[q.question];
                  const isSubmitted = quizSubmitted[q.question];

                  return (
                    <div key={idx} className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-cyan-400">Question #{idx + 1}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          Source: {q.source}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-white">{q.question}</h4>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = selected === optIdx;
                          const isCorrect = q.correctOptionIndex === optIdx;

                          let styling = 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800';
                          if (isSubmitted) {
                            if (isCorrect) styling = 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200';
                            else if (isChosen) styling = 'bg-rose-950/40 border-rose-500/40 text-rose-200';
                          } else if (isChosen) {
                            styling = 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200 font-medium';
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => {
                                if (!isSubmitted) {
                                  setQuizAnswers({ ...quizAnswers, [q.question]: optIdx });
                                }
                              }}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${styling}`}
                            >
                              <span>{opt}</span>
                              {isSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                              {isSubmitted && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-rose-400" />}
                            </button>
                          );
                        })}
                      </div>

                      {!isSubmitted ? (
                        <button
                          disabled={selected === undefined}
                          onClick={() => setQuizSubmitted({ ...quizSubmitted, [q.question]: true })}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 disabled:opacity-40"
                        >
                          Submit Answer
                        </button>
                      ) : (
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 text-xs text-slate-300">
                          <strong className="text-white">Explanation: </strong>
                          <span>{q.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'topics' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {displayedBatches.map((b, idx) => (
                <div key={idx} className="p-5 rounded-3xl glass-card-subtle border border-white/10 space-y-3">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block">
                    {b.topicName}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{b.summary}</p>
                  {b.coreTerms.length > 0 && (
                    <div className="pt-2 border-t border-white/5 space-y-1.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Extracted Terms:</span>
                      {b.coreTerms.map((term, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-semibold text-cyan-300">{term.term}: </span>
                          <span className="text-slate-400">{term.definition}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Add your first study note file above to segment topics and generate flashcards & quizzes from your actual notes.
        </div>
      )}
    </div>
  );
};
