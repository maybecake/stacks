import React from "react";
import { CUBE_MAX_SIZE } from "./volume";

type PrismDrawingProps = {
  length: number;
  width: number;
  height: number;
  /** Draw every unit cube's edges, or just the outline with labeled edges. */
  cubes: boolean;
  unit: string;
};

const VIEW_WIDTH = 240;
const VIEW_HEIGHT = 150;
/** Oblique projection: each unit of depth goes this far right and up. */
const DEPTH_X = 0.5;
const DEPTH_Y = -0.35;
const CUBE_PAD = 6;
const LABEL_PAD_X = 44;
const LABEL_PAD_Y = 20;
const LABEL_OFFSET = 10;
/** Labeled prisms aren't to scale: no edge is drawn shorter than this share of the longest. */
const MIN_EDGE_SHARE = 0.45;

type Point = [number, number];

/** Size of the drawing in units: front face plus the depth going back. */
function extent(l: number, w: number, h: number): Point {
  return [l + w * DEPTH_X, h - w * DEPTH_Y];
}

/**
 * A box drawn in oblique projection, front face toward the viewer. Cube drawings share one cube
 * size across the sheet; labeled ones are scaled to fill the box.
 */
const PrismDrawing: React.FC<PrismDrawingProps> = ({ length, width, height, cubes, unit }) => {
  const longest = Math.max(length, width, height);
  const [l, w, h] = cubes
    ? [length, width, height]
    : [length, width, height].map((d) => Math.max(d, longest * MIN_EDGE_SHARE));
  const [padX, padY] = cubes ? [CUBE_PAD, CUBE_PAD] : [LABEL_PAD_X, LABEL_PAD_Y];
  const [fitW, fitH] = cubes ? extent(...CUBE_MAX_SIZE) : extent(l, w, h);
  const scale = Math.min((VIEW_WIDTH - 2 * padX) / fitW, (VIEW_HEIGHT - 2 * padY) / fitH);
  const [drawnW, drawnH] = extent(l, w, h);
  // Front-bottom-left corner, placed so the whole drawing is centered.
  const originX = (VIEW_WIDTH - drawnW * scale) / 2;
  const originY = (VIEW_HEIGHT + drawnH * scale) / 2;
  /** Screen point for (x along the length, y up the height, z back into the depth). */
  const at = (x: number, y: number, z: number): Point => [
    originX + (x + z * DEPTH_X) * scale,
    originY + (-y + z * DEPTH_Y) * scale,
  ];
  const poly = (...points: Point[]) => points.map((p) => p.join(",")).join(" ");
  const line = (key: string, a: Point, b: Point) => (
    <line key={key} className="prism-drawing__edge" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
  );
  const range = (n: number) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 1);

  return (
    <svg
      className="prism-drawing"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={`Box ${length} by ${width} by ${height} ${unit}`}
    >
      <polygon
        className="prism-drawing__face prism-drawing__face--front"
        points={poly(at(0, 0, 0), at(l, 0, 0), at(l, h, 0), at(0, h, 0))}
      />
      <polygon
        className="prism-drawing__face prism-drawing__face--top"
        points={poly(at(0, h, 0), at(l, h, 0), at(l, h, w), at(0, h, w))}
      />
      <polygon
        className="prism-drawing__face prism-drawing__face--side"
        points={poly(at(l, 0, 0), at(l, h, 0), at(l, h, w), at(l, 0, w))}
      />
      {cubes && (
        <g className="prism-drawing__cubes">
          {range(l).map((x) => line(`fx${x}`, at(x, 0, 0), at(x, h, 0)))}
          {range(h).map((y) => line(`fy${y}`, at(0, y, 0), at(l, y, 0)))}
          {range(l).map((x) => line(`tx${x}`, at(x, h, 0), at(x, h, w)))}
          {range(w).map((z) => line(`tz${z}`, at(0, h, z), at(l, h, z)))}
          {range(w).map((z) => line(`sz${z}`, at(l, 0, z), at(l, h, z)))}
          {range(h).map((y) => line(`sy${y}`, at(l, y, 0), at(l, y, w)))}
        </g>
      )}
      {!cubes && (
        <>
          <text
            className="prism-drawing__label"
            x={at(l / 2, 0, 0)[0]}
            y={at(l / 2, 0, 0)[1] + LABEL_OFFSET}
            textAnchor="middle"
            dominantBaseline="hanging"
          >
            {length} {unit}
          </text>
          <text
            className="prism-drawing__label"
            x={at(0, h / 2, 0)[0] - LABEL_OFFSET / 2}
            y={at(0, h / 2, 0)[1]}
            textAnchor="end"
            dominantBaseline="middle"
          >
            {height} {unit}
          </text>
          <text
            className="prism-drawing__label"
            x={at(l, 0, w / 2)[0] + LABEL_OFFSET / 2}
            y={at(l, 0, w / 2)[1] + LABEL_OFFSET / 2}
            textAnchor="start"
            dominantBaseline="hanging"
          >
            {width} {unit}
          </text>
        </>
      )}
    </svg>
  );
};

export { PrismDrawing };
