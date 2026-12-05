import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import {
  COLUMN_LAYOUTS,
  type ColumnOperation,
  type DigitCount,
  type Regrouping,
} from "./multiDigit";

/**
 * Everything needed to regenerate a multi-digit addition & subtraction sheet (except its title).
 *
 * Sheet code format: `AS<operation><digits><regrouping>-<layout><flags>-<seed>`
 *   operation   A = add, S = subtract, X = both
 *   digits      2 to 5
 *   regrouping  N = none, R = in every problem, X = some
 *   layout      columns then rows, e.g. 45 = 4 columns × 5 rows
 *   flags       U = unnumbered problems (optional)
 *   seed        6 digits
 * e.g. `ASX3X-45-482913`
 */
export interface ColumnSettings {
  operation: ColumnOperation;
  digits: DigitCount;
  regrouping: Regrouping;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_COLUMN_SETTINGS: ColumnSettings = {
  operation: "both",
  digits: 3,
  regrouping: "any",
  layoutId: COLUMN_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const COLUMN_CODEC = defineSheetCodec<ColumnSettings>({
  prefix: "AS",
  defaults: DEFAULT_COLUMN_SETTINGS,
  layouts: COLUMN_LAYOUTS,
  choices: [
    { key: "operation", letters: { add: "A", subtract: "S", both: "X" } },
    { key: "digits", letters: { 2: "2", 3: "3", 4: "4", 5: "5" } },
    { key: "regrouping", letters: { none: "N", some: "R", any: "X" } },
  ],
  flags: [showNumbersFlag()],
});
