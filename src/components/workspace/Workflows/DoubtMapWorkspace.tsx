import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { DoubtMapResult } from '../../../types/workflows';
import { analyzeReasoningAttempt, verifyRetryStep } from '../../../services/mathEngine';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Compass,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';

interface DoubtMapWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const DoubtMapWorkspace: React.FC<DoubtMapWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [problemStatement, setProblemStatement] = useState('');
  const [attemptText, setAttemptText] = useState('');
  const [mapResult, setMapResult] = useState<DoubtMapResult | null>(null);
  const [retryInput, setRetryInput] = useState('');
  const [retryFeedback, setRetryFeedback] = useState<{ isValid: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleDiagnose = () => {
    if (!attemptText.trim()) return;
    setMapResult(analyzeReasoningAttempt(problemStatement, attemptText));
    setRetryFeedback(null);
    setRetryInput('');
  };

  const handleCheckRetry = () => {
    if (!retryInput.trim() || !mapResult) return;
    const failingStep = mapResult.earliestErrorStep
      ? mapResult.steps.find((s) => s.stepNumber === mapResult.earliestErrorStep)
      : undefined;
    setRetryFeedback(verifyRetryStep(retryInput, failingStep?.suggestedCorrection));
  };

  const handleExport = () => {
    if (!mapResult) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Doubt Map Diagnostic Report`,
      [
        { heading: 'Problem Statement', content: mapResult.problemStatement },
        { heading: 'Diagnostic Finding', content: mapResult.coreConceptualIssue },
        {
          heading: 'Step-by-Step Verification',
          content: mapResult.steps
            .map(
              (s) =>
                `### Step ${s.stepNumber}: ${s.stepStatement} [${s.isCorrect ? 'VERIFIED' : 'ERROR'}]\n- Rule: ${s.appliedRuleOrFormula}${
                  s.errorExplanation ? `\n- Diagnosis: ${s.errorExplanation}` : ''
                }`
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
        onExportMarkdown={mapResult ? handleExport : undefined}
      />

      {/* Input Form */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            Step 1: Enter the Problem & Your Step-by-Step Solution Attempt
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Problem Statement (Include given values like "x = 2" if applicable):
            </label>
            <input
              type="text"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="e.g. Solve 2x + 4 = 10 or Evaluate (2)^3 - 2(2)^2 + 5(2)"
              className="w-full text-xs font-mono p-3 rounded-xl bg-slate-950/70 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Your Attempted Steps (One step per line with "="):
            </label>
            <textarea
              rows={5}
              value={attemptText}
              onChange={(e) => setAttemptText(e.target.value)}
              placeholder={"Step 1: 2x + 4 = 10\nStep 2: 2x = 14\nStep 3: x = 7"}
              className="w-full text-xs font-mono p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>Evaluates numeric equalities and linear equation steps to find the earliest error.</span>
          </div>

          <button
            onClick={handleDiagnose}
            disabled={!attemptText.trim()}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            <Sparkles className="w-4 h-4" />
            <span>Analyze My Steps</span>
          </button>
        </div>
      </div>

      {/* Diagnostic Map Results */}
      {mapResult ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div
            className={`p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              mapResult.earliestErrorStep !== null
                ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border ${
                  mapResult.earliestErrorStep !== null
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                }`}
              >
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  {mapResult.earliestErrorStep !== null
                    ? `Earliest Error Found at Step #${mapResult.earliestErrorStep}`
                    : 'Step Verification Complete'}
                </h3>
                <p className="text-xs max-w-2xl leading-relaxed">
                  {mapResult.coreConceptualIssue}
                </p>
              </div>
            </div>

            <button
              onClick={handleExport}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-xs text-slate-200 flex items-center gap-2 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Export Diagnosis'}</span>
            </button>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white">
              Step-by-Step Evaluation ({mapResult.totalStepsParsed} Steps)
            </h3>

            <div className="space-y-3">
              {mapResult.steps.map((step) => {
                const isEarliest = step.stepNumber === mapResult.earliestErrorStep;
                return (
                  <div
                    key={step.stepNumber}
                    className={`p-4 rounded-2xl border transition-all ${
                      isEarliest
                        ? 'bg-amber-950/20 border-amber-500/50'
                        : step.isCorrect
                        ? 'bg-slate-900/40 border-white/10'
                        : 'bg-rose-950/20 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">Step {step.stepNumber}</span>
                        {isEarliest && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-semibold">
                            Earliest Error
                          </span>
                        )}
                      </div>

                      {step.isCorrect ? (
                        <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-4 h-4" /> Verified
                        </span>
                      ) : (
                        <span className="text-xs text-rose-400 flex items-center gap-1 font-medium">
                          <XCircle className="w-4 h-4" /> Discrepancy Found
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/5 font-mono text-xs text-slate-200 mb-2">
                      {step.stepStatement}
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <div>
                        <strong className="text-slate-300">Check Applied: </strong>
                        {step.appliedRuleOrFormula}
                      </div>

                      {step.errorExplanation && (
                        <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/20 text-amber-200 mt-2">
                          <strong className="text-amber-400">Why it needs correction: </strong>
                          {step.errorExplanation}
                          {step.hint && (
                            <div className="mt-1 text-cyan-300 font-medium">
                              Hint: {step.hint}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Retry Zone */}
          {mapResult.earliestErrorStep !== null && (
            <div className="p-6 rounded-3xl glass-panel border border-indigo-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-indigo-400" />
                <h4 className="text-sm font-semibold text-white">
                  Retry Step #{mapResult.earliestErrorStep}
                </h4>
              </div>
              <p className="text-xs text-slate-300">{mapResult.guidedRetryPrompt}</p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={retryInput}
                  onChange={(e) => setRetryInput(e.target.value)}
                  placeholder="Enter corrected equality (e.g. 2x = 6 or 8 - 8 + 10 = 10)..."
                  className="w-full text-xs font-mono p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-slate-200 focus:outline-none focus:border-indigo-400"
                />
                <button
                  type="button"
                  onClick={handleCheckRetry}
                  disabled={!retryInput.trim()}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white shrink-0"
                >
                  Verify Fix
                </button>
              </div>

              {retryFeedback && (
                <div
                  className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 font-medium ${
                    retryFeedback.isValid
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  }`}
                >
                  {retryFeedback.isValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <span>{retryFeedback.message}</span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Enter your problem and reasoning steps above, then click <strong className="text-cyan-300">Analyze My Steps</strong>.
        </div>
      )}
    </div>
  );
};
