import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { UncertaintyBadge } from '../../ui/UncertaintyBadge';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  DollarSign,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileText,
  Copy,
  Check,
} from 'lucide-react';

interface BenefitsEligibilityWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

type BenefitProgram = 'SNAP' | 'Medicaid' | 'LIHEAP';

interface ProgramDetails {
  name: string;
  agency: string;
  maxGrossIncomeLimitFpl: number;
  description: string;
  requiredDocuments: string[];
  officialSourceRule: string;
}

const PROGRAMS: Record<BenefitProgram, ProgramDetails> = {
  SNAP: {
    name: 'SNAP (Supplemental Nutrition Assistance Program)',
    agency: 'USDA Food and Nutrition Service',
    maxGrossIncomeLimitFpl: 130,
    description: 'Monthly nutrition assistance based on household size, gross/net income, and shelter deductions.',
    requiredDocuments: [
      'Proof of Identity (State ID, Driver License, or Passport)',
      'Proof of Income (Last 30 days pay stubs or benefit letters)',
      'Proof of Housing Costs (Lease or Mortgage statement)',
      'Recent Utility Bill (to evaluate standard utility/shelter deduction)',
    ],
    officialSourceRule: '7 CFR § 273.9: Standard gross income eligibility threshold is 130% of Federal Poverty Guidelines.',
  },
  Medicaid: {
    name: 'Medicaid (Low-Cost / Free Health Coverage)',
    agency: 'Centers for Medicare & Medicaid Services (CMS)',
    maxGrossIncomeLimitFpl: 138,
    description: 'Comprehensive medical coverage for qualifying low-income households in expansion states.',
    requiredDocuments: [
      'Proof of State Residency',
      'Proof of Citizenship or Qualifying Immigration Status',
      'Recent Tax Return or Current Monthly Income Proof',
    ],
    officialSourceRule: '42 CFR § 435.119: Adult expansion eligibility threshold is 138% of FPL (MAGI).',
  },
  LIHEAP: {
    name: 'LIHEAP (Low-Income Home Energy Assistance)',
    agency: 'US Dept of Health and Human Services (HHS)',
    maxGrossIncomeLimitFpl: 150,
    description: 'Seasonal energy and heating/cooling utility bill assistance.',
    requiredDocuments: [
      'Most Recent Electric or Gas Utility Statement',
      'Proof of Total Household Gross Income for past 30 days',
      'Identification / Household member verification as required by state',
    ],
    officialSourceRule: '42 U.S.C. 8624: Federal statutory ceiling allows states to set limits up to 150% of poverty level (or 60% state median income).',
  },
};

// 2026 Lower-48 Federal Poverty Guidelines monthly approximation ($1,304 for 1 + ~$458 per additional person)
function getMonthlyFpl(householdSize: number): number {
  return 1304 + Math.max(0, householdSize - 1) * 458;
}

