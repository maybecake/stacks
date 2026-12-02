import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type PrismStyle = "cubes" | "labeled" | "mix";

export interface PrismProblem {
  id: number;
  length: number;
  width: number;
  height: number;
  /** Drawn as unit cubes to count, or as an outline with labeled edges. */
  cubes: boolean;
  /** Unit for labeled edges, e.g. "cm"; cube drawings use "units". */
  unit: string;
  volume: number;
}

export const STYLE_OPTIONS: { id: PrismStyle; label: string; description: string }[] = [
  { id: "cubes", label: "Count cubes", description: "Unit cubes" },
  { id: "labeled", label: "Use the formula", description: "l × w × h" },
  { id: "mix", label: "Mix", description: "Some of each" },
];

export const VOLUME_LAYOUTS: GridLayout[] = [
  gridLayout(2, 4),
  gridLayout(2, 3, "large"),
  gridLayout(3, 4, "small"),
];

/** Largest cube drawing (length, width, height), so every cube on a sheet is the same size. */
export const CUBE_MAX_SIZE = [5, 4, 4] as const;
const UNITS = ["cm", "m", "in", "ft"];

export function generatePrismProblems(
  style: PrismStyle,
  count: number,
  rng: () => number,
): PrismProblem[] {
  return uniqueProblems(
    count,
    () => {
      const cubes = style === "cubes" || (style === "mix" && rng() < 0.5);
      const [maxL, maxW, maxH] = cubes ? CUBE_MAX_SIZE : [12, 10, 10];
      const length = randomInt(rng, 2, maxL);
      const width = randomInt(rng, cubes ? 1 : 2, maxW);
      const height = randomInt(rng, cubes ? 1 : 2, maxH);
      return {
        length,
        width,
        height,
        cubes,
        unit: cubes ? "units" : pick(UNITS, rng),
        volume: length * width * height,
      };
    },
    (p) => `${p.cubes} ${p.length}×${p.width}×${p.height}`,
  );
}
