import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { parseRentalDocument, ExtractedRentFact } from '../../../services/workflowParsers';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import {
  AlertTriangle,
  DollarSign,
  CheckCircle2,
  Copy,
  Check,
  FileText,
  Sparkles,
  Calendar,
  Plus,
  Trash2,
} from 'lucide-react';

interface RentDocumentOrganizerWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface RentalTimelineItem {
  id: string;
  date: string;
  docType: 'Lease' | 'Rent Notice' | 'Receipt' | 'Repair Request';
  summary: string;
  facts: ExtractedRentFact[];
}

export const RentDocumentOrganizerWorkspace: React.FC<RentDocumentOrganizerWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [rentDocs, setRentDocs] = useState<RentalTimelineItem[]>(() =>
    LocalStoreService.load<RentalTimelineItem[]>(STORAGE_KEYS.RENT_DOCUMENTS, [])
  );
  const [docDate, setDocDate] = useState('');
  const [docType, setDocType] = useState<RentalTimelineItem['docType']>('Lease');
  const [rawText, setRawText] = useState('');

  // Rent Increase Calculator
  const [currentRent, setCurrentRent] = useState('');
  const [proposedRent, setProposedRent] = useState('');
  const [statutoryCapPercent, setStatutoryCapPercent] = useState('');
  const [copied, setCopied] = useState(false);

  const persistDocs = (next: RentalTimelineItem[]) => {
    setRentDocs(next);
    LocalStoreService.save(STORAGE_KEYS.RENT_DOCUMENTS, next);
  };

  const handleParseAndSave = () => {
    if (!rawText.trim()) return;
    const parsed = parseRentalDocument(rawText);
    const entry: RentalTimelineItem = {
      id: `rent-${Date.now()}`,
      date: docDate.trim() || parsed.datesFound[0] || new Date().toLocaleDateString(),
      docType,
      summary: rawText.trim().split('\n')[0].slice(0, 120),
      facts: parsed.facts,
    };
    const next = [...rentDocs, entry].sort((a, b) => a.date.localeCompare(b.date));
    persistDocs(next);
    setRawText('');
    setDocDate('');
  };

  const curr = currentRent !== '' ? Number(currentRent) : null;
  const prop = proposedRent !== '' ? Number(proposedRent) : null;
  const cap = statutoryCapPercent !== '' ? Number(statutoryCapPercent) : null;

  const percentIncrease =
    curr !== null && prop !== null && curr > 0
      ? Math.round(((prop - curr) / curr) * 1000) / 10
      : null;
  const maxAllowableRent =
    curr !== null && cap !== null ? Math.round(curr * (1 + cap / 100) * 100) / 100 : null;
  const isOverCap =
    percentIncrease !== null && cap !== null ? percentIncrease > cap : null;

  const handleExport = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Rental Document Timeline & Rent Check`,
      [
        {
          heading: 'Chronological Rental Timeline',
          content: rentDocs.length
            ? rentDocs
                .map(
                  (d) =>
                    `### [${d.date}] ${d.docType}: ${d.summary}\n${d.facts
                      .map((f) => `- **${f.label}**: ${f.value} ("${f.sourceClause}")`)
                      .join('\n')}`
                )
                .join('\n\n')
            : 'No documents recorded.',
        },
        {
          heading: 'Rent Increase Calculation',
          content:
            curr !== null && prop !== null
              ? `Current: $${curr.toFixed(2)} | Proposed: $${prop.toFixed(2)} (+${percentIncrease}%)${
                  maxAllowableRent !== null ? ` | Max under ${cap}% cap: $${maxAllowableRent.toFixed(2)}` : ''
                }`
              : 'Not calculated.',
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
        onExportMarkdown={rentDocs.length > 0 || isOverCap !== null ? handleExport : undefined}
      />

      {/* Lease / Notice Parser Input */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            Step 1: Paste a Lease, Notice, or Receipt to Extract Facts & Build Timeline
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as RentalTimelineItem['docType'])}
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          >
            <option>Lease</option>
            <option>Rent Notice</option>
            <option>Receipt</option>
            <option>Repair Request</option>
          </select>
          <input
            type="date"
            value={docDate}
            onChange={(e) => setDocDate(e.target.value)}
            className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
        </div>

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste rental clause, rent increase notice, or receipt text (e.g. Base monthly rent: $1,650.00, Security deposit: $1,650.00, 30 days written notice)..."
          className="w-full text-xs font-mono p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-white resize-y"
        />

        <div className="flex justify-end">
          <button
            onClick={handleParseAndSave}
            disabled={!rawText.trim()}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-semibold text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Extract Terms & Add to Timeline</span>
          </button>
        </div>
      </div>

      {/* Rent Increase Cap Calculator */}
      <div className="p-6 rounded-3xl glass-panel border border-amber-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Rent Increase Cap Calculator</h3>
          </div>
          <UncertaintyBadge tier="calculated" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Current Monthly Rent ($):</label>
            <input
              type="number"
              value={currentRent}
              onChange={(e) => setCurrentRent(e.target.value)}
              placeholder="e.g. 1600"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Proposed New Rent ($):</label>
            <input
              type="number"
              value={proposedRent}
              onChange={(e) => setProposedRent(e.target.value)}
              placeholder="e.g. 1750"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Applicable Local Cap % (Optional):</label>
            <input
              type="number"
              step="0.1"
              value={statutoryCapPercent}
              onChange={(e) => setStatutoryCapPercent(e.target.value)}
              placeholder="e.g. 8.0"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>
        </div>

        {percentIncrease !== null && (
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 text-xs ${
              isOverCap === true
                ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {isOverCap === true ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div>
              <h4 className="font-bold text-white text-sm">
                Proposed Change: {percentIncrease >= 0 ? '+' : ''}
                {percentIncrease}% (${(prop! - curr!).toFixed(2)}/mo)
              </h4>
              {maxAllowableRent !== null && (
                <p className="mt-1">
                  Under a {cap}% cap, the maximum rent is ${maxAllowableRent.toFixed(2)}/mo.{' '}
                  {isOverCap
                    ? `Proposed rent exceeds this by $${(prop! - maxAllowableRent).toFixed(2)}/mo.`
                    : 'Proposed rent is within the entered cap.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Chronological Timeline */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <span>Chronological Rental Timeline ({rentDocs.length} Document(s))</span>
          </h3>
          {rentDocs.length > 0 && (
            <button
              onClick={handleExport}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Export Timeline'}</span>
            </button>
          )}
        </div>

        {rentDocs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-dashed border-white/10 text-center text-xs text-slate-500">
            No rental documents added yet. Paste a lease or notice above to extract dates, amounts, and build a timeline.
          </div>
        ) : (
          <div className="space-y-4">
            {rentDocs.map((doc) => (
              <div key={doc.id} className="p-4 rounded-2xl glass-card-subtle border border-white/10 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono font-bold">
                      {doc.date}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {doc.docType}
                    </span>
                  </div>
                  <button
                    onClick={() => persistDocs(rentDocs.filter((d) => d.id !== doc.id))}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {doc.facts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {doc.facts.map((f, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-white/5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{f.label}</span>
                          <span className="text-emerald-300 font-mono">{f.value}</span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-400">"{f.sourceClause}"</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-300">{doc.summary}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
