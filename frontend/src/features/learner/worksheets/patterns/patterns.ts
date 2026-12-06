import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, shuffle, uniqueProblems } from "../random";

export type PatternMode = "sequence" | "table" | "pairs" | "mix";
/** One operation per step (+4), two (×2 then +1), or a mix. */
export type RuleSteps = "one" | "two" | "mix";

/** A rule as the operations applied in turn, e.g. [["×", 2], ["+", 1]]. */
export type Operation = ["+" | "−" | "×" | "÷", number];

interface SequenceProblem {
  kind: "sequence";
  terms: number[];
  /** Indexes of the terms left blank (always including the last two). */
  blanks: number[];
  /** Each step applies these operations in turn; alternating patterns cycle through them. */
  rule: Operation[];
  /** True when each step applies the next operation (+5, −2, +5, …) instead of all of them. */
  alternating: boolean;
}

interface TableProblem {
  kind: "table";
  inputs: number[];
  outputs: number[];
  blankInputs: number[];
  blankOutputs: number[];
  rule: Operation[];
}

/** Two patterns from 0, adding a and b = k × a: fill both in and compare them (5.OA.3). */
interface PairsProblem {
  kind: "pairs";
  addA: number;
  addB: number;
  /** Terms shown for each pattern; the rest are blank. */
  givenA: number;
  givenB: number;
}

type PatternDraw = SequenceProblem | TableProblem | PairsProblem;
export type PatternProblem = PatternDraw & { id: number };

