import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, shuffle, uniqueProblems } from "../random";

export type GraphMode = "bar" | "line-plot" | "mix";

interface BarTopic {
  title: string;
  axis: string;
  categories: string[];
  /** e.g. (c) => `How many students chose ${c}?` */
  howMany: (category: string) => string;
  /** e.g. (a, b) => `How many more students chose ${a} than ${b}?` */
  howManyMore: (a: string, b: string) => string;
  total: string;
  most: string;
  fewest: string;
}

interface LinePlotTopic {
  title: string;
  unit: string;
  /** e.g. (v) => `How many pencils are longer than ${v} inch?` */
  moreThan: (value: string) => string;
  difference: string;
  /** e.g. (v) => `If you lay all the ${v}-inch pencils end to end, how long is the line?` */
  totalAt: (value: string) => string;
  mostCommon: string;
}

/** A bar graph: one value per category, drawn on a scale that counts by `scale`. */
export interface BarGraphProblem {
  kind: "bar";
  topic: number;
  categories: string[];
  values: number[];
  scale: number;
  questions: string[];
}

/** A line plot of measurements in 1/den steps, from `start` to `start + steps / den`. */
export interface LinePlotProblem {
  kind: "line-plot";
  topic: number;
  den: number;
  /** First tick, in 1/den steps. */
  start: number;
  /** Number of Xs over each tick. */
  counts: number[];
  questions: string[];
}

type GraphDraw = BarGraphProblem | LinePlotProblem;
export type GraphProblem = GraphDraw & { id: number };

export const MODE_OPTIONS: { id: GraphMode; label: string; description: string }[] = [
  { id: "bar", label: "Bar graphs", description: "Read & compare" },
  { id: "line-plot", label: "Line plots", description: "Fraction measurements" },
  { id: "mix", label: "Mix", description: "Both" },
];

export const GRAPH_LAYOUTS: GridLayout[] = [gridLayout(2, 2), gridLayout(1, 3, "wide")];

export const BAR_TOPICS: BarTopic[] = [
  {
    title: "Favorite Fruit",
    axis: "Students",
    categories: ["Apple", "Banana", "Grape", "Orange", "Pear"],
    howMany: (c) => `How many students chose ${c.toLowerCase()}?`,
    howManyMore: (a, b) =>
      `How many more students chose ${a.toLowerCase()} than ${b.toLowerCase()}?`,
    total: "How many students voted in all?",
    most: "Which fruit was the most popular?",
    fewest: "Which fruit was the least popular?",
  },
  {
    title: "Books Read This Week",
    axis: "Books",
    categories: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    howMany: (c) => `How many books were read on ${DAYS[c]}?`,
    howManyMore: (a, b) => `How many more books were read on ${DAYS[a]} than on ${DAYS[b]}?`,
    total: "How many books were read in all?",
    most: "On which day were the most books read?",
    fewest: "On which day were the fewest books read?",
  },
  {
    title: "Pets in Our Class",
    axis: "Pets",
    categories: ["Dog", "Cat", "Fish", "Bird"],
    howMany: (c) => `How many ${PLURALS[c]} are there?`,
    howManyMore: (a, b) => `How many more ${PLURALS[a]} are there than ${PLURALS[b]}?`,
    total: "How many pets are there in all?",
    most: "Which pet is the most common?",
    fewest: "Which pet is the least common?",
  },
  {
    title: "Cans Collected",
    axis: "Cans",
    categories: ["Room 1", "Room 2", "Room 3", "Room 4"],
    howMany: (c) => `How many cans did ${c} collect?`,
    howManyMore: (a, b) => `How many more cans did ${a} collect than ${b}?`,
    total: "How many cans were collected in all?",
    most: "Which room collected the most cans?",
    fewest: "Which room collected the fewest cans?",
  },
  {
    title: "Favorite Sport",
    axis: "Votes",
    categories: ["Soccer", "Hockey", "Tennis", "Golf", "Track"],
    howMany: (c) => `How many votes did ${c.toLowerCase()} get?`,
    howManyMore: (a, b) =>
      `How many more votes did ${a.toLowerCase()} get than ${b.toLowerCase()}?`,
    total: "How many votes were there in all?",
    most: "Which sport got the most votes?",
    fewest: "Which sport got the fewest votes?",
  },
];

const DAYS: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
};
const PLURALS: Record<string, string> = { Dog: "dogs", Cat: "cats", Fish: "fish", Bird: "birds" };

