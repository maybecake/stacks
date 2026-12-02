import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { COORDINATE_LAYOUTS, type CoordinateMode } from "./coordinates";

/**
 * Everything needed to regenerate a coordinate plane sheet (except its title).
 *
 * Sheet code format: `CO<mode>-<layout><flags>-<seed>`
 *   mode    R = read points, P = plot points, X = mix
 *   layout  columns then rows, e.g. 22 = 2 columns × 2 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `COR-22-482913`
 */
export interface CoordinateSettings {
  mode: CoordinateMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_COORDINATE_SETTINGS: CoordinateSettings = {
  mode: "read",
  layoutId: COORDINATE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const COORDINATES_CODEC = defineSheetCodec<CoordinateSettings>({
  prefix: "CO",
  defaults: DEFAULT_COORDINATE_SETTINGS,
  layouts: COORDINATE_LAYOUTS,
  choices: [{ key: "mode", letters: { read: "R", plot: "P", mix: "X" } }],
  flags: [showNumbersFlag()],
});
