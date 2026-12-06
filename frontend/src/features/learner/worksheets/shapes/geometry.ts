/** Plane geometry helpers for drawing and marking polygons. Points are [x, y], y pointing down. */
export type Point = [number, number];

const TOLERANCE = 1e-6;

export const distance = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(bx - ax, by - ay);

/** Side i runs from vertex i to vertex i + 1. */
export const sideLengths = (points: Point[]) =>
  points.map((p, i) => distance(p, points[(i + 1) % points.length]));

/** Interior angle at each vertex, in degrees (for a convex polygon). */
export function interiorAngles(points: Point[]): number[] {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    const u = [a[0] - p[0], a[1] - p[1]];
    const v = [b[0] - p[0], b[1] - p[1]];
    const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]));
    return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  });
}

export const isRightAngle = (degrees: number) => Math.abs(degrees - 90) < TOLERANCE;

/** For each side, a 1-based group number shared by sides of equal length, or 0 if it's unique. */
export function equalSideGroups(points: Point[]): number[] {
  const lengths = sideLengths(points);
  const groups = lengths.map(() => 0);
  let next = 1;
  lengths.forEach((len, i) => {
    if (groups[i]) return;
    const same = lengths.flatMap((other, j) =>
      Math.abs(other - len) < TOLERANCE * Math.max(1, len) ? [j] : [],
    );
    if (same.length > 1) {
      for (const j of same) groups[j] = next;
      next++;
    }
  });
  return groups;
}

/** For each side of a quadrilateral, 1 or 2 if it is parallel to its opposite side, else 0. */
export function parallelSideGroups(points: Point[]): number[] {
  if (points.length !== 4) return points.map(() => 0);
  const dir = (i: number): Point => {
    const [a, b] = [points[i], points[(i + 1) % 4]];
    return [b[0] - a[0], b[1] - a[1]];
  };
  const parallel = (i: number, j: number) => {
    const [u, v] = [dir(i), dir(j)];
    return Math.abs(u[0] * v[1] - u[1] * v[0]) < TOLERANCE * Math.hypot(...u) * Math.hypot(...v);
  };
  const groups = [0, 0, 0, 0];
  let next = 1;
  for (const [i, j] of [
    [0, 2],
    [1, 3],
  ]) {
    if (parallel(i, j)) {
      groups[i] = groups[j] = next;
      next++;
    }
  }
  return groups;
}

/** Smallest angle in degrees between the lines through two sides (0 = parallel). */
export function angleBetweenSides(points: Point[], i: number, j: number): number {
  const n = points.length;
  const dir = (k: number) =>
    Math.atan2(points[(k + 1) % n][1] - points[k][1], points[(k + 1) % n][0] - points[k][0]);
  const d = Math.abs(((dir(i) - dir(j)) * 180) / Math.PI) % 180;
  return Math.min(d, 180 - d);
}

/** True when the polygon turns the same way at every vertex. */
export function isConvex(points: Point[]): boolean {
  const n = points.length;
  const signs = points.map((p, i) => {
    const a = points[(i + 1) % n];
    const b = points[(i + 2) % n];
    return Math.sign((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0]));
  });
  return signs.every((s) => s === signs[0] && s !== 0);
}

export function rotate(points: Point[], radians: number): Point[] {
  const [c, s] = [Math.cos(radians), Math.sin(radians)];
  return points.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}

/** Scale and move points to fill a width × height box (keeping proportions), centered. */
export function fitToBox(points: Point[], width: number, height: number): Point[] {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const scale = Math.min(width / (maxX - minX || 1), height / (maxY - minY || 1));
  const dx = (width - (maxX - minX) * scale) / 2 - minX * scale;
  const dy = (height - (maxY - minY) * scale) / 2 - minY * scale;
  return points.map(([x, y]) => [x * scale + dx, y * scale + dy]);
}

/**
 * Number of lines of symmetry: each candidate axis through the centroid and a vertex or a side's
 * midpoint is checked by reflecting every vertex across it.
 */
export function symmetryLineCount(points: Point[]): number {
  const n = points.length;
  const cx = points.reduce((s, p) => s + p[0], 0) / n;
  const cy = points.reduce((s, p) => s + p[1], 0) / n;
  const size = Math.max(...sideLengths(points));
  const candidates = points.flatMap((p, i) => {
    const q = points[(i + 1) % n];
    return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as Point];
  });
  const axes: number[] = [];
  // Same line whichever way it points: compare directions modulo π.
  const sameAxis = (a: number, b: number) => {
    const d = Math.abs(a - b) % Math.PI;
    return Math.min(d, Math.PI - d) < 1e-6;
  };
  for (const [px, py] of candidates) {
    const angle = Math.atan2(py - cy, px - cx);
    const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
    const mirrors = points.every(([x, y]) => {
      const [rx, ry] = [x - cx, y - cy];
      const along = rx * ux + ry * uy;
      const image: Point = [cx + 2 * along * ux - rx, cy + 2 * along * uy - ry];
      return points.some((q) => distance(q, image) < 1e-6 * size);
    });
    if (mirrors && !axes.some((a) => sameAxis(a, angle))) axes.push(angle);
  }
  return axes.length;
}
