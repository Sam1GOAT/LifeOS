import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { BillBreakdownResult } from '../../../types/workflows';
import { auditBills } from '../../../services/workflowParsers';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Receipt,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Calculator,
  Copy,
  Check,
  Upload,
} from 'lucide-react';

interface BillBreakdownWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export const BillBreakdownWorkspace: React.FC<BillBreakdownWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [providerName, setProviderName] = useState('');
  const [previousBillText, setPreviousBillText] = useState('');
  const [currentBillText, setCurrentBillText] = useState('');
  const [breakdown, setBreakdown] = useState<BillBreakdownResult | null>(null);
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

  const handleAudit = () => {
    if (!currentBillText.trim()) return;
    setBreakdown(
      auditBills(
        previousBillText,
        currentBillText,
        providerName.trim() || 'Submitted Bill'
      )
    );
  };

  const handleExport = () => {
    if (!breakdown) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Bill Breakdown - ${breakdown.providerName}`,
      [
        {
          heading: 'Totals & Net Change',
          content: `- Previous Total: $${breakdown.totalPrevious.toFixed(2)}\n- Current Total: $${breakdown.totalCurrent.toFixed(2)}\n- Net Change: ${breakdown.netDifference >= 0 ? '+' : ''}$${breakdown.netDifference.toFixed(2)} (${breakdown.percentageDifference.toFixed(2)}%)`,
        },
        {
          heading: 'Itemized Comparison',
          content: breakdown.items
            .map(
              (i) =>
                `- **${i.name}** [${i.normalizedCategory}]: $${i.previousAmount.toFixed(2)} -> $${i.currentAmount.toFixed(2)} (Δ: ${i.changeDelta >= 0 ? '+' : ''}$${i.changeDelta.toFixed(2)}, ${i.percentageChange.toFixed(1)}%)\n  *Source*: "${i.sourceTextExcerpt}"`
            )
            .join('\n\n'),
        },
        { heading: 'Calculation Proof', content: breakdown.calculatedAuditProof },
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
        onExportMarkdown={breakdown ? handleExport : undefined}
      />

      {/* Input Bills */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">
              Step 1: Paste or Upload Your Bill Statements (Line items with "$Amount")
            </h2>
          </div>
          <input
            type="text"
            value={providerName}
            onChange={(e) => setProviderName(e.target.value)}
            placeholder="Provider / Utility Name (optional)"
            className="text-xs px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="text-slate-300 font-semibold">Previous Bill (Optional — for comparison)</label>
              <label className="text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload .txt/.csv</span>
                <input type="file" accept=".txt,.csv,.md" onChange={(e) => handleFileUpload(e, setPreviousBillText)} className="hidden" />
              </label>
            </div>
            <textarea
              rows={6}
              value={previousBillText}
              onChange={(e) => setPreviousBillText(e.target.value)}
              placeholder={"Base Service Charge: $18.50\nElectric Usage: $52.08\nWater Usage: $24.78"}
              className="w-full text-xs font-mono p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="text-slate-300 font-semibold">Current Bill *</label>
              <label className="text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload .txt/.csv</span>
                <input type="file" accept=".txt,.csv,.md" onChange={(e) => handleFileUpload(e, setCurrentBillText)} className="hidden" />
              </label>
            </div>
            <textarea
              rows={6}
              value={currentBillText}
              onChange={(e) => setCurrentBillText(e.target.value)}
              placeholder={"Base Service Charge: $18.50\nElectric Usage: $89.40\nWater Usage: $26.88\nSeasonal Fee: $14.75"}
              className="w-full text-xs font-mono p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calculator className="w-3.5 h-3.5 text-indigo-400" />
            <span>Every subtotal, difference, and percentage change is calculated directly from your entered line items.</span>
          </div>

          <button
            onClick={handleAudit}
            disabled={!currentBillText.trim()}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            <Sparkles className="w-4 h-4" />
            <span>Audit & Compare Bills</span>
          </button>
        </div>
      </div>

      {/* Breakdown Results */}
      {breakdown ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-panel border border-white/10 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Previous Parsed Total</span>
              <div className="text-2xl font-extrabold text-white font-mono">
                ${breakdown.totalPrevious.toFixed(2)}
              </div>
              <span className="text-[11px] text-slate-500">Sum of prior line items</span>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-white/10 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Current Parsed Total</span>
              <div className="text-2xl font-extrabold text-white font-mono">
                ${breakdown.totalCurrent.toFixed(2)}
              </div>
              <span className="text-[11px] text-slate-500">{breakdown.providerName}</span>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-amber-500/30 space-y-1 bg-amber-950/20">
              <span className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Net Change (Delta)
              </span>
              <div className="text-2xl font-extrabold text-amber-300 font-mono">
                {breakdown.netDifference >= 0 ? '+' : '-'}${Math.abs(breakdown.netDifference).toFixed(2)}
              </div>
              <span className="text-[11px] text-amber-200/70 font-semibold">
                {breakdown.totalPrevious > 0
                  ? `${breakdown.percentageDifference >= 0 ? '+' : ''}${breakdown.percentageDifference.toFixed(2)}%`
                  : 'No prior bill entered'}
              </span>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 space-y-1 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-cyan-400">Parsed Items</span>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{breakdown.items.length} Line Item(s)</span>
              </div>
              <button
                onClick={handleExport}
                className="text-[11px] text-cyan-300 hover:text-white font-medium flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied!' : 'Export Report (MD)'}</span>
              </button>
            </div>
          </div>

          {breakdown.highlightedAnomalies.length > 0 && (
            <div className="p-5 rounded-3xl bg-amber-950/30 border border-amber-500/40 text-amber-200 space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Notable Changes Flagged for Review (Not automatically fraud/error)
                </h3>
              </div>
              <ul className="list-disc list-inside text-xs text-amber-200/90 space-y-1">
                {breakdown.highlightedAnomalies.map((anom, idx) => (
                  <li key={idx}>{anom}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white">Itemized Charge Breakdown</h3>

            {breakdown.items.length === 0 ? (
              <p className="text-xs text-slate-400">
                No line items with dollar amounts were matched. Enter lines such as <code className="text-cyan-300">Electric Usage: $89.40</code>.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                      <th className="pb-3">Line Item</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3 text-right">Prior</th>
                      <th className="pb-3 text-right">Current</th>
                      <th className="pb-3 text-right">Delta</th>
                      <th className="pb-3 text-right">Change %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {breakdown.items.map((item) => (
                      <tr key={item.id} className={item.isAnomaly ? 'bg-amber-950/15' : ''}>
                        <td className="py-3 pr-3 font-sans">
                          <span className="font-semibold text-white block">{item.name}</span>
                          <span className="text-[10px] text-slate-400 block max-w-xs truncate">
                            Source: "{item.sourceTextExcerpt}"
                          </span>
                        </td>
                        <td className="py-3 pr-3 font-sans text-slate-300 text-[11px]">
                          {item.normalizedCategory}
                        </td>
                        <td className="py-3 pr-3 text-right text-slate-400">
                          ${item.previousAmount.toFixed(2)}
                        </td>
                        <td className="py-3 pr-3 text-right font-bold text-white">
                          ${item.currentAmount.toFixed(2)}
                        </td>
                        <td
                          className={`py-3 pr-3 text-right font-bold ${
                            item.changeDelta > 0 ? 'text-amber-400' : item.changeDelta < 0 ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {item.changeDelta >= 0 ? '+' : '-'}${Math.abs(item.changeDelta).toFixed(2)}
                        </td>
                        <td className="py-3 text-right text-slate-300">
                          {item.percentageChange > 0 ? '+' : ''}
                          {item.percentageChange.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5 text-xs text-slate-400 space-y-1 font-mono">
              <span className="text-cyan-400 font-sans font-semibold text-[11px] block uppercase">
                Calculation Proof:
              </span>
              <p>{breakdown.calculatedAuditProof}</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Suggested Follow-up Questions</h3>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              {breakdown.nextStepsForUser.map((step, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 flex items-start gap-2.5">
                  <span className="text-cyan-400 font-bold">0{idx + 1}.</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Paste your bill line items above and click <strong className="text-cyan-300">Audit & Compare Bills</strong>.
        </div>
      )}
    </div>
  );
};
