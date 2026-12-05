import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { FACT_LAYOUTS, type FactOperation, type TableSet } from "./timesTables";

/**
 * Everything needed to regenerate a times tables drill (except its title).
 *
 * Sheet code format: `TT<operation><tables>-<layout><flags>-<seed>`
 *   operation  M = multiply, D = divide, X = both
 *   tables     2 to 12 for one table; E = 2–5, H = 6–9, T = 10–12, A = 2–12
 *   layout     columns then rows, e.g. 510 = 5 columns × 10 rows
 *   flags      S = time and score boxes, U = unnumbered problems (both optional)
 *   seed       6 digits
 * e.g. `TTMH-510S-482913`
 */
export interface FactSettings {
  operation: FactOperation;
  tables: TableSet;
  layoutId: string;
  /** Boxes at the top for the time taken and the number correct. */
  scoreBox: boolean;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_FACT_SETTINGS: FactSettings = {
  operation: "both",
  tables: "2-12",
  layoutId: FACT_LAYOUTS[0].id,
  scoreBox: true,
  showNumbers: true,
  seed: 0,
};

const TABLE_LETTERS: Record<TableSet, string> = {
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "7": "7",
  "8": "8",
  "9": "9",
  "10": "10",
  "11": "11",
  "12": "12",
  "2-5": "E",
  "6-9": "H",
  "10-12": "T",
  "2-12": "A",
};

export const FACTS_CODEC = defineSheetCodec<FactSettings>({
  prefix: "TT",
  defaults: DEFAULT_FACT_SETTINGS,
  layouts: FACT_LAYOUTS,
  choices: [
    { key: "operation", letters: { multiply: "M", divide: "D", both: "X" } },
    { key: "tables", letters: TABLE_LETTERS },
  ],
  flags: [{ key: "scoreBox", letter: "S" }, showNumbersFlag()],
});
