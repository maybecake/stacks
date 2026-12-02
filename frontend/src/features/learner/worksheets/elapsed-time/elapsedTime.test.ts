import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { HALF_DAY, formatDuration, formatTime, generateElapsedProblems } from "./elapsedTime";
import { ELAPSED_CODEC } from "./elapsedTimeCode";

describe("formatting", () => {
  it("prints 12-hour times and durations", () => {
    expect(formatTime(0)).toBe("12:00");
    expect(formatTime(125)).toBe("2:05");
    expect(formatTime(HALF_DAY + 30)).toBe("12:30");
    expect(formatDuration(80)).toBe("1 hr 20 min");
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(120)).toBe("2 hr");
  });
});

describe("generateElapsedProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateElapsedProblems("mix", 5, 8, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("keeps times on the step and end = start + duration", () => {
    for (const step of [5, 1] as const) {
      const problems = generateElapsedProblems("mix", step, 200, mulberry32(step));
      for (const p of problems) {
        expect(p.start % step).toBe(0);
        expect(p.duration % step).toBe(0);
        expect(p.duration).toBeGreaterThanOrEqual(10);
        expect(p.duration).toBeLessThanOrEqual(240);
        expect(p.end).toBe((p.start + p.duration) % HALF_DAY);
      }
      expect(new Set(problems.map((p) => p.kind)).size).toBe(4);
    }
  });
});

describe("elapsed time sheet code", () => {
  it("round-trips settings, keeping the step numeric", () => {
    const settings = {
      mode: "duration",
      step: 1,
      layoutId: "3x4",
      showNumbers: true,
      seed: 9,
    } as const;
    expect(ELAPSED_CODEC.encode(settings)).toBe("ETD1-34-000009");
    expect(ELAPSED_CODEC.decode("ETD1-34-000009")).toEqual(settings);
  });
});
