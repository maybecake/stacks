import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  alignDecimals,
  formatDecimal,
  generateDecimalProblems,
  type Decimal,
  type DecimalOptions,
} from "./decimals";
import { DECIMALS_CODEC } from "./decimalsCode";

const value = (d: Decimal) => d.units / 10 ** d.places;

function generate(options: Partial<DecimalOptions>, count = 200, seed = 482913) {
  return generateDecimalProblems(
    { operation: "both", places: "mixed", size: "tens", ...options },
    count,
    mulberry32(seed),
  );
}

describe("formatDecimal / alignDecimals", () => {
  it("prints exact places and lines up decimal points", () => {
    expect(formatDecimal({ units: 437, places: 2 })).toBe("4.37");
    expect(formatDecimal({ units: 5, places: 2 })).toBe("0.05");
    expect(formatDecimal({ units: 123, places: 1 })).toBe("12.3");
    const a = { units: 45, places: 1 } as const;
    const b = { units: 1237, places: 2 } as const;
    expect(alignDecimals([a, b], false)).toEqual(["4.5 ", "12.37"]);
    expect(alignDecimals([a, b], true)).toEqual(["4.50", "12.37"]);
  });
});

describe("generateDecimalProblems", () => {
  it("is deterministic for a seed", () => {
    expect(generate({}, 20, 1)).toEqual(generate({}, 20, 1));
    expect(generate({}, 20, 1)).not.toEqual(generate({}, 20, 2));
  });

  it("computes exact answers, never negative", () => {
    for (const p of generate({})) {
      const expected = p.op === "+" ? value(p.a) + value(p.b) : value(p.a) - value(p.b);
      expect(value(p.answer)).toBeCloseTo(expected, 10);
      expect(p.answer.units).toBeGreaterThan(0);
    }
  });

  it("respects places and size", () => {
    for (const p of generate({ places: "tenths", size: "ones" })) {
      expect([p.a.places, p.b.places]).toEqual([1, 1]);
      expect(Math.max(value(p.a), value(p.b))).toBeLessThan(10);
    }
    for (const p of generate({ places: "hundredths" })) {
      expect([p.a.places, p.b.places]).toEqual([2, 2]);
      expect(p.a.units % 10 && p.b.units % 10).not.toBe(0);
    }
    const mixed = generate({ places: "mixed" }).filter((p) => p.a.places !== p.b.places);
    expect(mixed.length).toBeGreaterThan(100);
  });
});

describe("decimals sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      operation: "both",
      places: "mixed",
      size: "tens",
      layoutId: "3x5",
      zeros: true,
      showNumbers: true,
      seed: 3,
    } as const;
    expect(DECIMALS_CODEC.encode(settings)).toBe("DEXM2-35Z-000003");
    expect(DECIMALS_CODEC.decode("DEXM2-35Z-000003")).toEqual(settings);
  });
});
