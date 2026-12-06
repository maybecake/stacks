import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  equalSideGroups,
  interiorAngles,
  isConvex,
  isRightAngle,
  parallelSideGroups,
  sideLengths,
  symmetryLineCount,
} from "./geometry";
import { SYMMETRY_SHAPES, generateShapeProblems, type QuadShape } from "./shapes";
import { SHAPES_CODEC } from "./shapesCode";

describe("geometry", () => {
  it("counts lines of symmetry for every symmetry shape", () => {
    for (const shape of SYMMETRY_SHAPES) {
      expect([shape.name, symmetryLineCount(shape.points)]).toEqual([shape.name, shape.lines]);
    }
  });

  it("marks equal and parallel sides", () => {
    const square = SYMMETRY_SHAPES.find((s) => s.name === "square")!.points;
    expect(equalSideGroups(square)).toEqual([1, 1, 1, 1]);
    expect(parallelSideGroups(square)).toEqual([1, 2, 1, 2]);
    const kite = SYMMETRY_SHAPES.find((s) => s.name === "kite")!.points;
    expect(equalSideGroups(kite)).toEqual([1, 2, 2, 1]);
    expect(parallelSideGroups(kite)).toEqual([0, 0, 0, 0]);
  });
});

describe("generateShapeProblems", () => {
  const problems = generateShapeProblems("mix", 300, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateShapeProblems("mix", 12, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("draws triangles that match their sides and angles", () => {
    const triangles = problems.flatMap((p) => (p.kind === "triangle" ? [p] : []));
    expect(new Set(triangles.map((t) => `${t.sides} ${t.angles}`)).size).toBe(7);
    for (const t of triangles) {
      const angles = interiorAngles(t.points);
      expect(angles.reduce((a, b) => a + b)).toBeCloseTo(180, 6);
      const equalSides = equalSideGroups(t.points).filter((g) => g > 0).length;
      expect(equalSides).toBe({ equilateral: 3, isosceles: 2, scalene: 0 }[t.sides]);
      const largest = Math.max(...angles);
      if (t.angles === "right") expect(angles.some(isRightAngle)).toBe(true);
      // Clearly acute or obtuse, never close enough to 90° to be mistaken for a right angle.
      if (t.angles === "acute") expect(largest).toBeLessThanOrEqual(78 + 1e-9);
      if (t.angles === "obtuse") expect(largest).toBeGreaterThanOrEqual(102 - 1e-9);
      expect(Math.min(...angles)).toBeGreaterThanOrEqual(18 - 1e-9);
    }
  });

  it("draws quadrilaterals whose marks match their names", () => {
    const quads = problems.flatMap((p) => (p.kind === "quadrilateral" ? [p] : []));
    expect(new Set(quads.map((q) => q.shape)).size).toBe(7);
    const expected: Record<QuadShape, { parallel: number; right: number; equal: string }> = {
      square: { parallel: 2, right: 4, equal: "1111" },
      rectangle: { parallel: 2, right: 4, equal: "1212" },
      rhombus: { parallel: 2, right: 0, equal: "1111" },
      parallelogram: { parallel: 2, right: 0, equal: "1212" },
      trapezoid: { parallel: 1, right: 0, equal: "" },
      kite: { parallel: 0, right: 0, equal: "1221" },
      quadrilateral: { parallel: 0, right: 0, equal: "0000" },
    };
    for (const q of quads) {
      expect(isConvex(q.points)).toBe(true);
      const want = expected[q.shape];
      expect(new Set(parallelSideGroups(q.points).filter((g) => g > 0)).size).toBe(want.parallel);
      expect(interiorAngles(q.points).filter(isRightAngle)).toHaveLength(want.right);
      // Trapezoid legs may happen to match, so only the other shapes' equal sides are fixed.
      if (want.equal) expect(equalSideGroups(q.points).join("")).toBe(want.equal);
      expect(Math.min(...sideLengths(q.points))).toBeGreaterThan(0.2);
    }
  });

  it("deals every symmetry shape before repeating one", () => {
    const symmetry = generateShapeProblems("symmetry", SYMMETRY_SHAPES.length, mulberry32(9));
    expect(new Set(symmetry.map((p) => (p.kind === "symmetry" ? p.name : "")))).toHaveProperty(
      "size",
      SYMMETRY_SHAPES.length,
    );
  });
});

describe("shapes sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = {
      mode: "quadrilaterals",
      layoutId: "3x5",
      showNumbers: false,
      seed: 1,
    } as const;
    expect(SHAPES_CODEC.encode(settings)).toBe("CSQ-35U-000001");
    expect(SHAPES_CODEC.decode("CSQ-35U-000001")).toEqual(settings);
    expect(SHAPES_CODEC.encode({ ...SHAPES_CODEC.defaults, seed: 482913 })).toBe("CSX-34-482913");
  });
});