export const BenefitsEligibilityWorkspace: React.FC<BenefitsEligibilityWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [selectedProgram, setSelectedProgram] = useState<BenefitProgram>('SNAP');
  const [householdSize, setHouseholdSize] = useState<string>('');
  const [monthlyGrossIncome, setMonthlyGrossIncome] = useState<string>('');
  const [monthlyRent, setMonthlyRent] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const program = PROGRAMS[selectedProgram];
  const parsedSize = householdSize !== '' ? Math.max(1, Number(householdSize)) : null;
  const parsedIncome = monthlyGrossIncome !== '' ? Number(monthlyGrossIncome) : null;
  const parsedRent = monthlyRent !== '' ? Number(monthlyRent) : null;

  const baseMonthlyFpl = parsedSize !== null ? getMonthlyFpl(parsedSize) : null;
  const thresholdMonthly =
    baseMonthlyFpl !== null ? baseMonthlyFpl * (program.maxGrossIncomeLimitFpl / 100) : null;
  const incomePercentOfFpl =
    baseMonthlyFpl !== null && parsedIncome !== null
      ? Math.round((parsedIncome / baseMonthlyFpl) * 100)
      : null;

  const isApparentlyEligible =
    thresholdMonthly !== null && parsedIncome !== null ? parsedIncome <= thresholdMonthly : null;

  // For SNAP, compute whether housing exceeds 50% of gross income (shelter deduction indicator)
  const highShelterRatio =
    selectedProgram === 'SNAP' &&
    parsedRent !== null &&
    parsedIncome !== null &&
    parsedIncome > 0 &&
    parsedRent > parsedIncome * 0.5;

  const handleExportChecklist = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Benefits Guide Summary - ${program.name}`,
      [
        {
          heading: 'Entered Information & Evaluation',
          content: `Program: ${program.name}\nHousehold Size: ${parsedSize ?? 'Not provided'}\nMonthly Gross Income: ${parsedIncome !== null ? `$${parsedIncome.toFixed(2)}` : 'Not provided'}\nEstimated Threshold (${program.maxGrossIncomeLimitFpl}% FPL): ${thresholdMonthly !== null ? `$${thresholdMonthly.toFixed(2)}/mo` : 'Pending household size'}\nStatus: ${
            isApparentlyEligible === null
              ? 'UNCERTAIN (Enter household size and income)'
              : isApparentlyEligible
              ? 'APPARENTLY MEETS PUBLISHED GROSS INCOME GUIDELINE'
              : 'EXCEEDS PUBLISHED GROSS INCOME GUIDELINE'
          }`,
        },
        {
          heading: 'Required Application Documents',
          content: program.requiredDocuments.map((d, i) => `${i + 1}. [ ] ${d}`).join('\n'),
        },
        { heading: 'Official Rule Reference', content: program.officialSourceRule },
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
        onExportMarkdown={handleExportChecklist}
      />

      {/* Program Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['SNAP', 'Medicaid', 'LIHEAP'] as BenefitProgram[]).map((prog) => (
          <button
            key={prog}
            onClick={() => setSelectedProgram(prog)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold transition-all ${
              selectedProgram === prog
                ? 'bg-sky-500 text-slate-950 font-bold shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {prog}
          </button>
        ))}
      </div>

      {/* Input Deck */}
      <div className="p-6 rounded-3xl glass-panel border border-sky-500/30 space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">{program.name}</h2>
          <p className="text-xs text-slate-400">{program.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/5 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Household Size (People):</label>
            <input
              type="number"
              min="1"
              max="15"
              value={householdSize}
              onChange={(e) => setHouseholdSize(e.target.value)}
              placeholder="Enter count (e.g. 1, 2, 3)"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Monthly Gross Income ($):</label>
            <input
              type="number"
              min="0"
              value={monthlyGrossIncome}
              onChange={(e) => setMonthlyGrossIncome(e.target.value)}
              placeholder="Enter monthly gross ($)"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Monthly Rent / Shelter Cost (Optional $):</label>
            <input
              type="number"
              min="0"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              placeholder="Used for SNAP shelter check"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* Requirement Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Requirement-by-Requirement Check</span>
            </h3>
            <UncertaintyBadge tier={isApparentlyEligible === null ? 'uncertain' : 'calculated'} />
          </div>

          {isApparentlyEligible === null ? (
            <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-950/20 flex items-start gap-3 text-xs text-amber-200">
              <HelpCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-sm">Missing Information — Uncertain</h4>
                <p className="mt-1">
                  Enter your household size and monthly gross income above to evaluate the {program.maxGrossIncomeLimitFpl}% Federal Poverty Level guideline.
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`p-5 rounded-2xl border flex items-start gap-3.5 ${
                isApparentlyEligible
                  ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/20 border-rose-500/40 text-rose-200'
              }`}
            >
              {isApparentlyEligible ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">
                  {isApparentlyEligible
                    ? 'Apparently Meets Published Gross Income Limit'
                    : 'Exceeds Standard Gross Income Guideline'}
                </h4>
                <p className="text-xs leading-relaxed">
                  Reported income (${parsedIncome!.toFixed(2)}/mo) is{' '}
                  <strong className="text-white font-mono">{incomePercentOfFpl}%</strong> of the estimated monthly FPL for {parsedSize} person(s) (Threshold: {program.maxGrossIncomeLimitFpl}% = ${thresholdMonthly!.toFixed(2)}/mo).
                </p>
              </div>
            </div>
          )}

          {highShelterRatio && (
            <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/30 text-xs text-sky-200">
              <strong>SNAP Shelter Deduction Note:</strong> Your entered monthly shelter cost (${parsedRent!.toFixed(2)}) exceeds 50% of your reported gross income, meaning you may qualify for an excess shelter deduction in net-income calculations.
            </div>
          )}

          {baseMonthlyFpl !== null && thresholdMonthly !== null && (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1.5 text-xs font-mono text-slate-300">
              <span className="text-cyan-400 font-sans font-bold text-[11px] uppercase block">
                Visible Calculation:
              </span>
              <div>1. Estimated 100% Monthly FPL (size {parsedSize}): ${baseMonthlyFpl.toFixed(2)}</div>
              <div>2. {program.maxGrossIncomeLimitFpl}% Guideline Limit: ${thresholdMonthly.toFixed(2)}/mo</div>
              <div>3. Entered Gross Income: {parsedIncome !== null ? `$${parsedIncome.toFixed(2)}/mo` : 'Not provided'}</div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-900 border border-white/5 text-[11px] text-slate-400 font-mono">
            Source Requirement: {program.officialSourceRule}
          </div>
        </div>

        {/* Right Column: Required Documents */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Application Documents Checklist</span>
            </h3>

            <div className="space-y-2">
              {program.requiredDocuments.map((doc, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-300 flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleExportChecklist}
            className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Checklist!' : 'Copy Application Guide'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
