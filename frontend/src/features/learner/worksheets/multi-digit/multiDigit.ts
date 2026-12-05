import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type ColumnOperation = "add" | "subtract" | "both";
export type Regrouping = "none" | "some" | "any";
export type DigitCount = 2 | 3 | 4 | 5;

export interface ColumnProblem {
  id: number;
  a: number;
  op: "+" | "−";
  b: number;
  answer: number;
}

export interface ColumnOptions {
  operation: ColumnOperation;
  digits: DigitCount;
  regrouping: Regrouping;
}

export const OPERATION_OPTIONS: { id: ColumnOperation; label: string; description: string }[] = [
  { id: "add", label: "Add", description: "456 + 278" },
  { id: "subtract", label: "Subtract", description: "702 − 345" },
  { id: "both", label: "Both", description: "Mix of + and −" },
];

export const DIGIT_OPTIONS: { id: DigitCount; label: string; description: string }[] = [
  { id: 2, label: "2 digits", description: "Like 47" },
  { id: 3, label: "3 digits", description: "Like 472" },
  { id: 4, label: "4 digits", description: "Like 4,725" },
  { id: 5, label: "5 digits", description: "Like 47,253" },
];

export const REGROUPING_OPTIONS: { id: Regrouping; label: string }[] = [
  { id: "none", label: "No regrouping (no carrying or borrowing)" },
  { id: "some", label: "With regrouping in every problem" },
  { id: "any", label: "Some with, some without" },
];

export const COLUMN_LAYOUTS: GridLayout[] = [
  gridLayout(4, 5),
  gridLayout(3, 4, "large"),
  gridLayout(4, 6, "small"),
];

/** Digits of n, ones first. */
const digitsOf = (n: number) => String(n).split("").reverse().map(Number);

/** Whether a + b carries, or a − b borrows, in any column. */
export function needsRegrouping(a: number, op: "+" | "−", b: number): boolean {
  const da = digitsOf(a);
  const db = digitsOf(b);
  return da.some((digit, i) => (op === "+" ? digit + (db[i] ?? 0) >= 10 : digit < (db[i] ?? 0)));
}

/**
 * Two numbers whose columns never carry (+) or borrow (−), built one column at a time from the
 * ones place. `lengthB` is the bottom number's digit count (the same as `digits`, or one less).
 */
function noRegroupPair(op: "+" | "−", digits: number, lengthB: number, rng: () => number) {
  const a: number[] = [];
  const b: number[] = [];
  for (let i = 0; i < digits; i++) {
    const aLeads = i === digits - 1;
    const bLeads = i === lengthB - 1;
    let ad: number;
    let bd = 0;
    if (op === "+") {
      // Column sums stay at 9 or less; a leading digit of b needs a to leave room for it.
      ad = randomInt(rng, aLeads ? 1 : 0, bLeads ? 8 : 9);
      if (i < lengthB) bd = randomInt(rng, bLeads ? 1 : 0, 9 - ad);
    } else {
      // Each bottom digit is at most the top digit above it.
      ad = randomInt(rng, aLeads || bLeads ? 1 : 0, 9);
      if (i < lengthB) bd = randomInt(rng, bLeads ? 1 : 0, ad);
    }
    a.push(ad);
    b.push(bd);
  }
  const toNumber = (ds: number[]) => Number([...ds].reverse().join(""));
  return [toNumber(a), toNumber(b)];
}

function randomWithDigits(digits: number, rng: () => number): number {
  return randomInt(rng, 10 ** (digits - 1), 10 ** digits - 1);
}

export function generateColumnProblems(
  options: ColumnOptions,
  count: number,
  rng: () => number,
): ColumnProblem[] {
  const { digits, regrouping } = options;
  return uniqueProblems(
    count,
    () => {
      const op =
        options.operation === "both"
          ? pick(["+", "−"] as const, rng)
          : options.operation === "add"
            ? "+"
            : "−";
      // A shorter bottom number now and then (e.g. 4,725 − 386).
      const shortB = digits > 2 && rng() < 0.3;
      let a: number;
      let b: number;
      if (regrouping === "none") {
        [a, b] = noRegroupPair(op, digits, shortB ? digits - 1 : digits, rng);
      } else {
        a = randomWithDigits(digits, rng);
        b = randomWithDigits(shortB ? digits - 1 : digits, rng);
        if (op === "−" && b > a) [a, b] = [b, a];
      }
      if (op === "−" && a === b) return null;
      // Keep the shorter number on the bottom.
      if (String(b).length > String(a).length) return null;
      const regroups = needsRegrouping(a, op, b);
      if (regrouping === "none" && regroups) return null;
      if (regrouping === "some" && !regroups) return null;
      return { a, op, b, answer: op === "+" ? a + b : a - b };
    },
    (p) => `${p.a}${p.op}${p.b}`,
  );
}
