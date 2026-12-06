import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { GRAPH_LAYOUTS, type GraphMode } from "./graphs";

/**
 * Everything needed to regenerate a graphs & data sheet (except its title).
 *
 * Sheet code format: `GR<mode>-<layout><flags>-<seed>`
 *   mode    B = bar graphs, L = line plots, X = mix
 *   layout  columns then rows, e.g. 22 = 2 columns × 2 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `GRX-22-482913`
 */
export interface GraphSettings {
  mode: GraphMode;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_GRAPH_SETTINGS: GraphSettings = {
  mode: "mix",
  layoutId: GRAPH_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const GRAPHS_CODEC = defineSheetCodec<GraphSettings>({
  prefix: "GR",
  defaults: DEFAULT_GRAPH_SETTINGS,
  layouts: GRAPH_LAYOUTS,
  choices: [{ key: "mode", letters: { bar: "B", "line-plot": "L", mix: "X" } }],
  flags: [showNumbersFlag()],
});
