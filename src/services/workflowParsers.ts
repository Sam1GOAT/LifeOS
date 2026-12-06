import {
  CarePlanResult,
  CarePlanTask,
  CarePlanComprehensionQuestion,
  MedicineLabelResult,
  MedicineLabelComparison,
  BillBreakdownResult,
  BillLineItem,
} from '../types/workflows';

// ============================================================
// 1. CAREPLAN TRANSLATOR PARSER
// ============================================================
export function parseCarePlanDocument(
  rawText: string,
  documentTitle = 'User Care Document'
): CarePlanResult {
  const docId = `doc-${Date.now()}`;
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Extract optional metadata if present in the text
  const patientMatch = rawText.match(/patient\s*[:\-]\s*([^\n|]+)/i);
  const facilityMatch = rawText.match(/(?:hospital|clinic|medical center|facility)\s*[:\-]\s*([^\n|]+)/i) ||
    lines.find((l) => /(?:hospital|medical center|clinic|health)/i.test(l));
  const dateMatch = rawText.match(/(?:discharge\s*date|date)\s*[:\-]\s*([^\n|]+)/i);

  const patientName = patientMatch ? patientMatch[1].trim() : 'Care Plan Record';
  const hospitalOrClinic =
    typeof facilityMatch === 'string'
      ? facilityMatch.trim()
      : facilityMatch
      ? facilityMatch[1].trim()
      : 'Source Document Entered by User';
  const dischargeDate = dateMatch ? dateMatch[1].trim() : new Date().toLocaleDateString();

  const tasks: CarePlanTask[] = [];
  const redFlags: string[] = [];
  const clarificationsRequired: string[] = [];

  lines.forEach((line, idx) => {
    // Skip short all-caps headings
    if (line.length < 12 || (line.toUpperCase() === line && line.endsWith(':'))) return;
    // Skip metadata lines already extracted
    if (/^(?:patient|dob|mrn|discharge date|attending|primary diagnosis)\s*:/i.test(line)) return;

    const lower = line.toLowerCase();
    let category: CarePlanTask['category'] | null = null;
    let timing = 'As Directed';
    let dateOrFrequency = 'See instructions';
    let tier: CarePlanTask['tier'] = 'source_text';

    // Detect timing cues
    if (/every morning|morning|breakfast|qam/i.test(lower)) {
      timing = 'Morning';
      dateOrFrequency = 'Daily';
    } else if (/bedtime|nightly|before bed|qhs/i.test(lower)) {
      timing = 'Bedtime';
      dateOrFrequency = 'Nightly';
    } else if (/twice daily|two times|bid|morning and evening/i.test(lower)) {
      timing = 'Morning & Evening';
      dateOrFrequency = 'Twice Daily';
    } else if (/once daily|daily|every day/i.test(lower)) {
      timing = 'Once Daily';
      dateOrFrequency = 'Daily';
    }

    // Extract explicit date if present
    const explicitDate = line.match(
      /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s*\d{4})?|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/i
    );
    if (explicitDate) {
      dateOrFrequency = explicitDate[0];
    }
    const explicitTime = line.match(/\b\d{1,2}:\d{2}\s*(?:am|pm)?\b/i);
    if (explicitTime) {
      timing = explicitTime[0];
    }

    // Categorize line
    if (/(?:red flag|warning|emergency|immediately|911|call.*if|notify.*if|shortness of breath|chest pain|fever)/i.test(lower)) {
      category = 'Warning Signs';
      redFlags.push(line);
      tier = 'needs_confirmation';
    } else if (/(?:\d+\s*(?:mg|mcg|ml|meq|tablet|capsule|drop|puff)|take\s+(?:one|two|\d+)|medication|dose|do not crush)/i.test(lower)) {
      category = 'Medication';
    } else if (/(?:follow[- ]?up|appointment|lab|blood draw|visit|clinic|schedule|rehab|dr\.|suite)/i.test(lower)) {
      category = 'Follow-up';
    } else if (/(?:sodium|fluid|diet|weigh|exercise|walk|rest|avoid|limit|therapy|physical therapy)/i.test(lower)) {
      category = /(?:therapy|exercise)/i.test(lower) ? 'Therapy' : 'Diet & Activity';
    } else if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      category = 'Diet & Activity';
      tier = 'ai_interpretation';
    }

    if (category) {
      const cleanLine = line.replace(/^\s*(?:[-*]|\d+\.)\s*/, '').trim();
      const colonSplit = cleanLine.indexOf(':');
      const taskTitle =
        colonSplit > 3 && colonSplit < 55
          ? cleanLine.slice(0, colonSplit).trim()
          : cleanLine.split(/[.]/)[0].slice(0, 60).trim();

      tasks.push({
        id: `task-${idx + 1}`,
        taskTitle,
        category,
        instructions: cleanLine,
        timing,
        dateOrFrequency,
        tier,
        completed: false,
        source: {
          documentId: docId,
          documentTitle,
          page: 1,
          section: category,
          exactSnippet: cleanLine,
        },
      });
    }
  });

  // Detect ambiguous or conflicting timing keywords
  if (tasks.some((t) => /do not take after/i.test(t.instructions)) && tasks.some((t) => /twice daily/i.test(t.instructions))) {
    clarificationsRequired.push('Verify dosing cutoff hours across all twice-daily medications with your pharmacist.');
  }
  if (tasks.length === 0) {
    clarificationsRequired.push(
      'No explicit medication doses, dates, or checklist action lines were matched automatically. Review the source text or format instructions as bullet points or numbered lines.'
    );
  }

  // Generate comprehension check questions dynamically from the extracted tasks
  const understandingCheck: CarePlanComprehensionQuestion[] = tasks.slice(0, 3).map((t, i) => ({
    id: `chk-${i + 1}`,
    prompt: `In your own words, what should you do for "${t.taskTitle}" (${t.timing} / ${t.dateOrFrequency})?`,
    conceptTested: t.category,
    userResponse: '',
    referenceSourceSnippet: t.source.exactSnippet,
  }));

  return {
    patientName,
    hospitalOrClinic,
    dischargeDate,
    overviewSummary: `Parsed ${tasks.length} actionable item(s) and ${redFlags.length} warning trigger(s) directly from your submitted document.`,
    tasks,
    understandingCheck,
    clarificationsRequired,
    clinicianDisclaimer:
      'LifeOS organizes instructions strictly from the text you provided. It does not select or alter medical orders. If anything appears unclear or conflicting, contact your clinician or pharmacist.',
  };
}

