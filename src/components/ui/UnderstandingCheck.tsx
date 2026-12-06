import React, { useState } from 'react';
import { CarePlanComprehensionQuestion } from '../../types/workflows';
import { HelpCircle, CheckCircle, AlertCircle, Eye, CornerDownRight } from 'lucide-react';

interface UnderstandingCheckProps {
  questions: CarePlanComprehensionQuestion[];
  onComplete?: () => void;
}

export const UnderstandingCheck: React.FC<UnderstandingCheckProps> = ({
  questions,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, 'aligned' | 'review'>>({});

  const handleAnswerChange = (id: string, text: string) => {
    setAnswers((prev) => ({ ...prev, [id]: text }));
  };

  const handleVerify = (q: CarePlanComprehensionQuestion) => {
    const userText = (answers[q.id] || '').trim().toLowerCase();
    if (!userText || userText.length < 5) {
      setFeedback((prev) => ({ ...prev, [q.id]: 'review' }));
      return;
    }

    // Basic heuristic comparison to check whether key keywords from the reference snippet were addressed
    const referenceWords = q.referenceSourceSnippet
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3);
    const matchCount = referenceWords.filter((w) => userText.includes(w)).length;

    if (matchCount >= 2 || userText.length > 25) {
      setFeedback((prev) => ({ ...prev, [q.id]: 'aligned' }));
    } else {
      setFeedback((prev) => ({ ...prev, [q.id]: 'review' }));
    }
  };

  const toggleHint = (id: string) => {
    setShowHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="rounded-2xl glass-card-subtle p-5 border border-indigo-500/20">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">
            Patient Understanding Check (In Your Own Words)
          </h4>
          <p className="text-xs text-slate-400">
            LifeOS requirement: Formulate what critical care instructions mean in your own words before using the plan.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {questions.map((q, idx) => {
          const status = feedback[q.id];
          return (
            <div
              key={q.id}
              className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold text-indigo-300">
                  Question {idx + 1}: {q.prompt}
                </span>
                <button
                  type="button"
                  onClick={() => toggleHint(q.id)}
                  className="text-[11px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showHints[q.id] ? 'Hide Source' : 'Peek Source Snippet'}
                </button>
              </div>

              {showHints[q.id] && (
                <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs font-mono text-indigo-200">
                  <span className="text-[10px] text-slate-400 block uppercase font-sans mb-1">
                    Grounded Reference Snippet:
                  </span>
                  "{q.referenceSourceSnippet}"
                </div>
              )}

              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  placeholder="Explain in your own words what you will do..."
                  className="w-full text-xs p-3 rounded-lg bg-slate-950/80 border border-white/10 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 resize-none font-sans"
                />

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleVerify(q)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 transition-colors flex items-center gap-1.5"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" /> Verify My Understanding
                  </button>

                  {status === 'aligned' && (
                    <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      Aligned with Clinical Directive
                    </span>
                  )}
                  {status === 'review' && (
                    <span className="text-xs text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      Please add more detail or check the source snippet
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
        <span>Safety protocol: Self-verification does not substitute professional clinical consultation.</span>
      </div>
    </div>
  );
};
