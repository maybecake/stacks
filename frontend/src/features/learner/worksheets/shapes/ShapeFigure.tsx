import React from "react";
import {
  equalSideGroups,
  fitToBox,
  interiorAngles,
  isRightAngle,
  parallelSideGroups,
  type Point,
} from "./geometry";

type ShapeFigureProps = {
  points: Point[];
  /** Tick marks on equal sides, arrows on parallel sides and squares in right angles. */
  marks?: boolean;
  label: string;
};

const VIEW_WIDTH = 120;
const VIEW_HEIGHT = 90;
const PAD = 10;
const TICK = 4;
const TICK_GAP = 3;
const ARROW = 4;
const RIGHT_ANGLE = 7;

const add = ([ax, ay]: Point, [bx, by]: Point, k = 1): Point => [ax + bx * k, ay + by * k];

/** Unit vector from a to b. */
function unit([ax, ay]: Point, [bx, by]: Point): Point {
  const len = Math.hypot(bx - ax, by - ay);
  return [(bx - ax) / len, (by - ay) / len];
}

/** `count` short strokes across the middle of a side. */
function ticks(a: Point, b: Point, count: number): string {
  const [ux, uy] = unit(a, b);
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return Array.from({ length: count }, (_, i) => {
    const c = add(mid, [ux, uy], (i - (count - 1) / 2) * TICK_GAP);
    const p = add(c, [-uy, ux], TICK);
    const q = add(c, [-uy, ux], -TICK);
    return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
  }).join("");
}

/** `count` chevrons a third of the way along a side, pointing in `dir`. */
function arrows(a: Point, b: Point, dir: Point, count: number): string {
  const [ux, uy] = dir;
  const at = add(a, [b[0] - a[0], b[1] - a[1]], 0.3);
  return Array.from({ length: count }, (_, i) => {
    const tip = add(at, dir, i * TICK_GAP);
    const back = add(tip, dir, -ARROW);
    const p = add(back, [-uy, ux], ARROW * 0.8);
    const q = add(back, [-uy, ux], -ARROW * 0.8);
    return `M${p[0]} ${p[1]}L${tip[0]} ${tip[1]}L${q[0]} ${q[1]}`;
  }).join("");
}

/** A small square in the corner at vertex `v` between neighbours a and b. */
function rightAngle(v: Point, a: Point, b: Point): string {
  const p = add(v, unit(v, a), RIGHT_ANGLE);
  const q = add(v, unit(v, b), RIGHT_ANGLE);
  const c = add(p, unit(v, b), RIGHT_ANGLE);
  return `M${p[0]} ${p[1]}L${c[0]} ${c[1]}L${q[0]} ${q[1]}`;
}

/** A polygon scaled to a fixed box, with optional geometry marks. */
const ShapeFigure: React.FC<ShapeFigureProps> = ({ points: raw, marks = false, label }) => {
  const points = fitToBox(raw, VIEW_WIDTH - 2 * PAD, VIEW_HEIGHT - 2 * PAD).map(([x, y]): Point => [
    x + PAD,
    y + PAD,
  ]);
  const n = points.length;
  const side = (i: number): [Point, Point] => [points[i], points[(i + 1) % n]];
  let markPath = "";
  if (marks) {
    equalSideGroups(points).forEach((g, i) => {
      if (g) markPath += ticks(...side(i), g);
    });
    const parallel = parallelSideGroups(points);
    parallel.forEach((g, i) => {
      if (!g) return;
      // Both arrows of a pair point the same way: along the first side of the pair.
      const first = parallel.indexOf(g);
      let dir = unit(...side(i));
      const ref = unit(...side(first));
      if (dir[0] * ref[0] + dir[1] * ref[1] < 0) dir = [-dir[0], -dir[1]];
      markPath += arrows(...side(i), dir, g);
    });
    interiorAngles(points).forEach((angle, i) => {
      if (isRightAngle(angle)) {
        markPath += rightAngle(points[i], points[(i + n - 1) % n], points[(i + 1) % n]);
      }
    });
  }

  return (
    <svg
      className="shape-figure"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={label}
    >
      <polygon
        className="shape-figure__outline"
        points={points.map((p) => p.join(",")).join(" ")}
      />
      {markPath && <path className="shape-figure__marks" d={markPath} />}
    </svg>
  );
};

export { ShapeFigure };
