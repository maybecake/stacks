import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { FACTOR_LAYOUTS, type FactorMode, type FactorRange } from "./factors";

/**
 * Everything needed to regenerate a factors & multiples sheet (except its title).
 *
 * Sheet code format: `FA<mode><range>-<layout><flags>-<seed>`
 *   mode    F = factors, P = prime or composite, M = multiples, T = factor trees, X = mix
 *   range   50 or 100
 *   layout  columns then rows, e.g. 35 = 3 columns × 5 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `FAX100-35-482913`
 */
export interface FactorSettings {
  mode: FactorMode;
  range: FactorRange;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_FACTOR_SETTINGS: FactorSettings = {
  mode: "factors",
  range: 50,
  layoutId: FACTOR_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const FACTORS_CODEC = defineSheetCodec<FactorSettings>({
  prefix: "FA",
  defaults: DEFAULT_FACTOR_SETTINGS,
  layouts: FACTOR_LAYOUTS,
  choices: [
    { key: "mode", letters: { factors: "F", prime: "P", multiples: "M", tree: "T", mix: "X" } },
    { key: "range", letters: { 50: "50", 100: "100" } },
  ],
  flags: [showNumbersFlag()],
});