// ============================================================
// 2. MEDICINE LABEL READER COMPARATOR
// ============================================================
function extractDrugInfo(text: string) {
  const strengthMatch = text.match(/\b([a-zA-Z]{3,}(?:\s+[a-zA-Z]+)?)\s+(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|meq))\b/i);
  const drugHeaderMatch = text.match(/(?:drug|medication|rx)\s*[:\-]\s*([^\n]+)/i);

  let frequency = 'Unspecified';
  if (/three times\s*(?:a\s*)?day|tid|3\s*times\s*daily/i.test(text)) frequency = 'Three times daily';
  else if (/twice\s*daily|two times\s*(?:a\s*)?day|bid|morning and evening/i.test(text)) frequency = 'Twice daily (Morning & Evening)';
  else if (/once\s*daily|every\s*morning|once\s*a\s*day|qam|qhs|at\s*bedtime/i.test(text)) {
    if (/bedtime|qhs/i.test(text)) frequency = 'Once daily (Bedtime)';
    else if (/morning|qam/i.test(text)) frequency = 'Once daily (Morning)';
    else frequency = 'Once daily';
  } else if (/every\s+\d+\s+hours/i.test(text)) {
    const m = text.match(/every\s+\d+\s+hours/i);
    frequency = m ? m[0] : 'Scheduled hourly';
  }

  const timeConstraintMatch = text.match(/do not take after\s+[^\n.]+/i);
  const foodMatch = text.match(/(?:with\s+(?:meals|food|a full glass of water)|on an empty stomach|without food)/i);
  const warningMatches = text.match(/(?:warning|caution|may cause|avoid|do not\s+(?:crush|chew|drive|take))[^\n.]*/gi) || [];
  const refillMatch = text.match(/refills?\s*[:\-]?\s*([^\n|]+)/i);

  const directionsLine =
    text
      .split('\n')
      .find((l) => /(?:directions|take\s+\d+|take\s+one|take\s+two)/i.test(l))
      ?.trim() || text.trim();

  return {
    drugName: drugHeaderMatch ? drugHeaderMatch[1].trim() : strengthMatch ? strengthMatch[0] : 'Entered Medication',
    strength: strengthMatch ? strengthMatch[2].toLowerCase() : '',
    drugBase: strengthMatch ? strengthMatch[1].toLowerCase().split(/\s+/)[0] : '',
    frequency,
    timeConstraint: timeConstraintMatch ? timeConstraintMatch[0].trim() : '',
    foodInstruction: foodMatch ? foodMatch[0].trim() : '',
    warnings: warningMatches.join('; '),
    refills: refillMatch ? refillMatch[1].trim() : '',
    directionsLine,
  };
}

