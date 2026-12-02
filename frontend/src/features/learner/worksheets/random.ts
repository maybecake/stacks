/** Deterministic PRNG (mulberry32) so a worksheet can be regenerated from its seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random integer in [min, max], inclusive on both ends. */
export function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/** A random item from a non-empty list. */
export function pick<T>(items: readonly T[], rng: () => number): T {
  return items[randomInt(rng, 0, items.length - 1)];
}

/** Seeds are always 6 digits so they are easy to read off a printed sheet and type back in. */
export const SEED_DIGITS = 6;

export function randomSeed(): number {
  return 100000 + Math.floor(Math.random() * 900000);
}

export function formatSeed(seed: number): string {
  return seed.toString().padStart(SEED_DIGITS, "0");
}

/** Fisher–Yates shuffle into a new array, driven by the seeded rng. */
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, 0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Build `count` problems with `make`, skipping repeats (by `key`) until the settings clearly
 * can't produce enough distinct ones. `make` may return null to reject a draw.
 * Each problem gets a 1-based `id` in order.
 */
export function uniqueProblems<T>(
  count: number,
  make: () => T | null,
  key: (problem: T) => string,
): (T & { id: number })[] {
  const problems: (T & { id: number })[] = [];
  const seen = new Set<string>();
  for (let attempts = 1; problems.length < count; attempts++) {
    const problem = make();
    if (problem === null) continue;
    const k = key(problem);
    if (seen.has(k) && attempts < count * 50) continue;
    seen.add(k);
    problems.push({ ...problem, id: problems.length + 1 });
  }
  return problems;
}

/**
 * Deals items from shuffled decks of `items`, so a mixed sheet gets each kind equally often
 * without the fixed cycle that lines kinds up in columns (e.g. a 3-kind cycle on 3 columns).
 */
export function dealer<T>(items: readonly T[], rng: () => number): () => T {
  let deck: T[] = [];
  return () => {
    if (deck.length === 0) deck = shuffle(items, rng);
    return deck.pop()!;
  };
}
