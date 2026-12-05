import { decodeLayout, encodeLayout, findLayout, type GridLayout } from "./gridLayout";
import { formatSeed } from "./random";

/**
 * Shared pieces for sheet codes: short, printable strings that capture every setting
 * (plus the seed) needed to regenerate a worksheet exactly.
 */

/** Converts a generator's settings (including its seed) to and from a sheet code. */
export interface SheetCodec<S extends { seed: number }> {
  defaults: S;
  encode: (settings: S) => string;
  decode: (code: string) => S | null;
}

/** Flip a value → letter map into letter → value, for decoding single-letter options. */
export function invertRecord<K extends string | number>(
  record: Record<K, string>,
): Record<string, K> {
  return Object.fromEntries(
    (Object.keys(record) as K[]).map((key) => [record[key], key]),
  ) as Record<string, K>;
}

/** Normalize user input before matching it against a code pattern. */
export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

/** A setting written as one of a fixed set of letters, e.g. operation → A / S / X. */
export interface CodeChoice<S> {
  key: keyof S & string;
  letters: Record<string, string>;
}

/** A boolean setting written as a single optional letter in the flags. */
export interface CodeFlag<S> {
  key: keyof S & string;
  letter: string;
  /** Write the letter when the setting is false instead of true (e.g. U = unnumbered). */
  whenFalse?: boolean;
}

export interface SheetCodecSpec<S> {
  /** Identifies the generator, e.g. "MU" for multiplication. */
  prefix: string;
  defaults: S;
  layouts: readonly GridLayout[];
  /** Written straight after the prefix, in order. */
  choices?: CodeChoice<S>[];
  /** Optional letters after the layout digits, in order. */
  flags?: CodeFlag<S>[];
}

/** The "show problem numbers" flag every generator has: U marks an unnumbered sheet. */
export function showNumbersFlag<S extends { showNumbers: boolean }>(): CodeFlag<S> {
  return { key: "showNumbers", letter: "U", whenFalse: true };
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Builds a codec for the common code shape `<prefix><choices>-<cols><rows><flags>-<seed>`,
 * e.g. `MU22-34A-482913`. Settings missing from the code keep their defaults.
 */
export function defineSheetCodec<S extends { seed: number; layoutId: string }>(
  spec: SheetCodecSpec<S>,
): SheetCodec<S> {
  const { prefix, defaults, layouts, choices = [], flags = [] } = spec;
  const decoders = choices.map((c) => invertRecord(c.letters));
  const choicePatterns = choices.map(
    (c) => `(${Object.values(c.letters).map(escapeRegExp).join("|")})`,
  );
  const flagClass = flags.map((f) => escapeRegExp(f.letter)).join("");
  const pattern = new RegExp(
    // One digit of columns, then one or two of rows (5 × 20 → "520"), then flag letters.
    `^${escapeRegExp(prefix)}${choicePatterns.join("")}-(\\d)(\\d{1,2})([${flagClass}]*)-(\\d{6})$`,
  );
  const read = (settings: S, key: keyof S & string) => (settings as Record<string, unknown>)[key];

  function encode(settings: S): string {
    const choiceText = choices.map((c) => c.letters[String(read(settings, c.key))]).join("");
    const layout = findLayout(layouts, settings.layoutId);
    const flagText = flags
      .filter((f) => Boolean(read(settings, f.key)) !== Boolean(f.whenFalse))
      .map((f) => f.letter)
      .join("");
    return `${prefix}${choiceText}-${encodeLayout(layout)}${flagText}-${formatSeed(settings.seed)}`;
  }

  function decode(code: string): S | null {
    const match = pattern.exec(normalizeCode(code));
    if (!match) return null;
    const groups = match.slice(1);
    const [cols, rows, flagText, seed] = groups.slice(choices.length);
    const layout = decodeLayout(layouts, cols, rows);
    if (!layout) return null;

    const settings: Record<string, unknown> = {
      ...defaults,
      layoutId: layout.id,
      seed: Number(seed),
    };
    choices.forEach((c, i) => {
      const value = decoders[i][groups[i]];
      // Keep numeric settings numeric (letters are always strings).
      settings[c.key] = typeof read(defaults, c.key) === "number" ? Number(value) : value;
    });
    for (const f of flags) settings[f.key] = flagText.includes(f.letter) !== Boolean(f.whenFalse);
    return settings as S;
  }

  return { defaults, encode, decode };
}