export function compareMedicineLabelWithCarePlan(
  labelText: string,
  carePlanText: string
): MedicineLabelResult {
  const labelInfo = extractDrugInfo(labelText);
  const planInfo = extractDrugInfo(carePlanText);
  const hasCarePlan = carePlanText.trim().length > 0;

  const comparisons: MedicineLabelComparison[] = [];

  // 1. Drug Name & Strength
  const sameStrength =
    !hasCarePlan || !labelInfo.strength || !planInfo.strength || labelInfo.strength === planInfo.strength;
  const sameDrugBase =
    !hasCarePlan ||
    !labelInfo.drugBase ||
    !planInfo.drugBase ||
    labelInfo.drugBase === planInfo.drugBase ||
    carePlanText.toLowerCase().includes(labelInfo.drugBase);

  comparisons.push({
    field: 'Drug Name & Strength',
    labelPassage: labelInfo.drugName,
    carePlanPassage: hasCarePlan ? planInfo.drugName : 'No care plan text provided',
    isMatch: sameStrength && sameDrugBase,
    status: !hasCarePlan ? 'unspecified' : sameStrength && sameDrugBase ? 'consistent' : 'mismatch',
    explanation: !hasCarePlan
      ? 'Only the label text was provided. Supply your care plan text to cross-check drug identity and strength.'
      : sameStrength && sameDrugBase
      ? 'Medication name and tablet strength match between the label and your care plan.'
      : `Difference detected: Label lists "${labelInfo.drugName}", while care plan references "${planInfo.drugName}".`,
    actionRecommendation:
      sameStrength && sameDrugBase
        ? 'Verify tablet appearance matches the printed description.'
        : 'Confirm the exact drug name and milligram strength with your pharmacist before taking.',
  });

  // 2. Frequency & Timing
  const freqMismatch =
    hasCarePlan &&
    labelInfo.frequency !== 'Unspecified' &&
    planInfo.frequency !== 'Unspecified' &&
    labelInfo.frequency.toLowerCase() !== planInfo.frequency.toLowerCase();

  comparisons.push({
    field: 'Frequency & Timing',
    labelPassage: labelInfo.directionsLine,
    carePlanPassage: hasCarePlan ? planInfo.directionsLine : 'No care plan text provided',
    isMatch: !freqMismatch,
    status: !hasCarePlan || labelInfo.frequency === 'Unspecified' || planInfo.frequency === 'Unspecified'
      ? 'unspecified'
      : freqMismatch
      ? 'mismatch'
      : 'consistent',
    explanation: !hasCarePlan
      ? `Label frequency parsed as: ${labelInfo.frequency}.`
      : freqMismatch
      ? `CONFLICT DETECTED: Label indicates "${labelInfo.frequency}", whereas care plan indicates "${planInfo.frequency}".`
      : labelInfo.frequency === 'Unspecified' || planInfo.frequency === 'Unspecified'
      ? 'Timing could not be fully matched automatically from one of the texts — inspect both passages side-by-side.'
      : `Both documents align on dosing schedule (${labelInfo.frequency}).`,
    actionRecommendation: freqMismatch
      ? 'DO NOT alter your dose yourself. Call your pharmacist or prescribing clinician immediately to reconcile the conflicting schedules.'
      : 'Follow the verified dosing schedule and confirm if any timing constraints apply.',
  });

  // 3. Warnings & Food Instructions
  const labelWarnText = [labelInfo.foodInstruction, labelInfo.warnings].filter(Boolean).join(' • ') || 'None extracted from label';
  const planWarnText = hasCarePlan
    ? [planInfo.foodInstruction, planInfo.timeConstraint, planInfo.warnings].filter(Boolean).join(' • ') || 'None extracted from care plan'
    : 'No care plan text provided';

  const hasTimingConflict =
    hasCarePlan &&
    Boolean(planInfo.timeConstraint) &&
    /evening|bedtime/i.test(labelInfo.directionsLine);

  comparisons.push({
    field: 'Warnings & Food Instructions',
    labelPassage: labelWarnText,
    carePlanPassage: planWarnText,
    isMatch: !hasTimingConflict,
    status: hasTimingConflict ? 'mismatch' : labelInfo.warnings ? 'consistent' : 'unspecified',
    explanation: hasTimingConflict
      ? `Care plan contains restriction ("${planInfo.timeConstraint}") that may conflict with label timing.`
      : 'Extracted food, hydration, and auxiliary warning statements from your text.',
    actionRecommendation: hasTimingConflict
      ? 'Ask your pharmacist how the evening restriction applies to your prescription.'
      : 'Review all printed auxiliary warnings on the physical bottle before taking.',
  });

  const readableSections = labelText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .map((l, i) => ({
      name: `Line ${i + 1}`,
      text: l,
      confidence: 1,
    }));

  const plainLanguageGuide: string[] = [
    `Extracted medication identity: ${labelInfo.drugName}.`,
    `Parsed dosing frequency from label: ${labelInfo.frequency}.`,
    labelInfo.warnings
      ? `Printed cautions found: ${labelInfo.warnings}.`
      : 'No explicit warning lines were matched automatically; read the full label text carefully.',
  ];

  const hasAnyMismatch = comparisons.some((c) => c.status === 'mismatch');

  return {
    medicationName: labelInfo.drugName,
    dosageForm: labelInfo.strength ? `Parsed strength: ${labelInfo.strength}` : 'Entered Label Text',
    plainLanguageGuide,
    readableSections,
    comparisons,
    pharmacistConsultationAdvice: hasAnyMismatch
      ? 'LifeOS detected a discrepancy between the medicine label and your care instructions. Contact your pharmacist or prescribing clinician before taking any conflicting dose.'
      : 'No automated conflicts were detected in the parsed fields, but always confirm final medication decisions with a pharmacist or clinician.',
  };
}

// ============================================================
// 3. FOOD LABEL DECODER
// ============================================================
const ALLERGEN_ALIASES: Record<string, string[]> = {
  peanuts: ['peanut', 'peanuts', 'arachis', 'groundnut', 'monkey nut'],
  'tree nuts': ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'walnuts', 'pecan', 'pecans', 'hazelnut', 'filbert', 'pistachio', 'macadamia', 'brazil nut', 'pine nut'],
  'dairy (milk)': ['milk', 'whey', 'casein', 'caseinate', 'lactose', 'butter', 'cream', 'cheese', 'ghee', 'yogurt', 'buttermilk'],
  eggs: ['egg', 'eggs', 'albumin', 'ovalbumin', 'mayonnaise', 'meringue', 'lysozyme'],
  soy: ['soy', 'soya', 'soybean', 'soy lecithin', 'tofu', 'edamame', 'tamari', 'miso', 'tempeh'],
  'wheat (gluten)': ['wheat', 'gluten', 'barley', 'rye', 'malt', 'semolina', 'spelt', 'farina', 'durum', 'kamut'],
  fish: ['fish', 'anchovy', 'anchovies', 'cod', 'salmon', 'tuna', 'tilapia', 'bass', 'trout', 'pollock'],
  shellfish: ['shellfish', 'shrimp', 'crab', 'lobster', 'prawn', 'clam', 'mussel', 'oyster', 'scallop', 'crawfish'],
  sesame: ['sesame', 'tahini', 'sesamol', 'benne'],
};

export interface FoodScanFinding {
  allergen: string;
  triggerWord: string;
  lineExcerpt: string;
  type: 'direct' | 'precautionary';
}

