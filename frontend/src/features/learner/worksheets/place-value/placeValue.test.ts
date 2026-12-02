import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { expandedParts, generatePlaceValueProblems, roundTo, type Digits } from "./placeValue";
import { PLACE_VALUE_CODEC } from "./placeValueCode";

describe("helpers", () => {
  it("expands and rounds", () => {
    expect(expandedParts(40372)).toEqual([40000, 300, 70, 2]);
    expect(roundTo(4372, 100)).toBe(4400);
    expect(roundTo(4349, 100)).toBe(4300);
    expect(roundTo(4350, 100)).toBe(4400);
  });
});

describe("generatePlaceValueProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generatePlaceValueProblems("mix", 5, 12, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it.each<Digits>([3, 4, 5, 6])("uses %i-digit numbers with sensible questions", (digits) => {
    for (const p of generatePlaceValueProblems("mix", digits, 150, mulberry32(digits))) {
      const numbers = p.kind === "compare" ? [p.a, p.b] : [p.n];
      for (const n of numbers) expect(String(n)).toHaveLength(digits);
      if (p.kind === "round") {
        expect(p.place).toBeLessThan(10 ** (digits - 1) + 1);
        expect(p.answer).toBe(roundTo(p.n, p.place));
      }
      if (p.kind === "expanded") expect(p.parts.reduce((a, b) => a + b, 0)).toBe(p.n);
      if (p.kind === "compare") {
        expect(p.a).not.toBe(p.b);
        expect(p.answer).toBe(p.a < p.b ? "<" : ">");
      }
    }
  });
});

describe("place value sheet code", () => {
  it("round-trips settings, keeping digits numeric", () => {
    const settings = {
      mode: "compare",
      digits: 6,
      layoutId: "3x6",
      showNumbers: true,
      seed: 2,
    } as const;
    expect(PLACE_VALUE_CODEC.encode(settings)).toBe("PVC6-36-000002");
    expect(PLACE_VALUE_CODEC.decode("PVC6-36-000002")).toEqual(settings);
  });
});
