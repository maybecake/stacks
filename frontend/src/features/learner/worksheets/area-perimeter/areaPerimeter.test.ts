import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { generateShapeProblems, perimeterOf, shapePoints, signedArea } from "./areaPerimeter";
import { SHAPE_CODEC } from "./areaPerimeterCode";

describe("shapePoints", () => {
  it("draws rectangles and notched L-shapes clockwise", () => {
    const rect = shapePoints(5, 3, null);
    expect(signedArea(rect)).toBe(15);
    expect(perimeterOf(rect)).toBe(16);
    for (const flipX of [false, true]) {
      for (const flipY of [false, true]) {
        const l = shapePoints(6, 4, { w: 2, h: 1, flipX, flipY });
        expect(l).toHaveLength(6);
        expect(signedArea(l)).toBe(24 - 2);
        // An L-shape has the same perimeter as its bounding rectangle.
        expect(perimeterOf(l)).toBe(20);
      }
    }
  });
});

describe("generateShapeProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) =>
      generateShapeProblems({ shape: "mix", style: "labeled" }, 8, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("keeps grid shapes small and every side at least 1 long", () => {
    const problems = generateShapeProblems({ shape: "l-shape", style: "grid" }, 100, mulberry32(3));
    for (const p of problems) {
      expect(p.points).toHaveLength(6);
      expect(Math.max(...p.points.map(([x]) => x))).toBeLessThanOrEqual(8);
      expect(Math.max(...p.points.map(([, y]) => y))).toBeLessThanOrEqual(6);
      expect(p.unit).toBe("units");
      p.points.forEach(([x1, y1], i) => {
        const [x2, y2] = p.points[(i + 1) % p.points.length];
        expect(Math.abs(x2 - x1) + Math.abs(y2 - y1)).toBeGreaterThanOrEqual(1);
      });
      expect(p.area).toBeGreaterThan(0);
    }
  });
});

describe("area & perimeter sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      question: "both",
      shape: "mix",
      style: "labeled",
      layoutId: "3x4",
      showNumbers: false,
      seed: 5,
    } as const;
    expect(SHAPE_CODEC.encode(settings)).toBe("APBXL-34U-000005");
    expect(SHAPE_CODEC.decode("APBXL-34U-000005")).toEqual(settings);
  });
});
