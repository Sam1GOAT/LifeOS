import { DoubtMapResult, ReasoningStep } from '../types/workflows';

/**
 * Safe recursive-descent arithmetic expression evaluator (supports +, -, *, /, ^, parentheses, implicit multiplication, and variable bindings).
 * Zero usage of eval() or Function().
 */
export function evaluateMathExpression(
  expr: string,
  variables: Record<string, number> = {}
): number | null {
  try {
    let cleaned = expr
      .replace(/\u2212/g, '-') // unicode minus
      .replace(/\u00d7/g, '*')
      .replace(/\u00f7/g, '/')
      .replace(/,/g, '')
      .trim();

    if (!cleaned) return null;

    // Replace known variables (e.g. x = 2) with parenthesized numbers
    const sortedVars = Object.keys(variables).sort((a, b) => b.length - a.length);
    for (const v of sortedVars) {
      const val = variables[v];
      const regex = new RegExp(`(?<![a-zA-Z0-9_])${v}(?![a-zA-Z0-9_])`, 'g');
      cleaned = cleaned.replace(regex, `(${val})`);
    }

    // Insert implicit multiplication: e.g. 2(3) -> 2*(3), )( -> )*(, 3x -> already replaced to 3(2) -> 3*(2)
    cleaned = cleaned
      .replace(/(\d|\))\s*\(/g, '$1*(')
      .replace(/\)\s*(\d)/g, ')*$1');

    // Only allow digits, operators, decimal point, whitespace, parentheses
    if (/[^0-9+\-*/^().\s]/.test(cleaned)) {
      return null;
    }

    let pos = 0;

    const skipWhitespace = () => {
      while (pos < cleaned.length && /\s/.test(cleaned[pos])) pos++;
    };

    const parseExpression = (): number => {
      let left = parseTerm();
      while (true) {
        skipWhitespace();
        if (cleaned[pos] === '+') {
          pos++;
          left += parseTerm();
        } else if (cleaned[pos] === '-') {
          pos++;
          left -= parseTerm();
        } else {
          break;
        }
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parsePower();
      while (true) {
        skipWhitespace();
        if (cleaned[pos] === '*') {
          pos++;
          left *= parsePower();
        } else if (cleaned[pos] === '/') {
          pos++;
          const right = parsePower();
          if (right === 0) throw new Error('Division by zero');
          left /= right;
        } else {
          break;
        }
      }
      return left;
    };

    const parsePower = (): number => {
      let base = parseUnary();
      skipWhitespace();
      if (cleaned[pos] === '^') {
        pos++;
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    };

    const parseUnary = (): number => {
      skipWhitespace();
      if (cleaned[pos] === '-') {
        pos++;
        return -parseUnary();
      }
      if (cleaned[pos] === '+') {
        pos++;
        return parseUnary();
      }
      return parsePrimary();
    };

    const parsePrimary = (): number => {
      skipWhitespace();
      if (cleaned[pos] === '(') {
        pos++;
        const val = parseExpression();
        skipWhitespace();
        if (cleaned[pos] !== ')') throw new Error('Unmatched parenthesis');
        pos++;
        return val;
      }

      const start = pos;
      while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) {
        pos++;
      }
      if (start === pos) throw new Error('Expected number');
      const num = Number(cleaned.slice(start, pos));
      if (Number.isNaN(num)) throw new Error('NaN');
      return num;
    };

    const result = parseExpression();
    skipWhitespace();
    if (pos !== cleaned.length || !Number.isFinite(result)) {
      return null;
    }
    return result;
  } catch {
    return null;
  }
}

function extractVariablesFromText(text: string): Record<string, number> {
  const vars: Record<string, number> = {};
  const assignMatches = text.matchAll(/\b([a-zA-Z])\s*=\s*(-?\d+(?:\.\d+)?)\b/g);
  for (const m of assignMatches) {
    vars[m[1]] = Number(m[2]);
  }
  return vars;
}

function splitCleanEquationSegments(line: string): string[] {
  // Strip prefixes like "Step 1:" or "1." or "1)"
  let body = line
    .replace(/^\s*(?:step\s*\d+\s*[:.-]?|\d+\s*[.)])\s*/i, '')
    .trim();

  // Remove descriptive prose before a colon if an equation follows
  const colonIdx = body.lastIndexOf(':');
  if (colonIdx !== -1 && body.slice(colonIdx + 1).includes('=')) {
    body = body.slice(colonIdx + 1).trim();
  }

  return body.split('=').map((s) => s.trim()).filter(Boolean);
}

