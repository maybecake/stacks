import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { PATTERN_LAYOUTS, type PatternMode, type RuleSteps } from "./patterns";

/**
 * Everything needed to regenerate a patterns & rules sheet (except its title).
 *
 * Sheet code format: `PT<mode><steps>-<layout><flags>-<seed>`
 *   mode    S = number patterns, T = in/out tables, P = two patterns, X = mix
 *   steps   1 = one-step rules, 2 = two-step rules, X = mix
 *   layout  columns then rows, e.g. 25 = 2 columns × 5 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `PTXX-25-482913`
 */
export interface PatternSettings {
  mode: PatternMode;
  steps: RuleSteps;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_PATTERN_SETTINGS: PatternSettings = {
  mode: "mix",
  steps: "mix",
  layoutId: PATTERN_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const PATTERNS_CODEC = defineSheetCodec<PatternSettings>({
  prefix: "PT",
  defaults: DEFAULT_PATTERN_SETTINGS,
  layouts: PATTERN_LAYOUTS,
  choices: [
    { key: "mode", letters: { sequence: "S", table: "T", pairs: "P", mix: "X" } },
    { key: "steps", letters: { one: "1", two: "2", mix: "X" } },
  ],
  flags: [showNumbersFlag()],
});
