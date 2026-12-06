import { LifeOSDocument } from '../types/document';
import { CarePlanResult, MedicineLabelResult, StudyPackResult, DoubtMapResult, BillBreakdownResult } from '../types/workflows';

export const SAMPLE_DOCUMENTS: LifeOSDocument[] = [
  {
    id: 'doc-careplan-01',
    name: 'Hospital_Discharge_Summary_St_Jude.txt',
    category: 'health',
    fileType: 'text',
    fileSizeKb: 14.2,
    uploadedAt: '2026-11-28 14:32',
    ocrQuality: 'high',
    extractedText: `ST. JUDE REGIONAL MEDICAL CENTER
DEPARTMENT OF CARDIOLOGY & INTERNAL MEDICINE
PATIENT DISCHARGE INSTRUCTIONS & CARE PROTOCOL
Patient: Marcus Vance | DOB: 04/12/1968 | MRN: #49281-B
Discharge Date: November 27, 2026 | Attending Physician: Dr. Elizabeth Thorne, MD

PRIMARY DIAGNOSIS:
Acute Congestive Heart Failure Exacerbation (Resolved), Mild Essential Hypertension.

MEDICATION ORDERS UPON DISCHARGE:
1. Furosemide (Lasix) 40 mg oral tablet: Take ONE tablet by mouth EVERY MORNING with a full glass of water. Do not take after 4:00 PM to prevent nocturnal diuresis. Monitor daily morning weight.
2. Lisinopril 10 mg oral tablet: Take ONE tablet by mouth ONCE DAILY at bedtime. If lightheadedness occurs upon standing, sit down immediately.
3. Potassium Chloride 20 mEq extended-release capsule: Take ONE capsule DAILY with food and morning meal. Do not crush or chew.
4. Metoprolol Tartrate 25 mg tablet: Take ONE tablet TWICE DAILY (morning and evening) with meals.

DIETARY & DAILY MONITORING MANDATES:
- Sodium Restriction: Maximum 2,000 mg (2 grams) sodium intake per 24-hour cycle.
- Fluid Intake: Limit total daily fluid intake (water, soup, coffee, tea) to 1.5 Liters per day unless instructed otherwise.
- Daily Weight Log: Weigh yourself every single morning immediately after first urination, before breakfast, using the same scale wearing similar light clothing.
- RED FLAG ALERT: If your weight increases by 3 lbs in a single 24-hour day or 5 lbs within one calendar week, or if you experience shortness of breath when lying flat, notify Dr. Thorne's clinic immediately at (555) 019-4822 or proceed to Emergency triage.

FOLLOW-UP CLINIC SCHEDULE:
- Dr. Elizabeth Thorne (Cardiology): Post-discharge assessment scheduled for Thursday, December 4, 2026, at 10:30 AM at Suite 410.
- Comprehensive Metabolic Panel (CMP) Blood Draw: Lab visit required on Tuesday, December 2, 2026, to monitor Serum Potassium and Creatinine prior to clinic visit.
- Cardiac Rehabilitation Orientation: December 11, 2026, at 1:00 PM in the Wellness Pavilion.`,
    segments: [
      {
        id: 'seg-1',
        documentId: 'doc-careplan-01',
        pageNumber: 1,
        sectionTitle: 'Medication Orders',
        rawText: 'Furosemide 40 mg morning, Lisinopril 10 mg bedtime, Potassium Chloride 20 mEq morning, Metoprolol 25 mg twice daily.',
        cleanText: 'Furosemide 40mg morning, Lisinopril 10mg bedtime, Potassium Chloride 20mEq morning with food, Metoprolol 25mg BID.',
        ocrConfidence: 0.99,
      },
      {
        id: 'seg-2',
        documentId: 'doc-careplan-01',
        pageNumber: 1,
        sectionTitle: 'Monitoring & Red Flags',
        rawText: 'Weigh every morning. Red flag if weight increases by 3 lbs in 24 hours or 5 lbs in one week.',
        cleanText: 'Daily morning weight. Notify clinic if weight +3 lbs in 24h or +5 lbs in 7d or orthopnea.',
        ocrConfidence: 0.98,
      },
    ],
  },
  {
    id: 'doc-med-label-01',
    name: 'Prescription_Bottle_Furosemide.txt',
    category: 'health',
    fileType: 'text',
    fileSizeKb: 4.8,
    uploadedAt: '2026-11-28 15:10',
    ocrQuality: 'medium',
    extractedText: `WALGREENS PHARMACY #04821
RX #6829104-09 | DATE: 11/27/2026
PATIENT: VANCE, MARCUS
DRUG: FUROSEMIDE 40 MG TAB
DIRECTIONS: TAKE 1 TABLET BY MOUTH TWICE DAILY - MORNING AND EVENING WITH MEALS.
PRESCRIBER: DR. THORNE, ELIZABETH
QTY: 60 TABLETS | REFILLS: 2 BEFORE 11/2027
WARNING: May cause dizziness. Avoid prolonged exposure to direct sunlight. Keep out of reach of children.`,
    segments: [
      {
        id: 'seg-med-1',
        documentId: 'doc-med-label-01',
        pageNumber: 1,
        sectionTitle: 'Printed Prescription Label Directions',
        rawText: 'TAKE 1 TABLET BY MOUTH TWICE DAILY - MORNING AND EVENING WITH MEALS.',
        cleanText: 'Take 1 tablet by mouth twice daily - morning and evening with meals.',
        ocrConfidence: 0.94,
      },
    ],
  },
  {
    id: 'doc-notes-bio-01',
    name: 'Cellular_Respiration_Lecture_Notes.txt',
    category: 'education',
    fileType: 'text',
    fileSizeKb: 18.5,
    uploadedAt: '2026-11-27 09:15',
    ocrQuality: 'high',
    extractedText: `BIOLOGY 101: CELLULAR RESPIRATION & ENERGY METABOLISM
Instructor: Prof. Angela Chen | Fall Term | Lecture Unit 4

1. OVERVIEW OF CATABOLIC PATHWAYS:
Cellular respiration is the biochemical process by which cells harvest energy stored in glucose molecules to generate adenosine triphosphate (ATP). The balanced overall chemical equation is:
C6H12O6 + 6 O2 --> 6 CO2 + 6 H2O + approximately 30-32 ATP + heat.
The process consists of three major stages: Glycolysis, the Citric Acid Cycle (Krebs Cycle), and Oxidative Phosphorylation (Electron Transport Chain and Chemiosmosis).

2. GLYCOLYSIS (CYTOSOL):
- Location: Takes place in the cytosol of eukaryotic and prokaryotic cells. Does NOT require oxygen (anaerobic process).
- Reactants & Energy Investment: Consumes 1 glucose (6 carbons) and invests 2 molecules of ATP during the priming phase.
- Cleavage & Payoff: The 6-carbon intermediate is cleaved into two 3-carbon molecules (G3P), which are converted into two molecules of Pyruvate.
- Net Yield: 2 Net ATP (via substrate-level phosphorylation) and 2 NADH molecules.
- Substrate-Level Phosphorylation: Direct enzymatic transfer of a phosphate group from a phosphorylated substrate to ADP.

3. PYRUVATE OXIDATION & CITRIC ACID CYCLE (MITOCHONDRIAL MATRIX):
- Pyruvate Decarboxylation: Pyruvate is transported into the mitochondrial matrix. Enzyme pyruvate dehydrogenase removes a carboxyl group (releasing CO2), oxidizes the remaining 2-carbon fragment, and attaches Coenzyme A to form Acetyl-CoA, producing 1 NADH per pyruvate (2 NADH per glucose).
- Citric Acid Cycle (Krebs Cycle): Acetyl-CoA (2C) combines with Oxaloacetate (4C) to yield Citrate (6C). Through 8 enzymatic steps, citrate is oxidized back to oxaloacetate.
- Per turn of the cycle (x2 per glucose): Yields 3 NADH, 1 FADH2, 1 ATP (or GTP), and 2 CO2.

4. OXIDATIVE PHOSPHORYLATION (INNER MITOCHONDRIAL MEMBRANE):
- Electron Transport Chain (ETC): Complexes I, II, III, and IV embedded in the inner mitochondrial cristae transfer electrons from electron donors (NADH and FADH2) to molecular Oxygen (O2), which serves as the final electron acceptor, forming H2O.
- Proton Gradient: Electron flow powers active pumping of H+ protons from the matrix into the intermembrane space, creating a steep electrochemical proton motive force.
- Chemiosmosis & ATP Synthase: Protons flow down their concentration gradient back into the matrix through the catalytic rotor of ATP Synthase, driving phosphorylation of ADP into ATP. Produces approximately 26-28 ATP.`,
    segments: [],
  },
  {
    id: 'doc-bill-01',
    name: 'Metropolitan_Power_Water_Nov2026.txt',
    category: 'money',
    fileType: 'text',
    fileSizeKb: 8.4,
    uploadedAt: '2026-11-25 18:20',
    ocrQuality: 'high',
    extractedText: `METROPOLITAN UTILITY SERVICES DISTRICT
MONTHLY RESIDENTIAL UTILITY STATEMENT
Account Number: #8491-0391-2 | Statement Date: Nov 22, 2026
Service Address: 442 Pinehurst Ave, Apt 3B
Billing Period: Oct 20, 2026 to Nov 19, 2026 (30 Days)

PREVIOUS MONTH SUMMARY (September 20 to October 19):
Total Previous Charges Billed: $148.50 | Payment Received (Thank you): -$148.50 | Balance Forward: $0.00

CURRENT MONTH ITEMIZED SERVICE CHARGES:
1. Electric Basic Grid Infrastructure Customer Charge: $18.50 (Prior: $18.50)
2. Electric Energy Supply Consumption (Tier 1: 450 kWh @ $0.124/kWh): $55.80 (Prior: $52.08 / 420 kWh)
3. Electric Energy Supply Peak Tier (Tier 2: 210 kWh @ $0.188/kWh): $39.48 (Prior: $15.04 / 80 kWh)
4. State Clean Energy Infrastructure Assessment: $6.20 (Prior: $6.20)
5. Municipal Water Base Delivery Connection: $22.00 (Prior: $22.00)
6. Municipal Water Usage (6,400 Gallons @ $0.0042/gal): $26.88 (Prior: $24.78 / 5,900 gal)
7. Environmental Stormwater Compliance Surcharge: $8.90 (Prior: $8.90)
8. NEW: Winter Grid Readiness Reliability Surcharge: $14.75 (Prior: $0.00 - NOT ON PREVIOUS STATEMENT)

TOTAL NEW CHARGES DUE BY DEC 15, 2026: $192.51
Net Variance vs Last Month: +$44.01 (+29.63% Increase)`,
    segments: [],
  },
];

