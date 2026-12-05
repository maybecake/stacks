import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { TABLE_OPTIONS, generateFactProblems, tablesIn } from "./timesTables";
import { FACTS_CODEC } from "./timesTablesCode";

describe("tablesIn", () => {
  it("expands one table or a range", () => {
    expect(tablesIn("7")).toEqual([7]);
    expect(tablesIn("6-9")).toEqual([6, 7, 8, 9]);
    expect(tablesIn("2-12")).toHaveLength(11);
  });
});

describe("generateFactProblems", () => {
  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateFactProblems("2-12", "both", 50, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it.each(TABLE_OPTIONS.map((o) => o.id))(
    "uses only the %s tables, with correct answers",
    (set) => {
      const tables = tablesIn(set);
      for (const p of generateFactProblems(set, "both", 100, mulberry32(5))) {
        if (p.op === "×") {
          expect(p.answer).toBe(p.a * p.b);
          expect(tables.includes(p.a) || tables.includes(p.b)).toBe(true);
        } else {
          expect(p.a / p.b).toBe(p.answer);
          expect(tables).toContain(p.b);
        }
        expect(p.answer).toBeGreaterThan(0);
      }
    },
  );

  it("doesn't repeat a fact until the deck runs out, nor twice in a row", () => {
    // 6s–9s × 1–12 is 48 facts, less the 6 that appear in two tables (6 × 7 = 7 × 6 …).
    const problems = generateFactProblems("6-9", "multiply", 42, mulberry32(9));
    const facts = problems.map((p) => [Math.min(p.a, p.b), Math.max(p.a, p.b)].join("×"));
    expect(new Set(facts).size).toBe(42);
    const single = generateFactProblems("7", "divide", 100, mulberry32(9));
    single
      .slice(1)
      .forEach((p, i) => expect(`${p.a}÷${p.b}`).not.toBe(`${single[i].a}÷${single[i].b}`));
  });
});

describe("times tables sheet code", () => {
  it("round-trips settings, including two-digit tables and rows", () => {
    const settings = {
      operation: "divide",
      tables: "12",
      layoutId: "5x20",
      scoreBox: false,
      showNumbers: true,
      seed: 8,
    } as const;
    expect(FACTS_CODEC.encode(settings)).toBe("TTD12-520-000008");
    expect(FACTS_CODEC.decode("TTD12-520-000008")).toEqual(settings);
    expect(FACTS_CODEC.decode("TTXH-516SU-000001")?.tables).toBe("6-9");
  });
});
