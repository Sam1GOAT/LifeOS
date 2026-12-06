import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { scanFoodLabelForAllergens, FoodScanFinding } from '../../../services/workflowParsers';
import {
  ShieldAlert,
  AlertOctagon,
  CheckCircle2,
  FileText,
  Check,
  Info,
  Plus,
} from 'lucide-react';

interface FoodLabelDecoderWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

const COMMON_ALLERGENS = [
  'Peanuts',
  'Tree Nuts',
  'Dairy (Milk)',
  'Eggs',
  'Soy',
  'Wheat (Gluten)',
  'Fish',
  'Shellfish',
  'Sesame',
];

export const FoodLabelDecoderWorkspace: React.FC<FoodLabelDecoderWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [labelContent, setLabelContent] = useState('');
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [customAllergen, setCustomAllergen] = useState('');
  const [scanResult, setScanResult] = useState<{
    directMatches: FoodScanFinding[];
    precautionaryMatches: FoodScanFinding[];
  } | null>(null);

  const toggleAllergen = (item: string) => {
    const next = selectedAllergens.includes(item)
      ? selectedAllergens.filter((a) => a !== item)
      : [...selectedAllergens, item];
    setSelectedAllergens(next);
    if (labelContent.trim() && next.length > 0) {
      setScanResult(scanFoodLabelForAllergens(labelContent, next));
    } else if (next.length === 0) {
      setScanResult(null);
    }
  };

  const handleAddCustomAllergen = () => {
    const trimmed = customAllergen.trim();
    if (!trimmed) return;
    if (!selectedAllergens.includes(trimmed)) {
      const next = [...selectedAllergens, trimmed];
      setSelectedAllergens(next);
      if (labelContent.trim()) {
        setScanResult(scanFoodLabelForAllergens(labelContent, next));
      }
    }
    setCustomAllergen('');
  };

  const handleScan = () => {
    if (!labelContent.trim() || selectedAllergens.length === 0) return;
    setScanResult(scanFoodLabelForAllergens(labelContent, selectedAllergens));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader feature={feature} onBack={onBack} />

      {/* Allergen Profile Selection */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <span className="text-xs font-semibold text-slate-300 block">
          Step 1: Select Your Allergens or Add Custom Ingredients to Flag:
        </span>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...COMMON_ALLERGENS, ...selectedAllergens])).map((allergen) => {
            const isSelected = selectedAllergens.includes(allergen);
            return (
              <button
                key={allergen}
                onClick={() => toggleAllergen(allergen)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-rose-500 text-white font-semibold shadow-md shadow-rose-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
                }`}
              >
                {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{allergen}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 max-w-sm text-xs">
          <input
            type="text"
            value={customAllergen}
            onChange={(e) => setCustomAllergen(e.target.value)}
            placeholder="Add custom ingredient (e.g. Sulfites, Mustard)..."
            className="w-full p-2 rounded-xl bg-slate-950 border border-white/10 text-white"
          />
          <button
            onClick={handleAddCustomAllergen}
            disabled={!customAllergen.trim()}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-semibold shrink-0"
          >
            Add
          </button>
        </div>
      </div>

      {/* Label Text Panel */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">
            Step 2: Paste Food Package Ingredient List & Warnings
          </h3>
        </div>

        <textarea
          rows={6}
          value={labelContent}
          onChange={(e) => setLabelContent(e.target.value)}
          placeholder="Paste the exact Ingredients and Contains / May Contain statements from the food package..."
          className="w-full text-xs font-mono p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-rose-400 leading-relaxed"
        />

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-400">
            Scans exact terms, common derivatives (e.g. whey, casein, tahini), and precautionary statements.
          </span>
          <button
            onClick={handleScan}
            disabled={!labelContent.trim() || selectedAllergens.length === 0}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Scan Ingredient Label</span>
          </button>
        </div>
      </div>

      {/* Scan Results */}
      {scanResult ? (
        <div className="space-y-5 animate-in fade-in duration-300">
          {scanResult.directMatches.length > 0 || scanResult.precautionaryMatches.length > 0 ? (
            <div className="p-6 rounded-3xl bg-rose-950/40 border border-rose-500/50 text-rose-200 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  ALLERGEN MATCH DETECTED
                </h3>
                <p className="text-xs text-rose-300">
                  Found {scanResult.directMatches.length} direct ingredient match(es) and{' '}
                  {scanResult.precautionaryMatches.length} precautionary statement match(es).
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="text-base font-bold text-white">No Selected Allergen Matches Found in Text</h3>
                <p className="text-xs text-emerald-300">
                  No matches found for {selectedAllergens.join(', ')}. Still verify the physical package directly.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block">
                Direct Ingredient Matches ({scanResult.directMatches.length})
              </span>
              {scanResult.directMatches.length === 0 ? (
                <p className="text-xs text-slate-500">None detected in the entered text.</p>
              ) : (
                scanResult.directMatches.map((d, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{d.allergen}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono">
                        Matched: "{d.triggerWord}"
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/70 text-[11px] font-mono text-slate-300 mt-1">
                      "{d.lineExcerpt}"
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Precautionary Warnings ({scanResult.precautionaryMatches.length})
              </span>
              {scanResult.precautionaryMatches.length === 0 ? (
                <p className="text-xs text-slate-500">None detected in the entered text.</p>
              ) : (
                scanResult.precautionaryMatches.map((p, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{p.allergen}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                        Cross-Contact
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/70 text-[11px] font-mono text-slate-300 mt-1">
                      "{p.lineExcerpt}"
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 text-xs text-slate-400 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              A scan with no detected match is not a guarantee that food is safe. Always check the original physical package and contact the manufacturer when needed.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Select at least one allergen and paste your package ingredient text to scan.
        </div>
      )}
    </div>
  );
};
