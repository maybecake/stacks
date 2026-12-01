import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  LEVEL_OPTIONS,
  generateMultiplicationProblems,
  levelDigits,
  placeValueParts,
} from "./multiplication";
import { MULTIPLICATION_CODEC } from "./multiplicationCode";

describe("generateMultiplicationProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateMultiplicationProblems("2x2", 12, mulberry32(seed));
    expect(make(123456)).toEqual(make(123456));
    expect(make(123456)).not.toEqual(make(654321));
  });

  it.each(LEVEL_OPTIONS.map((o) => o.id))("makes %s problems with the right digits", (level) => {
    const [digitsA, digitsB] = levelDigits(level);
    const problems = generateMultiplicationProblems(level, 100, mulberry32(482913));
    for (const p of problems) {
      expect(String(p.a)).toHaveLength(digitsA);
      expect(String(p.b)).toHaveLength(digitsB);
      expect(p.b % 10).not.toBe(0);
      expect(p.b).toBeGreaterThan(1);
      expect(p.product).toBe(p.a * p.b);
    }
  });

  it("does not repeat problems on a sheet", () => {
    const problems = generateMultiplicationProblems("2x1", 20, mulberry32(1));
    expect(new Set(problems.map((p) => `${p.a}×${p.b}`)).size).toBe(20);
  });
});

describe("placeValueParts", () => {
  it("splits into expanded form without zeros", () => {
    expect(placeValueParts(347)).toEqual([300, 40, 7]);
    expect(placeValueParts(307)).toEqual([300, 7]);
    expect(placeValueParts(6)).toEqual([6]);
  });
});

describe("multiplication sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      level: "3x2",
      layoutId: "4x4",
      areaModels: false,
      showNumbers: false,
      seed: 7,
    } as const;
    expect(MULTIPLICATION_CODEC.encode(settings)).toBe("MU32-44U-000007");
    expect(MULTIPLICATION_CODEC.decode("MU32-44U-000007")).toEqual(settings);
    expect(MULTIPLICATION_CODEC.encode({ ...MULTIPLICATION_CODEC.defaults, seed: 482913 })).toBe(
      "MU21-34A-482913",
    );
  });
});