export const DEMO_CAREPLAN_RESULT: CarePlanResult = {
  patientName: 'Marcus Vance',
  hospitalOrClinic: 'St. Jude Regional Medical Center - Cardiology',
  dischargeDate: 'November 27, 2026',
  overviewSummary: 'Structured post-discharge management protocol for Congestive Heart Failure exacerbation with strict diuretic scheduling, daily weight vigilance, and lab monitoring.',
  tasks: [
    {
      id: 'task-1',
      taskTitle: 'Furosemide (Lasix) 40 mg',
      category: 'Medication',
      instructions: 'Take 1 tablet by mouth EVERY MORNING with a full glass of water. Strictly avoid taking after 4:00 PM.',
      timing: 'Morning (08:00 AM)',
      dateOrFrequency: 'Daily',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'MEDICATION ORDERS UPON DISCHARGE',
        exactSnippet: 'Furosemide (Lasix) 40 mg oral tablet: Take ONE tablet by mouth EVERY MORNING with a full glass of water. Do not take after 4:00 PM to prevent nocturnal diuresis.',
      },
    },
    {
      id: 'task-2',
      taskTitle: 'Daily Morning Weight Audit',
      category: 'Diet & Activity',
      instructions: 'Weigh yourself immediately upon waking after first urination, before breakfast. Record in log.',
      timing: 'Morning (07:30 AM)',
      dateOrFrequency: 'Every Morning',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'DIETARY & DAILY MONITORING MANDATES',
        exactSnippet: 'Weigh yourself every single morning immediately after first urination, before breakfast, using the same scale wearing similar light clothing.',
      },
    },
    {
      id: 'task-3',
      taskTitle: 'Potassium Chloride 20 mEq',
      category: 'Medication',
      instructions: 'Take 1 capsule with morning meal. Do not crush or chew.',
      timing: 'Morning with breakfast',
      dateOrFrequency: 'Daily',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'MEDICATION ORDERS UPON DISCHARGE',
        exactSnippet: 'Potassium Chloride 20 mEq extended-release capsule: Take ONE capsule DAILY with food and morning meal. Do not crush or chew.',
      },
    },
    {
      id: 'task-4',
      taskTitle: 'Metoprolol Tartrate 25 mg',
      category: 'Medication',
      instructions: 'Take 1 tablet TWICE daily (morning and evening) with food.',
      timing: 'Morning (08:00 AM) & Evening (08:00 PM)',
      dateOrFrequency: 'Twice Daily',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'MEDICATION ORDERS UPON DISCHARGE',
        exactSnippet: 'Metoprolol Tartrate 25 mg tablet: Take ONE tablet TWICE DAILY (morning and evening) with meals.',
      },
    },
    {
      id: 'task-5',
      taskTitle: 'Lisinopril 10 mg',
      category: 'Medication',
      instructions: 'Take 1 tablet at bedtime. If dizzy upon standing, sit down immediately.',
      timing: 'Bedtime (10:00 PM)',
      dateOrFrequency: 'Nightly',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'MEDICATION ORDERS UPON DISCHARGE',
        exactSnippet: 'Lisinopril 10 mg oral tablet: Take ONE tablet by mouth ONCE DAILY at bedtime.',
      },
    },
    {
      id: 'task-6',
      taskTitle: 'CMP Blood Chemistry Lab Draw',
      category: 'Follow-up',
      instructions: 'Visit outpatient diagnostic lab to draw Serum Potassium and Creatinine levels before Dr. Thorne consult.',
      timing: 'Outpatient Lab Hours',
      dateOrFrequency: 'Tuesday, December 2, 2026',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'FOLLOW-UP CLINIC SCHEDULE',
        exactSnippet: 'Comprehensive Metabolic Panel (CMP) Blood Draw: Lab visit required on Tuesday, December 2, 2026, to monitor Serum Potassium and Creatinine prior to clinic visit.',
      },
    },
    {
      id: 'task-7',
      taskTitle: 'Cardiology Appointment with Dr. Thorne',
      category: 'Follow-up',
      instructions: 'Post-discharge follow-up in Suite 410. Bring blood pressure & morning weight logs.',
      timing: '10:30 AM',
      dateOrFrequency: 'Thursday, December 4, 2026',
      tier: 'source_text',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'FOLLOW-UP CLINIC SCHEDULE',
        exactSnippet: 'Dr. Elizabeth Thorne (Cardiology): Post-discharge assessment scheduled for Thursday, December 4, 2026, at 10:30 AM at Suite 410.',
      },
    },
    {
      id: 'task-8',
      taskTitle: 'Strict 1.5L Fluid & 2g Sodium Boundary',
      category: 'Diet & Activity',
      instructions: 'Do not exceed 1,500 mL total liquid consumption per 24 hours. Cap sodium seasoning.',
      timing: 'All Day',
      dateOrFrequency: 'Ongoing Daily',
      tier: 'ai_interpretation',
      completed: false,
      source: {
        documentId: 'doc-careplan-01',
        documentTitle: 'Hospital_Discharge_Summary_St_Jude.txt',
        page: 1,
        section: 'DIETARY & DAILY MONITORING MANDATES',
        exactSnippet: 'Sodium Restriction: Maximum 2,000 mg (2 grams) sodium intake per 24-hour cycle. Fluid Intake: Limit total daily fluid intake to 1.5 Liters per day.',
      },
    },
  ],
  understandingCheck: [
    {
      id: 'chk-1',
      prompt: 'At what time of day should you take your Furosemide (Lasix) tablet, and why shouldn’t it be taken in the evening?',
      conceptTested: 'Diuretic timing and sleep hygiene',
      userResponse: '',
      referenceSourceSnippet: 'Take ONE tablet by mouth EVERY MORNING with a full glass of water. Do not take after 4:00 PM to prevent nocturnal diuresis.',
    },
    {
      id: 'chk-2',
      prompt: 'What specific sudden change on your morning weight scale requires immediate notification to the clinic?',
      conceptTested: 'Heart failure fluid retention trigger',
      userResponse: '',
      referenceSourceSnippet: 'If your weight increases by 3 lbs in a single 24-hour day or 5 lbs within one calendar week... notify Dr. Thorne’s clinic immediately.',
    },
    {
      id: 'chk-3',
      prompt: 'Which clinical test must you complete on Tuesday Dec 2 BEFORE meeting with Dr. Thorne?',
      conceptTested: 'Outpatient lab sequencing',
      userResponse: '',
      referenceSourceSnippet: 'Comprehensive Metabolic Panel (CMP) Blood Draw: Lab visit required on Tuesday, December 2, 2026, to monitor Serum Potassium and Creatinine.',
    },
  ],
  clarificationsRequired: [
    'Confirm with pharmacy whether Potassium Chloride capsule can be dissolved in water if patient has swallowing difficulty.',
  ],
  clinicianDisclaimer: 'This LifeOS plan structures your discharge document for personal scheduling. It does not replace medical advice. If you experience chest pain, sudden breathlessness, or faintness, call emergency services immediately.',
};

