import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  generateColumnProblems,
  needsRegrouping,
  type ColumnOptions,
  type DigitCount,
} from "./multiDigit";
import { COLUMN_CODEC } from "./multiDigitCode";

function generate(options: Partial<ColumnOptions>, count = 200, seed = 482913) {
  return generateColumnProblems(
    { operation: "both", digits: 3, regrouping: "any", ...options },
    count,
    mulberry32(seed),
  );
}

describe("needsRegrouping", () => {
  it("spots carrying and borrowing", () => {
    expect(needsRegrouping(456, "+", 278)).toBe(true);
    expect(needsRegrouping(421, "+", 356)).toBe(false);
    expect(needsRegrouping(702, "−", 345)).toBe(true);
    expect(needsRegrouping(785, "−", 342)).toBe(false);
    expect(needsRegrouping(4725, "−", 15)).toBe(false);
  });
});

describe("generateColumnProblems", () => {
  it("is deterministic for a seed", () => {
    expect(generate({}, 20, 1)).toEqual(generate({}, 20, 1));
    expect(generate({}, 20, 1)).not.toEqual(generate({}, 20, 2));
  });

  it.each<DigitCount>([2, 3, 4, 5])("makes correct %i-digit problems", (digits) => {
    for (const p of generate({ digits })) {
      expect(String(p.a)).toHaveLength(digits);
      expect(String(p.b).length).toBeGreaterThanOrEqual(digits - 1);
      expect(String(p.b).length).toBeLessThanOrEqual(digits);
      expect(p.answer).toBe(p.op === "+" ? p.a + p.b : p.a - p.b);
      expect(p.answer).toBeGreaterThan(0);
    }
  });

  it.each<DigitCount>([2, 3, 4, 5])("respects regrouping with %i digits", (digits) => {
    for (const p of generate({ digits, regrouping: "none" })) {
      expect(needsRegrouping(p.a, p.op, p.b)).toBe(false);
    }
    for (const p of generate({ digits, regrouping: "some" })) {
      expect(needsRegrouping(p.a, p.op, p.b)).toBe(true);
    }
  });
});

describe("multi-digit sheet code", () => {
  it("round-trips settings, keeping digits numeric", () => {
    const settings = {
      operation: "subtract",
      digits: 4,
      regrouping: "none",
      layoutId: "3x4",
      showNumbers: true,
      seed: 3,
    } as const;
    expect(COLUMN_CODEC.encode(settings)).toBe("ASS4N-34-000003");
    expect(COLUMN_CODEC.decode("ASS4N-34-000003")).toEqual(settings);
  });
});
