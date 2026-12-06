import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { MedicineLabelResult } from '../../../types/workflows';
import { compareMedicineLabelWithCarePlan } from '../../../services/workflowParsers';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Pill,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Copy,
  Check,
  Upload,
} from 'lucide-react';

interface MedicineLabelReaderWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const MedicineLabelReaderWorkspace: React.FC<MedicineLabelReaderWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [labelInput, setLabelInput] = useState('');
  const [carePlanInput, setCarePlanInput] = useState('');
  const [result, setResult] = useState<MedicineLabelResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRunComparison = () => {
    if (!labelInput.trim()) return;
    setResult(compareMedicineLabelWithCarePlan(labelInput, carePlanInput));
  };

  const handleExport = () => {
    if (!result) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Medicine Label Cross-Examination - ${result.medicationName}`,
      [
        { heading: 'Medication Profile', content: `${result.dosageForm}\n\n${result.plainLanguageGuide.join('\n')}` },
        {
          heading: 'Comparison Audit Table',
          content: result.comparisons
            .map(
              (c) =>
                `### ${c.field} [${c.status.toUpperCase()}]\n- **Label Passage**: "${c.labelPassage}"\n- **Care Plan Passage**: "${c.carePlanPassage}"\n- **Analysis**: ${c.explanation}\n- **Recommendation**: ${c.actionRecommendation}`
            )
            .join('\n\n'),
        },
        { heading: 'Pharmacist Advisory', content: result.pharmacistConsultationAdvice },
      ]
    );
    IntelligenceEngineService.copyToClipboard(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasMismatch = result?.comparisons.some((c) => c.status === 'mismatch') ?? false;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={result ? handleExport : undefined}
      />

      {/* Two-Column Input Panel: Label vs Care Plan */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <Pill className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Step 1: Enter Printed Medicine Label Text & Optional Care Plan Directions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Medicine Packaging / Prescription Label Text *
              </label>
              <label className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload .txt</span>
                <input
                  type="file"
                  accept=".txt,.md"
                  onChange={(e) => handleFileUpload(e, setLabelInput)}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={5}
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              placeholder="Paste the exact printed directions, strength (mg), and warnings from your medicine bottle or box..."
              className="w-full text-xs font-mono p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Care Plan / Doctor Order (Optional)
              </label>
              <label className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload .txt</span>
                <input
                  type="file"
                  accept=".txt,.md"
                  onChange={(e) => handleFileUpload(e, setCarePlanInput)}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={5}
              value={carePlanInput}
              onChange={(e) => setCarePlanInput(e.target.value)}
              placeholder="Paste your doctor's discharge order or care plan instructions for this medication to compare against the bottle..."
              className="w-full text-xs font-mono p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Compares extracted strength, frequency, food instructions, and warnings without altering doses.</span>
          </div>

          <button
            onClick={handleRunComparison}
            disabled={!labelInput.trim()}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            <Sparkles className="w-4 h-4" />
            <span>Analyze & Compare Directions</span>
          </button>
        </div>
      </div>

      {/* Results Area */}
      {result ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {hasMismatch && (
            <div className="p-5 rounded-3xl bg-rose-950/40 border border-rose-500/40 text-rose-200 flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Discrepancy Detected Between Label and Care Plan
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono">
                    Needs Confirmation
                  </span>
                </h3>
                <p className="text-xs text-rose-200 leading-relaxed">
                  {result.pharmacistConsultationAdvice}
                </p>
              </div>
            </div>
          )}

          {/* Extracted Label Overview */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">
                Extracted Label Summary: {result.medicationName}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {result.plainLanguageGuide.map((point, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-900/60 border border-white/5 text-xs text-slate-300 space-y-1"
                >
                  <span className="text-[10px] text-cyan-400 font-bold block uppercase tracking-wider">
                    Parsed Field 0{idx + 1}
                  </span>
                  <p className="leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Side-by-Side Comparison Audit Table */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Side-by-Side Passage Comparison
                </h3>
                <p className="text-xs text-slate-400">
                  Shows the exact passages from your entered text that matched or conflicted.
                </p>
              </div>
              <button
                onClick={handleExport}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-xs text-slate-300 flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Export Audit'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {result.comparisons.map((comp, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all ${
                    comp.status === 'mismatch'
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : 'bg-slate-900/40 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      {comp.field}
                    </span>
                    {comp.status === 'consistent' ? (
                      <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                        <CheckCircle2 className="w-4 h-4" /> Consistent Match
                      </span>
                    ) : comp.status === 'mismatch' ? (
                      <span className="text-xs text-rose-400 flex items-center gap-1 font-bold">
                        <XCircle className="w-4 h-4" /> Conflicting Directives
                      </span>
                    ) : (
                      <span className="text-xs text-amber-400 font-medium">
                        Needs Manual Review
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">
                        Medicine Label Text:
                      </span>
                      <p className="text-slate-200 font-mono">"{comp.labelPassage}"</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">
                        Care Plan Order:
                      </span>
                      <p className="text-slate-200 font-mono">"{comp.carePlanPassage}"</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs space-y-1">
                    <p className="text-slate-300">{comp.explanation}</p>
                    <div className="pt-1 text-cyan-300 font-medium">
                      Next Step: {comp.actionRecommendation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Enter medicine label text above (and optionally your care plan instructions) then click <strong className="text-cyan-300">Analyze & Compare Directions</strong>.
        </div>
      )}
    </div>
  );
};
