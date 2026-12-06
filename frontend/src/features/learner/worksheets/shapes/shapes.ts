import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, randomInt, shuffle, uniqueProblems } from "../random";
import {
  angleBetweenSides,
  interiorAngles,
  isConvex,
  rotate,
  sideLengths,
  type Point,
} from "./geometry";

export type ShapeMode = "triangles" | "quadrilaterals" | "symmetry" | "mix";
export type TriangleSides = "equilateral" | "isosceles" | "scalene";
export type TriangleAngles = "acute" | "right" | "obtuse";
export type QuadShape =
  "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid" | "kite" | "quadrilateral";

interface TriangleProblem {
  kind: "triangle";
  sides: TriangleSides;
  angles: TriangleAngles;
  points: Point[];
}

interface QuadrilateralProblem {
  kind: "quadrilateral";
  shape: QuadShape;
  points: Point[];
}

interface SymmetryProblem {
  kind: "symmetry";
  name: string;
  lines: number;
  points: Point[];
}

type ShapeDraw = TriangleProblem | QuadrilateralProblem | SymmetryProblem;
export type ShapeProblem = ShapeDraw & { id: number };

export const MODE_OPTIONS: { id: ShapeMode; label: string; description: string }[] = [
  { id: "triangles", label: "Triangles", description: "Sides & angles" },
  { id: "quadrilaterals", label: "Quadrilaterals", description: "Square, rhombus, …" },
  { id: "symmetry", label: "Symmetry", description: "Lines of symmetry" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const SHAPE_LAYOUTS: GridLayout[] = [
  gridLayout(3, 4),
  gridLayout(3, 3, "large"),
  gridLayout(3, 5, "small"),
];

export const TRIANGLE_SIDE_NAMES: TriangleSides[] = ["equilateral", "isosceles", "scalene"];
export const TRIANGLE_ANGLE_NAMES: TriangleAngles[] = ["acute", "right", "obtuse"];
/** Names to circle for a quadrilateral, most general first. */
export const QUAD_NAMES = [
  "quadrilateral",
  "trapezoid",
  "parallelogram",
  "rectangle",
  "rhombus",
  "square",
] as const;

/** Every name from QUAD_NAMES that fits each shape (a trapezoid has at least one pair of parallel sides). */
export const QUAD_NAMES_FOR: Record<QuadShape, (typeof QUAD_NAMES)[number][]> = {
  square: ["quadrilateral", "trapezoid", "parallelogram", "rectangle", "rhombus", "square"],
  rectangle: ["quadrilateral", "trapezoid", "parallelogram", "rectangle"],
  rhombus: ["quadrilateral", "trapezoid", "parallelogram", "rhombus"],
  parallelogram: ["quadrilateral", "trapezoid", "parallelogram"],
  trapezoid: ["quadrilateral", "trapezoid"],
  kite: ["quadrilateral"],
  quadrilateral: ["quadrilateral"],
};

const TRIANGLE_TYPES: [TriangleSides, TriangleAngles][] = [
  ["equilateral", "acute"],
  ["isosceles", "acute"],
  ["isosceles", "right"],
  ["isosceles", "obtuse"],
  ["scalene", "acute"],
  ["scalene", "right"],
  ["scalene", "obtuse"],
];
const QUAD_SHAPES: QuadShape[] = [
  "square",
  "rectangle",
  "rhombus",
  "parallelogram",
  "trapezoid",
  "kite",
  "quadrilateral",
];

const DEG = Math.PI / 180;
const randomTurn = (rng: () => number) => rng() * 2 * Math.PI;
/** Angles that aren't right angles stay at least this far from 90° so they don't look like one. */
const NOT_RIGHT = 12;

/** Three angles (degrees, summing to 180) for a triangle of this type. */
function triangleAngles(sides: TriangleSides, angles: TriangleAngles, rng: () => number) {
  for (;;) {
    let a: number[];
    if (sides === "equilateral") return [60, 60, 60];
    if (sides === "isosceles") {
      if (angles === "right") return [90, 45, 45];
      const apex = angles === "acute" ? randomInt(rng, 36, 76) : randomInt(rng, 102, 140);
      a = [apex, (180 - apex) / 2, (180 - apex) / 2];
      // Too close to 60° looks equilateral.
      if (Math.abs(apex - 60) < 14) continue;
    } else {
      const big =
        angles === "right"
          ? 90
          : angles === "obtuse"
            ? randomInt(rng, 102, 140)
            : randomInt(rng, 50, 78);
      const other = randomInt(
        rng,
        angles === "acute" ? 30 : 18,
        180 - big - (angles === "acute" ? 30 : 18),
      );
      a = [big, other, 180 - big - other];
      // Distinct sides need clearly distinct angles.
      if (Math.abs(a[0] - a[1]) < 10 || Math.abs(a[1] - a[2]) < 10 || Math.abs(a[0] - a[2]) < 10) {
        continue;
      }
      if (angles === "acute" && a.some((x) => x > 90 - NOT_RIGHT)) continue;
    }
    return a;
  }
}

/** A triangle with these angles at its vertices: base from (0, 0) to (1, 0), law of sines for the rest. */
function triangleFromAngles([alpha, beta, gamma]: number[]): Point[] {
  const ac = Math.sin(beta * DEG) / Math.sin(gamma * DEG);
  return [
    [0, 0],
    [1, 0],
    [ac * Math.cos(alpha * DEG), -ac * Math.sin(alpha * DEG)],
  ];
}

function triangleProblem(
  [sides, angles]: [TriangleSides, TriangleAngles],
  rng: () => number,
): TriangleProblem {
  const points = triangleFromAngles(shuffle(triangleAngles(sides, angles, rng), rng));
  return { kind: "triangle", sides, angles, points: rotate(points, randomTurn(rng)) };
}

const between = (rng: () => number, min: number, max: number) => min + rng() * (max - min);

function quadPoints(shape: QuadShape, rng: () => number): Point[] {
  switch (shape) {
    case "square":
      return [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
    case "rectangle": {
      const h = between(rng, 0.4, 0.7);
      return [
        [0, 0],
        [1, 0],
        [1, h],
        [0, h],
      ];
    }
    case "rhombus":
    case "parallelogram": {
      const side = shape === "rhombus" ? 1 : between(rng, 0.45, 0.75);
      const slant = randomInt(rng, 50, 90 - NOT_RIGHT) * DEG;
      const [dx, dy] = [side * Math.cos(slant), side * Math.sin(slant)];
      return [
        [0, 0],
        [1, 0],
        [1 + dx, dy],
        [dx, dy],
      ];
    }
    case "trapezoid": {
      const top = between(rng, 0.35, 0.65);
      const left = between(rng, 0.12, 1 - top - 0.12);
      const h = between(rng, 0.45, 0.7);
      return [
        [0, 0],
        [1, 0],
        [left + top, h],
        [left, h],
      ];
    }
    case "kite": {
      const w = between(rng, 0.4, 0.6);
      return [
        [0, -between(rng, 0.3, 0.45)],
        [w, 0],
        [0, between(rng, 0.8, 1.1)],
        [-w, 0],
      ];
    }
    case "quadrilateral": {
      // Four points around a circle at uneven angles and distances.
      const turns = [0, 1, 2, 3].map((i) => (i * 90 + between(rng, -25, 25)) * DEG);
      return turns.map((t) => {
        const r = between(rng, 0.6, 1);
        return [r * Math.cos(t), r * Math.sin(t)];
      });
    }
  }
}

/** Reject shapes whose look could mislead: near-right angles, near-parallel or near-equal sides. */
function looksLike(shape: QuadShape, points: Point[]): boolean {
  if (!isConvex(points)) return false;
  const angles = interiorAngles(points);
  const rightAngles = shape === "square" || shape === "rectangle";
  if (!rightAngles && angles.some((a) => Math.abs(a - 90) < NOT_RIGHT)) return false;
  if (shape === "quadrilateral" || shape === "kite") {
    if (angleBetweenSides(points, 0, 2) < 12 || angleBetweenSides(points, 1, 3) < 12) return false;
  }
  if (shape === "trapezoid" && angleBetweenSides(points, 1, 3) < 15) return false;
  const lengths = sideLengths(points);
  if (shape === "quadrilateral" || shape === "trapezoid" || shape === "parallelogram") {
    // Unequal sides should look unequal (a trapezoid's legs may match: that's fine either way).
    const pairs =
      shape === "trapezoid"
        ? [[0, 2]]
        : [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
            [0, 2],
            [1, 3],
          ];
    const differ = (i: number, j: number) =>
      Math.abs(lengths[i] - lengths[j]) / Math.max(lengths[i], lengths[j]) > 0.12;
    if (
      !pairs.every(([i, j]) =>
        shape === "parallelogram" ? i % 2 === j % 2 || differ(i, j) : differ(i, j),
      )
    ) {
      return false;
    }
  }
  return true;
}

function quadrilateralProblem(shape: QuadShape, rng: () => number): QuadrilateralProblem {
  let points: Point[];
  do points = quadPoints(shape, rng);
  while (!looksLike(shape, points));
  // Half upright, half turned, so a tilted square is still recognised as a square.
  const turned = rng() < 0.5 ? rotate(points, randomTurn(rng)) : points;
  return { kind: "quadrilateral", shape, points: turned };
}

const regular = (n: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [Math.cos(t), Math.sin(t)];
  });

/** Shapes for the symmetry questions, drawn upright, with their number of lines of symmetry. */
export const SYMMETRY_SHAPES: { name: string; lines: number; points: Point[] }[] = [
  { name: "equilateral triangle", lines: 3, points: regular(3) },
  {
    name: "isosceles triangle",
    lines: 1,
    points: [
      [0, 0],
      [0.7, 1.2],
      [-0.7, 1.2],
    ],
  },
  {
    name: "right triangle",
    lines: 0,
    points: [
      [0, 0],
      [0, 1.2],
      [1.6, 1.2],
    ],
  },
  {
    name: "square",
    lines: 4,
    points: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  },
  {
    name: "rectangle",
    lines: 2,
    points: [
      [0, 0],
      [1.4, 0],
      [1.4, 0.75],
      [0, 0.75],
    ],
  },
  {
    name: "rhombus",
    lines: 2,
    points: [
      [0, -0.9],
      [0.55, 0],
      [0, 0.9],
      [-0.55, 0],
    ],
  },
  {
    name: "parallelogram",
    lines: 0,
    points: [
      [0, 0],
      [1, 0],
      [1.4, 0.7],
      [0.4, 0.7],
    ],
  },
  {
    name: "isosceles trapezoid",
    lines: 1,
    points: [
      [0.3, 0],
      [1.1, 0],
      [1.4, 0.75],
      [0, 0.75],
    ],
  },
  {
    name: "kite",
    lines: 1,
    points: [
      [0, -0.4],
      [0.5, 0],
      [0, 1],
      [-0.5, 0],
    ],
  },
  { name: "regular pentagon", lines: 5, points: regular(5) },
  { name: "regular hexagon", lines: 6, points: regular(6) },
  { name: "regular octagon", lines: 8, points: rotate(regular(8), Math.PI / 8) },
  {
    name: "house",
    lines: 1,
    points: [
      [0, 0],
      [0.6, 0.5],
      [0.6, 1.2],
      [-0.6, 1.2],
      [-0.6, 0.5],
    ],
  },
  {
    name: "arrow",
    lines: 1,
    points: [
      [0, 0],
      [0.7, 0.6],
      [0.3, 0.6],
      [0.3, 1.3],
      [-0.3, 1.3],
      [-0.3, 0.6],
      [-0.7, 0.6],
    ],
  },
  {
    name: "plus sign",
    lines: 4,
    points: [
      [-0.3, -1],
      [0.3, -1],
      [0.3, -0.3],
      [1, -0.3],
      [1, 0.3],
      [0.3, 0.3],
      [0.3, 1],
      [-0.3, 1],
      [-0.3, 0.3],
      [-1, 0.3],
      [-1, -0.3],
      [-0.3, -0.3],
    ],
  },
];

function problemKey(p: ShapeDraw): string {
  switch (p.kind) {
    case "triangle":
      // Two triangles of the same type look alike enough; allow each type twice via its angles.
      return `t ${p.sides} ${p.angles} ${interiorAngles(p.points).map(Math.round).sort().join(",")}`;
    case "quadrilateral":
      return `q ${p.shape} ${p.points
        .flat()
        .map((n) => n.toFixed(2))
        .join(",")}`;
    case "symmetry":
      return `s ${p.name}`;
  }
}

export function generateShapeProblems(
  mode: ShapeMode,
  count: number,
  rng: () => number,
): ShapeProblem[] {
  const nextKind = dealer(["triangles", "quadrilaterals", "symmetry"] as const, rng);
  // Decks, so a sheet shows every type before repeating one.
  const nextTriangle = dealer(TRIANGLE_TYPES, rng);
  const nextQuad = dealer(QUAD_SHAPES, rng);
  const nextSymmetry = dealer(SYMMETRY_SHAPES, rng);
  return uniqueProblems(
    count,
    () => {
      const kind = mode === "mix" ? nextKind() : mode;
      if (kind === "triangles") return triangleProblem(nextTriangle(), rng);
      if (kind === "quadrilaterals") return quadrilateralProblem(nextQuad(), rng);
      return { kind: "symmetry" as const, ...nextSymmetry() };
    },
    problemKey,
  );
}
