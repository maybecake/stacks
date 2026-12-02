import { defineSheetCodec, showNumbersFlag } from "../sheetCode";
import { VOLUME_LAYOUTS, type PrismStyle } from "./volume";

/**
 * Everything needed to regenerate a volume sheet (except its title).
 *
 * Sheet code format: `VO<style>-<layout><flags>-<seed>`
 *   style   C = count unit cubes, L = labeled edges, X = mix
 *   layout  columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags   U = unnumbered problems (optional)
 *   seed    6 digits
 * e.g. `VOC-24-482913`
 */
export interface VolumeSettings {
  style: PrismStyle;
  layoutId: string;
  showNumbers: boolean;
  seed: number;
}

export const DEFAULT_VOLUME_SETTINGS: VolumeSettings = {
  style: "cubes",
  layoutId: VOLUME_LAYOUTS[0].id,
  showNumbers: true,
  seed: 0,
};

export const VOLUME_CODEC = defineSheetCodec<VolumeSettings>({
  prefix: "VO",
  defaults: DEFAULT_VOLUME_SETTINGS,
  layouts: VOLUME_LAYOUTS,
  choices: [{ key: "style", letters: { cubes: "C", labeled: "L", mix: "X" } }],
  flags: [showNumbersFlag()],
});
