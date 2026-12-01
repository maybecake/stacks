import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt } from "../random";

export type FractionOperation = "add" | "subtract" | "both";
export type FractionKind = "proper" | "improper" | "mixed" | "all";
export type DenominatorMode = "same" | "different" | "both";

/** A fraction as printed: `whole` is 0 for proper and improper fractions. */
export interface Fraction {
  whole: number;
  num: number;
  den: number;
}

export interface FractionProblem {
  id: number;
  a: Fraction;
  op: "+" | "−";
  b: Fraction;
  /** Exact answer in lowest terms (as an improper fraction), for checking work. */
  answer: { num: number; den: number };
}

export interface FractionOptions {
  operation: FractionOperation;
  kind: FractionKind;
  denominators: DenominatorMode;
}

export const OPERATION_OPTIONS: { id: FractionOperation; label: string; description: string }[] = [
  { id: "add", label: "Add", description: "½ + ¼" },
  { id: "subtract", label: "Subtract", description: "¾ − ¼" },
  { id: "both", label: "Both", description: "Mix of + and −" },
];

export const KIND_OPTIONS: { id: FractionKind; label: string; description: string }[] = [
  { id: "proper", label: "Proper", description: "Like 3/4" },
  { id: "improper", label: "Improper", description: "Like 7/4" },
  { id: "mixed", label: "Mixed numbers", description: "Like 1 3/4" },
  { id: "all", label: "All types", description: "A mix of each" },
];

export const DENOMINATOR_OPTIONS: { id: DenominatorMode; label: string }[] = [
  { id: "same", label: "Same denominators (1/5 + 2/5)" },
  { id: "different", label: "Different denominators (1/2 + 1/3)" },
  { id: "both", label: "Same and different" },
];

export const FRACTION_LAYOUTS: GridLayout[] = [
  gridLayout(2, 4, "extra work space"),
  gridLayout(2, 5),
  gridLayout(3, 4),
  gridLayout(3, 5, "small"),
];

/** Denominators that slice a pie chart into readable pieces. */
export const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];
/** Unlike pairs are kept to a common denominator of 24 or less. */
const MAX_COMMON_DENOMINATOR = 24;
const KINDS: Exclude<FractionKind, "all">[] = ["proper", "improper", "mixed"];

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

/** Pairs of different denominators whose common denominator stays small. */
export const UNLIKE_DENOMINATOR_PAIRS: [number, number][] = DENOMINATORS.flatMap((a) =>
  DENOMINATORS.filter((b) => b !== a && lcm(a, b) <= MAX_COMMON_DENOMINATOR).map(
    (b) => [a, b] as [number, number],
  ),
);

/** Total pieces of size 1/den, e.g. 1 2/3 → 5 (thirds). */
export function toImproperNumerator({ whole, num, den }: Fraction): number {
  return whole * den + num;
}

/**
 * A random fraction of the given kind in lowest terms. Values stay below 3 so a pie chart
 * needs at most 3 circles.
 */
export function randomFraction(
  kind: Exclude<FractionKind, "all">,
  den: number,
  rng: () => number,
): Fraction {
  // Problems use fractions in lowest terms (no 2/4 or 1 6/8); answers are left for the learner.
  let fraction: Fraction;
  do fraction = unreducedFraction(kind, den, rng);
  while (gcd(fraction.num, den) !== 1);
  return fraction;
}

function unreducedFraction(
  kind: Exclude<FractionKind, "all">,
  den: number,
  rng: () => number,
): Fraction {
  switch (kind) {
    case "proper":
      return { whole: 0, num: randomInt(rng, 1, den - 1), den };
    case "improper":
      // Multiples of den (whole numbers) are rejected by randomFraction's lowest-terms check.
      return { whole: 0, num: randomInt(rng, den + 1, 3 * den - 1), den };
    case "mixed":
      return { whole: randomInt(rng, 1, 2), num: randomInt(rng, 1, den - 1), den };
  }
}

function compare(a: Fraction, b: Fraction): number {
  return toImproperNumerator(a) * b.den - toImproperNumerator(b) * a.den;
}

function solve(a: Fraction, op: "+" | "−", b: Fraction): { num: number; den: number } {
  const sign = op === "+" ? 1 : -1;
  const num = toImproperNumerator(a) * b.den + sign * toImproperNumerator(b) * a.den;
  const den = a.den * b.den;
  const divisor = gcd(num, den);
  return { num: num / divisor, den: den / divisor };
}

/** Plain-text form, e.g. "3/4" or "1 2/3". */
export function formatFraction({ whole, num, den }: Fraction): string {
  return whole ? `${whole} ${num}/${den}` : `${num}/${den}`;
}

/**
 * Random fraction problems. Subtraction always has a positive answer, and problems
 * don't repeat within a sheet unless the settings allow too few distinct problems.
 */
export function generateFractionProblems(
  options: FractionOptions,
  count: number,
  rng: () => number,
): FractionProblem[] {
  const problems: FractionProblem[] = [];
  const seen = new Set<string>();
  let attempts = 0;

  while (problems.length < count) {
    attempts++;
    const kind = options.kind === "all" ? pick(KINDS, rng) : options.kind;
    const op =
      options.operation === "both"
        ? pick(["+", "−"] as const, rng)
        : options.operation === "add"
          ? "+"
          : "−";
    const unlike =
      options.denominators === "both" ? rng() < 0.5 : options.denominators === "different";
    const [denA, denB] = unlike
      ? pick(UNLIKE_DENOMINATOR_PAIRS, rng)
      : [pick(DENOMINATORS, rng), 0];

    let a = randomFraction(kind, denA, rng);
    let b = randomFraction(kind, denB || denA, rng);
    if (op === "−") {
      const order = compare(a, b);
      if (order === 0) continue;
      if (order < 0) [a, b] = [b, a];
    }

    const key = `${formatFraction(a)} ${op} ${formatFraction(b)}`;
    // Give up on uniqueness only if the settings can't produce enough distinct problems.
    if (seen.has(key) && attempts < count * 50) continue;
    seen.add(key);
    problems.push({ id: problems.length + 1, a, op, b, answer: solve(a, op, b) });
  }
  return problems;
}
