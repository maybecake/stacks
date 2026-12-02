import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { MEASUREMENT_LAYOUTS, type ConversionDirection, type UnitSystem } from "./measurement";

/**
 * Everything needed to regenerate a measurement sheet (except its title).
 *
 * Sheet code format: `ME<system><direction>-<layout><flags>-<seed>`
 *   system     C = customary, M = metric, T = time, X = mix
 *   direction  D = larger to smaller, U = smaller to larger, M = mixed units, X = all
 *   layout     columns then rows, e.g. 28 = 2 columns × 8 rows
 *   flags      R = conversion chart, U = unnumbered problems (both optional)
 *   seed       6 digits
 * e.g. `MECD-28R-482913`
 */
export interface MeasurementSettings {
  system: UnitSystem;
  direction: ConversionDirection;
  layoutId: string;
  /** Print the conversion facts the sheet uses above the problems. */
  chart: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_MEASUREMENT_SETTINGS: MeasurementSettings = {
  system: "customary",
  direction: "down",
  layoutId: MEASUREMENT_LAYOUTS[0].id,
  chart: true,
  showNumbers: true,
  seed: 0,
};

export const MEASUREMENT_CODEC = defineSheetCodec<MeasurementSettings>({
  prefix: "ME",
  defaults: DEFAULT_MEASUREMENT_SETTINGS,
  layouts: MEASUREMENT_LAYOUTS,
  choices: [
    { key: "system", letters: { customary: "C", metric: "M", time: "T", mix: "X" } },
    { key: "direction", letters: { down: "D", up: "U", mixed: "M", all: "X" } },
  ],
  flags: [{ key: "chart", letter: "R" }, showNumbersFlag()],
});
