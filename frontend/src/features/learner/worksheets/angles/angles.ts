import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, uniqueProblems } from "../random";

export type AngleMode = "classify" | "measure" | "missing" | "mix";
export type AngleClass = "acute" | "right" | "obtuse" | "straight";

/**
 * An arc between two rays, counterclockwise from `from` to `to` (degrees, 0 = pointing right).
 * An unlabeled 90° arc is drawn as a square corner.
 */
export interface AngleArc {
  from: number;
  to: number;
  /** Printed beside the arc, e.g. "35°" or "?". */
  label?: string;
}

/** Rays from a shared vertex, all pointing between 0° and 180°, plus arcs marking angles. */
export interface AngleFigure {
  rays: number[];
  arcs: AngleArc[];
}

interface ClassifyProblem {
  kind: "classify";
  degrees: number;
  answer: AngleClass;
}

interface MeasureProblem {
  kind: "measure";
  degrees: number;
}

/** Angles on a straight line (add to 180°) or inside a right angle (add to 90°). */
interface MissingProblem {
  kind: "missing";
  total: 90 | 180;
  known: number;
  answer: number;
}

export type AngleProblem = (ClassifyProblem | MeasureProblem | MissingProblem) & {
  id: number;
  figure: AngleFigure;
};

export const MODE_OPTIONS: { id: AngleMode; label: string; description: string }[] = [
  { id: "classify", label: "Classify", description: "Acute, right, obtuse" },
  { id: "measure", label: "Measure", description: "Use a protractor" },
  { id: "missing", label: "Missing angle", description: "On a line or in a corner" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const ANGLE_CLASSES: AngleClass[] = ["acute", "right", "obtuse", "straight"];

export const ANGLE_LAYOUTS: GridLayout[] = [
  gridLayout(3, 4),
  gridLayout(2, 4, "large, for protractors"),
  gridLayout(2, 3, "extra large"),
  gridLayout(3, 5, "small"),
];

const MODES: Exclude<AngleMode, "mix">[] = ["classify", "measure", "missing"];

export function classifyAngle(degrees: number): AngleClass {
  if (degrees < 90) return "acute";
  if (degrees === 90) return "right";
  return degrees < 180 ? "obtuse" : "straight";
}

/** A multiple of 5 in [min, max]. */
const fives = (rng: () => number, min: number, max: number) => 5 * randomInt(rng, min / 5, max / 5);

/** One angle with its first ray turned to `base`. */
function singleAngle(degrees: number, base: number): AngleFigure {
  return { rays: [base, base + degrees], arcs: [{ from: base, to: base + degrees }] };
}

function classifyProblem(rng: () => number): ClassifyProblem & { figure: AngleFigure } {
  // Leave a clear gap around 90° so right angles can be told apart by eye.
  const degrees = pick(
    [
      () => fives(rng, 15, 75),
      () => fives(rng, 15, 75),
      () => 90,
      () => fives(rng, 105, 165),
      () => fives(rng, 105, 165),
      () => 180,
    ],
    rng,
  )();
  // Any direction works for naming an angle, as long as it opens upward (every diagram shares
  // one view box above its vertex).
  const base = fives(rng, 0, 180 - degrees);
  return {
    kind: "classify",
    degrees,
    answer: classifyAngle(degrees),
    figure: singleAngle(degrees, base),
  };
}

function measureProblem(rng: () => number): MeasureProblem & { figure: AngleFigure } {
  let degrees: number;
  do degrees = fives(rng, 10, 170);
  while (degrees === 90);
  // One ray flat, so the protractor's baseline lines up with it; opening up from the right or left.
  const figure = rng() < 0.5 ? singleAngle(degrees, 0) : singleAngle(degrees, 180 - degrees);
  return { kind: "measure", degrees, figure };
}

function missingProblem(rng: () => number): MissingProblem & { figure: AngleFigure } {
  const total = rng() < 0.6 ? 180 : 90;
  const split = total === 180 ? fives(rng, 20, 160) : fives(rng, 15, 75);
  // Either part can be the unknown one.
  const knownFirst = rng() < 0.5;
  const known = knownFirst ? split : total - split;
  const label = (isKnown: boolean, value: number) => (isKnown ? `${value}°` : "?");
  return {
    kind: "missing",
    total,
    known,
    answer: total - known,
    figure: {
      rays: [0, split, total],
      arcs: [
        // A square corner marks the whole right angle.
        ...(total === 90 ? [{ from: 0, to: 90 }] : []),
        { from: 0, to: split, label: label(knownFirst, split) },
        { from: split, to: total, label: label(!knownFirst, total - split) },
      ],
    },
  };
}

export function generateAngleProblems(
  mode: AngleMode,
  count: number,
  rng: () => number,
): AngleProblem[] {
  const nextKind = dealer(MODES, rng);
  return uniqueProblems(
    count,
    () => {
      const kind = mode === "mix" ? nextKind() : mode;
      if (kind === "classify") return classifyProblem(rng);
      return kind === "measure" ? measureProblem(rng) : missingProblem(rng);
    },
    (p) => `${p.kind} ${JSON.stringify(p.figure)}`,
  );
}
