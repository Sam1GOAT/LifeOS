import React from 'react';
import { Feature } from '../../types/feature';
import { StatusPill } from '../ui/StatusPill';
import { ArrowLeft, AlertTriangle, ShieldCheck, Share2, Download, Printer } from 'lucide-react';
import { IntelligenceEngineService } from '../../services/intelligenceEngine';

interface FeatureWorkspaceHeaderProps {
  feature: Feature;
  onBack: () => void;
  onExportMarkdown?: () => void;
}

export const FeatureWorkspaceHeader: React.FC<FeatureWorkspaceHeaderProps> = ({
  feature,
  onBack,
  onExportMarkdown,
}) => {
  return (
    <div className="space-y-4">
      {/* Top back button & metadata */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to All 24 Tools</span>
        </button>

        <div className="flex items-center gap-2">
          <StatusPill status={feature.status} size="md" />
          {onExportMarkdown && (
            <button
              onClick={onExportMarkdown}
              className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export Report</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Feature Title & Purpose */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                TOOL #{feature.id.toString().padStart(2, '0')}
              </span>
              <span className="text-xs text-slate-400 font-medium">{feature.categoryName}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {feature.name}
            </h1>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              {feature.purpose}
            </p>
          </div>
        </div>

        {/* Safety / Clinical / Legal Disclaimer Callout if present */}
        {feature.safetyNotes && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-amber-300">Safety & Decision Protocol: </strong>
              <span>{feature.safetyNotes}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