export function scanFoodLabelForAllergens(
  labelText: string,
  selectedAllergens: string[]
): { directMatches: FoodScanFinding[]; precautionaryMatches: FoodScanFinding[] } {
  const directMatches: FoodScanFinding[] = [];
  const precautionaryMatches: FoodScanFinding[] = [];

  if (!labelText.trim() || selectedAllergens.length === 0) {
    return { directMatches, precautionaryMatches };
  }

  // Split text into precautionary sentences vs ingredient sentences
  const sentences = labelText
    .split(/[\n.]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const isPrecautionarySentence = (s: string) =>
    /(?:may contain|shared equipment|facility that|same line|traces of|processed in)/i.test(s);

  selectedAllergens.forEach((allergen) => {
    const key = allergen.toLowerCase();
    const aliases = ALLERGEN_ALIASES[key] || [key.replace(/\s*\([^)]*\)/g, '').trim()];

    sentences.forEach((sentence) => {
      const lowerSentence = sentence.toLowerCase();
      for (const alias of aliases) {
        const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i');
        const match = lowerSentence.match(regex);
        if (match) {
          const finding: FoodScanFinding = {
            allergen,
            triggerWord: match[0],
            lineExcerpt: sentence,
            type: isPrecautionarySentence(sentence) ? 'precautionary' : 'direct',
          };

          if (finding.type === 'precautionary') {
            if (!precautionaryMatches.some((m) => m.allergen === allergen && m.lineExcerpt === sentence)) {
              precautionaryMatches.push(finding);
            }
          } else {
            if (!directMatches.some((m) => m.allergen === allergen && m.triggerWord === finding.triggerWord)) {
              directMatches.push(finding);
            }
          }
          break;
        }
      }
    });
  });

  return { directMatches, precautionaryMatches };
}

// ============================================================
// 4. STUDY FROM YOUR NOTES GENERATOR
// ============================================================
export interface GeneratedStudyBatch {
  topicName: string;
  summary: string;
  coreTerms: { term: string; definition: string }[];
  flashcards: { front: string; back: string; source: string }[];
  questions: {
    question: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
    source: string;
    requiresExternal: boolean;
  }[];
}

export function generateStudyBatchesFromNotes(rawContent: string): GeneratedStudyBatch[] {
  const trimmed = rawContent.trim();
  if (!trimmed) return [];

  // Split by blank lines or major numbered/heading lines
  const rawBlocks = trimmed
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 10);

  const blocks = rawBlocks.length > 0 ? rawBlocks : [trimmed];

  // Collect global terms across the whole note for realistic distractors
  const allExtractedPairs: { term: string; definition: string; source: string }[] = [];

  const parsedBlocks = blocks.map((block, bIdx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const firstLine = lines[0] || `Topic ${bIdx + 1}`;
    const hasHeading =
      lines.length > 1 && (firstLine.endsWith(':') || firstLine.length < 70 || /^#+\s*/.test(firstLine));

    const topicName = hasHeading
      ? firstLine.replace(/^#+\s*/, '').replace(/:$/, '').trim()
      : `Section ${bIdx + 1}: ${firstLine.slice(0, 48)}${firstLine.length > 48 ? '...' : ''}`;

    const bodyLines = hasHeading ? lines.slice(1) : lines;
    const sentences = bodyLines
      .join(' ')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);

    const coreTerms: { term: string; definition: string }[] = [];
    const flashcards: { front: string; back: string; source: string }[] = [];

    // 1. Extract "Term: Definition" or "- Term: Definition"
    bodyLines.forEach((line) => {
      const clean = line.replace(/^\s*[-*•]\s*/, '');
      const colonMatch = clean.match(/^([A-Za-z0-9\s\-()\/]{2,45}):\s+(.{10,})$/);
      if (colonMatch) {
        const term = colonMatch[1].trim();
        const def = colonMatch[2].trim();
        coreTerms.push({ term, definition: def });
        allExtractedPairs.push({ term, definition: def, source: topicName });
        flashcards.push({
          front: `What does "${term}" refer to in "${topicName}"?`,
          back: def,
          source: topicName,
        });
      }
    });

    // 2. Extract "X is/are/means/refers to Y" from sentences
    sentences.forEach((sent) => {
      const defMatch = sent.match(/^([A-Z][A-Za-z0-9\s\-]{2,40}?)\s+(?:is|are|refers to|means|converts|produces)\s+(.{12,})$/);
      if (defMatch) {
        const term = defMatch[1].trim();
        const def = sent;
        if (!coreTerms.some((t) => t.term.toLowerCase() === term.toLowerCase())) {
          coreTerms.push({ term, definition: def });
          allExtractedPairs.push({ term, definition: def, source: topicName });
          flashcards.push({
            front: `Explain the role or definition of ${term}.`,
            back: def,
            source: topicName,
          });
        }
      }
    });

    // 3. Ensure at least one sentence-based flashcard per block if no explicit Term: Def syntax matched
    if (flashcards.length === 0 && sentences.length > 0) {
      sentences.slice(0, 2).forEach((sent, sIdx) => {
        const words = sent.split(/\s+/);
        if (words.length >= 6) {
          const targetIdx = Math.min(words.length - 2, Math.max(2, Math.floor(words.length / 2)));
          const blankedWord = words[targetIdx].replace(/[.,;!?]/g, '');
          const clozePrompt = words
            .map((w, i) => (i === targetIdx ? '______' : w))
            .join(' ');
          flashcards.push({
            front: `Fill in the missing concept (${topicName}, fact ${sIdx + 1}): "${clozePrompt}"`,
            back: `${blankedWord} — Full statement: "${sent}"`,
            source: topicName,
          });
        }
      });
    }

    const summary = sentences.slice(0, 2).join(' ') || bodyLines.join(' ').slice(0, 220);

    return { topicName, summary, coreTerms, flashcards, sentences };
  });

  // Build real MCQs using actual extracted concepts from other blocks as distractors
  return parsedBlocks.map((block, idx) => {
    const questions: GeneratedStudyBatch['questions'] = [];

    if (block.coreTerms.length > 0) {
      const target = block.coreTerms[0];
      const otherDefs = allExtractedPairs
        .filter((p) => p.term !== target.term)
        .map((p) => p.definition);

      if (otherDefs.length >= 2) {
        const options = [target.definition, otherDefs[0], otherDefs[1]];
        if (otherDefs[2]) options.push(otherDefs[2]);
        // Deterministic rotation based on index so correct answer isn't always option A
        const shift = idx % options.length;
        const rotated = [...options.slice(shift), ...options.slice(0, shift)];
        const correctOptionIndex = rotated.indexOf(target.definition);

        questions.push({
          question: `Based on "${block.topicName}", which description accurately defines "${target.term}"?`,
          options: rotated,
          correctOptionIndex,
          explanation: `Directly stated in your notes under "${block.topicName}": ${target.definition}`,
          source: block.topicName,
          requiresExternal: false,
        });
      } else {
        // Cloze MCQ from real terms in the text
        const words = block.sentences[0]?.split(/\s+/) || [];
        const keyword = target.term;
        const allWords = trimmed
          .split(/\W+/)
          .filter((w) => w.length > 5 && w.toLowerCase() !== keyword.toLowerCase());
        const uniqueDistractors = Array.from(new Set(allWords)).slice(0, 3);
        if (uniqueDistractors.length >= 2 && words.length > 3) {
          const opts = [keyword, ...uniqueDistractors];
          const shift = idx % opts.length;
          const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
          questions.push({
            question: `Which key term from your notes matches this definition: "${target.definition}"?`,
            options: rotated,
            correctOptionIndex: rotated.indexOf(keyword),
            explanation: `Source excerpt: "${target.term}: ${target.definition}"`,
            source: block.topicName,
            requiresExternal: false,
          });
        }
      }
    } else if (block.sentences.length > 0) {
      const sent = block.sentences[0];
      const candidateWords = sent
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9-]/g, ''))
        .filter((w) => w.length >= 5);

      const noteVocab = Array.from(
        new Set(
          trimmed
            .split(/\W+/)
            .filter((w) => w.length >= 5)
        )
      );

      if (candidateWords.length > 0) {
        const answerWord = candidateWords[Math.floor(candidateWords.length / 2)];
        const distractors = noteVocab
          .filter((w) => w.toLowerCase() !== answerWord.toLowerCase())
          .slice(0, 3);

        if (distractors.length >= 2) {
          const blanked = sent.replace(new RegExp(`\\b${answerWord}\\b`), '______');
          const opts = [answerWord, ...distractors];
          const shift = idx % opts.length;
          const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
          questions.push({
            question: `Complete the statement from "${block.topicName}": "${blanked}"`,
            options: rotated,
            correctOptionIndex: rotated.indexOf(answerWord),
            explanation: `Full source sentence: "${sent}"`,
            source: block.topicName,
            requiresExternal: false,
          });
        }
      }
    }

    return {
      topicName: block.topicName,
      summary: block.summary,
      coreTerms: block.coreTerms,
      flashcards: block.flashcards,
      questions,
    };
  });
}

