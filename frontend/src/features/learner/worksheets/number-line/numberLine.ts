import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, shuffle, uniqueProblems } from "../random";

export type NumberLineMode = "identify" | "place" | "missing" | "mix";
/** How far the line runs: 0 to 1, 0 to 2, 0 to 3, or a mix of all three. */
export type NumberLineRange = 1 | 2 | 3 | 0;

/** A number line from 0 to `wholes`, with a tick every 1/`den`. Positions count ticks from 0. */
interface NumberLine {
  den: number;
  wholes: number;
}

/** Name the fraction at the dot. */
interface IdentifyProblem extends NumberLine {
  kind: "identify";
  at: number;
}

/** Mark a given fraction on the line. */
interface PlaceProblem extends NumberLine {
  kind: "place";
  at: number;
}

/** Fill in the labels of some unlabelled ticks. */
interface MissingProblem extends NumberLine {
  kind: "missing";
  blanks: number[];
}

type NumberLineDraw = IdentifyProblem | PlaceProblem | MissingProblem;
export type NumberLineProblem = NumberLineDraw & { id: number };

export const MODE_OPTIONS: { id: NumberLineMode; label: string; description: string }[] = [
  { id: "identify", label: "Name the point", description: "The dot is at ☐/☐" },
  { id: "place", label: "Mark the fraction", description: "Draw a dot at 3/4" },
  { id: "missing", label: "Missing labels", description: "Fill in the ticks" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const RANGE_OPTIONS: { id: NumberLineRange; label: string; description: string }[] = [
  { id: 1, label: "0 to 1", description: "Proper fractions" },
  { id: 2, label: "0 to 2", description: "Past one whole" },
  { id: 3, label: "0 to 3", description: "Past two wholes" },
  { id: 0, label: "Mix", description: "All three" },
];

export const NUMBER_LINE_LAYOUTS: GridLayout[] = [
  gridLayout(2, 5),
  gridLayout(2, 6, "compact"),
  gridLayout(1, 5, "large"),
];

const KINDS: NumberLineDraw["kind"][] = ["identify", "place", "missing"];
/**
 * Denominators for each length of line, keeping at most 12 ticks between 0 and the end so the
 * ticks stay far enough apart to write labels under.
 */
const DENOMINATORS: Record<1 | 2 | 3, number[]> = {
  1: [2, 3, 4, 5, 6, 8, 10, 12],
  2: [2, 3, 4, 5, 6],
  3: [2, 3, 4],
};

/** A tick that isn't on a whole number. */
function randomFractionTick({ den, wholes }: NumberLine, rng: () => number): number {
  let at: number;
  do at = randomInt(rng, 1, den * wholes - 1);
  while (at % den === 0);
  return at;
}

function makeProblem(
  kind: NumberLineDraw["kind"],
  range: NumberLineRange,
  rng: () => number,
): NumberLineDraw {
  const wholes = range === 0 ? pick([1, 2, 3] as const, rng) : range;
  const line = { den: pick(DENOMINATORS[wholes], rng), wholes };
  if (kind !== "missing") return { kind, ...line, at: randomFractionTick(line, rng) };

  // Two or three blanks (one on halves), never next to each other, so the labels have room.
  const ticks = Array.from({ length: line.den * wholes }, (_, i) => i).filter(
    (i) => i % line.den !== 0,
  );
  const want = line.den * wholes <= 3 ? 1 : line.den * wholes <= 6 ? 2 : 3;
  const blanks: number[] = [];
  for (const t of shuffle(ticks, rng)) {
    if (blanks.length < want && blanks.every((b) => Math.abs(b - t) > 1)) blanks.push(t);
  }
  return { kind, ...line, blanks: blanks.sort((a, b) => a - b) };
}

function problemKey(p: NumberLineDraw): string {
  const where = p.kind === "missing" ? p.blanks.join(",") : p.at;
  return `${p.kind} ${p.den} ${p.wholes} ${where}`;
}

export function generateNumberLineProblems(
  mode: NumberLineMode,
  range: NumberLineRange,
  count: number,
  rng: () => number,
): NumberLineProblem[] {
  const nextKind = dealer(KINDS, rng);
  return uniqueProblems(
    count,
    () => makeProblem(mode === "mix" ? nextKind() : mode, range, rng),
    problemKey,
  );
}
