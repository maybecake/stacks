import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { OPERATIONS_LAYOUTS, type OperationsLevel } from "./orderOfOperations";

/**
 * Everything needed to regenerate an order of operations sheet (except its title).
 *
 * Sheet code format: `OO<level>-<layout><flags>-<seed>`
 *   level   B = no parentheses, P = parentheses, N = nested brackets
 *   layout  columns then rows, e.g. 26 = 2 columns × 6 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `OOP-26-482913`
 */
export interface OperationsSettings {
  level: OperationsLevel;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_OPERATIONS_SETTINGS: OperationsSettings = {
  level: "basic",
  layoutId: OPERATIONS_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const OPERATIONS_CODEC = defineSheetCodec<OperationsSettings>({
  prefix: "OO",
  defaults: DEFAULT_OPERATIONS_SETTINGS,
  layouts: OPERATIONS_LAYOUTS,
  choices: [{ key: "level", letters: { basic: "B", parentheses: "P", nested: "N" } }],
  flags: [showNumbersFlag()],
});