// ============================================================
// 5. JOB POSTING DECODER
// ============================================================
const BUZZWORD_DICTIONARY: {
  pattern: RegExp;
  label: string;
  reality: string;
  question: string;
}[] = [
  {
    pattern: /rockstar|ninja|guru|wizard|10x/i,
    label: 'Rockstar / Ninja / Guru',
    reality: 'Often signals expectation of heavy solo output or uncompensated overtime without clear role boundaries.',
    question: 'What does a typical sprint workload and after-hours on-call expectation look like?',
  },
  {
    pattern: /fast[- ]paced|high[- ]intensity|move fast/i,
    label: 'Fast-paced / High-intensity',
    reality: 'Frequent priority shifts, aggressive deadlines, and potentially lean team capacity.',
    question: 'How often do active project priorities change mid-sprint, and how is scope managed?',
  },
  {
    pattern: /wear many hats|multiple hats|self[- ]starter/i,
    label: 'Wear multiple hats / Self-starter',
    reality: 'You will likely cover tasks outside your primary title (QA, specs, support) with minimal formal onboarding.',
    question: 'Which responsibilities beyond the core role description would I own in the first 90 days?',
  },
  {
    pattern: /competitive salary|competitive compensation|commensurate/i,
    label: 'Competitive Salary (Undisclosed)',
    reality: 'Compensation band is withheld upfront; employer may anchor to your stated expectation.',
    question: 'Could you share the budgeted base compensation band for this role before we proceed?',
  },
  {
    pattern: /like a family|family culture/i,
    label: 'Like a family',
    reality: 'Blurred work-life boundaries where personal sacrifice may be framed as team loyalty.',
    question: 'How does leadership protect paid time off and evenings from non-urgent work?',
  },
];

export interface DecodedJobResult {
  buzzwordsFound: { corporateBuzzword: string; plainEnglishReality: string; adviceForApplicant: string }[];
  requirements: {
    id: string;
    skillOrCredential: string;
    type: 'Required' | 'Preferred';
    candidateStatus: 'Supported' | 'Potential Gap';
    matchedKeywords: string[];
  }[];
  matchPercentage: number | null;
}

