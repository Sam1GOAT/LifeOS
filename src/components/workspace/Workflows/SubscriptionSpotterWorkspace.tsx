import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import {
  detectSubscriptionsFromTransactions,
  DetectedSubscription,
} from '../../../services/workflowParsers';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  CreditCard,
  Calendar,
  TrendingDown,
  Copy,
  Check,
  Sparkles,
  Upload,
} from 'lucide-react';

interface SubscriptionSpotterWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const SubscriptionSpotterWorkspace: React.FC<SubscriptionSpotterWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [rawTransactions, setRawTransactions] = useState('');
  const [subs, setSubs] = useState<DetectedSubscription[]>([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setRawTransactions(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAnalyze = () => {
    if (!rawTransactions.trim()) return;
    setSubs(detectSubscriptionsFromTransactions(rawTransactions));
    setHasAnalyzed(true);
  };

  const toggleFlagCancel = (id: string) => {
    setSubs(
      subs.map((s) => (s.id === id ? { ...s, flaggedToCancel: !s.flaggedToCancel } : s))
    );
  };

  const recurringSubs = subs.filter((s) => s.confidence !== 'One-Time / Irregular');
  const totalMonthlyEstimate = recurringSubs.reduce((sum, s) => {
    if (s.cadence === 'Annual') return sum + s.averageAmount / 12;
    if (s.cadence === 'Bi-Weekly') return sum + s.averageAmount * 2.16;
    return sum + s.averageAmount;
  }, 0);
  const totalAnnualSpend = totalMonthlyEstimate * 12;
  const potentialSavings = subs
    .filter((s) => s.flaggedToCancel)
    .reduce((sum, s) => sum + (s.cadence === 'Annual' ? s.averageAmount : s.averageAmount * 12), 0);

  const handleExport = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Subscription Spotter Audit`,
      [
        {
          heading: 'Summary',
          content: `Confirmed/Suspected Recurring Items: ${recurringSubs.length}\nEstimated Monthly Cost: $${totalMonthlyEstimate.toFixed(2)}\nEstimated Annual Cost: $${totalAnnualSpend.toFixed(2)}\nFlagged Cancellation Savings: $${potentialSavings.toFixed(2)}/year`,
        },
        {
          heading: 'Grouped Transactions',
          content: subs
            .map(
              (s) =>
                `- **${s.merchantName}** [${s.confidence}]: $${s.averageAmount.toFixed(2)} (${s.cadence}, ${s.occurrences} occurrence(s): ${s.dates.join(', ')})`
            )
            .join('\n'),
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
        onExportMarkdown={subs.length > 0 ? handleExport : undefined}
      />

      {/* Transaction Input Panel */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">
              Step 1: Paste or Upload Bank / Card Transactions (Date, Merchant, Amount)
            </h2>
          </div>
          <label className="text-xs px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium cursor-pointer flex items-center gap-1.5 self-start sm:self-auto">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload .csv / .txt</span>
            <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <textarea
          rows={6}
          value={rawTransactions}
          onChange={(e) => setRawTransactions(e.target.value)}
          placeholder={"2026-10-01, STREAMING SERVICE, $15.49\n2026-11-01, STREAMING SERVICE, $15.49\n2026-10-12, CLOUD STORAGE, $9.99\n2026-11-12, CLOUD STORAGE, $9.99"}
          className="w-full text-xs font-mono p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-amber-400 leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Groups identical/similar merchants, measures date intervals, and separates confirmed recurring charges from one-off purchases.
          </span>
          <button
            onClick={handleAnalyze}
            disabled={!rawTransactions.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 disabled:opacity-40 text-slate-950 font-semibold text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Detect Recurring Subscriptions</span>
          </button>
        </div>
      </div>

      {hasAnalyzed && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl glass-panel border border-white/10 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Estimated Monthly Recurring
              </span>
              <div className="text-2xl font-extrabold text-white font-mono">
                ${totalMonthlyEstimate.toFixed(2)} <span className="text-xs font-normal text-slate-400">/ mo</span>
              </div>
              <span className="text-[11px] text-slate-500">{recurringSubs.length} recurring group(s)</span>
            </div>

            <div className="p-5 rounded-3xl glass-panel border border-amber-500/30 space-y-1 bg-amber-950/20">
              <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Estimated Annual Total
              </span>
              <div className="text-2xl font-extrabold text-amber-300 font-mono">
                ${totalAnnualSpend.toFixed(2)} <span className="text-xs font-normal text-amber-200/70">/ yr</span>
              </div>
            </div>

            <div className="p-5 rounded-3xl glass-panel border border-emerald-500/30 space-y-1 bg-emerald-950/20">
              <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" /> Flagged Savings
              </span>
              <div className="text-2xl font-extrabold text-emerald-300 font-mono">
                ${potentialSavings.toFixed(2)} <span className="text-xs font-normal text-emerald-200/70">/ yr</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Grouped Merchant Findings ({subs.length})
              </h3>
              {subs.length > 0 && (
                <button
                  onClick={handleExport}
                  className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Export Audit'}</span>
                </button>
              )}
            </div>

            {subs.length === 0 ? (
              <div className="p-8 rounded-2xl glass-panel border border-white/10 text-xs text-slate-400 text-center">
                No transactions with decimal amounts ($XX.XX) were parsed. Include dates, merchant names, and dollar amounts.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subs.map((sub) => (
                  <div
                    key={sub.id}
                    className={`p-5 rounded-3xl border transition-all space-y-3 flex flex-col justify-between ${
                      sub.flaggedToCancel
                        ? 'bg-rose-950/20 border-rose-500/40'
                        : 'glass-panel border-white/10'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-white">{sub.merchantName}</h4>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                              sub.confidence === 'Confirmed Recurring'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : sub.confidence === 'Suspected Recurring'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {sub.confidence}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-extrabold text-white font-mono">
                            ${sub.averageAmount.toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {sub.cadence} ({sub.occurrences}x)
                          </span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 font-mono">
                        Dates: {sub.dates.join(' • ')}
                        {sub.estimatedIntervalDays !== null && ` (~${sub.estimatedIntervalDays} days apart)`}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex justify-end">
                      <button
                        onClick={() => toggleFlagCancel(sub.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                          sub.flaggedToCancel
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {sub.flaggedToCancel ? '✓ Flagged to Cancel' : 'Mark to Cancel'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
