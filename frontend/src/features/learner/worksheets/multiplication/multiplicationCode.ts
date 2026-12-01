import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { MULTIPLICATION_LAYOUTS, type MultiplicationLevel } from "./multiplication";

/**
 * Everything needed to regenerate a multiplication sheet (except its title).
 *
 * Sheet code format: `MU<level>-<layout><flags>-<seed>`
 *   level   digits in each factor: 21, 31, 41, 22 or 32
 *   layout  columns then rows, e.g. 34 = 3 columns × 4 rows
 *   flags   A = area models on the first row, U = unnumbered problems (both optional)
 *   seed    6 digits
 * e.g. `MU22-34A-482913`
 */
export interface MultiplicationSettings {
  level: MultiplicationLevel;
  layoutId: string;
  /** Draw an area model (place-value boxes) under each problem in the first row. */
  areaModels: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_MULTIPLICATION_SETTINGS: MultiplicationSettings = {
  level: "2x1",
  layoutId: MULTIPLICATION_LAYOUTS[0].id,
  areaModels: true,
  showNumbers: true,
  seed: 0,
};

export const MULTIPLICATION_CODEC = defineSheetCodec<MultiplicationSettings>({
  prefix: "MU",
  defaults: DEFAULT_MULTIPLICATION_SETTINGS,
  layouts: MULTIPLICATION_LAYOUTS,
  choices: [
    { key: "level", letters: { "2x1": "21", "3x1": "31", "4x1": "41", "2x2": "22", "3x2": "32" } },
  ],
  flags: [{ key: "areaModels", letter: "A" }, showNumbersFlag()],
});
