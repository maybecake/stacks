import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { CUBE_MAX_SIZE, generatePrismProblems } from "./volume";
import { VOLUME_CODEC } from "./volumeCode";

describe("generatePrismProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generatePrismProblems("mix", 8, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("keeps cube drawings small enough to count", () => {
    for (const p of generatePrismProblems("cubes", 100, mulberry32(2))) {
      expect(p.cubes).toBe(true);
      expect(p.length).toBeLessThanOrEqual(CUBE_MAX_SIZE[0]);
      expect(p.width).toBeLessThanOrEqual(CUBE_MAX_SIZE[1]);
      expect(p.height).toBeLessThanOrEqual(CUBE_MAX_SIZE[2]);
      expect(p.volume).toBe(p.length * p.width * p.height);
    }
  });

  it("mixes cube and labeled problems", () => {
    const problems = generatePrismProblems("mix", 12, mulberry32(3));
    expect(new Set(problems.map((p) => p.cubes))).toEqual(new Set([true, false]));
  });
});

describe("volume sheet code", () => {
  it("round-trips settings", () => {
    const settings = { style: "labeled", layoutId: "3x4", showNumbers: true, seed: 12 } as const;
    expect(VOLUME_CODEC.encode(settings)).toBe("VOL-34-000012");
    expect(VOLUME_CODEC.decode("VOL-34-000012")).toEqual(settings);
  });
});