export const MODE_OPTIONS: { id: PatternMode; label: string; description: string }[] = [
  { id: "sequence", label: "Number patterns", description: "3, 7, 11, __" },
  { id: "table", label: "In/out tables", description: "Find the rule" },
  { id: "pairs", label: "Two patterns", description: "Add 3 vs add 6" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const STEP_OPTIONS: { id: RuleSteps; label: string; description: string }[] = [
  { id: "one", label: "One step", description: "+4, ×3" },
  { id: "two", label: "Two steps", description: "×2 then +1" },
  { id: "mix", label: "Mix", description: "Both" },
];

export const PATTERN_LAYOUTS: GridLayout[] = [
  gridLayout(2, 5),
  gridLayout(2, 6, "compact"),
  gridLayout(2, 4, "extra work space"),
];

export const SEQUENCE_LENGTH = 7;
export const TABLE_LENGTH = 5;
export const PAIRS_LENGTH = 6;

export function applyOperation(n: number, [op, k]: Operation): number {
  switch (op) {
    case "+":
      return n + k;
    case "−":
      return n - k;
    case "×":
      return n * k;
    case "÷":
      return n / k;
  }
}

export const applyRule = (n: number, rule: Operation[]) => rule.reduce(applyOperation, n);

export const formatRule = (rule: Operation[]) =>
  rule.map(([op, k]) => `${op} ${k}`).join(", then ");

function sequenceProblem(two: boolean, rng: () => number): SequenceProblem | null {
  let rule: Operation[];
  let start: number;
  let alternating = false;
  if (!two) {
    switch (pick(["+", "+", "−", "×"] as const, rng)) {
      case "+":
        rule = [["+", randomInt(rng, 2, 12)]];
        start = randomInt(rng, 0, 30);
        break;
      case "−": {
        const k = randomInt(rng, 2, 9);
        rule = [["−", k]];
        start = k * (SEQUENCE_LENGTH - 1) + randomInt(rng, 0, 30);
        break;
      }
      case "×":
        rule = [["×", 2]];
        start = randomInt(rng, 1, 5);
        break;
    }
  } else if (rng() < 0.5) {
    // Alternating: +5, −2, +5, −2, …
    alternating = true;
    const up = randomInt(rng, 3, 9);
    rule = [
      ["+", up],
      ["−", randomInt(rng, 1, up - 1)],
    ];
    start = randomInt(rng, 0, 20);
  } else {
    // ×2 then +1, ×2 then −1, ×3 then −1, …: grows fast, so start small and stop at 6 terms' worth.
    const times = pick([2, 2, 3] as const, rng);
    rule = [
      ["×", times],
      [pick(["+", "−"] as const, rng), randomInt(rng, 1, 2)],
    ];
    start = randomInt(rng, 2, times === 2 ? 5 : 3);
  }
  const terms = [start];
  for (let i = 1; i < SEQUENCE_LENGTH; i++) {
    const prev = terms[i - 1];
    terms.push(alternating ? applyOperation(prev, rule[(i - 1) % 2]) : applyRule(prev, rule));
  }
  if (terms.some((t) => t < 0 || t > 999) || new Set(terms).size < 3) return null;
  // The last two, plus one in the middle sometimes, once there are enough terms to see the rule.
  const blanks = [SEQUENCE_LENGTH - 2, SEQUENCE_LENGTH - 1];
  if (rng() < 0.5) blanks.unshift(randomInt(rng, alternating ? 4 : 3, SEQUENCE_LENGTH - 3));
  return { kind: "sequence", terms, blanks, rule, alternating };
}

function tableProblem(two: boolean, rng: () => number): TableProblem {
  let rule: Operation[];
  let inputs: number[];
  const pickInputs = (max: number, scale = 1) =>
    shuffle(
      Array.from({ length: max + 1 }, (_, i) => i * scale),
      rng,
    )
      .slice(0, TABLE_LENGTH)
      .sort((a, b) => a - b);
  if (!two) {
    const op = pick(["+", "−", "×", "÷"] as const, rng);
    const k = op === "+" || op === "−" ? randomInt(rng, 2, 15) : randomInt(rng, 2, 9);
    rule = [[op, k]];
    // Dividing: multiples of k from k to 10k, so every output is a whole number.
    if (op === "÷") inputs = pickInputs(9, k).map((n) => n + k);
    else if (op === "−") inputs = pickInputs(12).map((n) => n + k);
    else inputs = pickInputs(12);
  } else {
    const times = randomInt(rng, 2, 6);
    const op = pick(["+", "−"] as const, rng);
    const k = randomInt(rng, 1, op === "+" ? 9 : times);
    rule = [
      ["×", times],
      [op, k],
    ];
    // Inputs from 1, so ×times − k stays positive.
    inputs = pickInputs(11).map((n) => n + 1);
  }
  const outputs = inputs.map((n) => applyRule(n, rule));
  const positions = shuffle([0, 1, 2, 3, 4], rng);
  // Two missing outputs; one-step tables can also hide an input, to undo the rule.
  const blankOutputs = positions.slice(0, 2).sort((a, b) => a - b);
  const blankInputs = !two && rng() < 0.5 ? [positions[2]] : [];
  return { kind: "table", inputs, outputs, blankInputs, blankOutputs, rule };
}

function pairsProblem(rng: () => number): PairsProblem {
  const addA = randomInt(rng, 1, 6);
  return {
    kind: "pairs",
    addA,
    addB: addA * randomInt(rng, 2, 4),
    givenA: randomInt(rng, 2, 3),
    givenB: 2,
  };
}

/** The terms of a two-patterns problem: 0, add, 2 × add, … */
export const pairTerms = (add: number) => Array.from({ length: PAIRS_LENGTH }, (_, i) => i * add);

function problemKey(p: PatternDraw): string {
  switch (p.kind) {
    case "sequence":
      return `s ${p.terms.join(",")}`;
    case "table":
      return `t ${formatRule(p.rule)}`;
    case "pairs":
      return `p ${p.addA} ${p.addB}`;
  }
}

export function generatePatternProblems(
  mode: PatternMode,
  steps: RuleSteps,
  count: number,
  rng: () => number,
): PatternProblem[] {
  const nextKind = dealer(["sequence", "table", "pairs"] as const, rng);
  const nextTwo = dealer([false, true], rng);
  return uniqueProblems(
    count,
    () => {
      const kind = mode === "mix" ? nextKind() : mode;
      const two = steps === "mix" ? nextTwo() : steps === "two";
      if (kind === "sequence") return sequenceProblem(two, rng);
      if (kind === "table") return tableProblem(two, rng);
      return pairsProblem(rng);
    },
    problemKey,
  );
}
