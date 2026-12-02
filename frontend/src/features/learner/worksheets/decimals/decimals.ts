import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type DecimalOperation = "add" | "subtract" | "both";
export type DecimalPlaces = "tenths" | "hundredths" | "mixed";
export type DecimalSize = "ones" | "tens";

/** A decimal as a whole number of tenths or hundredths, so the arithmetic is exact. */
export interface Decimal {
  /** Value × 10^places, e.g. 4.37 → 437. */
  units: number;
  places: 1 | 2;
}

export interface DecimalProblem {
  id: number;
  a: Decimal;
  op: "+" | "−";
  b: Decimal;
  answer: Decimal;
}

export interface DecimalOptions {
  operation: DecimalOperation;
  places: DecimalPlaces;
  size: DecimalSize;
}

export const OPERATION_OPTIONS: { id: DecimalOperation; label: string; description: string }[] = [
  { id: "add", label: "Add", description: "4.5 + 2.8" },
  { id: "subtract", label: "Subtract", description: "6.25 − 1.7" },
  { id: "both", label: "Both", description: "Mix of + and −" },
];

export const PLACES_OPTIONS: { id: DecimalPlaces; label: string; description: string }[] = [
  { id: "tenths", label: "Tenths", description: "Like 3.7" },
  { id: "hundredths", label: "Hundredths", description: "Like 3.75" },
  { id: "mixed", label: "Mixed", description: "3.7 and 1.25" },
];

export const SIZE_OPTIONS: { id: DecimalSize; label: string }[] = [
  { id: "ones", label: "Less than 10 (like 4.6)" },
  { id: "tens", label: "Less than 100 (like 46.3)" },
];

export const DECIMAL_LAYOUTS: GridLayout[] = [
  gridLayout(4, 5),
  gridLayout(3, 4, "large"),
  gridLayout(3, 5),
  gridLayout(4, 6, "small"),
];

/** Rescale to more decimal places: 4.5 (45 tenths) → 450 hundredths. */
function toPlaces(d: Decimal, places: 1 | 2): number {
  return d.units * 10 ** (places - d.places);
}

/** Exactly `places` digits after the point, e.g. { units: 450, places: 2 } → "4.50". */
export function formatDecimal({ units, places }: Decimal): string {
  const scale = 10 ** places;
  return `${Math.floor(units / scale)}.${String(units % scale).padStart(places, "0")}`;
}

/** Numbers for column arithmetic: decimal points lined up, short ones padded with spaces or zeros. */
export function alignDecimals(values: Decimal[], zeros: boolean): string[] {
  const places = Math.max(...values.map((d) => d.places));
  return values.map((d) => formatDecimal(d) + (zeros ? "0" : " ").repeat(places - d.places));
}

/** A random decimal below the size limit whose last digit isn't 0 (so 3.40 never stands in for 3.4). */
function randomDecimal(places: 1 | 2, size: DecimalSize, rng: () => number): Decimal {
  const max = (size === "ones" ? 10 : 100) * 10 ** places - 1;
  let units: number;
  do units = randomInt(rng, 1, max);
  while (units % 10 === 0);
  return { units, places };
}

export function generateDecimalProblems(
  options: DecimalOptions,
  count: number,
  rng: () => number,
): DecimalProblem[] {
  const placesFor = (): 1 | 2 =>
    options.places === "mixed" ? pick([1, 2] as const, rng) : options.places === "tenths" ? 1 : 2;
  return uniqueProblems(
    count,
    () => {
      const op =
        options.operation === "both"
          ? pick(["+", "−"] as const, rng)
          : options.operation === "add"
            ? "+"
            : "−";
      let a = randomDecimal(placesFor(), options.size, rng);
      let b = randomDecimal(placesFor(), options.size, rng);
      const places = Math.max(a.places, b.places) as 1 | 2;
      // In "mixed", most problems should actually mix tenths with hundredths.
      if (options.places === "mixed" && a.places === b.places && rng() < 0.6) return null;
      const diff = toPlaces(a, places) - toPlaces(b, places);
      if (op === "−") {
        if (diff === 0) return null;
        if (diff < 0) [a, b] = [b, a];
      }
      const units = op === "+" ? toPlaces(a, places) + toPlaces(b, places) : Math.abs(diff);
      return { a, op, b, answer: { units, places } };
    },
    (p) => `${formatDecimal(p.a)}${p.op}${formatDecimal(p.b)}`,
  );
}
