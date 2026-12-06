import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import { Calculator, Copy, Check } from 'lucide-react';

interface PricePerUseWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

type UnitType = 'oz' | 'lb' | 'g' | 'kg' | 'ml' | 'L' | 'count';

// Convert compatible units into base unit (g for weight, ml for volume, count for count)
function convertToBaseUnit(qty: number, unit: UnitType): { value: number; baseUnit: string; group: string } {
  switch (unit) {
    case 'oz':
      return { value: qty * 28.3495, baseUnit: 'g', group: 'weight' };
    case 'lb':
      return { value: qty * 453.592, baseUnit: 'g', group: 'weight' };
    case 'g':
      return { value: qty, baseUnit: 'g', group: 'weight' };
    case 'kg':
      return { value: qty * 1000, baseUnit: 'g', group: 'weight' };
    case 'ml':
      return { value: qty, baseUnit: 'ml', group: 'volume' };
    case 'L':
      return { value: qty * 1000, baseUnit: 'ml', group: 'volume' };
    case 'count':
    default:
      return { value: qty, baseUnit: 'unit', group: 'count' };
  }
}

export const PricePerUseWorkspace: React.FC<PricePerUseWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [nameA, setNameA] = useState('');
  const [priceA, setPriceA] = useState('');
  const [qtyA, setQtyA] = useState('');
  const [unitA, setUnitA] = useState<UnitType>('oz');
  const [usesA, setUsesA] = useState('');

  const [nameB, setNameB] = useState('');
  const [priceB, setPriceB] = useState('');
  const [qtyB, setQtyB] = useState('');
  const [unitB, setUnitB] = useState<UnitType>('oz');
  const [usesB, setUsesB] = useState('');

  const [copied, setCopied] = useState(false);

  const pA = priceA !== '' ? Number(priceA) : null;
  const qA = qtyA !== '' ? Number(qtyA) : null;
  const uA = usesA !== '' ? Number(usesA) : null;

  const pB = priceB !== '' ? Number(priceB) : null;
  const qB = qtyB !== '' ? Number(qtyB) : null;
  const uB = usesB !== '' ? Number(usesB) : null;

  const baseA = qA !== null && qA > 0 ? convertToBaseUnit(qA, unitA) : null;
  const baseB = qB !== null && qB > 0 ? convertToBaseUnit(qB, unitB) : null;

  const unitPriceRawA = pA !== null && qA !== null && qA > 0 ? pA / qA : null;
  const unitPriceRawB = pB !== null && qB !== null && qB > 0 ? pB / qB : null;

  const compatibleUnits = baseA && baseB ? baseA.group === baseB.group : false;
  const baseUnitPriceA = pA !== null && baseA ? pA / baseA.value : null;
  const baseUnitPriceB = pB !== null && baseB ? pB / baseB.value : null;

  // Strictly only calculate cost per use if usage info is supplied!
  const costPerUseA = pA !== null && uA !== null && uA > 0 ? pA / uA : null;
  const costPerUseB = pB !== null && uB !== null && uB > 0 ? pB / uB : null;

  const handleExport = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Price & Cost-per-Use Comparison`,
      [
        {
          heading: nameA.trim() || 'Product A',
          content: `Price: ${pA !== null ? `$${pA.toFixed(2)}` : 'Not entered'} | Package: ${qA ?? '-'} ${unitA}${
            unitPriceRawA !== null ? ` ($${unitPriceRawA.toFixed(4)} / ${unitA})` : ''
          }${costPerUseA !== null ? ` | Cost per use (${uA} uses): $${costPerUseA.toFixed(4)}` : ' | Cost per use: Usage missing (not calculated)'}`,
        },
        {
          heading: nameB.trim() || 'Product B',
          content: `Price: ${pB !== null ? `$${pB.toFixed(2)}` : 'Not entered'} | Package: ${qB ?? '-'} ${unitB}${
            unitPriceRawB !== null ? ` ($${unitPriceRawB.toFixed(4)} / ${unitB})` : ''
          }${costPerUseB !== null ? ` | Cost per use (${uB} uses): $${costPerUseB.toFixed(4)}` : ' | Cost per use: Usage missing (not calculated)'}`,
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
        onExportMarkdown={pA !== null || pB !== null ? handleExport : undefined}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product A */}
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 space-y-4 text-xs">
          <span className="font-bold text-emerald-400 uppercase tracking-wider block">Product A</span>

          <div>
            <label className="text-slate-400 block mb-1">Product Name:</label>
            <input
              type="text"
              value={nameA}
              onChange={(e) => setNameA(e.target.value)}
              placeholder="Enter product name"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Price ($):</label>
              <input
                type="number"
                step="0.01"
                value={priceA}
                onChange={(e) => setPriceA(e.target.value)}
                placeholder="0.00"
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Quantity:</label>
              <input
                type="number"
                step="0.01"
                value={qtyA}
                onChange={(e) => setQtyA(e.target.value)}
                placeholder="Size"
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Unit:</label>
              <select
                value={unitA}
                onChange={(e) => setUnitA(e.target.value as UnitType)}
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              >
                <option value="oz">oz</option>
                <option value="lb">lb</option>
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="count">count</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Estimated Total Uses (Optional — leave blank if unknown):</label>
            <input
              type="number"
              value={usesA}
              onChange={(e) => setUsesA(e.target.value)}
              placeholder="Total uses / servings"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1.5">
            <div>
              <span className="text-slate-400">Unit Price: </span>
              <span className="font-mono font-bold text-emerald-400">
                {unitPriceRawA !== null
                  ? `$${unitPriceRawA.toFixed(4)} / ${unitA} ($${pA!.toFixed(2)} ÷ ${qA})`
                  : 'Enter price & quantity'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Cost per Use: </span>
              <span className="font-mono font-bold text-cyan-300">
                {costPerUseA !== null
                  ? `$${costPerUseA.toFixed(4)} / use ($${pA!.toFixed(2)} ÷ ${uA})`
                  : 'Not calculated (usage not provided)'}
              </span>
            </div>
          </div>
        </div>

        {/* Product B */}
        <div className="p-6 rounded-3xl glass-panel border border-amber-500/30 space-y-4 text-xs">
          <span className="font-bold text-amber-400 uppercase tracking-wider block">Product B</span>

          <div>
            <label className="text-slate-400 block mb-1">Product Name:</label>
            <input
              type="text"
              value={nameB}
              onChange={(e) => setNameB(e.target.value)}
              placeholder="Enter product name"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Price ($):</label>
              <input
                type="number"
                step="0.01"
                value={priceB}
                onChange={(e) => setPriceB(e.target.value)}
                placeholder="0.00"
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Quantity:</label>
              <input
                type="number"
                step="0.01"
                value={qtyB}
                onChange={(e) => setQtyB(e.target.value)}
                placeholder="Size"
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Unit:</label>
              <select
                value={unitB}
                onChange={(e) => setUnitB(e.target.value as UnitType)}
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              >
                <option value="oz">oz</option>
                <option value="lb">lb</option>
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="count">count</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Estimated Total Uses (Optional — leave blank if unknown):</label>
            <input
              type="number"
              value={usesB}
              onChange={(e) => setUsesB(e.target.value)}
              placeholder="Total uses / servings"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1.5">
            <div>
              <span className="text-slate-400">Unit Price: </span>
              <span className="font-mono font-bold text-amber-400">
                {unitPriceRawB !== null
                  ? `$${unitPriceRawB.toFixed(4)} / ${unitB} ($${pB!.toFixed(2)} ÷ ${qB})`
                  : 'Enter price & quantity'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Cost per Use: </span>
              <span className="font-mono font-bold text-cyan-300">
                {costPerUseB !== null
                  ? `$${costPerUseB.toFixed(4)} / use ($${pB!.toFixed(2)} ÷ ${uB})`
                  : 'Not calculated (usage not provided)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Common-Unit Comparison */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Common-Unit Comparison</h3>
          </div>
          <div className="flex items-center gap-2">
            <UncertaintyBadge tier="calculated" />
            {(pA !== null || pB !== null) && (
              <button
                onClick={handleExport}
                className="px-3 py-1 rounded-xl bg-slate-900 border border-white/10 text-slate-200 flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Export'}</span>
              </button>
            )}
          </div>
        </div>

        {baseUnitPriceA !== null && baseUnitPriceB !== null ? (
          compatibleUnits ? (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1 font-mono">
              <div>
                {nameA || 'Product A'}: ${(baseUnitPriceA * (baseA!.baseUnit === 'unit' ? 1 : 100)).toFixed(4)} per{' '}
                {baseA!.baseUnit === 'unit' ? 'unit' : `100 ${baseA!.baseUnit}`}
              </div>
              <div>
                {nameB || 'Product B'}: ${(baseUnitPriceB * (baseB!.baseUnit === 'unit' ? 1 : 100)).toFixed(4)} per{' '}
                {baseB!.baseUnit === 'unit' ? 'unit' : `100 ${baseB!.baseUnit}`}
              </div>
              <div className="text-emerald-400 font-bold pt-1">
                {Math.abs(baseUnitPriceA - baseUnitPriceB) < 1e-6
                  ? 'Both products have identical unit cost.'
                  : baseUnitPriceA < baseUnitPriceB
                  ? `${nameA || 'Product A'} is ${Math.round(((baseUnitPriceB - baseUnitPriceA) / baseUnitPriceB) * 100)}% cheaper per ${baseA!.baseUnit}.`
                  : `${nameB || 'Product B'} is ${Math.round(((baseUnitPriceA - baseUnitPriceB) / baseUnitPriceA) * 100)}% cheaper per ${baseB!.baseUnit}.`}
              </div>
            </div>
          ) : (
            <p className="text-amber-300">
              Units ({unitA} and {unitB}) are not compatible for direct conversion (weight vs volume vs count).
            </p>
          )
        ) : (
          <p className="text-slate-400">Enter price and quantity for both products to compare on a common unit.</p>
        )}
      </div>
    </div>
  );
};