export const DEMO_MEDICINE_LABEL_RESULT: MedicineLabelResult = {
  medicationName: 'Furosemide 40 mg Tablet',
  dosageForm: 'Oral Solid Tablet',
  plainLanguageGuide: [
    'This is a "water pill" (loop diuretic) designed to help your kidneys flush excess fluid and salt through urine.',
    'It prevents fluid pooling in your lungs, legs, and heart muscle.',
    'Taking it with food reduces potential stomach upset, but staying hydrated according to your daily fluid limits is critical.',
  ],
  readableSections: [
    { name: 'Patient & Drug ID', text: 'VANCE, MARCUS | FUROSEMIDE 40 MG TAB', confidence: 0.98 },
    { name: 'Label Dosing Directions', text: 'TAKE 1 TABLET BY MOUTH TWICE DAILY - MORNING AND EVENING WITH MEALS.', confidence: 0.94 },
    { name: 'Auxiliary Warnings', text: 'May cause dizziness. Avoid prolonged exposure to direct sunlight.', confidence: 0.92 },
  ],
  comparisons: [
    {
      field: 'Drug Name & Strength',
      labelPassage: 'FUROSEMIDE 40 MG TAB',
      carePlanPassage: 'Furosemide (Lasix) 40 mg oral tablet',
      isMatch: true,
      status: 'consistent',
      explanation: 'Drug identity and single-tablet strength are perfectly matched (40 mg).',
      actionRecommendation: 'No action needed on drug identity.',
    },
    {
      field: 'Frequency & Timing',
      labelPassage: 'TAKE 1 TABLET BY MOUTH TWICE DAILY - MORNING AND EVENING WITH MEALS.',
      carePlanPassage: 'Take ONE tablet by mouth EVERY MORNING with a full glass of water. Do not take after 4:00 PM to prevent nocturnal diuresis.',
      isMatch: false,
      status: 'mismatch',
      explanation: 'CRITICAL CONFLICT: The pharmacy bottle instructs TWICE DAILY (morning and evening), whereas the hospital discharge physician strictly ordered ONCE DAILY in the MORNING and explicitly prohibited evening doses.',
      actionRecommendation: 'DO NOT TAKE AN EVENING DOSE. Call your pharmacist or Dr. Thorne immediately to reconcile the bottle label with your hospital discharge order.',
    },
    {
      field: 'Warnings & Food Instructions',
      labelPassage: 'With meals. May cause dizziness.',
      carePlanPassage: 'With a full glass of water. Monitor daily morning weight.',
      isMatch: true,
      status: 'consistent',
      explanation: 'Food and water instructions are compatible and help protect renal and gastrointestinal tolerance.',
      actionRecommendation: 'Take with morning breakfast and water as directed.',
    },
  ],
  pharmacistConsultationAdvice: 'LifeOS has detected a high-priority dosing frequency conflict. Contact Walgreens Pharmacy at (555) 018-9321 or Dr. Thorne before taking the evening dose.',
};

