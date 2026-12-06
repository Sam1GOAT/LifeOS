import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { decodeJobPosting, DecodedJobResult } from '../../../services/workflowParsers';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { PortfolioItem } from './CareerProofPortfolioWorkspace';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  FileSearch,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  ShieldAlert,
  Briefcase,
} from 'lucide-react';

interface JobPostingDecoderWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const JobPostingDecoderWorkspace: React.FC<JobPostingDecoderWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [jobText, setJobText] = useState('');
  const [candidateSkillsText, setCandidateSkillsText] = useState('');
  const [decoded, setDecoded] = useState<DecodedJobResult | null>(null);
  const [copied, setCopied] = useState(false);

  const savedProjects = LocalStoreService.load<PortfolioItem[]>(STORAGE_KEYS.PORTFOLIO_PROJECTS, []);

  const handleImportFromPortfolio = () => {
    const skills = Array.from(
      new Set(savedProjects.flatMap((p) => p.skillsClaimed))
    );
    if (skills.length > 0) {
      setCandidateSkillsText(skills.join(', '));
    }
  };

  const handleDecode = () => {
    if (!jobText.trim()) return;
    setDecoded(decodeJobPosting(jobText, candidateSkillsText));
  };

  const handleExport = () => {
    if (!decoded) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Job Posting Analysis`,
      [
        {
          heading: 'Recruiter Jargon Found',
          content: decoded.buzzwordsFound.length
            ? decoded.buzzwordsFound
                .map((j) => `- **"${j.corporateBuzzword}"**: ${j.plainEnglishReality}\n  *Ask*: ${j.adviceForApplicant}`)
                .join('\n\n')
            : 'No common buzzwords detected.',
        },
        {
          heading: 'Requirements Alignment',
          content: decoded.requirements.length
            ? decoded.requirements
                .map((r) => `- [${r.type}] **${r.skillOrCredential}**: ${r.candidateStatus}${r.matchedKeywords.length ? ` (Matched: ${r.matchedKeywords.join(', ')})` : ''}`)
                .join('\n')
            : 'No bulleted requirements extracted.',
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
        onExportMarkdown={decoded ? handleExport : undefined}
      />

      {/* Input Job Description & Candidate Skills */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">
            Step 1: Paste the Job Posting & Your Actual Skills
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Job Posting Text *:</label>
            <textarea
              rows={6}
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder="Paste the full job description (responsibilities, minimum requirements, preferred qualifications)..."
              className="w-full font-mono p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-slate-300 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-semibold">Your Verified Skills (Comma-separated):</label>
              {savedProjects.length > 0 && (
                <button
                  onClick={handleImportFromPortfolio}
                  className="text-[11px] text-indigo-300 hover:text-indigo-200 flex items-center gap-1"
                >
                  <Briefcase className="w-3 h-3" />
                  <span>Import From Portfolio ({savedProjects.length} projects)</span>
                </button>
              )}
            </div>
            <textarea
              rows={6}
              value={candidateSkillsText}
              onChange={(e) => setCandidateSkillsText(e.target.value)}
              placeholder="Enter skills you actually possess (e.g. React, TypeScript, Python, SQL, Project Management)..."
              className="w-full font-mono p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-slate-300 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleDecode}
            disabled={!jobText.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-slate-950 font-semibold text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Decode Posting & Compare Experience</span>
          </button>
        </div>
      </div>

      {decoded ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Score Header */}
          <div className="p-6 rounded-3xl glass-panel border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">Decoded Job Analysis</h3>
              <p className="text-xs text-slate-400">
                Extracted {decoded.requirements.length} requirement line(s) and{' '}
                {decoded.buzzwordsFound.length} common recruiting phrase(s) directly from your pasted text.
              </p>
            </div>
            {decoded.matchPercentage !== null && (
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/5 text-right shrink-0">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Keyword Match</span>
                <span className="text-2xl font-extrabold text-emerald-400 font-mono">
                  {decoded.matchPercentage}%
                </span>
              </div>
            )}
          </div>

          {/* Jargon Findings */}
          {decoded.buzzwordsFound.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Recruiting Phrases Detected ({decoded.buzzwordsFound.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {decoded.buzzwordsFound.map((item, idx) => (
                  <div key={idx} className="p-5 rounded-3xl glass-card-subtle border border-amber-500/20 space-y-2 text-xs">
                    <span className="font-bold text-amber-300 font-mono block">"{item.corporateBuzzword}"</span>
                    <p className="text-slate-200 leading-relaxed">{item.plainEnglishReality}</p>
                    <div className="pt-2 border-t border-white/5 text-[11px] text-cyan-300">
                      Interview question: {item.adviceForApplicant}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Requirements Matrix */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Extracted Requirements ({decoded.requirements.length})
              </h3>
              <button
                onClick={handleExport}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Export Analysis'}</span>
              </button>
            </div>

            {decoded.requirements.length === 0 ? (
              <p className="text-xs text-slate-400">
                No bulleted requirements detected. Format requirements as bullet lines ("- 3+ years React...") for line-by-line comparison.
              </p>
            ) : (
              <div className="space-y-3">
                {decoded.requirements.map((req) => (
                  <div
                    key={req.id}
                    className={`p-4 rounded-2xl border space-y-1.5 text-xs ${
                      req.candidateStatus === 'Supported'
                        ? 'bg-emerald-950/15 border-emerald-500/30'
                        : 'bg-slate-900/50 border-white/10'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{req.skillOrCredential}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          {req.type}
                        </span>
                      </div>

                      {req.candidateStatus === 'Supported' ? (
                        <span className="text-emerald-400 flex items-center gap-1 font-semibold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Supported ({req.matchedKeywords.join(', ')})
                        </span>
                      ) : (
                        <span className="text-amber-400 flex items-center gap-1 font-semibold shrink-0">
                          <AlertTriangle className="w-3.5 h-3.5" /> Unmatched / Potential Gap
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Paste a job posting and your skills above, then click <strong className="text-cyan-300">Decode Posting & Compare Experience</strong>.
        </div>
      )}
    </div>
  );
};
