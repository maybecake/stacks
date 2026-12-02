import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  GRID_SIZE,
  POINTS_PER_GRID,
  generateCoordinateProblems,
  randomPoints,
} from "./coordinates";
import { COORDINATES_CODEC } from "./coordinatesCode";

describe("randomPoints", () => {
  it("spreads lettered points across the grid", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const points = randomPoints(POINTS_PER_GRID, mulberry32(seed));
      expect(points.map((p) => p.label).join("")).toBe("ABCDE");
      for (const [i, p] of points.entries()) {
        expect(p.x >= 0 && p.x <= GRID_SIZE && p.y >= 0 && p.y <= GRID_SIZE).toBe(true);
        expect(p.x === 0 && p.y === 0).toBe(false);
        for (const q of points.slice(i + 1)) {
          expect(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y))).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });
});

describe("generateCoordinateProblems", () => {
  it("is deterministic and evenly mixed in mix mode", () => {
    const make = (seed: number) => generateCoordinateProblems("mix", 4, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
    const kinds = make(1).map((p) => p.kind);
    expect(kinds.filter((k) => k === "read")).toHaveLength(2);
  });
});

describe("coordinates sheet code", () => {
  it("round-trips settings", () => {
    const settings = { mode: "plot", layoutId: "1x2", showNumbers: false, seed: 5 } as const;
    expect(COORDINATES_CODEC.encode(settings)).toBe("COP-12U-000005");
    expect(COORDINATES_CODEC.decode("COP-12U-000005")).toEqual(settings);
  });
});
