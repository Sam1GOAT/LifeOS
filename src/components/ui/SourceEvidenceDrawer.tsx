import React from 'react';
import { SourceCitation } from '../../types/uncertainty';
import { FileText, X, ExternalLink, ShieldCheck, Check } from 'lucide-react';

interface SourceEvidenceDrawerProps {
  citation: SourceCitation | null;
  isOpen: boolean;
  onClose: () => void;
}

export const SourceEvidenceDrawer: React.FC<SourceEvidenceDrawerProps> = ({
  citation,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !citation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl p-6 sm:p-7 text-slate-200">
        {/* Glow ambient accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                Verbatim Source Evidence
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Grounded
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                LifeOS Principle: Never fabricate citations. Every claim links to origin text.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Origin Document:</span>
              <span className="text-slate-200 font-mono font-medium truncate block">
                {citation.documentTitle}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Section / Location:</span>
              <span className="text-slate-200 font-medium">
                {citation.section || 'General Passage'} {citation.page ? `(Page ${citation.page})` : ''}
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wider block mb-2">
              Exact Excerpt Extracted from Document:
            </label>
            <div className="p-4 rounded-xl bg-[#070b14] border border-cyan-500/20 text-slate-200 font-mono text-xs sm:text-sm leading-relaxed whitespace-pre-wrap selection:bg-cyan-500/40">
              "{citation.exactSnippet}"
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-white/5 text-xs text-slate-400 flex items-start gap-2.5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              This snippet was isolated by the LifeOS Document Segmentation Engine with zero hallucinated text.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