export const LINE_PLOT_TOPICS: LinePlotTopic[] = [
  {
    title: "Pencil Lengths (inches)",
    unit: "inch",
    moreThan: (v) => `How many pencils are longer than ${v} inches?`,
    difference: "How much longer is the longest pencil than the shortest?",
    totalAt: (v) => `All the ${v}-inch pencils are laid end to end. How long is the line?`,
    mostCommon: "Which pencil length is the most common?",
  },
  {
    title: "Daily Rainfall (inches)",
    unit: "inch",
    moreThan: (v) => `On how many days did more than ${v} inches of rain fall?`,
    difference: "What is the difference between the most and the least rain in a day?",
    totalAt: (v) => `How much rain fell in all on the days with ${v} inches?`,
    mostCommon: "Which amount of rain happened most often?",
  },
  {
    title: "Water in Each Bottle (liters)",
    unit: "liter",
    moreThan: (v) => `How many bottles hold more than ${v} liters?`,
    difference: "How much more water is in the fullest bottle than the emptiest?",
    totalAt: (v) => `All the ${v}-liter bottles are poured into a tub. How much water is in it?`,
    mostCommon: "Which amount of water is the most common?",
  },
  {
    title: "Ribbon Pieces (feet)",
    unit: "foot",
    moreThan: (v) => `How many ribbon pieces are longer than ${v} feet?`,
    difference: "How much longer is the longest piece than the shortest?",
    totalAt: (v) => `What is the total length of all the ${v}-foot pieces?`,
    mostCommon: "Which ribbon length is the most common?",
  },
];

const GLYPHS: Record<string, string> = {
  "1/2": "½",
  "1/4": "¼",
  "3/4": "¾",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞",
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** `steps` 1/den steps as a whole number and a simplified fraction glyph: 10/8 → "1¼". */
export function formatSteps(steps: number, den: number): string {
  const whole = Math.floor(steps / den);
  const rest = steps % den;
  if (rest === 0) return String(whole);
  const g = gcd(rest, den);
  const glyph = GLYPHS[`${rest / g}/${den / g}`];
  return whole > 0 ? `${whole}${glyph}` : glyph;
}

/** A value from the line-plot tick index. */
export const tickValue = (p: LinePlotProblem, tick: number) => formatSteps(p.start + tick, p.den);

function barGraph(rng: () => number): BarGraphProblem {
  const topic = randomInt(rng, 0, BAR_TOPICS.length - 1);
  const { categories } = BAR_TOPICS[topic];
  const scale = pick([1, 2, 5, 10], rng);
  // Up to 10 grid steps; a single most and a single fewest so those questions have one answer.
  let values: number[];
  do values = categories.map(() => randomInt(rng, 1, 10) * scale);
  while (
    values.filter((v) => v === Math.max(...values)).length > 1 ||
    values.filter((v) => v === Math.min(...values)).length > 1
  );
  const t = BAR_TOPICS[topic];
  const [a, b] = shuffle(
    categories.map((_, i) => i),
    rng,
  );
  const [hi, lo] = values[a] > values[b] ? [a, b] : [b, a];
  const others = categories.filter((_, i) => i !== a && i !== b);
  const read = pick(others, rng);
  const questions = shuffle(
    [
      t.howMany(read),
      t.howManyMore(categories[hi], categories[lo]),
      pick([t.total, t.most, t.fewest], rng),
    ],
    rng,
  );
  return { kind: "bar", topic, categories, values, scale, questions };
}

function linePlot(rng: () => number): LinePlotProblem {
  const topic = randomInt(rng, 0, LINE_PLOT_TOPICS.length - 1);
  const den = pick([2, 4, 8], rng);
  const ticks = den === 2 ? randomInt(rng, 5, 7) : randomInt(rng, 5, 9);
  const start = randomInt(rng, 1, 2 * den);
  // 10–15 measurements with one most common value, at most 6 high.
  let counts: number[];
  do counts = Array.from({ length: ticks }, () => pick([0, 1, 1, 2, 2, 3, 4], rng));
  while (
    counts.reduce((s, c) => s + c) < 10 ||
    counts.reduce((s, c) => s + c) > 15 ||
    counts[0] === 0 ||
    counts[ticks - 1] === 0 ||
    counts.filter((c) => c === Math.max(...counts)).length > 1
  );
  const t = LINE_PLOT_TOPICS[topic];
  const p = { kind: "line-plot" as const, topic, den, start, counts, questions: [] as string[] };
  const middle = randomInt(rng, 1, ticks - 2);
  const repeated = counts.flatMap((c, i) => (c >= 2 ? [i] : []));
  p.questions = shuffle(
    [
      t.moreThan(tickValue(p, middle)),
      pick([t.difference, t.mostCommon], rng),
      t.totalAt(tickValue(p, pick(repeated, rng))),
    ],
    rng,
  );
  return p;
}

export function generateGraphProblems(
  mode: GraphMode,
  count: number,
  rng: () => number,
): GraphProblem[] {
  const nextKind = dealer(["bar", "line-plot"] as const, rng);
  return uniqueProblems(
    count,
    () => ((mode === "mix" ? nextKind() : mode) === "bar" ? barGraph(rng) : linePlot(rng)),
    (p) => `${p.kind} ${p.topic}`,
  );
}
