import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { generateFractionDivisionProblems, quotient, storyText } from "./fractionDivision";
import { FRACTION_DIVISION_CODEC } from "./fractionDivisionCode";

describe("generateFractionDivisionProblems", () => {
  const problems = generateFractionDivisionProblems("mix", 300, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateFractionDivisionProblems("mix", 10, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("mixes both directions and word problems", () => {
    const equations = problems.filter((p) => p.story === null);
    expect(new Set(equations.map((p) => p.wholeFirst))).toEqual(new Set([true, false]));
    const words = problems.filter((p) => p.story !== null);
    expect(new Set(words.map((p) => p.wholeFirst))).toEqual(new Set([true, false]));
  });

  it("divides correctly", () => {
    for (const p of problems) {
      const { num, den } = quotient(p);
      const dividend = p.wholeFirst ? p.whole : 1 / p.den;
      const divisor = p.wholeFirst ? 1 / p.den : p.whole;
      expect(num / den).toBeCloseTo(dividend / divisor, 9);
    }
  });

  it("keeps sizes small enough to draw", () => {
    for (const p of problems) {
      expect(p.whole).toBeGreaterThanOrEqual(2);
      expect(p.den).toBeGreaterThanOrEqual(2);
      expect(p.whole * p.den).toBeLessThanOrEqual(30);
    }
  });

  it("puts the numbers into the story", () => {
    for (const p of problems.filter((q) => q.story !== null)) {
      const text = storyText(p);
      expect(text).toContain(`1/${p.den}`);
      expect(text).toContain(String(p.whole));
    }
    expect(generateFractionDivisionProblems("whole", 5, mulberry32(3)).map(storyText)).toEqual(
      Array(5).fill(""),
    );
  });
});

describe("fraction division sheet code", () => {
  it("round-trips settings and defaults to mix with models", () => {
    const settings = {
      mode: "word",
      layoutId: "3x6",
      models: false,
      showNumbers: false,
      seed: 1,
    } as const;
    expect(FRACTION_DIVISION_CODEC.encode(settings)).toBe("DUP-36U-000001");
    expect(FRACTION_DIVISION_CODEC.decode("DUP-36U-000001")).toEqual(settings);
    expect(
      FRACTION_DIVISION_CODEC.encode({ ...FRACTION_DIVISION_CODEC.defaults, seed: 482913 }),
    ).toBe("DUX-25M-482913");
  });
});
