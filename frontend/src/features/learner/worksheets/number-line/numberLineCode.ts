import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { NUMBER_LINE_LAYOUTS, type NumberLineMode, type NumberLineRange } from "./numberLine";

/**
 * Everything needed to regenerate a fractions-on-a-number-line sheet (except its title).
 *
 * Sheet code format: `NL<mode><range>-<layout><flags>-<seed>`
 *   mode    I = name the point, P = mark the fraction, M = missing labels, X = mix
 *   range   1, 2 or 3 = line from 0 to that whole number, X = mix
 *   layout  columns then rows, e.g. 25 = 2 columns × 5 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `NLXX-25-482913`
 */
export interface NumberLineSettings {
  mode: NumberLineMode;
  range: NumberLineRange;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_NUMBER_LINE_SETTINGS: NumberLineSettings = {
  mode: "mix",
  range: 0,
  layoutId: NUMBER_LINE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const NUMBER_LINE_CODEC = defineSheetCodec<NumberLineSettings>({
  prefix: "NL",
  defaults: DEFAULT_NUMBER_LINE_SETTINGS,
  layouts: NUMBER_LINE_LAYOUTS,
  choices: [
    { key: "mode", letters: { identify: "I", place: "P", missing: "M", mix: "X" } },
    { key: "range", letters: { 1: "1", 2: "2", 3: "3", 0: "X" } },
  ],
  flags: [showNumbersFlag()],
});
