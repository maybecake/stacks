import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import {
  DECIMAL_LAYOUTS,
  type DecimalOperation,
  type DecimalPlaces,
  type DecimalSize,
} from "./decimals";

/**
 * Everything needed to regenerate a decimals sheet (except its title).
 *
 * Sheet code format: `DE<operation><places><size>-<layout><flags>-<seed>`
 *   operation  A = add, S = subtract, X = both
 *   places     T = tenths, H = hundredths, M = mixed
 *   size       1 = less than 10, 2 = less than 100
 *   layout     columns then rows, e.g. 45 = 4 columns × 5 rows
 *   flags      Z = placeholder zeros (4.5 → 4.50), U = unnumbered problems (both optional)
 *   seed       6 digits
 * e.g. `DEAT1-45-482913`
 */
export interface DecimalSettings {
  operation: DecimalOperation;
  places: DecimalPlaces;
  size: DecimalSize;
  layoutId: string;
  /** Pad shorter decimals with zeros so every number has the same places. */
  zeros: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_DECIMAL_SETTINGS: DecimalSettings = {
  operation: "add",
  places: "tenths",
  size: "ones",
  layoutId: DECIMAL_LAYOUTS[0].id,
  zeros: false,
  showNumbers: true,
  seed: 0,
};

export const DECIMALS_CODEC = defineSheetCodec<DecimalSettings>({
  prefix: "DE",
  defaults: DEFAULT_DECIMAL_SETTINGS,
  layouts: DECIMAL_LAYOUTS,
  choices: [
    { key: "operation", letters: { add: "A", subtract: "S", both: "X" } },
    { key: "places", letters: { tenths: "T", hundredths: "H", mixed: "M" } },
    { key: "size", letters: { ones: "1", tens: "2" } },
  ],
  flags: [{ key: "zeros", letter: "Z" }, showNumbersFlag()],
});
