import { describe, expect, it } from "vitest";
import { gridLayout } from "./gridLayout";
import { uniqueProblems } from "./random";
import { defineSheetCodec, showNumbersFlag } from "./sheetCode";

interface TestSettings {
  mode: "a" | "b";
  size: number;
  layoutId: string;
  extras: boolean;
  showNumbers: boolean;
  seed: number;
}

const CODEC = defineSheetCodec<TestSettings>({
  prefix: "TS",
  defaults: { mode: "a", size: 10, layoutId: "2x3", extras: false, showNumbers: true, seed: 0 },
  layouts: [gridLayout(2, 3), gridLayout(3, 4)],
  choices: [
    { key: "mode", letters: { a: "A", b: "B" } },
    { key: "size", letters: { 10: "10", 100: "100" } },
  ],
  flags: [{ key: "extras", letter: "E" }, showNumbersFlag()],
});

describe("defineSheetCodec", () => {
  it("round-trips settings, keeping numeric choices numeric", () => {
    const settings: TestSettings = {
      mode: "b",
      size: 100,
      layoutId: "3x4",
      extras: true,
      showNumbers: false,
      seed: 42,
    };
    expect(CODEC.encode(settings)).toBe("TSB100-34EU-000042");
    expect(CODEC.decode("TSB100-34EU-000042")).toEqual(settings);
    expect(CODEC.decode(" tsa10-23-123456 ")).toEqual({ ...CODEC.defaults, seed: 123456 });
  });

  it("rejects unknown letters, layouts and flags", () => {
    expect(CODEC.decode("TSC10-23-123456")).toBeNull();
    expect(CODEC.decode("TSA10-99-123456")).toBeNull();
    expect(CODEC.decode("TSA10-23X-123456")).toBeNull();
    expect(CODEC.decode("TSA10-23-12345")).toBeNull();
  });
});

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
