import { gridLayout, type GridLayout } from "../gridLayout";
import { pick, randomInt, uniqueProblems } from "../random";

export type OperationsLevel = "basic" | "parentheses" | "nested";
export type Operator = "+" | "−" | "×" | "÷";

export type Expr =
  | { kind: "num"; value: number }
  | { kind: "op"; op: Operator; left: Expr; right: Expr; value: number };

export interface OperationsProblem {
  id: number;
  /** Printed expression, e.g. "[(12 − 4) × 3 + 6] ÷ 5". */
  text: string;
  answer: number;
}

export const LEVEL_OPTIONS: { id: OperationsLevel; label: string; description: string }[] = [
  { id: "basic", label: "No parentheses", description: "3 + 4 × 2" },
  { id: "parentheses", label: "Parentheses", description: "(3 + 4) × 2 − 5" },
  { id: "nested", label: "Brackets", description: "[(8 − 2) × 3] ÷ 9" },
];

export const OPERATIONS_LAYOUTS: GridLayout[] = [
  gridLayout(2, 6),
  gridLayout(2, 8, "compact"),
  gridLayout(1, 8, "one per line, most work space"),
];

const OPERATORS: Operator[] = ["+", "−", "×", "÷"];
const PRECEDENCE: Record<Operator, number> = { "+": 1, "−": 1, "×": 2, "÷": 2 };
/** Every step stays a whole number from 0 to this, so problems are mental-math friendly. */
const MAX_VALUE = 150;
const MAX_FACTOR = 12;

const leaf = (value: number): Expr => ({ kind: "num", value });

/**
 * Combine two sub-expressions, adjusting so the result is a positive whole number within
 * range: subtraction is flipped to stay positive, a division by a plain number picks a divisor
 * that goes in exactly. Returns null when no adjustment works.
 */
function combine(op: Operator, left: Expr, right: Expr, rng: () => number): Expr | null {
  const L = left.value;
  const R = right.value;
  switch (op) {
    case "+":
      return L + R <= MAX_VALUE ? { kind: "op", op, left, right, value: L + R } : null;
    case "−":
      if (L === R) return null;
      return L > R
        ? { kind: "op", op, left, right, value: L - R }
        : { kind: "op", op, left: right, right: left, value: R - L };
    case "×":
      return L <= MAX_FACTOR && R <= MAX_FACTOR && L > 1 && R > 1
        ? { kind: "op", op, left, right, value: L * R }
        : null;
    case "÷": {
      if (right.kind === "num") {
        const divisors = [2, 3, 4, 5, 6, 7, 8, 9].filter((d) => L % d === 0 && L / d > 1);
        if (divisors.length === 0) return null;
        const d = pick(divisors, rng);
        return { kind: "op", op, left, right: leaf(d), value: L / d };
      }
      return R > 1 && L % R === 0 && L / R > 1
        ? { kind: "op", op, left, right, value: L / R }
        : null;
    }
  }
}

/** A random expression with `ops` operators, or null if this attempt didn't work out. */
export function randomExpr(ops: number, rng: () => number): Expr | null {
  if (ops === 0) return leaf(randomInt(rng, 2, MAX_FACTOR));
  const leftOps = randomInt(rng, 0, ops - 1);
  const left = randomExpr(leftOps, rng);
  const right = randomExpr(ops - 1 - leftOps, rng);
  if (!left || !right) return null;
  return combine(pick(OPERATORS, rng), left, right, rng);
}

/** Whether a child needs parentheses: lower precedence, or on the right of − or ÷ (a − (b + c)). */
function needsParens(child: Expr, parent: Operator, onRight: boolean): boolean {
  if (child.kind === "num") return false;
  const diff = PRECEDENCE[child.op] - PRECEDENCE[parent];
  return diff < 0 || (diff === 0 && onRight && (parent === "−" || parent === "÷"));
}

/**
 * Print an expression with only the parentheses it needs. Groups inside groups use brackets:
 * innermost ( ), then [ ]. Returns the text and how deeply groups are nested.
 */
export function renderExpr(expr: Expr): { text: string; depth: number } {
  if (expr.kind === "num") return { text: String(expr.value), depth: 0 };
  const side = (child: Expr, onRight: boolean) => {
    const inner = renderExpr(child);
    if (!needsParens(child, expr.op, onRight)) return inner;
    const depth = inner.depth + 1;
    const [open, close] = depth === 1 ? ["(", ")"] : ["[", "]"];
    return { text: `${open}${inner.text}${close}`, depth };
  };
  const left = side(expr.left, false);
  const right = side(expr.right, true);
  return {
    text: `${left.text} ${expr.op} ${right.text}`,
    depth: Math.max(left.depth, right.depth),
  };
}

const usesBothKinds = (text: string) => /[+−]/.test(text) && /[×÷]/.test(text);

/** Expressions for a level; each one mixes + or − with × or ÷, so the order really matters. */
export function generateOperationsProblems(
  level: OperationsLevel,
  count: number,
  rng: () => number,
): OperationsProblem[] {
  const opsRange: Record<OperationsLevel, [number, number]> = {
    basic: [2, 2],
    parentheses: [2, 3],
    nested: [3, 4],
  };
  const wantedDepth: Record<OperationsLevel, (depth: number) => boolean> = {
    basic: (d) => d === 0,
    parentheses: (d) => d === 1,
    nested: (d) => d === 2,
  };
  return uniqueProblems(
    count,
    () => {
      const expr = randomExpr(randomInt(rng, ...opsRange[level]), rng);
      if (!expr) return null;
      const { text, depth } = renderExpr(expr);
      if (!wantedDepth[level](depth) || !usesBothKinds(text)) return null;
      return { text, answer: expr.value };
    },
    (p) => p.text,
  );
}
