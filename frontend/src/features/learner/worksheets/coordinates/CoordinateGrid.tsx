import React from "react";
import { GRID_SIZE, type LabeledPoint } from "./coordinates";

type CoordinateGridProps = {
  /** Points to draw; leave empty for a blank grid to plot on. */
  points: LabeledPoint[];
};

const CELL = 20;
/** Room for the axis numbers and names. */
const MARGIN_LEFT = 26;
const MARGIN_BOTTOM = 26;
const MARGIN_TOP = 14;
const MARGIN_RIGHT = 14;
const SIDE = GRID_SIZE * CELL;
const TICKS = Array.from({ length: GRID_SIZE + 1 }, (_, i) => i);

/** Screen position of a grid point (y counts up from the bottom). */
const toScreen = (x: number, y: number): [number, number] => [x * CELL, SIDE - y * CELL];

/** First-quadrant grid with numbered axes, optionally with lettered points. */
const CoordinateGrid: React.FC<CoordinateGridProps> = ({ points }) => (
  <svg
    className="coordinate-grid"
    viewBox={`${-MARGIN_LEFT} ${-MARGIN_TOP} ${SIDE + MARGIN_LEFT + MARGIN_RIGHT} ${SIDE + MARGIN_TOP + MARGIN_BOTTOM}`}
    role="img"
    aria-label={
      points.length
        ? `Grid with points ${points.map((p) => p.label).join(", ")}`
        : "Empty coordinate grid"
    }
  >
    {TICKS.map((i) => (
      <React.Fragment key={i}>
        <line className="coordinate-grid__line" x1={i * CELL} y1="0" x2={i * CELL} y2={SIDE} />
        <line className="coordinate-grid__line" x1="0" y1={i * CELL} x2={SIDE} y2={i * CELL} />
        <text className="coordinate-grid__tick" x={i * CELL} y={SIDE + 12} textAnchor="middle">
          {i}
        </text>
        <text
          className="coordinate-grid__tick"
          x={-6}
          y={SIDE - i * CELL}
          textAnchor="end"
          dominantBaseline="middle"
        >
          {i}
        </text>
      </React.Fragment>
    ))}
    <line className="coordinate-grid__axis" x1="0" y1={SIDE} x2={SIDE + 8} y2={SIDE} />
    <line className="coordinate-grid__axis" x1="0" y1={SIDE} x2="0" y2={-8} />
    <text
      className="coordinate-grid__axis-name"
      x={SIDE + 10}
      y={SIDE + 4}
      dominantBaseline="middle"
    >
      x
    </text>
    <text className="coordinate-grid__axis-name" x={4} y={-8} dominantBaseline="middle">
      y
    </text>
    {points.map((p) => {
      const [x, y] = toScreen(p.x, p.y);
      return (
        <g key={p.label}>
          <circle className="coordinate-grid__point" cx={x} cy={y} r="3.5" />
          <text className="coordinate-grid__label" x={x + 5} y={y - 6}>
            {p.label}
          </text>
        </g>
      );
    })}
  </svg>
);

export { CoordinateGrid };