export function decodeJobPosting(
  jobText: string,
  candidateSkillsText: string
): DecodedJobResult {
  const buzzwordsFound: DecodedJobResult['buzzwordsFound'] = [];
  BUZZWORD_DICTIONARY.forEach((b) => {
    const m = jobText.match(b.pattern);
    if (m) {
      buzzwordsFound.push({
        corporateBuzzword: m[0],
        plainEnglishReality: b.reality,
        adviceForApplicant: b.question,
      });
    }
  });

  const userSkills = candidateSkillsText
    .toLowerCase()
    .split(/[,\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  const lines = jobText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 8);

  let inPreferredSection = false;
  const requirements: DecodedJobResult['requirements'] = [];

  lines.forEach((line, idx) => {
    if (/nice[- ]to[- ]have|preferred|bonus|plus/i.test(line) && line.length < 45) {
      inPreferredSection = true;
      return;
    }
    if (/minimum|required|qualifications|requirements/i.test(line) && line.length < 45) {
      inPreferredSection = false;
      return;
    }

    const isBullet = /^\s*[-*•\d.]/.test(line) || /\b(?:experience|proficiency|familiarity|knowledge|years|degree|ability)\b/i.test(line);
    if (!isBullet) return;

    const clean = line.replace(/^\s*[-*•]+\s*/, '').trim();
    const lowerClean = clean.toLowerCase();

    const matchedKeywords = userSkills.filter((skill) => {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(lowerClean);
    });

    requirements.push({
      id: `req-${idx + 1}`,
      skillOrCredential: clean,
      type: inPreferredSection ? 'Preferred' : 'Required',
      candidateStatus: matchedKeywords.length > 0 ? 'Supported' : 'Potential Gap',
      matchedKeywords,
    });
  });

  const matchPercentage =
    requirements.length > 0 && userSkills.length > 0
      ? Math.round(
          (requirements.filter((r) => r.candidateStatus === 'Supported').length / requirements.length) * 100
        )
      : null;

  return { buzzwordsFound, requirements, matchPercentage };
}

// ============================================================
// 6. BILL BREAKDOWN PARSER & ARITHMETIC AUDITOR
// ============================================================
interface ParsedChargeLine {
  name: string;
  amount: number;
  rawLine: string;
}

function parseBillLines(text: string): ParsedChargeLine[] {
  const results: ParsedChargeLine[] = [];
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  lines.forEach((line) => {
    // Skip summary/total lines so we don't double-count
    if (/^(?:total|balance|net|amount due|payment received|subtotal)/i.test(line)) return;
    // Match lines ending or containing "$123.45" or "123.45"
    const match = line.match(/^(.+?)\s*[:\-–]?\s*\$\s*(-?\d+(?:,\d{3})*(?:\.\d{1,2})?)\b/);
    if (match) {
      const name = match[1].replace(/^\s*\d+\.\s*/, '').trim();
      const amount = Number(match[2].replace(/,/g, ''));
      if (name.length >= 2 && Number.isFinite(amount)) {
        results.push({ name, amount, rawLine: line });
      }
    }
  });

  return results;
}

function categorizeCharge(name: string): string {
  const l = name.toLowerCase();
  if (/water|sewer|stormwater/i.test(l)) return 'Water & Utilities';
  if (/electric|kwh|power|gas|energy/i.test(l)) return 'Energy Consumption';
  if (/tax|assessment|regulatory|state|fee|surcharge/i.test(l)) return 'Fees & Surcharges';
  if (/base|customer charge|connection|grid|service charge/i.test(l)) return 'Base Fixed Fees';
  return 'Service Charge';
}

export function auditBills(
  previousBillText: string,
  currentBillText: string,
  providerName = 'Entered Statement'
): BillBreakdownResult {
  const prevLines = parseBillLines(previousBillText);
  const currLines = parseBillLines(currentBillText);

  const items: BillLineItem[] = [];
  const matchedPrevIndices = new Set<number>();

  currLines.forEach((curr, cIdx) => {
    const normCurr = curr.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    let pIdx = prevLines.findIndex(
      (p, idx) =>
        !matchedPrevIndices.has(idx) &&
        p.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normCurr
    );

    // Fallback: partial prefix/word overlap
    if (pIdx === -1) {
      const currWords = curr.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      pIdx = prevLines.findIndex((p, idx) => {
        if (matchedPrevIndices.has(idx)) return false;
        const pLower = p.name.toLowerCase();
        return currWords.filter((w) => pLower.includes(w)).length >= Math.min(2, currWords.length);
      });
    }

    const prevAmount = pIdx !== -1 ? prevLines[pIdx].amount : 0;
    if (pIdx !== -1) matchedPrevIndices.add(pIdx);

    const delta = Math.round((curr.amount - prevAmount) * 100) / 100;
    const pct =
      prevAmount > 0
        ? Math.round(((curr.amount - prevAmount) / prevAmount) * 10000) / 100
        : curr.amount > 0
        ? 100
        : 0;

    const isNewCharge = pIdx === -1 && prevLines.length > 0 && curr.amount > 0;
    const isAnomaly = isNewCharge || (prevAmount > 0 && pct >= 20 && delta >= 5);

    items.push({
      id: `item-${cIdx + 1}`,
      name: curr.name,
      normalizedCategory: categorizeCharge(curr.name),
      previousAmount: prevAmount,
      currentAmount: curr.amount,
      changeDelta: delta,
      percentageChange: pct,
      isAnomaly,
      anomalyReason: isNewCharge
        ? `New line item not found in previous statement (+$${curr.amount.toFixed(2)}).`
        : isAnomaly
        ? `Increased by +$${delta.toFixed(2)} (+${pct.toFixed(1)}%) compared to prior statement.`
        : undefined,
      sourceTextExcerpt: curr.rawLine,
    });
  });

  // Include any removed items from previous statement
  prevLines.forEach((prev, pIdx) => {
    if (!matchedPrevIndices.has(pIdx)) {
      const delta = Math.round(-prev.amount * 100) / 100;
      items.push({
        id: `item-prev-${pIdx + 1}`,
        name: `${prev.name} (Removed)`,
        normalizedCategory: categorizeCharge(prev.name),
        previousAmount: prev.amount,
        currentAmount: 0,
        changeDelta: delta,
        percentageChange: prev.amount > 0 ? -100 : 0,
        isAnomaly: false,
        sourceTextExcerpt: prev.rawLine,
      });
    }
  });

  const totalPrevious = Math.round(items.reduce((s, i) => s + i.previousAmount, 0) * 100) / 100;
  const totalCurrent = Math.round(items.reduce((s, i) => s + i.currentAmount, 0) * 100) / 100;
  const netDifference = Math.round((totalCurrent - totalPrevious) * 100) / 100;
  const percentageDifference =
    totalPrevious > 0 ? Math.round((netDifference / totalPrevious) * 10000) / 100 : 0;

  const highlightedAnomalies = items
    .filter((i) => i.isAnomaly && i.anomalyReason)
    .map((i) => `${i.name}: ${i.anomalyReason}`);

  const deltaChain = items
    .map((i) => `${i.changeDelta >= 0 ? '+' : '-'}$${Math.abs(i.changeDelta).toFixed(2)}`)
    .join(' ');

  return {
    providerName,
    accountOrInvoice: 'Parsed From Input',
    billingPeriod: 'Previous vs Current Input',
    totalPrevious,
    totalCurrent,
    netDifference,
    percentageDifference,
    items,
    highlightedAnomalies,
    calculatedAuditProof:
      items.length > 0
        ? `Line deltas (${deltaChain}) = ${netDifference >= 0 ? '+' : '-'}$${Math.abs(netDifference).toFixed(2)}. Prior ($${totalPrevious.toFixed(2)}) + Net Delta = Current ($${totalCurrent.toFixed(2)}).`
        : 'No itemized "$Amount" lines were parsed. Format lines as "Item Name: $45.00".',
    nextStepsForUser:
      highlightedAnomalies.length > 0
        ? items
            .filter((i) => i.isAnomaly)
            .map((i) => `Request an itemized explanation from billing support regarding "${i.name}" (${i.anomalyReason}).`)
        : ['Verify each parsed line matches your physical/PDF bill totals.'],
  };
}

// ============================================================
// 7. SUBSCRIPTION SPOTTER PARSER
// ============================================================
export interface DetectedSubscription {
  id: string;
  merchantName: string;
  averageAmount: number;
  occurrences: number;
  dates: string[];
  estimatedIntervalDays: number | null;
  cadence: 'Monthly' | 'Annual' | 'Bi-Weekly' | 'Uncertain';
  confidence: 'Confirmed Recurring' | 'Suspected Recurring' | 'One-Time / Irregular';
  flaggedToCancel: boolean;
}

export function detectSubscriptionsFromTransactions(rawTransactions: string): DetectedSubscription[] {
  const lines = rawTransactions
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  interface Tx {
    dateStr: string;
    timestamp: number | null;
    merchant: string;
    amount: number;
  }

  const transactions: Tx[] = [];

  lines.forEach((line) => {
    // Support CSV "2026-10-01, Netflix, $15.49" or "Oct 01: NETFLIX.COM $15.49"
    const amountMatch = line.match(/\$?\s*(\d+(?:,\d{3})*\.\d{2})\b/);
    if (!amountMatch) return;
    const amount = Number(amountMatch[1].replace(/,/g, ''));

    const dateMatch = line.match(/\b(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s*\d{4})?)\b/i);
    const dateStr = dateMatch ? dateMatch[1] : 'Undated';
    const parsedTime = dateMatch ? Date.parse(dateStr) : NaN;

    let merchant = line
      .replace(amountMatch[0], '')
      .replace(dateStr, '')
      .replace(/[,:|\-#*]+/g, ' ')
      .replace(/\b\d{4,}\b/g, '') // strip reference numbers
      .replace(/\s+/g, ' ')
      .trim();

    if (!merchant) merchant = 'Unknown Merchant';

    transactions.push({
      dateStr,
      timestamp: Number.isNaN(parsedTime) ? null : parsedTime,
      merchant,
      amount,
    });
  });

  // Group by normalized merchant key
  const groups = new Map<string, Tx[]>();
  transactions.forEach((tx) => {
    const key = tx.merchant.toLowerCase().replace(/[^a-z]/g, '').slice(0, 14) || tx.merchant.toLowerCase();
    const list = groups.get(key) || [];
    list.push(tx);
    groups.set(key, list);
  });

  const results: DetectedSubscription[] = [];
  let idx = 0;

  groups.forEach((txs) => {
    idx++;
    const sorted = [...txs].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    const avg = Math.round((sorted.reduce((s, t) => s + t.amount, 0) / sorted.length) * 100) / 100;
    const amountsClose = sorted.every((t) => Math.abs(t.amount - avg) <= Math.max(1.5, avg * 0.1));

    let intervalDays: number | null = null;
    if (sorted.length >= 2 && sorted[0].timestamp !== null && sorted[1].timestamp !== null) {
      const diffs: number[] = [];
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].timestamp !== null && sorted[i - 1].timestamp !== null) {
          diffs.push(Math.round((sorted[i].timestamp! - sorted[i - 1].timestamp!) / (1000 * 60 * 60 * 24)));
        }
      }
      if (diffs.length > 0) {
        intervalDays = Math.round(diffs.reduce((s, d) => s + d, 0) / diffs.length);
      }
    }

    let cadence: DetectedSubscription['cadence'] = 'Uncertain';
    if (intervalDays !== null) {
      if (intervalDays >= 25 && intervalDays <= 35) cadence = 'Monthly';
      else if (intervalDays >= 12 && intervalDays <= 16) cadence = 'Bi-Weekly';
      else if (intervalDays >= 350 && intervalDays <= 380) cadence = 'Annual';
    }

    const confidence: DetectedSubscription['confidence'] =
      sorted.length >= 2 && amountsClose && cadence !== 'Uncertain'
        ? 'Confirmed Recurring'
        : sorted.length >= 2 && amountsClose
        ? 'Suspected Recurring'
        : 'One-Time / Irregular';

    results.push({
      id: `sub-${idx}`,
      merchantName: sorted[0].merchant,
      averageAmount: avg,
      occurrences: sorted.length,
      dates: sorted.map((t) => t.dateStr),
      estimatedIntervalDays: intervalDays,
      cadence,
      confidence,
      flaggedToCancel: false,
    });
  });

  return results.sort((a, b) => b.occurrences - a.occurrences || b.averageAmount - a.averageAmount);
}

