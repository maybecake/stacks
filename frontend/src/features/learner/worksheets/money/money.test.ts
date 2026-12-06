import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { formatMoney, generateMoneyProblems, pieceTotal } from "./money";
import { MONEY_CODEC } from "./moneyCode";

describe("formatMoney", () => {
  it("writes dollars and two-digit cents", () => {
    expect(formatMoney(345)).toBe("$3.45");
    expect(formatMoney(5)).toBe("$0.05");
    expect(formatMoney(2000)).toBe("$20.00");
  });
});

describe("generateMoneyProblems", () => {
  const problems = generateMoneyProblems("mix", 300, mulberry32(482913));

  it("is deterministic for a seed", () => {
    const make = (seed: number) => generateMoneyProblems("mix", 10, mulberry32(seed));
    expect(make(1)).toEqual(make(1));
    expect(make(1)).not.toEqual(make(2));
  });

  it("mixes all three kinds", () => {
    expect(new Set(problems.map((p) => p.kind))).toEqual(new Set(["count", "change", "shopping"]));
  });

  it("lists money largest first, with at least three coins", () => {
    for (const p of problems) {
      if (p.kind !== "count") continue;
      expect(p.pieces).toEqual([...p.pieces].sort((a, b) => b - a));
      expect(p.pieces.filter((v) => v < 100).length).toBeGreaterThanOrEqual(3);
      expect(pieceTotal(p.pieces)).toBeLessThan(1500);
    }
  });

  it("always pays enough, with an everyday bill", () => {
    for (const p of problems) {
      if (p.kind === "count") continue;
      const cost = p.kind === "change" ? p.price : pieceTotal(p.items.map((i) => i.price));
      expect(p.paid).toBeGreaterThan(cost);
      expect([100, 500, 1000, 2000]).toContain(p.paid);
      if (p.kind === "shopping") expect(p.items[0].name).not.toBe(p.items[1].name);
    }
  });
});

describe("money sheet code", () => {
  it("round-trips settings and defaults to mix", () => {
    const settings = { mode: "change", layoutId: "2x6", showNumbers: false, seed: 1 } as const;
    expect(MONEY_CODEC.encode(settings)).toBe("MOM-26U-000001");
    expect(MONEY_CODEC.decode("MOM-26U-000001")).toEqual(settings);
    expect(MONEY_CODEC.encode({ ...MONEY_CODEC.defaults, seed: 482913 })).toBe("MOX-25-482913");
  });
});
