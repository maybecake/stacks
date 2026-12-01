import { decodeLayout, encodeLayout, findLayout } from "../gridLayout";
import { formatSeed } from "../random";
import { invertRecord, normalizeCode, type SheetCodec } from "../sheetCode";
import {
  FRACTION_LAYOUTS,
  type DenominatorMode,
  type FractionKind,
  type FractionOperation,
} from "./fractions";

/**
 * Everything needed to regenerate a fractions sheet (except its title).
 *
 * Sheet code format: `F<operation><kind><denominators>-<layout><flags>-<seed>`
 *   operation     A = add, S = subtract, X = both
 *   kind          P = proper, I = improper, M = mixed numbers, X = all types
 *   denominators  S = same, D = different, X = both
 *   layout        columns then rows, e.g. 24 = 2 columns × 4 rows
 *   flags         P = pie charts on the first row, U = unnumbered problems (both optional)
 *   seed          6 digits
 * e.g. `FAPS-24P-482913`
 */
export interface FractionSettings {
  operation: FractionOperation;
  kind: FractionKind;
  denominators: DenominatorMode;
  layoutId: string;
  /** Draw pie charts for the problems in the first row. */
  pies: boolean;
  showNumbers: boolean;
  seed: number;
}

const OPERATION_LETTERS: Record<FractionOperation, string> = { add: "A", subtract: "S", both: "X" };
const KIND_LETTERS: Record<FractionKind, string> = {
  proper: "P",
  improper: "I",
  mixed: "M",
  all: "X",
};
const DENOMINATOR_LETTERS: Record<DenominatorMode, string> = {
  same: "S",
  different: "D",
  both: "X",
};
const LETTER_TO_OPERATION = invertRecord(OPERATION_LETTERS);
const LETTER_TO_KIND = invertRecord(KIND_LETTERS);
const LETTER_TO_DENOMINATORS = invertRecord(DENOMINATOR_LETTERS);
const CODE_PATTERN = /^F([ASX])([PIMX])([SDX])-(\d)(\d)([PU]*)-(\d{6})$/;

export const DEFAULT_FRACTION_SETTINGS: FractionSettings = {
  operation: "add",
  kind: "proper",
  denominators: "same",
  layoutId: FRACTION_LAYOUTS[0].id,
  pies: true,
  showNumbers: true,
  seed: 0,
};

export function encodeFractions(settings: FractionSettings): string {
  const layout = findLayout(FRACTION_LAYOUTS, settings.layoutId);
  const type = `${OPERATION_LETTERS[settings.operation]}${KIND_LETTERS[settings.kind]}${DENOMINATOR_LETTERS[settings.denominators]}`;
  const flags = `${settings.pies ? "P" : ""}${settings.showNumbers ? "" : "U"}`;
  return `F${type}-${encodeLayout(layout)}${flags}-${formatSeed(settings.seed)}`;
}

/** Parse a sheet code (case- and whitespace-insensitive); returns null if it isn't valid. */
export function decodeFractions(code: string): FractionSettings | null {
  const match = CODE_PATTERN.exec(normalizeCode(code));
  if (!match) return null;
  const [, operation, kind, denominators, cols, rows, flags, seed] = match;

  const layout = decodeLayout(FRACTION_LAYOUTS, cols, rows);
  if (!layout) return null;

  return {
    operation: LETTER_TO_OPERATION[operation],
    kind: LETTER_TO_KIND[kind],
    denominators: LETTER_TO_DENOMINATORS[denominators],
    layoutId: layout.id,
    pies: flags.includes("P"),
    showNumbers: !flags.includes("U"),
    seed: Number(seed),
  };
}

export const FRACTIONS_CODEC: SheetCodec<FractionSettings> = {
  defaults: DEFAULT_FRACTION_SETTINGS,
  encode: encodeFractions,
  decode: decodeFractions,
};
