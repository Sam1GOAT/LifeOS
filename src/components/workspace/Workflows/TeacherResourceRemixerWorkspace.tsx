import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  BookOpen,
  Sparkles,
  Copy,
  Check,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

interface TeacherResourceRemixerWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

type DifficultyTier = 'Simplified' | 'Standard' | 'Advanced' | 'ELL';

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const matches = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function adaptLessonText(
  sourceText: string,
  learningObjective: string,
  tier: DifficultyTier
): {
  adaptedText: string;
  gradeEstimate: string;
  objectiveRetentionCount: number;
  objectiveTotalKeywords: number;
  checks: { question: string; answer: string }[];
} {
  const sentences = sourceText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  const words = sourceText.split(/\s+/).filter(Boolean);
  const totalSyllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const avgWordsPerSentence = sentences.length > 0 ? words.length / sentences.length : words.length;
  const avgSyllablesPerWord = words.length > 0 ? totalSyllables / words.length : 1;
  const fkGrade = Math.max(
    1,
    Math.round((0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59) * 10) / 10
  );

  // Extract complex vocabulary (words >= 8 chars or >= 3 syllables)
  const complexWords = Array.from(
    new Set(
      words
        .map((w) => w.replace(/[^a-zA-Z-]/g, ''))
        .filter((w) => w.length >= 8 || countSyllables(w) >= 3)
    )
  ).slice(0, 8);

  let adaptedText = sourceText.trim();
  let gradeEstimate = `Source Reading Level: Grade ~${fkGrade}`;

  if (tier === 'Simplified') {
    // Break long sentences at conjunctions/clauses into numbered digestible steps
    const broken = sentences.flatMap((s) =>
      s.split(/;\s+|,\s+(?:which|while|whereas|because)\s+/i).map((part) => part.trim())
    );
    adaptedText = broken.map((b, i) => `${i + 1}. ${b.endsWith('.') ? b : `${b}.`}`).join('\n');
    gradeEstimate = `Simplified Step-by-Step Format (Source Grade ~${fkGrade} broken into ${broken.length} short lines)`;
  } else if (tier === 'ELL') {
    const wordBank = complexWords.length
      ? `KEY VOCABULARY WORD BANK:\n${complexWords.map((w) => `- ${w}`).join('\n')}\n\n`
      : '';
    adaptedText = `${wordBank}READABLE PASSAGE:\n${sentences.map((s) => `• ${s}`).join('\n')}`;
    gradeEstimate = `ELL Scaffolded (${complexWords.length} key terms highlighted)`;
  } else if (tier === 'Advanced') {
    adaptedText = `${sourceText.trim()}\n\nEXTENSION ANALYSIS PROMPT:\nCritically examine the underlying mechanisms and assumptions stated in the passage above, and explain how each contributes to the stated learning objective.`;
    gradeEstimate = `Extended Synthesis Tier (Base Grade ~${fkGrade})`;
  }

  // Generate real reading checks directly from source sentences
  const checks = sentences.slice(0, 3).map((sent, idx) => {
    const cleanWords = sent
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z0-9-]/g, ''))
      .filter((w) => w.length >= 5);
    const keyword = cleanWords[Math.floor(cleanWords.length / 2)] || 'key concept';
    const blanked = sent.replace(new RegExp(`\\b${keyword}\\b`), '________');
    return {
      question: `Check ${idx + 1}: Complete or explain the concept in: "${blanked}"`,
      answer: `${keyword} — Full source sentence: "${sent}"`,
    };
  });

  // Check how many learning objective keywords remain preserved in adaptedText
  const objKeywords = Array.from(
    new Set(
      learningObjective
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4)
    )
  );
  const adaptedLower = adaptedText.toLowerCase();
  const objectiveRetentionCount = objKeywords.filter((k) => adaptedLower.includes(k)).length;

  return {
    adaptedText,
    gradeEstimate,
    objectiveRetentionCount,
    objectiveTotalKeywords: objKeywords.length,
    checks,
  };
}

export const TeacherResourceRemixerWorkspace: React.FC<TeacherResourceRemixerWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [learningObjective, setLearningObjective] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [selectedTier, setSelectedTier] = useState<DifficultyTier>('Standard');
  const [copied, setCopied] = useState(false);

  const result = sourceText.trim()
    ? adaptLessonText(sourceText, learningObjective, selectedTier)
    : null;

  const handleCopy = () => {
    if (!result) return;
    const text = `=== Differentiated Lesson (${selectedTier} Tier) ===
Objective: ${learningObjective || 'Not specified'}

${result.adaptedText}

--- ANSWER KEY ---
${result.checks.map((rc, i) => `Q${i + 1}: ${rc.question}\nAnswer: ${rc.answer}`).join('\n\n')}`;
    IntelligenceEngineService.copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={result ? handleCopy : undefined}
      />

      {/* Teacher Source Lesson Input */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            Step 1: Enter Your Learning Objective & Source Lesson Text
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Learning Objective to Preserve:</label>
            <input
              type="text"
              value={learningObjective}
              onChange={(e) => setLearningObjective(e.target.value)}
              placeholder="e.g. Students will explain how chlorophyll converts sunlight and water into glucose..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Source Lesson / Reading Passage *:</label>
            <textarea
              rows={5}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste your lesson passage or reading worksheet here..."
              className="w-full p-3 rounded-2xl bg-slate-950/80 border border-white/10 font-mono text-white resize-y"
            />
          </div>
        </div>
      </div>

      {/* Tier Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mr-2">
          Adaptation Tier:
        </span>
        {(['Simplified', 'Standard', 'Advanced', 'ELL'] as DifficultyTier[]).map((tier) => (
          <button
            key={tier}
            onClick={() => setSelectedTier(tier)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold transition-all ${
              selectedTier === tier
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {tier} Tier
          </button>
        ))}
      </div>

      {result ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  {selectedTier} Version
                </span>
                <p className="text-xs text-slate-400">{result.gradeEstimate}</p>
              </div>
              {result.objectiveTotalKeywords > 0 && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Objective Keywords Retained: {result.objectiveRetentionCount}/{result.objectiveTotalKeywords}
                </span>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#060a12] border border-white/5 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {result.adaptedText}
            </div>

            {result.checks.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/5">
                <span className="text-xs font-semibold text-white block">
                  Extracted Comprehension Questions:
                </span>
                {result.checks.map((rc, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-300">
                    <strong className="text-cyan-300">Q{idx + 1}: </strong>
                    {rc.question}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">Answer Key (Source-Grounded)</h3>
              </div>

              {result.checks.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Add multiple sentences to generate comprehension questions and answers.
                </p>
              ) : (
                <div className="space-y-3">
                  {result.checks.map((rc, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs space-y-1">
                      <span className="font-semibold text-emerald-300 block">Q{idx + 1} Answer:</span>
                      <p className="text-slate-200">{rc.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleCopy}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Worksheet!' : 'Copy Handout & Answer Key'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Paste your lesson text above to analyze readability and adapt it across reading tiers.
        </div>
      )}
    </div>
  );
};