export const DEMO_DOUBT_MAP_RESULT: DoubtMapResult = {
  problemStatement: 'Evaluate the definite integral: \\int_0^2 (3x^2 - 4x + 5) dx',
  totalStepsParsed: 5,
  earliestErrorStep: 3,
  coreConceptualIssue: 'Sign error when applying the Fundamental Theorem of Calculus: subtracting a negative lower boundary term without distributing the subtraction.',
  steps: [
    {
      stepNumber: 1,
      stepStatement: 'Find the antiderivative F(x): \\int (3x^2 - 4x + 5) dx = x^3 - 2x^2 + 5x',
      appliedRuleOrFormula: 'Power rule of integration: \\int x^n dx = \\frac{x^{n+1}}{n+1}',
      isCorrect: true,
    },
    {
      stepNumber: 2,
      stepStatement: 'Evaluate at upper bound x = 2: F(2) = (2)^3 - 2(2)^2 + 5(2) = 8 - 8 + 10 = 10',
      appliedRuleOrFormula: 'Direct substitution into antiderivative',
      isCorrect: true,
    },
    {
      stepNumber: 3,
      stepStatement: 'Evaluate at lower bound x = 0: Student wrote F(0) = -5 instead of 0^3 - 2(0)^2 + 5(0) = 0',
      appliedRuleOrFormula: 'Lower limit evaluation',
      isCorrect: false,
      errorCategory: 'Algebraic calculation',
      errorExplanation: 'Every term in the antiderivative x^3 - 2x^2 + 5x contains a factor of x. When substituting x = 0, each term evaluates to 0 (0 - 0 + 0 = 0). You inadvertently copied the constant coefficient 5 with a negative sign.',
      suggestedCorrection: 'F(0) = (0)^3 - 2(0)^2 + 5(0) = 0.',
      hint: 'Remember that constants without an x in the integrand become linear terms (5 -> 5x) in the antiderivative. What does 5(0) equal?',
    },
    {
      stepNumber: 4,
      stepStatement: 'Apply Fundamental Theorem of Calculus: F(2) - F(0) = 10 - (-5) = 15',
      appliedRuleOrFormula: 'F(b) - F(a)',
      isCorrect: false,
      errorCategory: 'Logic inversion',
      errorExplanation: 'This step correctly applied the formula F(b) - F(a), but because Step 3 had the incorrect F(0) = -5, the final result compounded to 15 instead of 10.',
      suggestedCorrection: '10 - 0 = 10.',
    },
  ],
  counterExample: 'Consider \\int_0^1 5 dx = [5x]_0^1 = 5(1) - 5(0) = 5 - 0 = 5. Notice the lower bound at zero contributes 0, not -5.',
  guidedRetryPrompt: 'Try re-evaluating the lower limit F(0) carefully: plug 0 into each position of (x^3 - 2x^2 + 5x). What is the true value of F(2) - F(0)?',
};

