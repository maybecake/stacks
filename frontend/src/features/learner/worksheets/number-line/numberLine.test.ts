import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { generateNumberLineProblems } from "./numberLine";
import { NUMBER_LINE_CODEC } from "./numberLineCode";

describe("generateNumberLineProblems", () => {
  const problems = generateNumberLineProblems("mix", 0, 300, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateNumberLineProblems("mix", 0, 10, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("mixes all three kinds and all three lengths of line", () => {
    expect(new Set(problems.map((p) => p.kind))).toEqual(new Set(["identify", "place", "missing"]));
    expect(new Set(problems.map((p) => p.wholes))).toEqual(new Set([1, 2, 3]));
  });

  it("keeps at most 12 steps per line and never asks about a whole number", () => {
    for (const p of problems) {
      expect(p.den * p.wholes).toBeLessThanOrEqual(12);
      const ticks = p.kind === "missing" ? p.blanks : [p.at];
      for (const t of ticks) {
        expect(t).toBeGreaterThan(0);
        expect(t).toBeLessThan(p.den * p.wholes);
        expect(t % p.den).not.toBe(0);
      }
    }
  });

  it("spaces out the missing labels", () => {
    for (const p of problems) {
      if (p.kind !== "missing") continue;
      expect(p.blanks.length).toBeGreaterThan(0);
      p.blanks.slice(1).forEach((b, i) => expect(b - p.blanks[i]).toBeGreaterThan(1));
    }
  });

  it("respects a fixed range", () => {
    const short = generateNumberLineProblems("identify", 1, 20, mulberry32(7));
    expect(short.every((p) => p.wholes === 1 && p.kind === "identify")).toBe(true);
  });
});

describe("number line sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = {
      mode: "place",
      range: 2,
      layoutId: "2x6",
      showNumbers: false,
      seed: 1,
    } as const;
    expect(NUMBER_LINE_CODEC.encode(settings)).toBe("NLP2-26U-000001");
    expect(NUMBER_LINE_CODEC.decode("NLP2-26U-000001")).toEqual(settings);
    expect(NUMBER_LINE_CODEC.encode({ ...NUMBER_LINE_CODEC.defaults, seed: 482913 })).toBe(
      "NLXX-25-482913",
    );
  });
});
