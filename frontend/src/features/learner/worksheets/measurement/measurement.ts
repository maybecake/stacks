import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, uniqueProblems } from "../random";

export type UnitSystem = "customary" | "metric" | "time" | "mix";
export type ConversionDirection = "down" | "up" | "mixed" | "all";

export interface Unit {
  one: string;
  many: string;
}

/** 1 `big` = `factor` `small`, e.g. 1 ft = 12 in. */
export interface Conversion {
  system: Exclude<UnitSystem, "mix">;
  big: Unit;
  small: Unit;
  factor: number;
}

export interface MeasurementProblem {
  id: number;
  conversion: Conversion;
  kind: Exclude<ConversionDirection, "all">;
  /** Down: `amount` big units. Up: `amount` small units. Mixed: `amount` big plus `extra` small. */
  amount: number;
  extra: number;
  answer: number;
}

export const SYSTEM_OPTIONS: { id: UnitSystem; label: string; description: string }[] = [
  { id: "customary", label: "Customary", description: "ft, lb, gal…" },
  { id: "metric", label: "Metric", description: "m, kg, L…" },
  { id: "time", label: "Time", description: "hr, min, days…" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const DIRECTION_OPTIONS: { id: ConversionDirection; label: string }[] = [
  { id: "down", label: "Larger to smaller units (5 ft = ☐ in)" },
  { id: "up", label: "Smaller to larger units (36 in = ☐ ft)" },
  { id: "mixed", label: "Mixed units (2 ft 5 in = ☐ in)" },
  { id: "all", label: "All of these" },
];

export const MEASUREMENT_LAYOUTS: GridLayout[] = [
  gridLayout(2, 8),
  gridLayout(3, 8, "compact"),
  gridLayout(2, 6, "large"),
];

const unit = (one: string, many = one): Unit => ({ one, many });

export const CONVERSIONS: Conversion[] = [
  { system: "customary", big: unit("ft"), small: unit("in"), factor: 12 },
  { system: "customary", big: unit("yd"), small: unit("ft"), factor: 3 },
  { system: "customary", big: unit("yd"), small: unit("in"), factor: 36 },
  { system: "customary", big: unit("lb"), small: unit("oz"), factor: 16 },
  { system: "customary", big: unit("gal"), small: unit("qt"), factor: 4 },
  { system: "customary", big: unit("qt"), small: unit("pt"), factor: 2 },
  { system: "customary", big: unit("pt"), small: unit("cup", "cups"), factor: 2 },
  { system: "metric", big: unit("m"), small: unit("cm"), factor: 100 },
  { system: "metric", big: unit("cm"), small: unit("mm"), factor: 10 },
  { system: "metric", big: unit("km"), small: unit("m"), factor: 1000 },
  { system: "metric", big: unit("kg"), small: unit("g"), factor: 1000 },
  { system: "metric", big: unit("L"), small: unit("mL"), factor: 1000 },
  { system: "time", big: unit("hour", "hours"), small: unit("minute", "minutes"), factor: 60 },
  { system: "time", big: unit("minute", "minutes"), small: unit("second", "seconds"), factor: 60 },
  { system: "time", big: unit("day", "days"), small: unit("hour", "hours"), factor: 24 },
  { system: "time", big: unit("week", "weeks"), small: unit("day", "days"), factor: 7 },
  { system: "time", big: unit("year", "years"), small: unit("month", "months"), factor: 12 },
];

const KINDS: Exclude<ConversionDirection, "all">[] = ["down", "up", "mixed"];

export const unitName = (u: Unit, amount: number) => (amount === 1 ? u.one : u.many);

/** The conversions a sheet uses, for its problems and its reference chart. */
export function conversionsFor(system: UnitSystem): Conversion[] {
  return CONVERSIONS.filter((c) => system === "mix" || c.system === system);
}

/** Bigger factors get smaller amounts, so answers stay in a sensible range (≤ about 10,000). */
function amountFor(factor: number, rng: () => number): number {
  return randomInt(rng, 2, factor >= 1000 ? 9 : factor >= 60 ? 10 : 12);
}

export function generateMeasurementProblems(
  options: { system: UnitSystem; direction: ConversionDirection },
  count: number,
  rng: () => number,
): MeasurementProblem[] {
  const conversions = conversionsFor(options.system);
  const nextKind = dealer(KINDS, rng);
  return uniqueProblems(
    count,
    () => {
      const conversion = pick(conversions, rng);
      const kind = options.direction === "all" ? nextKind() : options.direction;
      const { factor } = conversion;
      const amount = amountFor(factor, rng);
      if (kind === "down") return { conversion, kind, amount, extra: 0, answer: amount * factor };
      if (kind === "up")
        return { conversion, kind, amount: amount * factor, extra: 0, answer: amount };
      // Mixed: some whole big units plus a part, e.g. 2 ft 5 in → 29 in. Metric parts are rounder.
      const extra =
        factor >= 100 ? (factor / 10) * randomInt(rng, 1, 9) : randomInt(rng, 1, factor - 1);
      return { conversion, kind, amount, extra, answer: amount * factor + extra };
    },
    (p) => `${p.kind} ${p.conversion.big.one} ${p.conversion.small.one} ${p.amount} ${p.extra}`,
  );
}
