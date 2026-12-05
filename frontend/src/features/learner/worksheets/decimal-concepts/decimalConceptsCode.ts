import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { DECIMAL_CONCEPT_LAYOUTS, type DecimalConceptMode } from "./decimalConcepts";

/**
 * Everything needed to regenerate a comparing & rounding decimals sheet (except its title).
 *
 * Sheet code format: `DC<mode>-<layout><flags>-<seed>`
 *   mode    C = compare, R = round, F = fractions ↔ decimals, O = order, X = mix
 *   layout  columns then rows, e.g. 26 = 2 columns × 6 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `DCX-26-482913`
 */
export interface DecimalConceptSettings {
  mode: DecimalConceptMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_DECIMAL_CONCEPT_SETTINGS: DecimalConceptSettings = {
  mode: "mix",
  layoutId: DECIMAL_CONCEPT_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const DECIMAL_CONCEPTS_CODEC = defineSheetCodec<DecimalConceptSettings>({
  prefix: "DC",
  defaults: DEFAULT_DECIMAL_CONCEPT_SETTINGS,
  layouts: DECIMAL_CONCEPT_LAYOUTS,
  choices: [
    { key: "mode", letters: { compare: "C", round: "R", convert: "F", order: "O", mix: "X" } },
  ],
  flags: [showNumbersFlag()],
});
