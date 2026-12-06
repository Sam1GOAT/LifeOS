export interface DevLogEntry {
  id: string;
  date: string;
  version: string;
  title: string;
  category: 'Foundation' | 'Workflows' | 'Intelligence Layer' | 'Design' | 'Safety';
  summary: string;
  featuresAffected: number[];
  changes: string[];
}

export const DEVELOPMENT_LOG_ENTRIES: DevLogEntry[] = [
  {
    id: 'log-001',
    date: '2026-11-29',
    version: 'v0.1.0-alpha',
    title: 'Platform Foundation & Shared Intelligence Architecture',
    category: 'Foundation',
    summary: 'Initialized LifeOS_Final architecture with React, TypeScript, and Vite. Implemented the complete 24-feature catalogue, dark glassmorphism design system, and multi-tier uncertainty framework.',
    featuresAffected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    changes: [
      'Configured Tailwind CSS engine with obsidian glassmorphic surface tokens and neon glow indicators.',
      'Created shared intelligence layer with 6 uncertainty tiers (Source Text, User Provided, Calculated, AI Inference, Uncertain, Needs Confirmation).',
      'Established Document Pipeline interface with segmentation, source snippet pinning, and OCR confidence scoring.',
      'Constructed complete feature metadata catalogue for all 24 planned tools across Health, Education, Careers, Money, Public Services, and Community.',
    ],
  },
  {
    id: 'log-002',
    date: '2026-11-29',
    version: 'v0.2.0-beta',
    title: 'Phase 2 Demonstration Workflows Implementation',
    category: 'Workflows',
    summary: 'Delivered fully interactive, testable workflows for the 5 priority demonstration features with realistic clinical, educational, and financial demo datasets.',
    featuresAffected: [1, 2, 9, 10, 17],
    changes: [
      'CarePlan Translator (#1): Implemented discharge document parser, chronological task scheduler, verbatim source snippet drawer, and interactive user understanding check.',
      'Medicine Label Reader (#2): Delivered side-by-side packaging OCR vs care-plan discrepancy detector with high-priority dosing frequency alert.',
      'Study From Your Notes (#9): Built topic segmenter, active-recall flashcard carousel, and quiz engine flagging external knowledge requirements.',
      'Doubt Map (#10): Implemented step-by-step reasoning parser identifying earliest error step, counter-example generator, and guided hint retry mechanism.',
      'Bill Breakdown (#17): Engineered multi-bill line-item comparative delta calculator (+29.6% net change) with anomaly detection and mathematical proof verification.',
    ],
  },
  {
    id: 'log-003',
    date: '2026-11-29',
    version: 'v1.0.0',
    title: 'Bespoke Custom UIs for All 24 Features & Multi-File Note Engine',
    category: 'Design',
    summary: 'Replaced all generic placeholder outlets with 100% custom, distinct, domain-specific visual interfaces for every single feature. Added multi-file notebook management, progressive question generation, and limit notifications to Study From Your Notes.',
    featuresAffected: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24],
    changes: [
      'Study From Your Notes (#9): Added multi-file student notebooks (Biology, World History + custom upload), progressive topic-by-topic question/flashcard generation, limit-reached modal ("Want to view all generated items at once?"), and flashcard mastery tracking.',
      'Caregiver Handoff (#3): Implemented patient vitals dials (BP, Pulse, SpO2, Temp), completed vs pending shift checklists, and prioritized handoff alert banners.',
      'Clinic Prep Buddy (#4): Created interactive symptom chronology timeline with 1-10 pain slider, doctor question prioritizer, and printable 1-page doctor brief.',
      'Find a Free Clinic (#5): Engineered clinic directory with verified freshness dates (Nov 2026), sliding-scale cost policies, and walk-in filters.',
      'Food Label Decoder (#6): Designed packaged goods allergen scanner with direct ingredient vs shared equipment risk categorization.',
      'Accessible Appointment Helper (#7): Created ADA Title III compliant accommodation letter builder with one-click export.',
      'Health Visit Notes (#8): Designed consultation organizer cleanly separating physician directives from patient personal reflections.',
      'Scholarship Navigator (#11): Built realistic scholarship matcher with GPA and major eligibility cross-examination.',
      'Career Proof Portfolio (#12): Engineered evidence-anchored project showcase with commit/proof verification metrics.',
      'Study Group Matcher (#13): Designed peer compatibility calculator and shareable invitation cards for offline/campus sharing.',
      'Teacher Resource Remixer (#14): Built 4-tier difficulty lesson adapter (Simplified, Standard, Advanced, ELL) with auto-generated teacher answer keys.',
      'Lost-in-College Guide (#15): Designed campus wayfinding navigator with wheelchair-accessible route toggles and live office status.',
      'Job Posting Decoder (#16): Built corporate buzzword buster ("Rockstar", "Fast-paced") and applicant skills alignment matrix.',
      'Benefits Eligibility Guide (#18): Engineered Federal Poverty Line percentage calculator for SNAP, Medicaid, and LIHEAP with document checklists.',
      'Public Service Appointment Prep (#19): Built REAL ID / DMV document checklist highlighting physical paper mandates.',
      'Rent Document Organizer (#20): Implemented statutory rent increase cap calculator and lease contract index.',
      'Subscription Spotter (#21): Designed annual burn gauges and one-click dark-pattern cancellation playbooks.',
      'Price-per-Use Comparator (#22): Engineered side-by-side cost-per-use calculator and 10-year replacement horizon graph.',
      'Plain-Language Policy Finder (#23): Built split-screen legal contract translator exposing hidden arbitration and renewal traps.',
      'Community Tool Library (#24): Designed local tool lending station with inventory, locker codes, and printable physical checkout slips.',
    ],
  },
];
