import { gridLayout, type GridLayout } from "../gridLayout";
import { dealer, pick, randomInt, shuffle, uniqueProblems } from "../random";

export type MoneyMode = "count" | "change" | "shopping" | "mix";

/** Bills and coins, in cents, largest first. */
export const DENOMINATIONS = [500, 100, 25, 10, 5, 1] as const;
export type Denomination = (typeof DENOMINATIONS)[number];

interface CountProblem {
  kind: "count";
  /** Bills then coins, largest first. */
  pieces: Denomination[];
}

interface ChangeProblem {
  kind: "change";
  item: string;
  price: number;
  paid: number;
}

interface ShoppingProblem {
  kind: "shopping";
  items: { name: string; price: number }[];
  paid: number;
}

type MoneyDraw = CountProblem | ChangeProblem | ShoppingProblem;
export type MoneyProblem = MoneyDraw & { id: number };

export const MODE_OPTIONS: { id: MoneyMode; label: string; description: string }[] = [
  { id: "count", label: "Count money", description: "Coins & bills" },
  { id: "change", label: "Make change", description: "$5.00 − $3.45" },
  { id: "shopping", label: "Shopping", description: "Total & change" },
  { id: "mix", label: "Mix", description: "All three" },
];

export const MONEY_LAYOUTS: GridLayout[] = [
  gridLayout(2, 5),
  gridLayout(2, 6, "compact"),
  gridLayout(2, 4, "extra work space"),
];

/** Things to buy, with a believable price range in cents. */
const ITEMS: { name: string; min: number; max: number }[] = [
  { name: "pencil", min: 25, max: 95 },
  { name: "eraser", min: 25, max: 125 },
  { name: "notebook", min: 150, max: 495 },
  { name: "marker", min: 75, max: 225 },
  { name: "ruler", min: 95, max: 295 },
  { name: "glue stick", min: 85, max: 250 },
  { name: "folder", min: 45, max: 195 },
  { name: "box of crayons", min: 125, max: 395 },
  { name: "sticker pack", min: 99, max: 349 },
  { name: "juice box", min: 65, max: 175 },
  { name: "apple", min: 45, max: 125 },
  { name: "sandwich", min: 350, max: 795 },
  { name: "yo-yo", min: 199, max: 599 },
  { name: "comic book", min: 299, max: 899 },
  { name: "bouncy ball", min: 75, max: 250 },
  { name: "kite", min: 699, max: 1495 },
  { name: "board game", min: 999, max: 1899 },
];

/** Cents as dollars and cents: 345 → "$3.45". */
export const formatMoney = (cents: number) =>
  `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;

export const pieceTotal = (pieces: readonly number[]) => pieces.reduce((a, b) => a + b, 0);

function countProblem(rng: () => number): CountProblem {
  const bills = Array.from({ length: pick([0, 0, 1, 1, 2], rng) }, () =>
    pick([500, 100, 100] as const, rng),
  );
  // Fewer coins beside bills, so everything fits on one row.
  const coins = Array.from({ length: randomInt(rng, 3, 7 - 2 * bills.length) }, () =>
    pick([25, 25, 10, 10, 5, 1] as const, rng),
  );
  const pieces = [...bills, ...coins].sort((a, b) => b - a);
  return { kind: "count", pieces };
}

/** A price for an item: usually in 5¢ steps, sometimes any cent. */
function price({ min, max }: (typeof ITEMS)[number], rng: () => number): number {
  return rng() < 0.7
    ? randomInt(rng, Math.ceil(min / 5), Math.floor(max / 5)) * 5
    : randomInt(rng, min, max);
}

/** The smallest common bill that covers the amount: $1, $5, $10 or $20. */
const billFor = (cents: number) => [100, 500, 1000, 2000].find((b) => b > cents) ?? 2000;

function changeProblem(rng: () => number): ChangeProblem {
  const item = pick(ITEMS, rng);
  const cost = price(item, rng);
  // Usually the next bill up; sometimes a bigger one.
  const paid = rng() < 0.75 ? billFor(cost) : billFor(billFor(cost));
  return { kind: "change", item: item.name, price: cost, paid };
}

function shoppingProblem(rng: () => number): ShoppingProblem {
  // Two cheaper things, so the total stays under $20.
  const [a, b] = shuffle(
    ITEMS.filter((i) => i.max < 900),
    rng,
  );
  const items = [a, b].map((item) => ({ name: item.name, price: price(item, rng) }));
  return { kind: "shopping", items, paid: billFor(items[0].price + items[1].price) };
}

function problemKey(p: MoneyDraw): string {
  switch (p.kind) {
    case "count":
      return `c ${p.pieces.join(",")}`;
    case "change":
      return `m ${p.price} ${p.paid}`;
    case "shopping":
      return `s ${p.items.map((i) => i.price).join(",")}`;
  }
}

export function generateMoneyProblems(
  mode: MoneyMode,
  count: number,
  rng: () => number,
): MoneyProblem[] {
  const nextKind = dealer(["count", "change", "shopping"] as const, rng);
  const makers = { count: countProblem, change: changeProblem, shopping: shoppingProblem };
  return uniqueProblems(count, () => makers[mode === "mix" ? nextKind() : mode](rng), problemKey);
}
