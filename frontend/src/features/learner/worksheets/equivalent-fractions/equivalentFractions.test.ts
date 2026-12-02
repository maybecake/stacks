import { describe, expect, it } from "vitest";
import { gcd } from "../fractions/fractions";
import { mulberry32 } from "../random";
import { compareFractions, generateEquivalenceProblems } from "./equivalentFractions";
import { EQUIVALENCE_CODEC } from "./equivalentFractionsCode";

const value = (f: { num: number; den: number }) => f.num / f.den;

describe("generateEquivalenceProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateEquivalenceProblems("mix", 15, mulberry32(seed));
    expect(make(123456)).toEqual(make(123456));
    expect(make(123456)).not.toEqual(make(654321));
  });

  it("makes equal fractions with a blank on the right", () => {
    for (const p of generateEquivalenceProblems("missing", 200, mulberry32(1))) {
      if (p.kind !== "missing") throw new Error("wrong kind");
      expect(value(p.left)).toBeCloseTo(value(p.right), 10);
      expect(p.left.den).not.toBe(p.right.den);
      expect(Math.max(p.left.den, p.right.den)).toBeLessThanOrEqual(12);
    }
  });

  it("makes simplify problems whose answer is in simplest form", () => {
    for (const p of generateEquivalenceProblems("simplify", 200, mulberry32(2))) {
      if (p.kind !== "simplify") throw new Error("wrong kind");
      expect(gcd(p.answer.num, p.answer.den)).toBe(1);
      expect(gcd(p.fraction.num, p.fraction.den)).toBeGreaterThan(1);
      expect(value(p.fraction)).toBeCloseTo(value(p.answer), 10);
      expect(p.fraction.den).toBeLessThanOrEqual(24);
    }
  });

  it("makes comparisons with correct answers, never the same fraction twice", () => {
    const problems = generateEquivalenceProblems("compare", 300, mulberry32(3));
    const answers = new Set<string>();
    for (const p of problems) {
      if (p.kind !== "compare") throw new Error("wrong kind");
      expect(`${p.left.num}/${p.left.den}`).not.toBe(`${p.right.num}/${p.right.den}`);
      expect(p.answer).toBe(compareFractions(p.left, p.right));
      answers.add(p.answer);
      expect(Math.max(p.left.den, p.right.den)).toBeLessThanOrEqual(12);
    }
    expect(answers).toEqual(new Set(["<", ">", "="]));
  });

  it("mixes all three kinds", () => {
    const kinds = generateEquivalenceProblems("mix", 15, mulberry32(4)).map((p) => p.kind);
    expect(new Set(kinds)).toEqual(new Set(["missing", "simplify", "compare"]));
  });
});

describe("equivalent fractions sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      mode: "compare",
      layoutId: "4x6",
      pies: false,
      showNumbers: true,
      seed: 9,
    } as const;
    expect(EQUIVALENCE_CODEC.encode(settings)).toBe("FEC-46-000009");
    expect(EQUIVALENCE_CODEC.decode("FEC-46-000009")).toEqual(settings);
  });
});
