import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, randomInt, uniqueProblems } from "../random";

export type ElapsedMode = "clocks" | "end" | "start" | "duration" | "mix";
export type MinuteStep = 5 | 1;

export interface ElapsedProblem {
  id: number;
  /** Clocks: read two clock faces. End / start: find the missing time. Duration: from two times. */
  kind: Exclude<ElapsedMode, "mix">;
  /** Minutes after 12:00 on a 12-hour clock (0 to 719). */
  start: number;
  /** Minutes elapsed. */
  duration: number;
  end: number;
}

export const MODE_OPTIONS: { id: ElapsedMode; label: string; description: string }[] = [
  { id: "clocks", label: "Clock faces", description: "How long between?" },
  { id: "end", label: "End time", description: "Start + time spent" },
  { id: "start", label: "Start time", description: "End − time spent" },
  { id: "duration", label: "Time spent", description: "From two times" },
  { id: "mix", label: "Mix", description: "All four" },
];

export const STEP_OPTIONS: { id: MinuteStep; label: string; description: string }[] = [
  { id: 5, label: "5 minutes", description: "Like 2:45" },
  { id: 1, label: "Any minute", description: "Like 2:47" },
];

export const ELAPSED_LAYOUTS: GridLayout[] = [
  gridLayout(2, 4),
  gridLayout(2, 3, "large clocks"),
  gridLayout(3, 4, "small"),
];

const KINDS: Exclude<ElapsedMode, "mix">[] = ["clocks", "end", "start", "duration"];
export const HALF_DAY = 12 * 60;
/** Longest time spent, so problems stay within one stretch of the day. */
const MAX_DURATION = 4 * 60;

/** "2:05": a 12-hour clock time, never 0:xx. */
export function formatTime(minutes: number): string {
  const m = ((minutes % HALF_DAY) + HALF_DAY) % HALF_DAY;
  const hour = Math.floor(m / 60) || 12;
  return `${hour}:${String(m % 60).padStart(2, "0")}`;
}

/** "1 hr 20 min", "45 min" or "2 hr". */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} hr`, rest && `${rest} min`].filter(Boolean).join(" ");
}

export function generateElapsedProblems(
  mode: ElapsedMode,
  step: MinuteStep,
  count: number,
  rng: () => number,
): ElapsedProblem[] {
  const nextKind = dealer(KINDS, rng);
  return uniqueProblems(
    count,
    () => {
      const kind = mode === "mix" ? nextKind() : mode;
      const start = step * randomInt(rng, 0, HALF_DAY / step - 1);
      // At least 10 minutes; half the time under an hour, so both kinds of answers turn up.
      const max = rng() < 0.5 ? 55 : MAX_DURATION;
      const duration = step * randomInt(rng, Math.ceil(10 / step), Math.floor(max / step));
      return { kind, start, duration, end: (start + duration) % HALF_DAY };
    },
    (p) => `${p.kind} ${p.start} ${p.duration}`,
  );
}
