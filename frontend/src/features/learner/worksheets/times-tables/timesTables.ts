import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer } from "../random";

export type FactOperation = "multiply" | "divide" | "both";
/** One table ("7") or a range of tables ("6-9"). */
export type TableSet =
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12"
  | "2-5"
  | "6-9"
  | "10-12"
  | "2-12";

export interface FactProblem {
  id: number;
  a: number;
  op: "×" | "÷";
  b: number;
  answer: number;
}

export const OPERATION_OPTIONS: { id: FactOperation; label: string; description: string }[] = [
  { id: "multiply", label: "Multiply", description: "7 × 8" },
  { id: "divide", label: "Divide", description: "56 ÷ 8" },
  { id: "both", label: "Both", description: "Mix of × and ÷" },
];

export const TABLE_OPTIONS: { id: TableSet; label: string }[] = [
  { id: "2-5", label: "2s to 5s" },
  { id: "6-9", label: "6s to 9s" },
  { id: "10-12", label: "10s to 12s" },
  { id: "2-12", label: "All tables, 2s to 12s" },
  ...(["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const).map((t) => ({
    id: t,
    label: `Just the ${t}s`,
  })),
];

export const FACT_LAYOUTS: GridLayout[] = [
  gridLayout(5, 10),
  gridLayout(4, 10, "large"),
  gridLayout(5, 16),
  gridLayout(5, 20, "compact"),
];

/** Every table also gets multiplied by 1 to 12. */
const FACTORS = Array.from({ length: 12 }, (_, i) => i + 1);

export function tablesIn(set: TableSet): number[] {
  const [from, to = from] = set.split("-").map(Number);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

/**
 * A drill sheet: facts dealt from shuffled decks of every table × 1–12 (each table fact turned
 * either way round, or as division), so nothing repeats until every fact has had a turn.
 */
export function generateFactProblems(
  set: TableSet,
  operation: FactOperation,
  count: number,
  rng: () => number,
): FactProblem[] {
  const tables = tablesIn(set);
  // 6 × 7 and 7 × 6 are one fact when both tables are on the sheet (it's printed either way round).
  const facts = tables.flatMap((table) =>
    FACTORS.filter((factor) => !(tables.includes(factor) && factor < table)).map((factor) => [
      table,
      factor,
    ]),
  );
  const nextFact = dealer(facts, rng);
  const problems: FactProblem[] = [];
  let previous = "";
  while (problems.length < count) {
    const [table, factor] = nextFact();
    const divide = operation === "divide" || (operation === "both" && rng() < 0.5);
    const problem: Omit<FactProblem, "id"> = divide
      ? { a: table * factor, op: "÷", b: table, answer: factor }
      : rng() < 0.5
        ? { a: table, op: "×", b: factor, answer: table * factor }
        : { a: factor, op: "×", b: table, answer: table * factor };
    // Skip a fact that would sit right next to its twin where two decks meet.
    const key = `${problem.a}${problem.op}${problem.b}`;
    if (key === previous && facts.length > 1) continue;
    previous = key;
    problems.push({ ...problem, id: problems.length + 1 });
  }
  return problems;
}
