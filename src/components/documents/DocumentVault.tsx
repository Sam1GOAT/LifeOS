import React, { useState } from 'react';
import { LifeOSDocument } from '../../types/document';
import { DocumentPipelineService } from '../../services/documentPipeline';
import { LocalStoreService, STORAGE_KEYS } from '../../services/localStore';
import { FileText, Upload, ArrowRight, Search, Plus, Trash2 } from 'lucide-react';

interface DocumentVaultProps {
  onSelectFeatureById: (id: number) => void;
}

export const DocumentVault: React.FC<DocumentVaultProps> = ({ onSelectFeatureById }) => {
  const [documents, setDocuments] = useState<LifeOSDocument[]>(() =>
    LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, [])
  );
  const [selectedDocId, setSelectedDocId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, []);
    return loaded[0]?.id || null;
  });
  const [filterQuery, setFilterQuery] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [docName, setDocName] = useState('');
  const [docCategory, setDocCategory] = useState<LifeOSDocument['category']>('health');
  const [docText, setDocText] = useState('');

  const saveDocuments = (next: LifeOSDocument[]) => {
    setDocuments(next);
    LocalStoreService.save(STORAGE_KEYS.DOCUMENTS, next);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) return;
      const processed = DocumentPipelineService.processRawText(
        file.name,
        content,
        docCategory,
        'text'
      );
      const next = [processed, ...documents];
      saveDocuments(next);
      setSelectedDocId(processed.id);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateFromPaste = () => {
    if (!docName.trim() || !docText.trim()) return;
    const processed = DocumentPipelineService.processRawText(
      docName.trim(),
      docText,
      docCategory,
      'text'
    );
    const next = [processed, ...documents];
    saveDocuments(next);
    setSelectedDocId(processed.id);
    setDocName('');
    setDocText('');
    setShowAddForm(false);
  };

  const handleDeleteDoc = (id: string) => {
    const next = documents.filter((d) => d.id !== id);
    saveDocuments(next);
    if (selectedDocId === id) {
      setSelectedDocId(next[0]?.id || null);
    }
  };

  const filteredDocs = documents.filter(
    (d) =>
      d.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const selectedDoc = documents.find((d) => d.id === selectedDocId) || null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h1 className="text-2xl font-bold text-white">Document Pipeline Vault</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Upload real text documents (`.txt`, `.md`, `.csv`) or paste passages to segment and store them locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer flex items-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Text File</span>
            <input
              type="file"
              accept=".txt,.md,.csv,.log,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Paste New Document</span>
          </button>
        </div>
      </div>

      {/* Paste Document Form */}
      {showAddForm && (
        <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Document Title:</label>
              <input
                type="text"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="Enter document title..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Category:</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as LifeOSDocument['category'])}
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              >
                <option value="health">Health & Care</option>
                <option value="education">Education</option>
                <option value="careers">Careers</option>
                <option value="money">Money & Bills</option>
                <option value="legal">Legal / Lease / Policy</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>

          <textarea
            rows={5}
            value={docText}
            onChange={(e) => setDocText(e.target.value)}
            placeholder="Paste document text here..."
            className="w-full p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-xs font-mono text-white resize-y"
          />

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateFromPaste}
              disabled={!docName.trim() || !docText.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-semibold text-white"
            >
              Segment & Save Document
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Left List, Right Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Documents List */}
        <div className="space-y-4">
          <div className="p-4 rounded-2xl glass-panel border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Saved Documents</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                {documents.length} Files
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter saved files..."
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {filteredDocs.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                {documents.length === 0
                  ? 'Your vault is empty. Upload or paste a document above.'
                  : 'No documents match your filter.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                {filteredDocs.map((doc) => {
                  const isSelected = selectedDoc?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                          : 'bg-slate-900/50 border-white/5 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold truncate block">{doc.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDoc(doc.id);
                          }}
                          title="Delete document"
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                        <span className="capitalize">{doc.category}</span>
                        <span className="font-mono">
                          {doc.fileSizeKb}KB • {doc.segments.length} segments
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Document Preview & Segments */}
        <div className="lg:col-span-2 space-y-4">
          {selectedDoc ? (
            <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <h2 className="text-base font-bold text-white">{selectedDoc.name}</h2>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                    <span className="capitalize">Category: {selectedDoc.category}</span>
                    <span>•</span>
                    <span>Saved: {selectedDoc.uploadedAt}</span>
                    <span>•</span>
                    <span>{selectedDoc.segments.length} parsed segment(s)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selectedDoc.category === 'health' && (
                    <button
                      onClick={() => onSelectFeatureById(1)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 transition-all"
                    >
                      <span>CarePlan Translator</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {selectedDoc.category === 'education' && (
                    <button
                      onClick={() => onSelectFeatureById(9)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 transition-all"
                    >
                      <span>Study From Notes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {selectedDoc.category === 'money' && (
                    <button
                      onClick={() => onSelectFeatureById(17)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 flex items-center gap-1.5 transition-all"
                    >
                      <span>Bill Breakdown</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Stored Document Text:
                </span>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 font-mono text-xs text-slate-300 leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap selection:bg-cyan-500/30">
                  {selectedDoc.extractedText}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-3xl glass-panel border border-white/10 text-center text-slate-400 text-xs">
              Select a saved document or upload a new text file to inspect its segments.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
