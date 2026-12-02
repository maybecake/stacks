import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { FRACTION_PRODUCT_LAYOUTS, type FractionProductKind } from "./fractionMultiplication";

/**
 * Everything needed to regenerate a multiplying-fractions sheet (except its title).
 *
 * Sheet code format: `FM<kind>-<layout><flags>-<seed>`
 *   kind    W = whole × fraction, F = fraction × fraction, M = mixed numbers, X = all
 *   layout  columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags   M = models (pies or area models) on the first row, U = unnumbered (both optional)
 *   seed    6 digits
 * e.g. `FMW-24M-482913`
 */
export interface FractionProductSettings {
  kind: FractionProductKind;
  layoutId: string;
  models: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_FRACTION_PRODUCT_SETTINGS: FractionProductSettings = {
  kind: "whole",
  layoutId: FRACTION_PRODUCT_LAYOUTS[0].id,
  models: true,
  showNumbers: true,
  seed: 0,
};

export const FRACTION_PRODUCT_CODEC = defineSheetCodec<FractionProductSettings>({
  prefix: "FM",
  defaults: DEFAULT_FRACTION_PRODUCT_SETTINGS,
  layouts: FRACTION_PRODUCT_LAYOUTS,
  choices: [{ key: "kind", letters: { whole: "W", fraction: "F", mixed: "M", all: "X" } }],
  flags: [{ key: "models", letter: "M" }, showNumbersFlag()],
});
