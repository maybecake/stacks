import { describe, expect, it } from "vitest";
import { dealer, mulberry32, uniqueProblems } from "./random";

describe("uniqueProblems", () => {
  it("numbers problems and skips repeats while it can", () => {
    let n = 0;
    const problems = uniqueProblems(
      5,
      () => ({ value: n++ % 7 }),
      (p) => String(p.value),
    );
    expect(problems.map((p) => p.id)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(problems.map((p) => p.value)).size).toBe(5);
  });

  it("allows repeats once the settings run out of distinct problems", () => {
    const problems = uniqueProblems(
      4,
      () => ({ value: 1 }),
      (p) => String(p.value),
    );
    expect(problems).toHaveLength(4);
  });
});

describe("dealer", () => {
  it("deals every item once per round, in varying order", () => {
    const next = dealer(["a", "b", "c"], mulberry32(1));
    const rounds = Array.from({ length: 4 }, () => [next(), next(), next()]);
    for (const round of rounds) expect([...round].sort()).toEqual(["a", "b", "c"]);
    expect(new Set(rounds.map((r) => r.join(""))).size).toBeGreaterThan(1);
  });
});
