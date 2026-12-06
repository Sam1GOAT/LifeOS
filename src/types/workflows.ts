import { AnnotatedItem, SourceCitation } from './uncertainty';

// Health #1: CarePlan Translator
export interface CarePlanTask {
  id: string;
  taskTitle: string;
  category: 'Medication' | 'Follow-up' | 'Diet & Activity' | 'Warning Signs' | 'Therapy';
  instructions: string;
  timing: string;
  dateOrFrequency: string;
  tier: 'source_text' | 'ai_interpretation' | 'needs_confirmation';
  source: SourceCitation;
  completed: boolean;
  userVerifiedNote?: string;
}

export interface CarePlanComprehensionQuestion {
  id: string;
  prompt: string;
  conceptTested: string;
  userResponse: string;
  referenceSourceSnippet: string;
  feedbackStatus?: 'pending' | 'aligned' | 'discrepancy';
}

export interface CarePlanResult {
  patientName: string;
  hospitalOrClinic: string;
  dischargeDate: string;
  overviewSummary: string;
  tasks: CarePlanTask[];
  understandingCheck: CarePlanComprehensionQuestion[];
  clarificationsRequired: string[];
  clinicianDisclaimer: string;
}

// Health #2: Medicine Label Reader
export interface MedicineLabelComparison {
  field: 'Drug Name & Strength' | 'Dosage & Directions' | 'Frequency & Timing' | 'Warnings & Food Instructions' | 'Refills & Expiration';
  labelPassage: string;
  carePlanPassage: string;
  isMatch: boolean;
  status: 'consistent' | 'mismatch' | 'unspecified';
  explanation: string;
  actionRecommendation: string;
}

export interface MedicineLabelResult {
  medicationName: string;
  dosageForm: string;
  plainLanguageGuide: string[];
  readableSections: { name: string; text: string; confidence: number }[];
  comparisons: MedicineLabelComparison[];
  pharmacistConsultationAdvice: string;
}

// Education #9: Study From Your Notes
export interface StudyTopicSegment {
  id: string;
  topicName: string;
  summary: string;
  coreTerms: { term: string; definition: string; sourceSnippet: string }[];
  sourceExcerpt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topicId: string;
  sourceCitation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  sourceSnippet: string;
  requiresExternalKnowledge: boolean;
  userSelectedIndex?: number;
}

export interface StudyPackResult {
  documentTitle: string;
  estimatedStudyTime: string;
  topics: StudyTopicSegment[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

// Education #10: Doubt Map
export interface ReasoningStep {
  stepNumber: number;
  stepStatement: string;
  appliedRuleOrFormula: string;
  isCorrect: boolean;
  errorCategory?: 'Algebraic calculation' | 'Premise violation' | 'Sign error' | 'Missing condition' | 'Logic inversion';
  errorExplanation?: string;
  suggestedCorrection?: string;
  hint?: string;
}

export interface DoubtMapResult {
  problemStatement: string;
  totalStepsParsed: number;
  earliestErrorStep: number | null;
  coreConceptualIssue: string;
  steps: ReasoningStep[];
  counterExample: string;
  guidedRetryPrompt: string;
}

// Money #17: Bill Breakdown
export interface BillLineItem {
  id: string;
  name: string;
  normalizedCategory: string;
  previousAmount: number;
  currentAmount: number;
  changeDelta: number;
  percentageChange: number;
  isAnomaly: boolean;
  anomalyReason?: string;
  sourceTextExcerpt: string;
}

export interface BillBreakdownResult {
  providerName: string;
  accountOrInvoice: string;
  billingPeriod: string;
  totalPrevious: number;
  totalCurrent: number;
  netDifference: number;
  percentageDifference: number;
  items: BillLineItem[];
  highlightedAnomalies: string[];
  calculatedAuditProof: string;
  nextStepsForUser: string[];
}
