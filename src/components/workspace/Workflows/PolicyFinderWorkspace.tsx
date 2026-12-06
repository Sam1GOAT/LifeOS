import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { analyzePolicyDocument, ParsedPolicyClause } from '../../../services/workflowParsers';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Sparkles,
  ShieldAlert,
  Copy,
  Check,
  Eye,
  FileText,
  Upload,
} from 'lucide-react';

interface PolicyFinderWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const PolicyFinderWorkspace: React.FC<PolicyFinderWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [policyText, setPolicyText] = useState('');
  const [policyVersionB, setPolicyVersionB] = useState('');
  const [clauses, setClauses] = useState<ParsedPolicyClause[]>([]);
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPolicyText(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAnalyze = () => {
    if (!policyText.trim()) return;
    const parsed = analyzePolicyDocument(policyText);
    setClauses(parsed);
    setSelectedClauseId(parsed[0]?.id || null);
    setHasAnalyzed(true);
  };

  const selectedClause = clauses.find((c) => c.id === selectedClauseId) || clauses[0] || null;

  // Version diff if Version B supplied
  const clausesB = policyVersionB.trim() ? analyzePolicyDocument(policyVersionB) : [];
  const addedInB = clausesB.filter(
    (b) => !clauses.some((a) => a.verbatimLegalText.toLowerCase() === b.verbatimLegalText.toLowerCase())
  );
  const removedFromA =
    clausesB.length > 0
      ? clauses.filter(
          (a) => !clausesB.some((b) => b.verbatimLegalText.toLowerCase() === a.verbatimLegalText.toLowerCase())
        )
      : [];

  const handleExport = () => {
    if (clauses.length === 0) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Plain-Language Policy Breakdown`,
      [
        {
          heading: 'Clause-by-Clause Analysis',
          content: clauses
            .map(
              (c) =>
                `### ${c.clauseTitle} [${c.severity}]\n- **Plain Language**: ${c.plainEnglishTranslation}\n- **Risks/Conditions**: ${c.rightsWaivedOrRisks}\n- **Source Quote**: "${c.verbatimLegalText}"`
            )
            .join('\n\n'),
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
        onExportMarkdown={clauses.length > 0 ? handleExport : undefined}
      />

      {/* Input Panel */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Step 1: Paste or Upload Policy Text (Terms, Insurance, Privacy, or Rules)
            </h2>
          </div>
          <label className="text-xs px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium cursor-pointer flex items-center gap-1.5 self-start sm:self-auto">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload .txt / .md</span>
            <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Policy Document (Separate clauses with blank lines) *:</label>
            <textarea
              rows={6}
              value={policyText}
              onChange={(e) => setPolicyText(e.target.value)}
              placeholder="Paste the policy or agreement sections here..."
              className="w-full font-mono p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-white resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Updated Version B (Optional — to compare changes):</label>
            <textarea
              rows={6}
              value={policyVersionB}
              onChange={(e) => setPolicyVersionB(e.target.value)}
              placeholder="Paste a newer version of the policy to highlight added or removed clauses..."
              className="w-full font-mono p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-white resize-y"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={!policyText.trim()}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-semibold text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Explain Policy Clauses</span>
          </button>
        </div>
      </div>

      {hasAnalyzed && (
        <>
          {clausesB.length > 0 && (
            <div className="p-5 rounded-3xl bg-indigo-950/25 border border-indigo-500/30 text-xs space-y-2">
              <strong className="text-indigo-300 block uppercase tracking-wider">
                Version Comparison (Version A vs Version B):
              </strong>
              <div className="text-slate-200">
                • {addedInB.length} modified/new clause(s) in Version B • {removedFromA.length} removed/changed clause(s) from Version A.
              </div>
            </div>
          )}

          {clauses.length === 0 ? (
            <div className="p-8 rounded-3xl glass-panel border border-white/10 text-center text-xs text-slate-400">
              No substantial clauses found. Paste paragraphs longer than 15 characters.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">
                    Segmented Policy Clauses ({clauses.length}):
                  </span>
                  <button
                    onClick={handleExport}
                    className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Export Summary'}</span>
                  </button>
                </div>

                {clauses.map((c) => {
                  const isSelected = selectedClause?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedClauseId(c.id)}
                      className={`p-5 rounded-3xl border cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                          : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white line-clamp-1">{c.clauseTitle}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold shrink-0 ${
                            c.severity === 'Critical Risk'
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : c.severity === 'Financial Impact'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {c.severity}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/5 font-mono text-[11px] text-slate-400 line-clamp-3">
                        "{c.verbatimLegalText}"
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-cyan-400 font-medium">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect plain-language explanation</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedClause && (
                <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-5 h-fit">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                        Clause Explanation
                      </span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{selectedClause.clauseTitle}</h3>
                      {selectedClause.effectiveDate && (
                        <span className="text-[11px] text-slate-400">
                          Effective date noted: {selectedClause.effectiveDate}
                        </span>
                      )}
                    </div>
                    <UncertaintyBadge tier="source_text" />
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-2">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                      Plain-Language Summary:
                    </span>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {selectedClause.plainEnglishTranslation}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1 text-xs">
                    <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> Potential Impact / Conditions:
                    </span>
                    <p className="text-rose-200">{selectedClause.rightsWaivedOrRisks}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 space-y-1 text-xs">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                      What to Check Next:
                    </span>
                    <p className="text-cyan-200">{selectedClause.actionAdvice}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-white/5 font-mono text-[11px] text-slate-400">
                    Verbatim Source: "{selectedClause.verbatimLegalText}"
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
