import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { classifyAngle, generateAngleProblems } from "./angles";
import { ANGLES_CODEC } from "./anglesCode";

describe("classifyAngle", () => {
  it("names angles", () => {
    expect([45, 90, 120, 180].map(classifyAngle)).toEqual(["acute", "right", "obtuse", "straight"]);
  });
});

describe("generateAngleProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateAngleProblems("mix", 12, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("draws each angle at its size", () => {
    for (const p of generateAngleProblems("mix", 300, mulberry32(2))) {
      const [a, b] = p.figure.rays;
      // Every figure opens upward, inside the shared view box.
      for (const ray of p.figure.rays) expect(ray >= 0 && ray <= 180).toBe(true);
      if (p.kind === "classify" || p.kind === "measure") {
        expect(b - a).toBe(p.degrees);
        expect(p.degrees % 5).toBe(0);
      }
      if (p.kind === "classify") {
        expect(p.answer).toBe(classifyAngle(p.degrees));
        // A clear gap around 90° so right angles are obvious.
        if (p.degrees !== 90) expect(Math.abs(p.degrees - 90)).toBeGreaterThanOrEqual(15);
      }
      if (p.kind === "measure") {
        // One ray lies flat for the protractor's baseline.
        expect(p.figure.rays.some((r) => r === 0 || r === 180)).toBe(true);
        expect(p.degrees).not.toBe(90);
      }
    }
  });

  it("makes missing angles that add up to 90° or 180°", () => {
    for (const p of generateAngleProblems("missing", 200, mulberry32(3))) {
      if (p.kind !== "missing") throw new Error("wrong kind");
      expect(p.known + p.answer).toBe(p.total);
      expect(p.answer).toBeGreaterThan(0);
      const labels = p.figure.arcs.map((arc) => arc.label).filter(Boolean);
      expect(labels).toEqual(expect.arrayContaining(["?", `${p.known}°`]));
    }
  });
});

describe("angles sheet code", () => {
  it("round-trips settings", () => {
    const settings = { mode: "missing", layoutId: "2x3", showNumbers: false, seed: 77 } as const;
    expect(ANGLES_CODEC.encode(settings)).toBe("ANF-23U-000077");
    expect(ANGLES_CODEC.decode("ANF-23U-000077")).toEqual(settings);
  });
});
