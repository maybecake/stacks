import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, randomInt, uniqueProblems } from "../random";

export type PlaceValueMode = "round" | "expanded" | "compare" | "mix";
export type Digits = 3 | 4 | 5 | 6;

interface RoundProblem {
  kind: "round";
  n: number;
  /** Round to the nearest 10, 100, 1,000 … */
  place: number;
  answer: number;
}

/** Number → expanded form, or (reverse) expanded form → number. */
interface ExpandedProblem {
  kind: "expanded";
  n: number;
  parts: number[];
  reverse: boolean;
}

interface CompareProblem {
  kind: "compare";
  a: number;
  b: number;
  answer: "<" | ">";
}

export type PlaceValueProblem = (RoundProblem | ExpandedProblem | CompareProblem) & { id: number };

export const MODE_OPTIONS: { id: PlaceValueMode; label: string; description: string }[] = [
  { id: "round", label: "Rounding", description: "To the nearest 100" },
  { id: "expanded", label: "Expanded form", description: "300 + 40 + 7" },
  { id: "compare", label: "Compare", description: "4,372 ○ 4,327" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const DIGIT_OPTIONS: { id: Digits; label: string; description: string }[] = [
  { id: 3, label: "Hundreds", description: "Up to 999" },
  { id: 4, label: "Thousands", description: "Up to 9,999" },
  { id: 5, label: "Ten thousands", description: "Up to 99,999" },
  { id: 6, label: "Hundred thousands", description: "Up to 999,999" },
];

export const PLACE_VALUE_LAYOUTS: GridLayout[] = [
  gridLayout(2, 6),
  gridLayout(2, 8, "compact"),
  gridLayout(3, 6, "small"),
];

export const PLACE_NAMES: Record<number, string> = {
  10: "ten",
  100: "hundred",
  1000: "thousand",
  10000: "ten thousand",
  100000: "hundred thousand",
};

const KINDS: Exclude<PlaceValueMode, "mix">[] = ["round", "expanded", "compare"];

export const formatNumber = (n: number) => n.toLocaleString("en-US");

/** Expanded form without zero places: 40,372 → [40000, 300, 70, 2]. */
export function expandedParts(n: number): number[] {
  const digits = String(n).split("");
  return digits.map((d, i) => Number(d) * 10 ** (digits.length - 1 - i)).filter((part) => part > 0);
}

export function roundTo(n: number, place: number): number {
  return Math.round(n / place) * place;
}

/** A number with exactly this many digits; about one in four has a zero digit inside it. */
function randomNumber(digits: number, rng: () => number): number {
  const chars = [String(randomInt(rng, 1, 9))];
  for (let i = 1; i < digits; i++) chars.push(String(rng() < 0.25 ? 0 : randomInt(rng, 1, 9)));
  return Number(chars.join(""));
}

/** A close but different number with the same digits count: one or two digits changed. */
function nearbyNumber(n: number, rng: () => number): number {
  const digits = String(n).split("");
  let result: number;
  do {
    const next = [...digits];
    if (rng() < 0.5 && digits.length > 1) {
      // Swap two digits (not putting a zero first).
      const i = randomInt(rng, 0, digits.length - 2);
      const j = randomInt(rng, i + 1, digits.length - 1);
      [next[i], next[j]] = [next[j], next[i]];
    } else {
      const i = randomInt(rng, 1, digits.length - 1);
      next[i] = String(randomInt(rng, 0, 9));
    }
    result = Number(next.join(""));
  } while (result === n || String(result).length !== digits.length);
  return result;
}

function makeProblem(kind: Exclude<PlaceValueMode, "mix">, digits: Digits, rng: () => number) {
  switch (kind) {
    case "round": {
      const n = randomNumber(digits, rng);
      // Any place below the leading digit: 4-digit numbers round to 10, 100 or 1,000.
      const place = 10 ** randomInt(rng, 1, digits - 1);
      return { kind, n, place, answer: roundTo(n, place) };
    }
    case "expanded": {
      const n = randomNumber(digits, rng);
      return { kind, n, parts: expandedParts(n), reverse: rng() < 0.4 };
    }
    case "compare": {
      const a = randomNumber(digits, rng);
      const b = nearbyNumber(a, rng);
      return { kind, a, b, answer: a < b ? ("<" as const) : (">" as const) };
    }
  }
}

function problemKey(p: RoundProblem | ExpandedProblem | CompareProblem): string {
  return p.kind === "compare" ? `c ${p.a} ${p.b}` : `${p.kind} ${p.n}`;
}

export function generatePlaceValueProblems(
  mode: PlaceValueMode,
  digits: Digits,
  count: number,
  rng: () => number,
): PlaceValueProblem[] {
  const nextKind = dealer(KINDS, rng);
  return uniqueProblems(
    count,
    () => makeProblem(mode === "mix" ? nextKind() : mode, digits, rng),
    problemKey,
  );
}
