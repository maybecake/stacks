import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, randomInt, uniqueProblems } from "../random";

export type FactorMode = "factors" | "prime" | "multiples" | "tree" | "mix";
export type FactorRange = 50 | 100;

export interface FactorProblem {
  id: number;
  kind: Exclude<FactorMode, "mix">;
  n: number;
  /** For checking work: all factors, the prime factorization, or the first multiples. */
  answer: number[];
}

export const MODE_OPTIONS: { id: FactorMode; label: string; description: string }[] = [
  { id: "factors", label: "Factors", description: "All factors of 24" },
  { id: "prime", label: "Prime or composite", description: "Circle one" },
  { id: "multiples", label: "Multiples", description: "7, 14, 21…" },
  { id: "tree", label: "Factor trees", description: "24 = 2 × 2 × 2 × 3" },
  { id: "mix", label: "Mix", description: "All four" },
];

export const RANGE_OPTIONS: { id: FactorRange; label: string; description: string }[] = [
  { id: 50, label: "Up to 50", description: "Multiples of 2–9" },
  { id: 100, label: "Up to 100", description: "Multiples of 2–12" },
];

export const FACTOR_LAYOUTS: GridLayout[] = [
  gridLayout(3, 5),
  gridLayout(2, 5, "large"),
  gridLayout(3, 4, "extra work space"),
  gridLayout(3, 6, "small"),
];

export const MULTIPLES_COUNT = 6;
const KINDS: Exclude<FactorMode, "mix">[] = ["factors", "prime", "multiples", "tree"];

export function factorsOf(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
}

export const isPrime = (n: number) => n > 1 && factorsOf(n).length === 2;

/** Prime factors with repeats, smallest first: 60 → [2, 2, 3, 5]. */
export function primeFactors(n: number): number[] {
  const result: number[] = [];
  let rest = n;
  for (let p = 2; rest > 1; p++) {
    while (rest % p === 0) {
      result.push(p);
      rest /= p;
    }
  }
  return result;
}

function makeProblem(kind: Exclude<FactorMode, "mix">, max: FactorRange, rng: () => number) {
  switch (kind) {
    case "factors": {
      // Mostly numbers with several factor pairs; the odd prime keeps learners honest.
      let n: number;
      do n = randomInt(rng, 6, max);
      while (isPrime(n) && rng() < 0.85);
      return { kind, n, answer: factorsOf(n) };
    }
    case "prime": {
      // Primes are redrawn less often than composites, so both answers turn up often.
      let n: number;
      do n = randomInt(rng, 2, max);
      while (!isPrime(n) && rng() < 0.35);
      return { kind, n, answer: isPrime(n) ? [n] : primeFactors(n) };
    }
    case "multiples": {
      const n = randomInt(rng, 2, max === 50 ? 9 : 12);
      return { kind, n, answer: Array.from({ length: MULTIPLES_COUNT }, (_, i) => n * (i + 1)) };
    }
    case "tree": {
      // At least three prime factors, so the tree has more than one level.
      let n: number;
      do n = randomInt(rng, 8, max);
      while (primeFactors(n).length < 3);
      return { kind, n, answer: primeFactors(n) };
    }
  }
}

export function generateFactorProblems(
  mode: FactorMode,
  max: FactorRange,
  count: number,
  rng: () => number,
): FactorProblem[] {
  const nextKind = dealer(KINDS, rng);
  return uniqueProblems(
    count,
    () => makeProblem(mode === "mix" ? nextKind() : mode, max, rng),
    (p) => `${p.kind} ${p.n}`,
  );
}