// ============================================================
// 8. PLAIN-LANGUAGE POLICY FINDER PARSER
// ============================================================
export interface ParsedPolicyClause {
  id: string;
  clauseTitle: string;
  verbatimLegalText: string;
  plainEnglishTranslation: string;
  rightsWaivedOrRisks: string;
  actionAdvice: string;
  severity: 'Critical Risk' | 'Financial Impact' | 'Standard Term';
  effectiveDate?: string;
}

export function analyzePolicyDocument(policyText: string): ParsedPolicyClause[] {
  const blocks = policyText
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 15);

  const clauses: ParsedPolicyClause[] = [];
  const effectiveMatch = policyText.match(/effective\s*(?:date)?\s*[:\-]?\s*([A-Za-z]+\s+\d{1,2},?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4})/i);
  const effectiveDate = effectiveMatch ? effectiveMatch[1] : undefined;

  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const firstLine = lines[0] || `Clause ${idx + 1}`;
    const clauseTitle = firstLine.length < 90 ? firstLine : `Clause ${idx + 1}: ${firstLine.slice(0, 60)}...`;
    const verbatimLegalText = block;

    const lower = block.toLowerCase();
    let plainEnglishTranslation = 'Standard policy provision extracted directly from your document. Review conditions and exceptions carefully.';
    let rightsWaivedOrRisks = 'No high-risk waiver keywords detected automatically in this clause.';
    let actionAdvice = 'Verify how any dates, thresholds, or exceptions in this paragraph apply to your situation.';
    let severity: ParsedPolicyClause['severity'] = 'Standard Term';

    if (/arbitration|waive.*class|class action|jury trial/i.test(lower)) {
      severity = 'Critical Risk';
      plainEnglishTranslation = 'Requires resolving disputes through private arbitration rather than a public court or jury trial, and restricts joining class-action lawsuits.';
      rightsWaivedOrRisks = 'Waives right to court litigation, jury trial, and class-action participation.';
      actionAdvice = 'Check if the document specifies an opt-out window (commonly 30 days) and written opt-out address.';
    } else if (/auto[- ]?renew|automatically renew|cancellation|cancel.*prior|notice.*days/i.test(lower)) {
      severity = 'Financial Impact';
      plainEnglishTranslation = 'Contains automatic renewal or strict advance-notice cancellation terms that will keep billing unless canceled in time.';
      rightsWaivedOrRisks = 'Risk of unintended renewal charges if the notice window is missed.';
      actionAdvice = 'Note the exact required notice window (days before expiration) on your calendar.';
    } else if (/perpetual|irrevocable|royalty[- ]free|train.*model|ai|third[- ]part(?:y|ies).*share|sell.*data/i.test(lower)) {
      severity = 'Critical Risk';
      plainEnglishTranslation = 'Grants broad, ongoing rights to store, use, share, or process uploaded content or personal data.';
      rightsWaivedOrRisks = 'Broad license over submitted content or sharing of personal information.';
      actionAdvice = 'Avoid submitting sensitive or proprietary files unless privacy settings explicitly restrict this usage.';
    } else if (/not liable|limitation of liability|no refund|non[- ]refundable|as[- ]is/i.test(lower)) {
      severity = 'Financial Impact';
      plainEnglishTranslation = 'Limits the provider’s financial responsibility for service failures or restricts refund eligibility.';
      rightsWaivedOrRisks = 'Limited recourse or no refund guarantee if issues occur.';
      actionAdvice = 'Confirm refund exceptions or warranty windows before paying.';
    }

    clauses.push({
      id: `cl-${idx + 1}`,
      clauseTitle,
      verbatimLegalText,
      plainEnglishTranslation,
      rightsWaivedOrRisks,
      actionAdvice,
      severity,
      effectiveDate,
    });
  });

  return clauses;
}

