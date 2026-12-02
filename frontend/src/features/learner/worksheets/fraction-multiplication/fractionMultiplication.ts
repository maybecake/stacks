import { gcd, toImproperNumerator, type Fraction } from "../fractions/fractions";
import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type FractionProductKind = "whole" | "fraction" | "mixed" | "all";

export interface FractionProductProblem {
  id: number;
  /** A whole number is a Fraction with num 0 (e.g. 3 → { whole: 3, num: 0, den: 1 }). */
  a: Fraction;
  b: Fraction;
  /** Exact product in lowest terms (as an improper fraction), for checking work. */
  answer: { num: number; den: number };
}

export const KIND_OPTIONS: { id: FractionProductKind; label: string; description: string }[] = [
  { id: "whole", label: "Whole × fraction", description: "Like 3 × 2/5" },
  { id: "fraction", label: "Fraction × fraction", description: "Like 2/3 × 3/4" },
  { id: "mixed", label: "Mixed numbers", description: "Like 2 1/3 × 3" },
  { id: "all", label: "All types", description: "A mix of each" },
];

export const FRACTION_PRODUCT_LAYOUTS: GridLayout[] = [
  gridLayout(2, 4, "extra work space"),
  gridLayout(2, 5),
  gridLayout(3, 4),
  gridLayout(3, 5, "small"),
];

const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];
/** Fraction × fraction stays small enough to draw as an area model (at most 8 × 8 boxes). */
const AREA_DENOMINATORS = [2, 3, 4, 5, 6, 8];
const KINDS: Exclude<FractionProductKind, "all">[] = ["whole", "fraction", "mixed"];

export const wholeNumber = (n: number): Fraction => ({ whole: n, num: 0, den: 1 });
export const isWholeNumber = (f: Fraction) => f.num === 0;

/** A proper fraction in lowest terms. Unit fractions (1/n) are redrawn half the time so they don't dominate. */
function properFraction(dens: number[], rng: () => number): Fraction {
  const den = pick(dens, rng);
  let num: number;
  do num = randomInt(rng, 1, den - 1);
  while (gcd(num, den) !== 1 || (num === 1 && den > 2 && rng() < 0.5));
  return { whole: 0, num, den };
}

export function multiplyFractions(a: Fraction, b: Fraction): { num: number; den: number } {
  const num = toImproperNumerator(a) * toImproperNumerator(b);
  const den = a.den * b.den;
  const divisor = gcd(num, den);
  return { num: num / divisor, den: den / divisor };
}

function factors(
  kind: Exclude<FractionProductKind, "all">,
  rng: () => number,
): [Fraction, Fraction] {
  switch (kind) {
    case "whole":
      return [wholeNumber(randomInt(rng, 2, 6)), properFraction(DENOMINATORS, rng)];
    case "fraction":
      return [properFraction(AREA_DENOMINATORS, rng), properFraction(AREA_DENOMINATORS, rng)];
    case "mixed": {
      const mixed = { ...properFraction([2, 3, 4, 5, 6, 8], rng), whole: randomInt(rng, 1, 2) };
      // Mostly mixed × whole (drawn as groups of pies), sometimes mixed × fraction.
      const other =
        rng() < 0.7 ? wholeNumber(randomInt(rng, 2, 3)) : properFraction([2, 3, 4, 5, 6], rng);
      return [mixed, other];
    }
  }
}

const text = (f: Fraction) => (isWholeNumber(f) ? `${f.whole}` : `${f.whole} ${f.num}/${f.den}`);

export function generateFractionProductProblems(
  kind: FractionProductKind,
  count: number,
  rng: () => number,
): FractionProductProblem[] {
  return uniqueProblems(
    count,
    () => {
      let [a, b] = factors(kind === "all" ? pick(KINDS, rng) : kind, rng);
      if (rng() < 0.5) [a, b] = [b, a];
      return { a, b, answer: multiplyFractions(a, b) };
    },
    (p) => `${text(p.a)}×${text(p.b)}`,
  );
}
