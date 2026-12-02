import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { EQUIVALENCE_LAYOUTS, type EquivalenceMode } from "./equivalentFractions";

/**
 * Everything needed to regenerate an equivalent-fractions sheet (except its title).
 *
 * Sheet code format: `FE<mode>-<layout><flags>-<seed>`
 *   mode    M = missing numbers, S = simplify, C = compare, X = mix
 *   layout  columns then rows, e.g. 35 = 3 columns × 5 rows
 *   flags   P = pie charts on the first row, U = unnumbered problems (both optional)
 *   seed    6 digits
 * e.g. `FEX-35P-482913`
 */
export interface EquivalenceSettings {
  mode: EquivalenceMode;
  layoutId: string;
  pies: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_EQUIVALENCE_SETTINGS: EquivalenceSettings = {
  mode: "missing",
  layoutId: EQUIVALENCE_LAYOUTS[0].id,
  pies: true,
  showNumbers: true,
  seed: 0,
};

export const EQUIVALENCE_CODEC = defineSheetCodec<EquivalenceSettings>({
  prefix: "FE",
  defaults: DEFAULT_EQUIVALENCE_SETTINGS,
  layouts: EQUIVALENCE_LAYOUTS,
  choices: [{ key: "mode", letters: { missing: "M", simplify: "S", compare: "C", mix: "X" } }],
  flags: [{ key: "pies", letter: "P" }, showNumbersFlag()],
});
