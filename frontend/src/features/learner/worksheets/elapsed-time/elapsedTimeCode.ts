import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { ELAPSED_LAYOUTS, type ElapsedMode, type MinuteStep } from "./elapsedTime";

/**
 * Everything needed to regenerate an elapsed time sheet (except its title).
 *
 * Sheet code format: `ET<mode><step>-<layout><flags>-<seed>`
 *   mode    C = clock faces, E = end time, S = start time, D = time spent, X = mix
 *   step    5 = times to 5 minutes, 1 = to the minute
 *   layout  columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `ETX5-24-482913`
 */
export interface ElapsedSettings {
  mode: ElapsedMode;
  step: MinuteStep;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_ELAPSED_SETTINGS: ElapsedSettings = {
  mode: "clocks",
  step: 5,
  layoutId: ELAPSED_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const ELAPSED_CODEC = defineSheetCodec<ElapsedSettings>({
  prefix: "ET",
  defaults: DEFAULT_ELAPSED_SETTINGS,
  layouts: ELAPSED_LAYOUTS,
  choices: [
    { key: "mode", letters: { clocks: "C", end: "E", start: "S", duration: "D", mix: "X" } },
    { key: "step", letters: { 5: "5", 1: "1" } },
  ],
  flags: [showNumbersFlag()],
});
