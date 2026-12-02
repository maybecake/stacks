import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  LEVEL_OPTIONS,
  generateOperationsProblems,
  renderExpr,
  type Expr,
} from "./orderOfOperations";
import { OPERATIONS_CODEC } from "./orderOfOperationsCode";

/** Evaluate printed text with JavaScript's own precedence, as an independent check. */
function evaluate(text: string): number {
  const js = text
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/[[]/g, "(")
    .replace(/]/g, ")");
  return Function(`"use strict"; return (${js});`)() as number;
}

const num = (value: number): Expr => ({ kind: "num", value });
const op = (o: "+" | "−" | "×" | "÷", left: Expr, right: Expr, value: number): Expr => ({
  kind: "op",
  op: o,
  left,
  right,
  value,
});

describe("renderExpr", () => {
  it("adds only the parentheses that are needed", () => {
    expect(renderExpr(op("+", num(3), op("×", num(4), num(2), 8), 11)).text).toBe("3 + 4 × 2");
    expect(renderExpr(op("×", op("+", num(3), num(4), 7), num(2), 14)).text).toBe("(3 + 4) × 2");
    expect(renderExpr(op("−", num(9), op("−", num(5), num(2), 3), 6)).text).toBe("9 − (5 − 2)");
    expect(renderExpr(op("−", op("−", num(9), num(5), 4), num(2), 2)).text).toBe("9 − 5 − 2");
    const nested = op(
      "÷",
      op("×", op("−", num(8), num(2), 6), num(3), 18),
      op("+", num(4), num(5), 9),
      2,
    );
    expect(renderExpr(nested)).toEqual({ text: "(8 − 2) × 3 ÷ (4 + 5)", depth: 1 });
  });
});

describe("generateOperationsProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateOperationsProblems("parentheses", 12, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it.each(LEVEL_OPTIONS.map((o) => o.id))("makes correct %s problems", (level) => {
    for (const p of generateOperationsProblems(level, 60, mulberry32(7))) {
      expect(evaluate(p.text)).toBe(p.answer);
      expect(Number.isInteger(p.answer) && p.answer >= 0).toBe(true);
      expect(/[+−]/.test(p.text) && /[×÷]/.test(p.text)).toBe(true);
      if (level === "basic") expect(p.text).not.toMatch(/[([]/);
      if (level === "parentheses") expect(p.text).toMatch(/\(/);
      if (level === "nested") expect(p.text).toMatch(/\[/);
    }
  });
});

describe("order of operations sheet code", () => {
  it("round-trips settings", () => {
    const settings = { level: "nested", layoutId: "1x8", showNumbers: true, seed: 4 } as const;
    expect(OPERATIONS_CODEC.encode(settings)).toBe("OON-18-000004");
    expect(OPERATIONS_CODEC.decode("OON-18-000004")).toEqual(settings);
  });
});
