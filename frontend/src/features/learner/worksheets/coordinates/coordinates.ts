import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, randomInt, uniqueProblems } from "../random";

export type CoordinateMode = "read" | "plot" | "mix";

export interface LabeledPoint {
  label: string;
  x: number;
  y: number;
}

export interface CoordinateProblem {
  id: number;
  /** Read: points are drawn, write their coordinates. Plot: coordinates are listed, draw the points. */
  kind: "read" | "plot";
  points: LabeledPoint[];
}

export const MODE_OPTIONS: { id: CoordinateMode; label: string; description: string }[] = [
  { id: "read", label: "Read points", description: "Write (x, y)" },
  { id: "plot", label: "Plot points", description: "Mark (x, y)" },
  { id: "mix", label: "Mix", description: "Both" },
];

export const COORDINATE_LAYOUTS: GridLayout[] = [
  gridLayout(2, 2),
  gridLayout(2, 3, "small"),
  gridLayout(1, 2, "large"),
];

/** First-quadrant grid from 0 to this on both axes. */
export const GRID_SIZE = 10;
export const POINTS_PER_GRID = 5;
const LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Points on the grid, spread out so their letters don't collide: no two within one square of
 * each other. A few sit on an axis (x or y = 0), which learners often find tricky.
 */
export function randomPoints(count: number, rng: () => number): LabeledPoint[] {
  const points: LabeledPoint[] = [];
  while (points.length < count) {
    const onAxis = rng() < 0.12;
    const x = onAxis && rng() < 0.5 ? 0 : randomInt(rng, 1, GRID_SIZE);
    const y = onAxis && x !== 0 ? 0 : randomInt(rng, 1, GRID_SIZE);
    const crowded = points.some((p) => Math.abs(p.x - x) <= 1 && Math.abs(p.y - y) <= 1);
    if (!crowded) points.push({ label: LABELS[points.length], x, y });
  }
  return points;
}

export function generateCoordinateProblems(
  mode: CoordinateMode,
  count: number,
  rng: () => number,
): CoordinateProblem[] {
  const nextKind = dealer(["read", "plot"] as const, rng);
  return uniqueProblems(
    count,
    () => ({
      kind: mode === "mix" ? nextKind() : mode,
      points: randomPoints(POINTS_PER_GRID, rng),
    }),
    (p) => JSON.stringify(p.points),
  );
}
