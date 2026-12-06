import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { FRACTION_DIVISION_LAYOUTS, type FractionDivisionMode } from "./fractionDivision";

/**
 * Everything needed to regenerate a dividing unit fractions sheet (except its title).
 *
 * Sheet code format: `DU<mode>-<layout><flags>-<seed>`
 *   mode    F = fraction ÷ whole, W = whole ÷ fraction, P = word problems, X = mix
 *   layout  columns then rows, e.g. 25 = 2 columns × 5 rows
 *   flags   M = models on the first row, U = unnumbered problems (both optional)
 *   seed    6 digits
 * e.g. `DUX-25M-482913`
 */
export interface FractionDivisionSettings {
  mode: FractionDivisionMode;
  layoutId: string;
  /** Draw a bar or area model for the equations in the first row. */
  models: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_FRACTION_DIVISION_SETTINGS: FractionDivisionSettings = {
  mode: "mix",
  layoutId: FRACTION_DIVISION_LAYOUTS[0].id,
  models: true,
  showNumbers: true,
  seed: 0,
};

export const FRACTION_DIVISION_CODEC = defineSheetCodec<FractionDivisionSettings>({
  prefix: "DU",
  defaults: DEFAULT_FRACTION_DIVISION_SETTINGS,
  layouts: FRACTION_DIVISION_LAYOUTS,
  choices: [{ key: "mode", letters: { fraction: "F", whole: "W", word: "P", mix: "X" } }],
  flags: [{ key: "models", letter: "M" }, showNumbersFlag()],
});
