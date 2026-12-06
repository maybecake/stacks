import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { BAR_TOPICS, formatSteps, generateGraphProblems } from "./graphs";
import { GRAPHS_CODEC } from "./graphsCode";

describe("formatSteps", () => {
  it("writes simplified fractions with glyphs", () => {
    expect(formatSteps(10, 8)).toBe("1¼");
    expect(formatSteps(3, 8)).toBe("⅜");
    expect(formatSteps(4, 2)).toBe("2");
    expect(formatSteps(3, 4)).toBe("¾");
  });
});

describe("generateGraphProblems", () => {
  const problems = Array.from({ length: 60 }, (_, seed) =>
    generateGraphProblems("mix", 4, mulberry32(seed)),
  ).flat();

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateGraphProblems("mix", 4, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("mixes bar graphs and line plots, three questions each", () => {
    expect(new Set(problems.map((p) => p.kind))).toEqual(new Set(["bar", "line-plot"]));
    for (const p of problems) expect(new Set(p.questions).size).toBe(3);
  });

  it("draws bar values on the scale, with one most and one fewest", () => {
    for (const p of problems) {
      if (p.kind !== "bar") continue;
      expect(p.values).toHaveLength(BAR_TOPICS[p.topic].categories.length);
      for (const v of p.values) {
        expect(v % p.scale).toBe(0);
        expect(v / p.scale).toBeLessThanOrEqual(10);
      }
      const max = Math.max(...p.values);
      const min = Math.min(...p.values);
      expect(p.values.filter((v) => v === max)).toHaveLength(1);
      expect(p.values.filter((v) => v === min)).toHaveLength(1);
    }
  });

  it("makes line plots of 10–15 measurements with data at both ends", () => {
    for (const p of problems) {
      if (p.kind !== "line-plot") continue;
      const total = p.counts.reduce((a, b) => a + b);
      expect(total).toBeGreaterThanOrEqual(10);
      expect(total).toBeLessThanOrEqual(15);
      expect(p.counts[0]).toBeGreaterThan(0);
      expect(p.counts.at(-1)).toBeGreaterThan(0);
      expect(p.start).toBeGreaterThan(0);
      const max = Math.max(...p.counts);
      expect(p.counts.filter((c) => c === max)).toHaveLength(1);
    }
  });
});

describe("graphs sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = { mode: "line-plot", layoutId: "1x3", showNumbers: false, seed: 1 } as const;
    expect(GRAPHS_CODEC.encode(settings)).toBe("GRL-13U-000001");
    expect(GRAPHS_CODEC.decode("GRL-13U-000001")).toEqual(settings);
    expect(GRAPHS_CODEC.encode({ ...GRAPHS_CODEC.defaults, seed: 482913 })).toBe("GRX-22-482913");
  });
});
