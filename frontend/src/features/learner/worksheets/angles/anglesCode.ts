import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { ANGLE_LAYOUTS, type AngleMode } from "./angles";

/**
 * Everything needed to regenerate an angles sheet (except its title).
 *
 * Sheet code format: `AN<mode>-<layout><flags>-<seed>`
 *   mode    C = classify, M = measure, F = find the missing angle, X = mix
 *   layout  columns then rows, e.g. 34 = 3 columns × 4 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `ANM-24-482913`
 */
export interface AngleSettings {
  mode: AngleMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_ANGLE_SETTINGS: AngleSettings = {
  mode: "classify",
  layoutId: ANGLE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const ANGLES_CODEC = defineSheetCodec<AngleSettings>({
  prefix: "AN",
  defaults: DEFAULT_ANGLE_SETTINGS,
  layouts: ANGLE_LAYOUTS,
  choices: [{ key: "mode", letters: { classify: "C", measure: "M", missing: "F", mix: "X" } }],
  flags: [showNumbersFlag()],
});
