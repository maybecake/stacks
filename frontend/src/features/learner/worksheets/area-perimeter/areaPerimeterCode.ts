import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import {
  SHAPE_LAYOUTS,
  type MeasureQuestion,
  type ShapeKind,
  type ShapeStyle,
} from "./areaPerimeter";

/**
 * Everything needed to regenerate an area & perimeter sheet (except its title).
 *
 * Sheet code format: `AP<question><shape><style>-<layout><flags>-<seed>`
 *   question  A = area, P = perimeter, B = both
 *   shape     R = rectangles, L = L-shapes, X = mix
 *   style     G = on a grid, L = labeled side lengths
 *   layout    columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags     U = unnumbered problems (optional)
 *   seed      6 digits
 * e.g. `APARG-24-482913`
 */
export interface ShapeSettings {
  question: MeasureQuestion;
  shape: ShapeKind;
  style: ShapeStyle;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_SHAPE_SETTINGS: ShapeSettings = {
  question: "area",
  shape: "rectangle",
  style: "grid",
  layoutId: SHAPE_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const SHAPE_CODEC = defineSheetCodec<ShapeSettings>({
  prefix: "AP",
  defaults: DEFAULT_SHAPE_SETTINGS,
  layouts: SHAPE_LAYOUTS,
  choices: [
    { key: "question", letters: { area: "A", perimeter: "P", both: "B" } },
    { key: "shape", letters: { rectangle: "R", "l-shape": "L", mix: "X" } },
    { key: "style", letters: { grid: "G", labeled: "L" } },
  ],
  flags: [showNumbersFlag()],
});
