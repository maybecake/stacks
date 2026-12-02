import { describe, expect, it } from "vitest";
import { gcd, toImproperNumerator, type Fraction } from "../fractions/fractions";
import { mulberry32 } from "../random";
import {
  generateFractionProductProblems,
  isWholeNumber,
  multiplyFractions,
  wholeNumber,
} from "./fractionMultiplication";
import { FRACTION_PRODUCT_CODEC } from "./fractionMultiplicationCode";

const value = (f: Fraction) => toImproperNumerator(f) / f.den;
const isProper = (f: Fraction) => f.whole === 0 && f.num > 0 && f.num < f.den;
const isMixed = (f: Fraction) => f.whole > 0 && f.num > 0;

describe("multiplyFractions", () => {
  it("multiplies and reduces", () => {
    expect(multiplyFractions(wholeNumber(3), { whole: 0, num: 2, den: 6 })).toEqual({
      num: 1,
      den: 1,
    });
    expect(multiplyFractions({ whole: 1, num: 1, den: 2 }, { whole: 0, num: 2, den: 3 })).toEqual({
      num: 1,
      den: 1,
    });
    expect(multiplyFractions({ whole: 0, num: 2, den: 3 }, { whole: 0, num: 3, den: 4 })).toEqual({
      num: 1,
      den: 2,
    });
  });
});

describe("generateFractionProductProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateFractionProductProblems("all", 12, mulberry32(seed));
    expect(make(123456)).toEqual(make(123456));
    expect(make(123456)).not.toEqual(make(654321));
  });

  it("computes answers in lowest terms", () => {
    for (const p of generateFractionProductProblems("all", 200, mulberry32(1))) {
      expect(p.answer.num / p.answer.den).toBeCloseTo(value(p.a) * value(p.b), 10);
      expect(gcd(p.answer.num, p.answer.den)).toBe(1);
    }
  });

  it("makes whole × fraction, fraction × fraction and mixed problems", () => {
    for (const p of generateFractionProductProblems("whole", 100, mulberry32(2))) {
      const [w, f] = isWholeNumber(p.a) ? [p.a, p.b] : [p.b, p.a];
      expect(isWholeNumber(w) && isProper(f)).toBe(true);
    }
    for (const p of generateFractionProductProblems("fraction", 100, mulberry32(3))) {
      expect(isProper(p.a) && isProper(p.b)).toBe(true);
      expect(Math.max(p.a.den, p.b.den)).toBeLessThanOrEqual(8);
    }
    for (const p of generateFractionProductProblems("mixed", 100, mulberry32(4))) {
      expect(isMixed(p.a) || isMixed(p.b)).toBe(true);
    }
  });
});

describe("multiplying fractions sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      kind: "mixed",
      layoutId: "3x5",
      models: false,
      showNumbers: false,
      seed: 1,
    } as const;
    expect(FRACTION_PRODUCT_CODEC.encode(settings)).toBe("FMM-35U-000001");
    expect(FRACTION_PRODUCT_CODEC.decode("FMM-35U-000001")).toEqual(settings);
  });
});
