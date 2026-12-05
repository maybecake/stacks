import { gcd, type Fraction } from "../fractions/fractions";
import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, shuffle, uniqueProblems } from "../random";

export type DecimalConceptMode = "compare" | "round" | "convert" | "order" | "mix";

/** A decimal as a whole number of tenths, hundredths or thousandths, so comparisons are exact. */
export interface PlacedDecimal {
  /** Value × 10^places, e.g. 0.45 → 45. */
  units: number;
  places: 0 | 1 | 2 | 3;
}

interface CompareProblem {
  kind: "compare";
  a: PlacedDecimal;
  b: PlacedDecimal;
  answer: "<" | ">" | "=";
}

interface RoundProblem {
  kind: "round";
  n: PlacedDecimal;
  /** Places to round to: 0 = whole number, 1 = tenth, 2 = hundredth. */
  to: 0 | 1 | 2;
  answer: PlacedDecimal;
}

/** Fraction → decimal, or (toFraction) decimal → fraction in simplest form. */
interface ConvertProblem {
  kind: "convert";
  fraction: Fraction;
  decimal: PlacedDecimal;
  toFraction: boolean;
}

interface OrderProblem {
  kind: "order";
  numbers: PlacedDecimal[];
  /** The same numbers, least to greatest. */
  answer: PlacedDecimal[];
}

export type DecimalConceptProblem = (
  CompareProblem | RoundProblem | ConvertProblem | OrderProblem
) & {
  id: number;
};

export const MODE_OPTIONS: { id: DecimalConceptMode; label: string; description: string }[] = [
  { id: "compare", label: "Compare", description: "0.5 ○ 0.45" },
  { id: "round", label: "Round", description: "4.67 → 4.7" },
  { id: "convert", label: "Fractions ↔ decimals", description: "3/4 = 0.75" },
  { id: "order", label: "Order", description: "Least to greatest" },
  { id: "mix", label: "Mix", description: "All four" },
];

export const DECIMAL_CONCEPT_LAYOUTS: GridLayout[] = [
  gridLayout(2, 6),
  gridLayout(2, 8, "compact"),
  gridLayout(3, 6, "small"),
];

export const ROUND_NAMES = ["whole number", "tenth", "hundredth"] as const;
const KINDS: Exclude<DecimalConceptMode, "mix">[] = ["compare", "round", "convert", "order"];
/** Denominators whose fractions end as tenths or hundredths. */
const DECIMAL_DENOMINATORS = [2, 4, 5, 10, 20, 25, 50, 100];

const dec = (units: number, places: PlacedDecimal["places"]): PlacedDecimal => ({ units, places });

/** Exactly `places` digits after the point (none for a whole number): 45 hundredths → "0.45". */
export function formatPlaced({ units, places }: PlacedDecimal): string {
  if (places === 0) return String(units);
  const scale = 10 ** places;
  return `${Math.floor(units / scale)}.${String(units % scale).padStart(places, "0")}`;
}

/** Value in thousandths, for comparing decimals with different numbers of places. */
export const thousandths = (d: PlacedDecimal) => d.units * 10 ** (3 - d.places);

/** A random decimal below 10 with exactly this many places (its last digit isn't 0). */
function randomPlaced(places: 1 | 2 | 3, rng: () => number, whole = randomInt(rng, 0, 9)) {
  let part: number;
  do part = randomInt(rng, 1, 10 ** places - 1);
  while (part % 10 === 0);
  return dec(whole * 10 ** places + part, places);
}