export const DEMO_BILL_BREAKDOWN_RESULT: BillBreakdownResult = {
  providerName: 'Metropolitan Utility Services District',
  accountOrInvoice: '#8491-0391-2',
  billingPeriod: 'Oct 20, 2026 – Nov 19, 2026',
  totalPrevious: 148.50,
  totalCurrent: 192.51,
  netDifference: 44.01,
  percentageDifference: 29.63,
  items: [
    {
      id: 'bill-item-1',
      name: 'Electric Basic Grid Charge',
      normalizedCategory: 'Base Infrastructure',
      previousAmount: 18.50,
      currentAmount: 18.50,
      changeDelta: 0.00,
      percentageChange: 0.0,
      isAnomaly: false,
      sourceTextExcerpt: 'Electric Basic Grid Infrastructure Customer Charge: $18.50',
    },
    {
      id: 'bill-item-2',
      name: 'Electric Tier 1 Usage (450 kWh)',
      normalizedCategory: 'Electric Energy Consumption',
      previousAmount: 52.08,
      currentAmount: 55.80,
      changeDelta: 3.72,
      percentageChange: 7.14,
      isAnomaly: false,
      sourceTextExcerpt: 'Tier 1: 450 kWh @ $0.124/kWh: $55.80 (Prior: $52.08 / 420 kWh)',
    },
    {
      id: 'bill-item-3',
      name: 'Electric Peak Tier 2 Usage (210 kWh)',
      normalizedCategory: 'Electric Energy Consumption',
      previousAmount: 15.04,
      currentAmount: 39.48,
      changeDelta: 24.44,
      percentageChange: 162.50,
      isAnomaly: true,
      anomalyReason: 'Usage surged from 80 kWh to 210 kWh (+162.5% increase), triggering expensive peak rate tiers ($0.188/kWh).',
      sourceTextExcerpt: 'Tier 2: 210 kWh @ $0.188/kWh: $39.48 (Prior: $15.04 / 80 kWh)',
    },
    {
      id: 'bill-item-4',
      name: 'State Clean Energy Assessment',
      normalizedCategory: 'Regulatory Fees',
      previousAmount: 6.20,
      currentAmount: 6.20,
      changeDelta: 0.00,
      percentageChange: 0.0,
      isAnomaly: false,
      sourceTextExcerpt: 'State Clean Energy Infrastructure Assessment: $6.20',
    },
    {
      id: 'bill-item-5',
      name: 'Municipal Water Connection',
      normalizedCategory: 'Water Fixed Fees',
      previousAmount: 22.00,
      currentAmount: 22.00,
      changeDelta: 0.00,
      percentageChange: 0.0,
      isAnomaly: false,
      sourceTextExcerpt: 'Municipal Water Base Delivery Connection: $22.00',
    },
    {
      id: 'bill-item-6',
      name: 'Municipal Water Usage (6,400 gal)',
      normalizedCategory: 'Water Usage',
      previousAmount: 24.78,
      currentAmount: 26.88,
      changeDelta: 2.10,
      percentageChange: 8.47,
      isAnomaly: false,
      sourceTextExcerpt: 'Municipal Water Usage (6,400 Gallons @ $0.0042/gal): $26.88',
    },
    {
      id: 'bill-item-7',
      name: 'Stormwater Compliance',
      normalizedCategory: 'Environmental Surcharge',
      previousAmount: 8.90,
      currentAmount: 8.90,
      changeDelta: 0.00,
      percentageChange: 0.0,
      isAnomaly: false,
      sourceTextExcerpt: 'Environmental Stormwater Compliance Surcharge: $8.90',
    },
    {
      id: 'bill-item-8',
      name: 'Winter Grid Readiness Surcharge',
      normalizedCategory: 'Seasonal Fee (Unannounced)',
      previousAmount: 0.00,
      currentAmount: 14.75,
      changeDelta: 14.75,
      percentageChange: 100.0,
      isAnomaly: true,
      anomalyReason: 'Brand new seasonal line item not present on previous bill statements ($14.75 fixed fee).',
      sourceTextExcerpt: 'NEW: Winter Grid Readiness Reliability Surcharge: $14.75 (Prior: $0.00)',
    },
  ],
  highlightedAnomalies: [
    'Peak Electric Consumption surged by +162.5% (+$24.44), likely driven by space heaters or HVAC cycling.',
    'A brand new $14.75 "Winter Grid Readiness" surcharge appeared for the first time this billing cycle.',
  ],
  calculatedAuditProof: 'Sum of individual line changes: $0.00 + $3.72 + $24.44 + $0.00 + $0.00 + $2.10 + $0.00 + $14.75 = +$44.01. Net Total: $148.50 + $44.01 = $192.51 (Arithmetic matches printed total 100%).',
  nextStepsForUser: [
    'Call Metropolitan Utility Services at (555) 014-9920 and ask if the "Winter Grid Readiness Surcharge" is a seasonal or permanent tariff.',
    'Check thermostat settings during peak hours (4 PM - 9 PM) to lower Tier 2 electric consumption.',
  ],
};

