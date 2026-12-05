import { describe, expect, it } from "vitest";
import { gcd } from "../fractions/fractions";
import { mulberry32 } from "../random";
import {
  formatPlaced,
  generateDecimalConceptProblems,
  thousandths,
  type PlacedDecimal,
} from "./decimalConcepts";
import { DECIMAL_CONCEPTS_CODEC } from "./decimalConceptsCode";

const value = (d: PlacedDecimal) => d.units / 10 ** d.places;

describe("formatPlaced", () => {
  it("prints exact places", () => {
    expect(formatPlaced({ units: 45, places: 2 })).toBe("0.45");
    expect(formatPlaced({ units: 405, places: 3 })).toBe("0.405");
    expect(formatPlaced({ units: 230, places: 2 })).toBe("2.30");
    expect(formatPlaced({ units: 7, places: 0 })).toBe("7");
    expect(thousandths({ units: 5, places: 1 })).toBe(500);
  });
});

describe("generateDecimalConceptProblems", () => {
  const problems = generateDecimalConceptProblems("mix", 400, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateDecimalConceptProblems("mix", 12, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("compares correctly, including equal values and the 0.5 vs 0.45 trap", () => {
    const compares = problems.flatMap((p) => (p.kind === "compare" ? [p] : []));
    for (const p of compares) {
      const diff = value(p.a) - value(p.b);
      expect(p.answer).toBe(Math.abs(diff) < 1e-9 ? "=" : diff < 0 ? "<" : ">");
    }
    expect(new Set(compares.map((p) => p.answer))).toEqual(new Set(["<", ">", "="]));
    expect(compares.some((p) => p.a.places !== p.b.places && p.answer !== "=")).toBe(true);
  });

  it("rounds half up to the right place", () => {
    for (const p of problems) {
      if (p.kind !== "round") continue;
      expect(p.to).toBeLessThan(p.n.places);
      // Whole-number arithmetic: in floating point 16.705 × 100 is 1670.4999…
      const step = 10 ** (p.n.places - p.to);
      const rest = p.n.units % step;
      expect(p.answer.units).toBe((p.n.units - rest) / step + (2 * rest >= step ? 1 : 0));
    }
  });

  it("converts fractions and decimals both ways", () => {
    for (const p of problems) {
      if (p.kind !== "convert") continue;
      const { whole, num, den } = p.fraction;
      expect(gcd(num, den)).toBe(1);
      expect(value(p.decimal)).toBeCloseTo(whole + num / den, 9);
      expect(p.decimal.places).toBeLessThanOrEqual(2);
      if (p.toFraction) expect(whole).toBe(0);
    }
  });

  it("orders four different decimals", () => {
    for (const p of problems) {
      if (p.kind !== "order") continue;
      expect(new Set(p.numbers.map(thousandths)).size).toBe(4);
      const sorted = p.answer.map(value);
      expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
    }
  });
});

describe("decimal concepts sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = { mode: "order", layoutId: "3x6", showNumbers: false, seed: 1 } as const;
    expect(DECIMAL_CONCEPTS_CODEC.encode(settings)).toBe("DCO-36U-000001");
    expect(DECIMAL_CONCEPTS_CODEC.decode("DCO-36U-000001")).toEqual(settings);
    expect(DECIMAL_CONCEPTS_CODEC.defaults.mode).toBe("mix");
  });
});