export function analyzeReasoningAttempt(
  problemStatement: string,
  attemptText: string
): DoubtMapResult {
  const rawLines = attemptText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const globalVars = extractVariablesFromText(problemStatement);
  const runningVars: Record<string, number> = { ...globalVars };
  const steps: ReasoningStep[] = [];
  let earliestErrorStep: number | null = null;
  let coreConceptualIssue = '';

  // Also track single-variable algebraic equation state (e.g. 2x + 4 = 10 -> 2x = 14)
  let previousEquationSolution: { variable: string; value: number; raw: string } | null = null;

  rawLines.forEach((line, idx) => {
    const stepNum = idx + 1;
    // Pick up local variable assignments like "x = 2:" or "at x = 0"
    const localAssigns = extractVariablesFromText(line);
    const segments = splitCleanEquationSegments(line);

    // Check if this line defines a variable (like "F(0) = -5" or "x = 3")
    let isCorrect = true;
    let errorCategory: ReasoningStep['errorCategory'];
    let errorExplanation: string | undefined;
    let suggestedCorrection: string | undefined;
    let hint: string | undefined;
    let appliedRule = 'Logical / Algebraic Step';

    if (segments.length >= 2) {
      appliedRule = 'Equality / Substitution Verification';

      // Case 1: Check numeric equality across chained '=' parts (e.g. (2)^3 - 2(2)^2 + 5(2) = 8 - 8 + 10 = 10)
      const evalResults = segments.map((seg) => ({
        seg,
        val: evaluateMathExpression(seg, { ...runningVars, ...localAssigns }),
      }));

      // Filter segments that successfully evaluated to a number
      const numericParts = evalResults.filter((r) => r.val !== null) as { seg: string; val: number }[];

      if (numericParts.length >= 2) {
        const expectedVal = numericParts[0].val;
        const mismatch = numericParts.find((p) => Math.abs(p.val - expectedVal) > 1e-6);

        if (mismatch) {
          isCorrect = false;
          const hasDoubleNegative = /-\s*\(\s*-/.test(line);
          errorCategory = hasDoubleNegative ? 'Sign error' : 'Algebraic calculation';
          errorExplanation = `In this step, "${numericParts[0].seg}" evaluates to ${Number(
            expectedVal.toFixed(4)
          )}, whereas "${mismatch.seg}" evaluates to ${Number(mismatch.val.toFixed(4))}.`;
          suggestedCorrection = `${numericParts[0].seg} = ${Number(expectedVal.toFixed(4))}`;
          hint = hasDoubleNegative
            ? 'Watch your signs when subtracting a negative number: subtracting a negative is equivalent to adding a positive.'
            : `Re-evaluate "${numericParts[0].seg}" term by term before writing "${mismatch.seg}".`;

          if (earliestErrorStep === null) {
            earliestErrorStep = stepNum;
            coreConceptualIssue = `${errorCategory} detected at Step #${stepNum}: "${numericParts[0].seg}" equals ${Number(
              expectedVal.toFixed(4)
            )}, not ${Number(mismatch.val.toFixed(4))}.`;
          }
        }
      } else if (segments.length === 2) {
        // Case 2: Single-variable linear equation check (e.g. 2x + 4 = 10 vs 2x = 14)
        const varMatch = line.match(/(?<![a-zA-Z])([a-zA-Z])(?![a-zA-Z(])/);
        if (varMatch) {
          const v = varMatch[1];
          // Solve numerically by sampling f(0) and f(1) for linear lhs - rhs = 0
          const f0L = evaluateMathExpression(segments[0], { ...runningVars, [v]: 0 });
          const f0R = evaluateMathExpression(segments[1], { ...runningVars, [v]: 0 });
          const f1L = evaluateMathExpression(segments[0], { ...runningVars, [v]: 1 });
          const f1R = evaluateMathExpression(segments[1], { ...runningVars, [v]: 1 });

          if (f0L !== null && f0R !== null && f1L !== null && f1R !== null) {
            const d0 = f0L - f0R;
            const d1 = f1L - f1R;
            const slope = d1 - d0;
            if (Math.abs(slope) > 1e-9) {
              const sol = -d0 / slope;
              appliedRule = `Linear Equation Preservation (solving for ${v})`;
              if (
                previousEquationSolution &&
                previousEquationSolution.variable === v &&
                Math.abs(sol - previousEquationSolution.value) > 1e-5
              ) {
                isCorrect = false;
                errorCategory = 'Algebraic calculation';
                errorExplanation = `This equation implies ${v} = ${Number(
                  sol.toFixed(4)
                )}, which contradicts the previous step where ${v} = ${Number(
                  previousEquationSolution.value.toFixed(4)
                )}. Check how terms were moved across the '=' sign.`;
                suggestedCorrection = `Maintain equivalence so ${v} = ${Number(
                  previousEquationSolution.value.toFixed(4)
                )}.`;
                hint = `When moving a constant or term to the opposite side of '=', invert its sign (+ becomes -, × becomes ÷).`;

                if (earliestErrorStep === null) {
                  earliestErrorStep = stepNum;
                  coreConceptualIssue = `Equivalence broken at Step #${stepNum}: equation shifted solution from ${v} = ${Number(
                    previousEquationSolution.value.toFixed(4)
                  )} to ${v} = ${Number(sol.toFixed(4))}.`;
                }
              } else {
                previousEquationSolution = { variable: v, value: sol, raw: line };
              }
            }
          }
        }
      }
    } else {
      appliedRule = 'Descriptive / Setup Step (No computable equality detected)';
    }

    steps.push({
      stepNumber: stepNum,
      stepStatement: line,
      appliedRuleOrFormula: appliedRule,
      isCorrect,
      errorCategory,
      errorExplanation,
      suggestedCorrection,
      hint,
    });
  });

  if (earliestErrorStep === null && steps.length > 0) {
    const hasComputableSteps = steps.some((s) => s.appliedRuleOrFormula !== 'Descriptive / Setup Step (No computable equality detected)');
    coreConceptualIssue = hasComputableSteps
      ? 'All computable algebraic and arithmetic equalities in your submitted steps verified cleanly with zero discrepancies.'
      : 'No computable equations (=) were found in your steps. Include "=" expressions (e.g., "Step 1: 2x + 4 = 10") so Doubt Map can verify each equality mathematically.';
  }

  const failingStepObj = earliestErrorStep ? steps.find((s) => s.stepNumber === earliestErrorStep) : null;

  return {
    problemStatement: problemStatement.trim() || 'Submitted Attempt',
    totalStepsParsed: steps.length,
    earliestErrorStep,
    coreConceptualIssue,
    steps,
    counterExample: failingStepObj
      ? `Check your numbers on Step #${failingStepObj.stepNumber}: ${failingStepObj.suggestedCorrection || 'Verify each side of "=" independently.'}`
      : 'No arithmetic or algebraic discrepancy found across the parsed equalities.',
    guidedRetryPrompt: failingStepObj
      ? `Rewrite Step #${failingStepObj.stepNumber} cleanly as a corrected equality (e.g. "${failingStepObj.suggestedCorrection || 'LHS = RHS'}") to verify your fix:`
      : 'Your submitted equalities are consistent. You can edit any step above to test another derivation.',
  };
}

export function verifyRetryStep(
  retryText: string,
  expectedCorrection?: string
): { isValid: boolean; message: string } {
  const segments = splitCleanEquationSegments(retryText);
  if (segments.length < 2) {
    return {
      isValid: false,
      message: 'Please write a complete equality with "=" (for example: "5 * 0 = 0" or "2x = 6").',
    };
  }

  const vals = segments.map((s) => evaluateMathExpression(s));
  if (vals.some((v) => v === null)) {
    // Check if expectedCorrection numeric target matches RHS
    if (expectedCorrection) {
      const targetParts = expectedCorrection.split('=');
      const targetVal = targetParts.length >= 2 ? evaluateMathExpression(targetParts[targetParts.length - 1]) : null;
      const rhsVal = evaluateMathExpression(segments[segments.length - 1]);
      if (targetVal !== null && rhsVal !== null && Math.abs(targetVal - rhsVal) < 1e-6) {
        return {
          isValid: true,
          message: `Verified! Right-hand side matches ${Number(targetVal.toFixed(4))}.`,
        };
      }
    }
    return {
      isValid: false,
      message: 'Could not evaluate symbolic terms on both sides of "=". Try plugging in the explicit numerical values (e.g. "10 - 0 = 10").',
    };
  }

  const base = vals[0]!;
  const allMatch = vals.every((v) => Math.abs(v! - base) < 1e-6);
  if (!allMatch) {
    return {
      isValid: false,
      message: `That equality is still off: "${segments[0]}" = ${base}, whereas "${segments[segments.length - 1]}" = ${vals[vals.length - 1]}.`,
    };
  }

  return {
    isValid: true,
    message: `Mathematically verified! Both sides equal ${Number(base.toFixed(4))}.`,
  };
}
