import { gcd, type Fraction } from "../fractions/fractions";
import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, uniqueProblems } from "../random";

export type EquivalenceMode = "missing" | "simplify" | "compare" | "mix";
export type Comparison = "<" | ">" | "=";

/** a/b = c/d with the numerator or denominator on the right left blank. */
export interface MissingProblem {
  kind: "missing";
  left: Fraction;
  right: Fraction;
  blank: "num" | "den";
}

/** Write the fraction in simplest form. */
export interface SimplifyProblem {
  kind: "simplify";
  fraction: Fraction;
  answer: Fraction;
}

/** Write <, > or = between two fractions. */
export interface CompareProblem {
  kind: "compare";
  left: Fraction;
  right: Fraction;
  answer: Comparison;
}

export type EquivalenceProblem = (MissingProblem | SimplifyProblem | CompareProblem) & {
  id: number;
};

export const MODE_OPTIONS: { id: EquivalenceMode; label: string; description: string }[] = [
  { id: "missing", label: "Equivalent", description: "2/3 = ☐/12" },
  { id: "simplify", label: "Simplify", description: "6/8 = 3/4" },
  { id: "compare", label: "Compare", description: "2/3 ○ 3/5" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const EQUIVALENCE_LAYOUTS: GridLayout[] = [
  gridLayout(3, 5),
  gridLayout(2, 5, "large"),
  gridLayout(3, 6),
  gridLayout(4, 6, "small"),
];

/** Denominators for the simplest-form fraction behind each problem. */
const BASE_DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];
/** Largest denominator in equivalent and compare problems (grade 4 uses up to twelfths). */
const MAX_DENOMINATOR = 12;
/** Simplify problems can start from bigger fractions, e.g. 18/24. */
const MAX_SIMPLIFY_DENOMINATOR = 24;
/** Pie charts with more slices than this are too busy to read, so they're left off. */
export const MAX_PIE_DENOMINATOR = 12;
/** Denominators for comparing; all slice a pie chart into readable pieces. */
const COMPARE_DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];
const MODES: Exclude<EquivalenceMode, "mix">[] = ["missing", "simplify", "compare"];

const frac = (num: number, den: number): Fraction => ({ whole: 0, num, den });
const text = (f: Fraction) => `${f.num}/${f.den}`;

/** A proper fraction in simplest form with this denominator. */
function simplestFraction(den: number, rng: () => number): Fraction {
  let num: number;
  do num = randomInt(rng, 1, den - 1);
  while (gcd(num, den) !== 1);
  return frac(num, den);
}

function scale(f: Fraction, factor: number): Fraction {
  return frac(f.num * factor, f.den * factor);
}

export function compareFractions(a: Fraction, b: Fraction): Comparison {
  const diff = a.num * b.den - b.num * a.den;
  return diff < 0 ? "<" : diff > 0 ? ">" : "=";
}

function missingProblem(rng: () => number): MissingProblem {
  const base = simplestFraction(pick([2, 3, 4, 5, 6], rng), rng);
  const bigger = scale(base, randomInt(rng, 2, Math.floor(MAX_DENOMINATOR / base.den)));
  // Usually scale up (2/3 = ☐/12), sometimes down (8/12 = ☐/3).
  const [left, right] = rng() < 0.7 ? [base, bigger] : [bigger, base];
  return { kind: "missing", left, right, blank: rng() < 0.75 ? "num" : "den" };
}

function simplifyProblem(rng: () => number): SimplifyProblem {
  const answer = simplestFraction(pick(BASE_DENOMINATORS, rng), rng);
  const factor = randomInt(rng, 2, Math.floor(MAX_SIMPLIFY_DENOMINATOR / answer.den));
  return { kind: "simplify", fraction: scale(answer, factor), answer };
}

function compareProblem(rng: () => number): CompareProblem {
  let problem: CompareProblem;
  // Identical fractions (3/4 ○ 3/4) make a pointless comparison.
  do problem = comparePair(rng);
  while (text(problem.left) === text(problem.right));
  return problem;
}

function comparePair(rng: () => number): CompareProblem {
  const style = rng();
  let left: Fraction;
  let right: Fraction;
  if (style < 0.15) {
    // Equivalent fractions, so "=" turns up now and then.
    left = simplestFraction(pick([2, 3, 4, 5, 6], rng), rng);
    right = scale(left, randomInt(rng, 2, Math.floor(MAX_DENOMINATOR / left.den)));
  } else if (style < 0.4) {
    // Same denominator: compare numerators.
    const den = pick(COMPARE_DENOMINATORS, rng);
    left = frac(randomInt(rng, 1, den - 1), den);
    right = frac(randomInt(rng, 1, den - 1), den);
  } else if (style < 0.55) {
    // Same numerator: the bigger denominator means smaller pieces.
    const [denA, denB] = [pick(COMPARE_DENOMINATORS, rng), pick(COMPARE_DENOMINATORS, rng)];
    const num = randomInt(rng, 1, Math.min(denA, denB) - 1);
    left = frac(num, denA);
    right = frac(num, denB);
  } else {
    left = simplestFraction(pick(COMPARE_DENOMINATORS, rng), rng);
    right = simplestFraction(pick(COMPARE_DENOMINATORS, rng), rng);
  }
  if (rng() < 0.5) [left, right] = [right, left];
  return { kind: "compare", left, right, answer: compareFractions(left, right) };
}

function problemKey(p: MissingProblem | SimplifyProblem | CompareProblem): string {
  switch (p.kind) {
    case "missing":
      return `${text(p.left)}=${text(p.right)}`;
    case "simplify":
      return text(p.fraction);
    case "compare":
      return `${text(p.left)}?${text(p.right)}`;
  }
}

/** Random problems for a mode; "mix" deals the three kinds evenly, in shuffled order. */
export function generateEquivalenceProblems(
  mode: EquivalenceMode,
  count: number,
  rng: () => number,
): EquivalenceProblem[] {
  const nextKind = dealer(MODES, rng);
  return uniqueProblems(
    count,
    () => {
      const kind = mode === "mix" ? nextKind() : mode;
      if (kind === "missing") return missingProblem(rng);
      return kind === "simplify" ? simplifyProblem(rng) : compareProblem(rng);
    },
    problemKey,
  );
}
