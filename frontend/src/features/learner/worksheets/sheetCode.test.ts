import { describe, expect, it } from "vitest";
import { gridLayout } from "./gridLayout";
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
  layouts: [gridLayout(2, 3), gridLayout(3, 4), gridLayout(5, 20)],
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

  it("handles two-digit row counts", () => {
    const settings = { ...CODEC.defaults, layoutId: "5x20", seed: 1 };
    expect(CODEC.encode(settings)).toBe("TSA10-520-000001");
    expect(CODEC.decode("TSA10-520-000001")).toEqual(settings);
  });

  it("rejects unknown letters, layouts and flags", () => {
    expect(CODEC.decode("TSC10-23-123456")).toBeNull();
    expect(CODEC.decode("TSA10-99-123456")).toBeNull();
    expect(CODEC.decode("TSA10-23X-123456")).toBeNull();
    expect(CODEC.decode("TSA10-23-12345")).toBeNull();
  });
});