// ============================================================
// 9. RENT DOCUMENT PARSER
// ============================================================
export interface ExtractedRentFact {
  label: string;
  value: string;
  sourceClause: string;
}

export function parseRentalDocument(text: string): {
  facts: ExtractedRentFact[];
  datesFound: string[];
  hasDateConflict: boolean;
} {
  const facts: ExtractedRentFact[] = [];
  const lines = text
    .split(/[\n.]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 5);

  const datesFound: string[] = [];

  lines.forEach((line) => {
    const moneyMatches = line.match(/\$\s*\d+(?:,\d{3})*(?:\.\d{2})?/g);
    const dateMatch = line.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2},?\s*\d{4}|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/i);

    if (dateMatch) {
      datesFound.push(dateMatch[0]);
    }

    if (/security deposit|deposit/i.test(line) && moneyMatches) {
      facts.push({ label: 'Security Deposit', value: moneyMatches[0], sourceClause: line });
    } else if (/monthly rent|base rent|rent.*month/i.test(line) && moneyMatches) {
      facts.push({ label: 'Base Monthly Rent', value: moneyMatches[0], sourceClause: line });
    } else if (/late fee|late charge|grace period/i.test(line)) {
      facts.push({
        label: 'Late Fee / Grace Period',
        value: moneyMatches ? moneyMatches[0] : 'Specified in text',
        sourceClause: line,
      });
    } else if (/notice|days prior|vacate|termination/i.test(line)) {
      const daysMatch = line.match(/\b\d+\s*(?:calendar\s*)?days?\b/i);
      facts.push({
        label: 'Notice Requirement',
        value: daysMatch ? daysMatch[0] : 'Specified in text',
        sourceClause: line,
      });
    }
  });

  const uniqueDates = Array.from(new Set(datesFound));
  const hasDateConflict = uniqueDates.length > 2;

  return { facts, datesFound: uniqueDates, hasDateConflict };
}
