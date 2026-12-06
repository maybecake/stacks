import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { SHAPE_LAYOUTS, type ShapeMode } from "./shapes";

/**
 * Everything needed to regenerate a classifying shapes sheet (except its title).
 *
 * Sheet code format: `CS<mode>-<layout><flags>-<seed>`
 *   mode    T = triangles, Q = quadrilaterals, S = symmetry, X = mix
 *   layout  columns then rows, e.g. 34 = 3 columns × 4 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `CSX-34-482913`
 */
export interface ShapeSettings {
  mode: ShapeMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_SHAPE_SETTINGS: ShapeSettings = {
  mode: "mix",
  layoutId: SHAPE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const SHAPES_CODEC = defineSheetCodec<ShapeSettings>({
  prefix: "CS",
  defaults: DEFAULT_SHAPE_SETTINGS,
  layouts: SHAPE_LAYOUTS,
  choices: [
    { key: "mode", letters: { triangles: "T", quadrilaterals: "Q", symmetry: "S", mix: "X" } },
  ],
  flags: [showNumbersFlag()],
});
