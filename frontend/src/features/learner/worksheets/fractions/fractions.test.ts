import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  UNLIKE_DENOMINATOR_PAIRS,
  gcd,
  generateFractionProblems,
  lcm,
  toImproperNumerator,
  type FractionKind,
  type FractionOptions,
} from "./fractions";
import { decodeFractions, encodeFractions, DEFAULT_FRACTION_SETTINGS } from "./fractionsCode";

const value = (f: { whole: number; num: number; den: number }) => toImproperNumerator(f) / f.den;

function generate(options: Partial<FractionOptions>, count = 200, seed = 482913) {
  return generateFractionProblems(
    { operation: "both", kind: "all", denominators: "both", ...options },
    count,
    mulberry32(seed),
  );
}

describe("generateFractionProblems", () => {
  it("is deterministic for a seed", () => {
    expect(generate({}, 20, 123456)).toEqual(generate({}, 20, 123456));
    expect(generate({}, 20, 123456)).not.toEqual(generate({}, 20, 654321));
  });

  it("computes correct answers in lowest terms", () => {
    for (const p of generate({})) {
      const expected = p.op === "+" ? value(p.a) + value(p.b) : value(p.a) - value(p.b);
      expect(p.answer.num / p.answer.den).toBeCloseTo(expected, 10);
    }
  });

  it("never produces a zero or negative subtraction answer", () => {
    for (const p of generate({ operation: "subtract" })) expect(p.answer.num).toBeGreaterThan(0);
  });

  it.each<[FractionKind, (f: { whole: number; num: number; den: number }) => boolean]>([
    ["proper", (f) => f.whole === 0 && f.num < f.den],
    ["improper", (f) => f.whole === 0 && f.num > f.den && f.num % f.den !== 0],
    ["mixed", (f) => f.whole >= 1 && f.num > 0 && f.num < f.den],
  ])("only makes %s fractions, all below 3", (kind, check) => {
    for (const p of generate({ kind })) {
      expect(check(p.a) && check(p.b)).toBe(true);
      expect(value(p.a)).toBeLessThan(3);
      expect(value(p.b)).toBeLessThan(3);
    }
  });

  it("writes problem fractions in lowest terms", () => {
    const reduced = (f: { num: number; den: number }) => gcd(f.num, f.den) === 1;
    for (const p of generate({})) expect(reduced(p.a) && reduced(p.b)).toBe(true);
  });

  it("respects same / different denominators", () => {
    for (const p of generate({ denominators: "same" })) expect(p.a.den).toBe(p.b.den);
    for (const p of generate({ denominators: "different" })) {
      expect(p.a.den).not.toBe(p.b.den);
      expect(lcm(p.a.den, p.b.den)).toBeLessThanOrEqual(24);
    }
    expect(UNLIKE_DENOMINATOR_PAIRS.length).toBeGreaterThan(10);
  });

  it("does not repeat problems on a sheet", () => {
    const problems = generate({ operation: "add", kind: "proper", denominators: "same" }, 20);
    const keys = problems.map((p) => JSON.stringify([p.a, p.op, p.b]));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("fractions sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      operation: "subtract",
      kind: "mixed",
      denominators: "different",
      layoutId: "3x5",
      pies: false,
      showNumbers: false,
      seed: 4321,
    } as const;
    const code = encodeFractions(settings);
    expect(code).toBe("FSMD-35U-004321");
    expect(decodeFractions(code)).toEqual(settings);
    expect(encodeFractions({ ...DEFAULT_FRACTION_SETTINGS, seed: 482913 })).toBe("FAPS-24P-482913");
  });

  it("accepts lowercase and whitespace, rejects bad codes", () => {
    expect(decodeFractions("  fxxx-25p-111111 ")?.kind).toBe("all");
    expect(decodeFractions("FAPS-99P-482913")).toBeNull();
    expect(decodeFractions("FQPS-24P-482913")).toBeNull();
    expect(decodeFractions("A20-25H-482913")).toBeNull();
  });
});
