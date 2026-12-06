import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  SEQUENCE_LENGTH,
  applyOperation,
  applyRule,
  formatRule,
  generatePatternProblems,
  pairTerms,
} from "./patterns";
import { PATTERNS_CODEC } from "./patternsCode";

describe("generatePatternProblems", () => {
  const problems = generatePatternProblems("mix", "mix", 300, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generatePatternProblems("mix", "mix", 10, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("mixes all three kinds", () => {
    expect(new Set(problems.map((p) => p.kind))).toEqual(new Set(["sequence", "table", "pairs"]));
  });

  it("builds sequences that follow their rule, with the last two terms blank", () => {
    const sequences = problems.flatMap((p) => (p.kind === "sequence" ? [p] : []));
    expect(sequences.some((p) => p.alternating)).toBe(true);
    expect(sequences.some((p) => p.rule.length === 1)).toBe(true);
    for (const p of sequences) {
      expect(p.terms).toHaveLength(SEQUENCE_LENGTH);
      p.terms.slice(1).forEach((t, i) => {
        const prev = p.terms[i];
        expect(t).toBe(
          p.alternating ? applyOperation(prev, p.rule[i % 2]) : applyRule(prev, p.rule),
        );
      });
      expect(p.terms.every((t) => Number.isInteger(t) && t >= 0 && t <= 999)).toBe(true);
      expect(p.blanks).toContain(SEQUENCE_LENGTH - 1);
      expect(p.blanks).toContain(SEQUENCE_LENGTH - 2);
      // At least three terms are shown before the first blank, so the rule can be found.
      expect(Math.min(...p.blanks)).toBeGreaterThanOrEqual(3);
    }
  });

  it("builds tables of whole numbers that follow their rule", () => {
    for (const p of problems) {
      if (p.kind !== "table") continue;
      expect(new Set(p.inputs).size).toBe(p.inputs.length);
      p.inputs.forEach((n, i) => {
        expect(p.outputs[i]).toBe(applyRule(n, p.rule));
        expect(Number.isInteger(p.outputs[i]) && p.outputs[i] >= 0).toBe(true);
      });
      expect(p.blankOutputs).toHaveLength(2);
      for (const i of p.blankInputs) expect(p.blankOutputs).not.toContain(i);
    }
  });

  it("makes pattern B a multiple of pattern A", () => {
    for (const p of problems) {
      if (p.kind !== "pairs") continue;
      expect(p.addB % p.addA).toBe(0);
      expect(p.addB / p.addA).toBeGreaterThanOrEqual(2);
      expect(pairTerms(p.addA)[0]).toBe(0);
    }
  });

  it("uses only one-step rules when asked", () => {
    const oneStep = generatePatternProblems("table", "one", 20, mulberry32(5));
    expect(oneStep.every((p) => p.kind === "table" && p.rule.length === 1)).toBe(true);
    expect(
      formatRule([
        ["×", 2],
        ["+", 1],
      ]),
    ).toBe("× 2, then + 1");
  });
});

describe("patterns sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = {
      mode: "table",
      steps: "two",
      layoutId: "2x6",
      showNumbers: false,
      seed: 1,
    } as const;
    expect(PATTERNS_CODEC.encode(settings)).toBe("PTT2-26U-000001");
    expect(PATTERNS_CODEC.decode("PTT2-26U-000001")).toEqual(settings);
    expect(PATTERNS_CODEC.encode({ ...PATTERNS_CODEC.defaults, seed: 482913 })).toBe(
      "PTXX-25-482913",
    );
  });
});
