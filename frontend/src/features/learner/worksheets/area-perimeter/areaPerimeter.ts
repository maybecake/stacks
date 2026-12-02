import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type MeasureQuestion = "area" | "perimeter" | "both";
export type ShapeKind = "rectangle" | "l-shape" | "mix";
export type ShapeStyle = "grid" | "labeled";

export type Point = [number, number];

export interface ShapeProblem {
  id: number;
  /** Corners in grid units, clockwise on screen (y grows downward), starting at the top left. */
  points: Point[];
  /** Unit for labeled sides, e.g. "cm"; grid shapes use "units". */
  unit: string;
  area: number;
  perimeter: number;
}

export const QUESTION_OPTIONS: { id: MeasureQuestion; label: string; description: string }[] = [
  { id: "area", label: "Area", description: "Space inside" },
  { id: "perimeter", label: "Perimeter", description: "Distance around" },
  { id: "both", label: "Both", description: "Area and perimeter" },
];

export const SHAPE_OPTIONS: { id: ShapeKind; label: string; description: string }[] = [
  { id: "rectangle", label: "Rectangles", description: "4 sides" },
  { id: "l-shape", label: "L-shapes", description: "Two rectangles" },
  { id: "mix", label: "Mix", description: "Some of each" },
];

export const STYLE_OPTIONS: { id: ShapeStyle; label: string }[] = [
  { id: "grid", label: "On a grid (count the squares)" },
  { id: "labeled", label: "Labeled side lengths" },
];

export const SHAPE_LAYOUTS: GridLayout[] = [
  gridLayout(2, 4),
  gridLayout(2, 3, "large"),
  gridLayout(3, 4, "small"),
  gridLayout(3, 5, "compact"),
];

const UNITS = ["cm", "m", "in", "ft"];
/** Largest grid shape (width, height), so every grid on a sheet can share one square size. */
export const GRID_MAX_SIZE = [8, 6] as const;

/** Shoelace area, positive when the points run clockwise on screen. */
export function signedArea(points: Point[]): number {
  let sum = 0;
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  });
  return sum / 2;
}

export function perimeterOf(points: Point[]): number {
  return points.reduce((total, [x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length];
    return total + Math.abs(x2 - x1) + Math.abs(y2 - y1);
  }, 0);
}

/** A width × height rectangle with a cw × ch notch cut from one corner (no notch → rectangle). */
export function shapePoints(
  width: number,
  height: number,
  notch: { w: number; h: number; flipX: boolean; flipY: boolean } | null,
): Point[] {
  if (!notch) {
    return [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ];
  }
  // Notch in the top-right corner, then mirrored into place.
  const base: Point[] = [
    [0, 0],
    [width - notch.w, 0],
    [width - notch.w, notch.h],
    [width, notch.h],
    [width, height],
    [0, height],
  ];
  const points = base.map(([x, y]): Point => [
    notch.flipX ? width - x : x,
    notch.flipY ? height - y : y,
  ]);
  // Mirroring once reverses the direction; keep every shape clockwise.
  return signedArea(points) < 0 ? points.reverse() : points;
}

export function generateShapeProblems(
  options: { shape: ShapeKind; style: ShapeStyle },
  count: number,
  rng: () => number,
): ShapeProblem[] {
  // Grid shapes stay small enough to count squares; labeled ones can be bigger.
  const [maxW, maxH] = options.style === "grid" ? GRID_MAX_SIZE : [12, 9];
  return uniqueProblems(
    count,
    () => {
      const lShape = options.shape === "l-shape" || (options.shape === "mix" && rng() < 0.5);
      // L-shapes need room for a notch; labeled ones also need room inside for labels.
      const min = lShape ? (options.style === "grid" ? 3 : 4) : 2;
      const width = randomInt(rng, min, maxW);
      const height = randomInt(rng, min, maxH);
      const notch = lShape
        ? {
            w: randomInt(rng, 1, width - 2),
            h: randomInt(rng, 1, height - 2),
            flipX: rng() < 0.5,
            flipY: rng() < 0.5,
          }
        : null;
      const points = shapePoints(width, height, notch);
      return {
        points,
        unit: options.style === "grid" ? "units" : pick(UNITS, rng),
        area: signedArea(points),
        perimeter: perimeterOf(points),
      };
    },
    (p) => JSON.stringify(p.points),
  );
}