function compareProblem(rng: () => number): CompareProblem {
  const whole = randomInt(rng, 0, 9);
  const tenth = randomInt(rng, 1, 9);
  let a: PlacedDecimal;
  let b: PlacedDecimal;
  switch (pick(["longer", "equal", "swap", "random"] as const, rng)) {
    case "longer": {
      // 0.5 vs 0.45 / 0.57: more digits doesn't mean bigger.
      a = dec(whole * 10 + tenth, 1);
      const bTenth = Math.max(0, tenth - randomInt(rng, 0, 1));
      b = dec(whole * 100 + bTenth * 10 + randomInt(rng, 1, 9), 2);
      break;
    }
    case "equal":
      // 2.3 = 2.30
      a = dec(whole * 10 + tenth, 1);
      b = dec(a.units * 10, 2);
      break;
    case "swap": {
      // 0.36 vs 0.63
      let other: number;
      do other = randomInt(rng, 1, 9);
      while (other === tenth);
      a = dec(whole * 100 + tenth * 10 + other, 2);
      b = dec(whole * 100 + other * 10 + tenth, 2);
      break;
    }
    case "random":
      a = randomPlaced(pick([1, 2, 3] as const, rng), rng, whole);
      do b = randomPlaced(pick([1, 2, 3] as const, rng), rng, whole);
      while (thousandths(b) === thousandths(a));
      break;
  }
  if (rng() < 0.5) [a, b] = [b, a];
  const diff = thousandths(a) - thousandths(b);
  return { kind: "compare", a, b, answer: diff < 0 ? "<" : diff > 0 ? ">" : "=" };
}

function roundProblem(rng: () => number): RoundProblem {
  const places = pick([2, 3] as const, rng);
  const n = randomPlaced(places, rng, randomInt(rng, 0, 20));
  const to = randomInt(rng, 0, places - 1) as 0 | 1 | 2;
  const step = 10 ** (places - to);
  return { kind: "round", n, to, answer: dec(Math.round(n.units / step), to) };
}

function convertProblem(rng: () => number): ConvertProblem {
  const den = pick(DECIMAL_DENOMINATORS, rng);
  let num: number;
  do num = randomInt(rng, 1, den - 1);
  while (gcd(num, den) !== 1);
  const whole = rng() < 0.2 ? randomInt(rng, 1, 3) : 0;
  const hundredths = whole * 100 + (num * 100) / den;
  // Write tenths as tenths (0.5, not 0.50).
  const decimal = hundredths % 10 === 0 ? dec(hundredths / 10, 1) : dec(hundredths, 2);
  // Decimal → fraction only below 1, where the answer is a plain fraction (no whole number).
  const toFraction = whole === 0 && rng() < 0.5;
  return { kind: "convert", fraction: { whole, num, den }, decimal, toFraction };
}

function orderProblem(rng: () => number): OrderProblem {
  const whole = randomInt(rng, 0, 5);
  const numbers: PlacedDecimal[] = [];
  while (numbers.length < 4) {
    const d = randomPlaced(pick([1, 2, 3] as const, rng), rng, whole);
    if (!numbers.some((n) => thousandths(n) === thousandths(d))) numbers.push(d);
  }
  const answer = [...numbers].sort((x, y) => thousandths(x) - thousandths(y));
  return { kind: "order", numbers: shuffle(numbers, rng), answer };
}

function problemKey(p: CompareProblem | RoundProblem | ConvertProblem | OrderProblem): string {
  switch (p.kind) {
    case "compare":
      return `c ${formatPlaced(p.a)} ${formatPlaced(p.b)}`;
    case "round":
      return `r ${formatPlaced(p.n)} ${p.to}`;
    case "convert":
      return `f ${p.fraction.whole} ${p.fraction.num}/${p.fraction.den}`;
    case "order":
      return `o ${p.numbers.map(formatPlaced).join(" ")}`;
  }
}

export function generateDecimalConceptProblems(
  mode: DecimalConceptMode,
  count: number,
  rng: () => number,
): DecimalConceptProblem[] {
  const nextKind = dealer(KINDS, rng);
  const makers = {
    compare: compareProblem,
    round: roundProblem,
    convert: convertProblem,
    order: orderProblem,
  };
  return uniqueProblems(count, () => makers[mode === "mix" ? nextKind() : mode](rng), problemKey);
}
