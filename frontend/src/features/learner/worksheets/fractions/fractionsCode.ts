import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import {
  FRACTION_LAYOUTS,
  type DenominatorMode,
  type FractionKind,
  type FractionOperation,
} from "./fractions";

/**
 * Everything needed to regenerate a fractions sheet (except its title).
 *
 * Sheet code format: `F<operation><kind><denominators>-<layout><flags>-<seed>`
 *   operation     A = add, S = subtract, X = both
 *   kind          P = proper, I = improper, M = mixed numbers, X = all types
 *   denominators  S = same, D = different, X = both
 *   layout        columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags         P = pie charts on the first row, U = unnumbered problems (both optional)
 *   seed          6 digits
 * e.g. `FAPS-24P-482913`
 */
export interface FractionSettings {
  operation: FractionOperation;
  kind: FractionKind;
  denominators: DenominatorMode;
  layoutId: string;
  /** Draw pie charts for the problems in the first row. */
  pies: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_FRACTION_SETTINGS: FractionSettings = {
  operation: "add",
  kind: "proper",
  denominators: "same",
  layoutId: FRACTION_LAYOUTS[0].id,
  pies: true,
  showNumbers: true,
  seed: 0,
};

export const FRACTIONS_CODEC = defineSheetCodec<FractionSettings>({
  prefix: "F",
  defaults: DEFAULT_FRACTION_SETTINGS,
  layouts: FRACTION_LAYOUTS,
  choices: [
    { key: "operation", letters: { add: "A", subtract: "S", both: "X" } },
    { key: "kind", letters: { proper: "P", improper: "I", mixed: "M", all: "X" } },
    { key: "denominators", letters: { same: "S", different: "D", both: "X" } },
  ],
  flags: [{ key: "pies", letter: "P" }, showNumbersFlag()],
});

export const encodeFractions = FRACTIONS_CODEC.encode;
/** Parse a sheet code (case- and whitespace-insensitive); returns null if it isn't valid. */
export const decodeFractions = FRACTIONS_CODEC.decode;
