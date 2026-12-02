import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { PLACE_VALUE_LAYOUTS, type Digits, type PlaceValueMode } from "./placeValue";

/**
 * Everything needed to regenerate a place value sheet (except its title).
 *
 * Sheet code format: `PV<mode><digits>-<layout><flags>-<seed>`
 *   mode    R = rounding, E = expanded form, C = compare, X = mix
 *   digits  3 to 6 (hundreds to hundred thousands)
 *   layout  columns then rows, e.g. 26 = 2 columns × 6 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `PVX4-26-482913`
 */
export interface PlaceValueSettings {
  mode: PlaceValueMode;
  digits: Digits;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_PLACE_VALUE_SETTINGS: PlaceValueSettings = {
  mode: "round",
  digits: 4,
  layoutId: PLACE_VALUE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const PLACE_VALUE_CODEC = defineSheetCodec<PlaceValueSettings>({
  prefix: "PV",
  defaults: DEFAULT_PLACE_VALUE_SETTINGS,
  layouts: PLACE_VALUE_LAYOUTS,
  choices: [
    { key: "mode", letters: { round: "R", expanded: "E", compare: "C", mix: "X" } },
    { key: "digits", letters: { 3: "3", 4: "4", 5: "5", 6: "6" } },
  ],
  flags: [showNumbersFlag()],
});
