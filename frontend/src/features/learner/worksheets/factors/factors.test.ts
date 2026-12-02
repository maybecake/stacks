import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { factorsOf, generateFactorProblems, isPrime, primeFactors } from "./factors";
import { FACTORS_CODEC } from "./factorsCode";

describe("number helpers", () => {
  it("finds factors, primes and prime factorizations", () => {
    expect(factorsOf(12)).toEqual([1, 2, 3, 4, 6, 12]);
    expect([2, 3, 4, 29, 51, 97].map(isPrime)).toEqual([true, true, false, true, false, true]);
    expect(primeFactors(60)).toEqual([2, 2, 3, 5]);
    expect(primeFactors(97)).toEqual([97]);
  });
});

describe("generateFactorProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateFactorProblems("mix", 100, 15, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("stays in range and gives correct answers", () => {
    for (const range of [50, 100] as const) {
      for (const p of generateFactorProblems("mix", range, 200, mulberry32(range))) {
        expect(p.n).toBeLessThanOrEqual(range);
        if (p.kind === "factors") expect(p.answer).toEqual(factorsOf(p.n));
        if (p.kind === "tree") {
          expect(p.answer.length).toBeGreaterThanOrEqual(3);
          expect(p.answer.reduce((a, b) => a * b, 1)).toBe(p.n);
        }
        if (p.kind === "multiples") expect(p.answer[5]).toBe(p.n * 6);
      }
    }
  });

  it("asks about both primes and composites", () => {
    const answers = generateFactorProblems("prime", 100, 30, mulberry32(3)).map((p) =>
      isPrime(p.n),
    );
    expect(answers.filter(Boolean).length).toBeGreaterThan(5);
    expect(answers.filter((a) => !a).length).toBeGreaterThan(5);
  });
});

describe("factors sheet code", () => {
  it("round-trips settings, keeping the range numeric", () => {
    const settings = {
      mode: "tree",
      range: 100,
      layoutId: "3x4",
      showNumbers: true,
      seed: 8,
    } as const;
    expect(FACTORS_CODEC.encode(settings)).toBe("FAT100-34-000008");
    expect(FACTORS_CODEC.decode("FAT100-34-000008")).toEqual(settings);
  });
});
