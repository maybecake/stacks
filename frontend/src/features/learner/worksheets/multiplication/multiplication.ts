import { gridLayout, type GridLayout } from "../gridLayout";
import { randomInt, uniqueProblems } from "../random";

export type MultiplicationLevel = "2x1" | "3x1" | "4x1" | "2x2" | "3x2";

export interface MultiplicationProblem {
  id: number;
  a: number;
  b: number;
  product: number;
}

export const LEVEL_OPTIONS: { id: MultiplicationLevel; label: string; description: string }[] = [
  { id: "2x1", label: "2-digit × 1-digit", description: "Like 47 × 6" },
  { id: "3x1", label: "3-digit × 1-digit", description: "Like 382 × 7" },
  { id: "4x1", label: "4-digit × 1-digit", description: "Like 2,415 × 3" },
  { id: "2x2", label: "2-digit × 2-digit", description: "Like 36 × 24" },
  { id: "3x2", label: "3-digit × 2-digit", description: "Like 254 × 31" },
];

export const MULTIPLICATION_LAYOUTS: GridLayout[] = [
  gridLayout(3, 4),
  gridLayout(3, 3, "extra work space"),
  gridLayout(4, 4, "small"),
  gridLayout(4, 5, "compact"),
];

/** Digits in each factor for a level, e.g. "3x2" → [3, 2]. */
export function levelDigits(level: MultiplicationLevel): [number, number] {
  const [a, b] = level.split("x").map(Number);
  return [a, b];
}

/** A factor with this many digits. Avoids trivial multipliers (× 1, × 10, × 20 …). */
function randomFactor(digits: number, multiplier: boolean, rng: () => number): number {
  if (digits === 1) return randomInt(rng, 2, 9);
  let n: number;
  do n = randomInt(rng, 10 ** (digits - 1), 10 ** digits - 1);
  while (multiplier && n % 10 === 0);
  return n;
}

export function generateMultiplicationProblems(
  level: MultiplicationLevel,
  count: number,
  rng: () => number,
): MultiplicationProblem[] {
  const [digitsA, digitsB] = levelDigits(level);
  return uniqueProblems(
    count,
    () => {
      const a = randomFactor(digitsA, false, rng);
      const b = randomFactor(digitsB, true, rng);
      return { a, b, product: a * b };
    },
    (p) => `${p.a}×${p.b}`,
  );
}

/** Expanded form for an area model, skipping zeros: 307 → [300, 7]. */
export function placeValueParts(n: number): number[] {
  const digits = String(n).split("");
  return digits.map((d, i) => Number(d) * 10 ** (digits.length - 1 - i)).filter((part) => part > 0);
}
