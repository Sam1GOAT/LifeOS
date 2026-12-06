export type UncertaintyTier =
  | 'source_text'
  | 'user_provided'
  | 'calculated'
  | 'ai_interpretation'
  | 'uncertain'
  | 'needs_confirmation';

export interface UncertaintyMeta {
  tier: UncertaintyTier;
  label: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dotColor: string;
}

export const UNCERTAINTY_DEFINITIONS: Record<UncertaintyTier, UncertaintyMeta> = {
  source_text: {
    tier: 'source_text',
    label: 'Source Text',
    description: 'Extracted directly from verbatim document passage without modification.',
    badgeBg: 'bg-emerald-500/10',
    badgeText: 'text-emerald-400',
    badgeBorder: 'border-emerald-500/30',
    dotColor: 'bg-emerald-400',
  },
  user_provided: {
    tier: 'user_provided',
    label: 'User Provided',
    description: 'Directly supplied or verified by the user in input fields.',
    badgeBg: 'bg-sky-500/10',
    badgeText: 'text-sky-400',
    badgeBorder: 'border-sky-500/30',
    dotColor: 'bg-sky-400',
  },
  calculated: {
    tier: 'calculated',
    label: 'Calculated',
    description: 'Produced by a transparent mathematical or algorithmic formula.',
    badgeBg: 'bg-indigo-500/10',
    badgeText: 'text-indigo-300',
    badgeBorder: 'border-indigo-500/30',
    dotColor: 'bg-indigo-400',
  },
  ai_interpretation: {
    tier: 'ai_interpretation',
    label: 'AI Inference',
    description: 'Generated synthesis, plain-language simplification, or structured deduction.',
    badgeBg: 'bg-purple-500/10',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-500/30',
    dotColor: 'bg-purple-400',
  },
  uncertain: {
    tier: 'uncertain',
    label: 'Uncertain',
    description: 'Ambiguous, OCR-degraded, or partial information that may be incomplete.',
    badgeBg: 'bg-amber-500/10',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/30',
    dotColor: 'bg-amber-400',
  },
  needs_confirmation: {
    tier: 'needs_confirmation',
    label: 'Needs Confirmation',
    description: 'High-impact discrepancy or care instruction requiring professional clinician/expert review.',
    badgeBg: 'bg-rose-500/10',
    badgeText: 'text-rose-400',
    badgeBorder: 'border-rose-500/30',
    dotColor: 'bg-rose-500',
  },
};

export interface SourceCitation {
  documentId: string;
  documentTitle: string;
  page?: number;
  section?: string;
  exactSnippet: string;
  highlightedText?: string;
}

export interface AnnotatedItem {
  id: string;
  content: string;
  tier: UncertaintyTier;
  sourceCitation?: SourceCitation;
  calculationProof?: string;
  clarificationPrompt?: string;
  verifiedByUser?: boolean;
}
