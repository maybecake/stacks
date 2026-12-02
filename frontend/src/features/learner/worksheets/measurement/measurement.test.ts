import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { CONVERSIONS, conversionsFor, generateMeasurementProblems } from "./measurement";
import { MEASUREMENT_CODEC } from "./measurementCode";

describe("generateMeasurementProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) =>
      generateMeasurementProblems({ system: "mix", direction: "all" }, 16, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("converts correctly in every direction", () => {
    const problems = generateMeasurementProblems(
      { system: "mix", direction: "all" },
      300,
      mulberry32(3),
    );
    for (const p of problems) {
      const { factor } = p.conversion;
      if (p.kind === "down") expect(p.answer).toBe(p.amount * factor);
      if (p.kind === "up") expect(p.answer * factor).toBe(p.amount);
      if (p.kind === "mixed") {
        expect(p.extra).toBeGreaterThan(0);
        expect(p.extra).toBeLessThan(factor);
        expect(p.answer).toBe(p.amount * factor + p.extra);
      }
      expect(p.answer).toBeLessThanOrEqual(10000);
    }
    expect(new Set(problems.map((p) => p.kind))).toEqual(new Set(["down", "up", "mixed"]));
  });

  it("only uses the chosen system's units", () => {
    for (const system of ["customary", "metric", "time"] as const) {
      const problems = generateMeasurementProblems(
        { system, direction: "down" },
        30,
        mulberry32(4),
      );
      for (const p of problems) expect(p.conversion.system).toBe(system);
    }
    expect(conversionsFor("mix")).toHaveLength(CONVERSIONS.length);
  });
});

describe("measurement sheet code", () => {
  it("round-trips settings", () => {
    const settings = {
      system: "time",
      direction: "mixed",
      layoutId: "3x8",
      chart: false,
      showNumbers: true,
      seed: 6,
    } as const;
    expect(MEASUREMENT_CODEC.encode(settings)).toBe("METM-38-000006");
    expect(MEASUREMENT_CODEC.decode("METM-38-000006")).toEqual(settings);
  });
});
