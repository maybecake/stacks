import React, { useId } from "react";
import { GRID_MAX_SIZE, type Point, type ShapeStyle } from "./areaPerimeter";

type ShapeDrawingProps = {
  points: Point[];
  style: ShapeStyle;
  unit: string;
};

/** Every shape is drawn in the same box, so labels print the same size on every card. */
const VIEW_WIDTH = 260;
const VIEW_HEIGHT = 140;
/** Room around labeled shapes for side labels (wider at the sides, where labels sit beside edges). */
const LABEL_PAD_X = 46;
const LABEL_PAD_Y = 22;
/** Grid shapes have no labels, so their squares get as big as the box allows. */
const GRID_PAD = 4;
const LABEL_OFFSET = 9;
/** Labeled shapes aren't to scale: no step is drawn shorter than this share of the whole side… */
const MIN_STEP_SHARE = 0.38;
/** …and a long thin shape can be stretched up to this much across, to make room for labels. */
const MAX_STRETCH = 2;

/**
 * Where each grid coordinate is drawn. To scale on a grid; for labeled shapes, short steps
 * (like a 1 cm notch on an 11 cm side) are stretched so their labels have room.
 */
function drawnPositions(values: number[], toScale: boolean): Map<number, number> {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const total = sorted[sorted.length - 1] - sorted[0];
  const positions = new Map<number, number>([[sorted[0], 0]]);
  for (let i = 1; i < sorted.length; i++) {
    const step = sorted[i] - sorted[i - 1];
    const drawn = toScale ? step : Math.max(step, total * MIN_STEP_SHARE);
    positions.set(sorted[i], positions.get(sorted[i - 1])! + drawn);
  }
  return positions;
}

/** Whether the corner at `index` turns inward (the inside corner of an L), for clockwise points. */
function isReflex(points: Point[], index: number): boolean {
  const n = points.length;
  const [ax, ay] = points[(index - 1 + n) % n];
  const [bx, by] = points[index % n];
  const [cx, cy] = points[(index + 1) % n];
  return (bx - ax) * (cy - by) - (by - ay) * (cx - bx) < 0;
}

/**
 * A rectilinear shape scaled to fit the box: either on unit squares to count, or as an outline
 * with every side's length written beside it.
 */
const ShapeDrawing: React.FC<ShapeDrawingProps> = ({ points, style, unit }) => {
  const clip = useId();
  const width = Math.max(...points.map(([x]) => x));
  const height = Math.max(...points.map(([, y]) => y));
  const toScale = style === "grid";
  const xs = drawnPositions(
    points.map(([x]) => x),
    toScale,
  );
  const ys = drawnPositions(
    points.map(([, y]) => y),
    toScale,
  );
  const drawnWidth = xs.get(width)!;
  const drawnHeight = ys.get(height)!;
  const [padX, padY] = toScale ? [GRID_PAD, GRID_PAD] : [LABEL_PAD_X, LABEL_PAD_Y];
  const fitX = (VIEW_WIDTH - 2 * padX) / drawnWidth;
  const fitY = (VIEW_HEIGHT - 2 * padY) / drawnHeight;
  // Grid squares are the same size on every card: big enough for the largest grid shape.
  const scale = toScale
    ? Math.min(
        (VIEW_WIDTH - 2 * padX) / GRID_MAX_SIZE[0],
        (VIEW_HEIGHT - 2 * padY) / GRID_MAX_SIZE[1],
      )
    : Math.min(fitX, fitY);
  const stretch = toScale ? 1 : MAX_STRETCH;
  const scaleX = Math.min(fitX, scale * stretch);
  const scaleY = Math.min(fitY, scale * stretch);
  // Center the shape in the box.
  const left = (VIEW_WIDTH - drawnWidth * scaleX) / 2;
  const top = (VIEW_HEIGHT - drawnHeight * scaleY) / 2;
  const at = ([x, y]: Point): Point => [left + xs.get(x)! * scaleX, top + ys.get(y)! * scaleY];
  const outline = points.map((p) => at(p).join(",")).join(" ");

  return (
    <svg
      className="shape-drawing"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={`Shape ${width} by ${height} ${unit}`}
    >
      {style === "grid" && (
        <>
          <defs>
            <clipPath id={clip}>
              <polygon points={outline} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip})`}>
            {Array.from({ length: width + 1 }, (_, i) => (
              <line
                key={`x${i}`}
                className="shape-drawing__grid"
                x1={left + i * scale}
                y1={top}
                x2={left + i * scale}
                y2={top + height * scale}
              />
            ))}
            {Array.from({ length: height + 1 }, (_, i) => (
              <line
                key={`y${i}`}
                className="shape-drawing__grid"
                x1={left}
                y1={top + i * scale}
                x2={left + width * scale}
                y2={top + i * scale}
              />
            ))}
          </g>
        </>
      )}
      <polygon className="shape-drawing__outline" points={outline} />
      {style === "labeled" &&
        points.map((p, i) => {
          const q = points[(i + 1) % points.length];
          const length = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
          const [x1, y1] = at(p);
          const [x2, y2] = at(q);
          // Outward normal of a clockwise edge is (dy, -dx). Edges meeting at the inner corner of
          // an L are labeled on the inside instead, so their two labels don't crowd the notch.
          const side = isReflex(points, i) || isReflex(points, i + 1) ? -1 : 1;
          const nx = side * Math.sign(y2 - y1);
          const ny = -side * Math.sign(x2 - x1);
          return (
            <text
              key={i}
              className="shape-drawing__label"
              x={(x1 + x2) / 2 + nx * LABEL_OFFSET}
              y={(y1 + y2) / 2 + ny * LABEL_OFFSET}
              textAnchor={nx > 0 ? "start" : nx < 0 ? "end" : "middle"}
              dominantBaseline="middle"
            >
              {length} {unit}
            </text>
          );
        })}
    </svg>
  );
};

export { ShapeDrawing };
