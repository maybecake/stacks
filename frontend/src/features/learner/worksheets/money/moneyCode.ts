import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { MONEY_LAYOUTS, type MoneyMode } from "./money";

/**
 * Everything needed to regenerate a money sheet (except its title).
 *
 * Sheet code format: `MO<mode>-<layout><flags>-<seed>`
 *   mode    C = count money, M = make change, S = shopping, X = mix
 *   layout  columns then rows, e.g. 25 = 2 columns × 5 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `MOX-25-482913`
 */
export interface MoneySettings {
  mode: MoneyMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_MONEY_SETTINGS: MoneySettings = {
  mode: "mix",
  layoutId: MONEY_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const MONEY_CODEC = defineSheetCodec<MoneySettings>({
  prefix: "MO",
  defaults: DEFAULT_MONEY_SETTINGS,
  layouts: MONEY_LAYOUTS,
  choices: [{ key: "mode", letters: { count: "C", change: "M", shopping: "S", mix: "X" } }],
  flags: [showNumbersFlag()],
});
