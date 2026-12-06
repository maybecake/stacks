import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, uniqueProblems } from "../random";

export type FractionDivisionMode = "fraction" | "whole" | "word" | "mix";

/**
 * A unit fraction 1/den and a whole number, divided one way or the other:
 * 1/den ÷ whole (sharing a part, answer 1/(den × whole)) or
 * whole ÷ 1/den (how many parts fit, answer whole × den).
 */
interface FractionDivisionDraw {
  /** True for whole ÷ 1/den, false for 1/den ÷ whole. */
  wholeFirst: boolean;
  whole: number;
  den: number;
  /** Index into the stories for this direction, or null for a bare equation. */
  story: number | null;
}

export type FractionDivisionProblem = FractionDivisionDraw & { id: number };

export const MODE_OPTIONS: { id: FractionDivisionMode; label: string; description: string }[] = [
  { id: "fraction", label: "Fraction ÷ whole", description: "1/3 ÷ 4" },
  { id: "whole", label: "Whole ÷ fraction", description: "4 ÷ 1/3" },
  { id: "word", label: "Word problems", description: "Sharing & servings" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const FRACTION_DIVISION_LAYOUTS: GridLayout[] = [
  gridLayout(2, 5),
  gridLayout(2, 6, "compact"),
  gridLayout(3, 5),
  gridLayout(3, 6, "small"),
];

type Story = (whole: number, den: number) => string;

/** Word problems for whole ÷ 1/den: how many unit-fraction pieces fit in the whole number. */
const WHOLE_FIRST_STORIES: Story[] = [
  (w, d) =>
    `A cook has ${w} cups of rice. Each serving is 1/${d} cup. How many servings can she make?`,
  (w, d) => `A ${w}-meter ribbon is cut into pieces 1/${d} meter long. How many pieces are there?`,
  (w, d) => `Sam has ${w} pizzas. Each slice is 1/${d} of a pizza. How many slices are there?`,
  (w, d) =>
    `A path is ${w} miles long, with a marker every 1/${d} mile. How many 1/${d}-mile sections are there?`,
];

/** Word problems for 1/den ÷ whole: sharing a unit fraction equally. */
const FRACTION_FIRST_STORIES: Story[] = [
  (w, d) =>
    `${w} friends share 1/${d} of a pan of brownies equally. What fraction of the pan does each friend get?`,
  (w, d) =>
    `1/${d} of a gallon of juice is poured equally into ${w} glasses. How much of a gallon is in each glass?`,
  (w, d) =>
    `1/${d} of a garden is split into ${w} equal beds. What fraction of the whole garden is each bed?`,
  (w, d) =>
    `${w} hikers share 1/${d} of a bag of trail mix equally. What fraction of the bag does each hiker get?`,
];

export function storyText({ wholeFirst, whole, den, story }: FractionDivisionDraw): string {
  if (story === null) return "";
  return (wholeFirst ? WHOLE_FIRST_STORIES : FRACTION_FIRST_STORIES)[story](whole, den);
}

/** The quotient as a fraction: whole × den (over 1), or 1 over den × whole. */
export function quotient({ wholeFirst, whole, den }: FractionDivisionDraw) {
  return wholeFirst ? { num: whole * den, den: 1 } : { num: 1, den: den * whole };
}

function makeProblem(kind: Exclude<FractionDivisionMode, "mix">, rng: () => number) {
  const wholeFirst = kind === "whole" || (kind === "word" && rng() < 0.5);
  // Small enough that every problem can be drawn: up to 5 bars of 6 parts, or a 6 × 5 grid.
  const whole = randomInt(rng, 2, 5);
  const den = randomInt(rng, 2, 6);
  const stories = wholeFirst ? WHOLE_FIRST_STORIES : FRACTION_FIRST_STORIES;
  const story =
    kind === "word"
      ? pick(
          stories.map((_, i) => i),
          rng,
        )
      : null;
  return { wholeFirst, whole, den, story };
}

export function generateFractionDivisionProblems(
  mode: FractionDivisionMode,
  count: number,
  rng: () => number,
): FractionDivisionProblem[] {
  const nextKind = dealer(["fraction", "whole", "word"] as const, rng);
  return uniqueProblems(
    count,
    () => makeProblem(mode === "mix" ? nextKind() : mode, rng),
    (p) => `${p.wholeFirst} ${p.whole} ${p.den} ${p.story !== null}`,
  );
}