export const DEMO_STUDY_PACK_RESULT: StudyPackResult = {
  documentTitle: 'Cellular Respiration & Energy Metabolism',
  estimatedStudyTime: '45 mins',
  topics: [
    {
      id: 'top-1',
      topicName: 'Glycolysis: Cytosolic Priming & Payoff',
      summary: 'Anaerobic metabolic pathway occurring in the cytoplasm that breaks 1 glucose into 2 pyruvates, yielding a net 2 ATP and 2 NADH.',
      coreTerms: [
        { term: 'Substrate-Level Phosphorylation', definition: 'Enzymatic generation of ATP by direct transfer of a phosphate group from a substrate to ADP.', sourceSnippet: 'Net Yield: 2 Net ATP (via substrate-level phosphorylation)' },
        { term: 'Pyruvate', definition: 'A 3-carbon carboxylic acid that is the end product of glycolysis.', sourceSnippet: 'cleaved into two 3-carbon molecules... converted into two molecules of Pyruvate' },
      ],
      sourceExcerpt: 'Glycolysis takes place in the cytosol... consumes 1 glucose and invests 2 ATP... Net yield: 2 Net ATP and 2 NADH.',
    },
    {
      id: 'top-2',
      topicName: 'Citric Acid Cycle (Krebs) & Matrix Reactions',
      summary: 'Cyclic enzymatic series inside the mitochondrial matrix that fully oxidizes acetyl derivatives into carbon dioxide, generating high-energy electron carriers.',
      coreTerms: [
        { term: 'Acetyl-CoA', definition: 'A 2-carbon acetyl unit linked to coenzyme A, which enters the Krebs cycle by condensing with oxaloacetate.', sourceSnippet: 'attaches Coenzyme A to form Acetyl-CoA' },
        { term: 'Oxaloacetate', definition: '4-carbon acceptor molecule regenerated at the end of each Krebs cycle turn.', sourceSnippet: 'Acetyl-CoA (2C) combines with Oxaloacetate (4C) to yield Citrate (6C)' },
      ],
      sourceExcerpt: 'Through 8 enzymatic steps, citrate is oxidized back to oxaloacetate... Yields 3 NADH, 1 FADH2, 1 ATP per turn.',
    },
    {
      id: 'top-3',
      topicName: 'Oxidative Phosphorylation & Chemiosmosis',
      summary: 'Mitochondrial cristae electron transport chain that creates a proton motive force, driving ATP Synthase to yield ~26-28 ATP.',
      coreTerms: [
        { term: 'Proton Motive Force', definition: 'Electrochemical gradient of H+ ions across the inner mitochondrial membrane.', sourceSnippet: 'powers active pumping of H+ protons into the intermembrane space' },
        { term: 'ATP Synthase', definition: 'Rotary molecular motor enzyme that phosphorylates ADP into ATP as protons diffuse through it.', sourceSnippet: 'Protons flow down their concentration gradient through the catalytic rotor of ATP Synthase' },
      ],
      sourceExcerpt: 'Complexes I-IV transfer electrons to molecular Oxygen (O2), the final electron acceptor... Produces approximately 26-28 ATP.',
    },
  ],
  flashcards: [
    {
      id: 'fc-1',
      front: 'Where in the eukaryotic cell does glycolysis occur, and does it require oxygen?',
      back: 'In the cytosol (cytoplasm); it is an anaerobic process that does NOT require oxygen.',
      topicId: 'top-1',
      sourceCitation: 'Cellular_Respiration_Lecture_Notes.txt: Section 2',
    },
    {
      id: 'fc-2',
      front: 'What is the net yield of ATP and NADH produced per glucose molecule during glycolysis?',
      back: 'Net 2 ATP (invests 2, produces 4) and 2 NADH molecules.',
      topicId: 'top-1',
      sourceCitation: 'Cellular_Respiration_Lecture_Notes.txt: Section 2',
    },
    {
      id: 'fc-3',
      front: 'What molecule acts as the final electron acceptor in the electron transport chain, and what does it form?',
      back: 'Molecular Oxygen (O2), which accepts electrons and protons to form Water (H2O).',
      topicId: 'top-3',
      sourceCitation: 'Cellular_Respiration_Lecture_Notes.txt: Section 4',
    },
    {
      id: 'fc-4',
      front: 'What 4-carbon compound does Acetyl-CoA combine with at the start of the Citric Acid Cycle?',
      back: 'Oxaloacetate, forming 6-carbon Citrate.',
      topicId: 'top-2',
      sourceCitation: 'Cellular_Respiration_Lecture_Notes.txt: Section 3',
    },
  ],
  quiz: [
    {
      id: 'qz-1',
      question: 'Which of the following processes produces ATP via substrate-level phosphorylation?',
      options: [
        'Chemiosmosis across the inner cristae',
        'Glycolysis and the Citric Acid Cycle',
        'Electron flow through Complex IV',
        'Active proton pumping into the intermembrane space',
      ],
      correctOptionIndex: 1,
      explanation: 'Both Glycolysis and the Citric Acid Cycle directly synthesize ATP through substrate-level enzymatic phosphorylation, whereas oxidative phosphorylation uses chemiosmosis.',
      sourceSnippet: 'Net Yield: 2 Net ATP (via substrate-level phosphorylation)... Yields 1 ATP (or GTP) via substrate level phosphorylation.',
      requiresExternalKnowledge: false,
    },
    {
      id: 'qz-2',
      question: 'What immediate consequence would occur if molecular Oxygen (O2) were completely absent from the mitochondrial matrix?',
      options: [
        'Glycolysis would immediately halt in the cytosol',
        'Electrons would back up in the ETC, halting the proton gradient and aerobic ATP synthesis',
        'ATP Synthase would pump protons backwards into the cytoplasm',
        'Oxaloacetate would immediately degrade into pyruvate',
      ],
      correctOptionIndex: 1,
      explanation: 'Because Oxygen is the terminal electron acceptor, without it electrons cannot exit Complex IV, stalling the entire transport chain and abolishing the proton motive force.',
      sourceSnippet: 'Oxygen (O2) serves as the final electron acceptor, forming H2O.',
      requiresExternalKnowledge: true,
    },
  ],
};
