import React from "react";
import type { AngleArc, AngleFigure } from "./angles";

type AngleDiagramProps = {
  figure: AngleFigure;
};

const RAY = 100;
const ARC = 24;
const SQUARE = 11;
const LABEL_GAP = 15;
/** Half a label's width, for keeping it clear of the rays. */
const LABEL_HALF_WIDTH = 16;
/**
 * Every figure opens upward from its vertex, so one view box (the upper half of a circle around
 * the vertex) fits them all, and rays and labels print the same size on every card.
 */
const VIEW_BOX = "-122 -118 244 128";

/** Point at `radius` along a direction in degrees (counterclockwise from pointing right). */
function polar(degrees: number, radius: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [radius * Math.cos(radians), -radius * Math.sin(radians)];
}

function arcPath({ from, to }: AngleArc): string {
  const [x1, y1] = polar(from, ARC);
  const [x2, y2] = polar(to, ARC);
  const large = to - from > 180 ? 1 : 0;
  // sweep-flag 0 runs counterclockwise on screen (y grows downward).
  return `M${x1} ${y1} A${ARC} ${ARC} 0 ${large} 0 ${x2} ${y2}`;
}

function squarePath({ from, to }: AngleArc): string {
  const [ux, uy] = polar(from, SQUARE);
  const [vx, vy] = polar(to, SQUARE);
  return `M${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy}`;
}

/** Labels sit further out on narrow angles so they clear both rays (but not past the rays' ends). */
function labelPoint({ from, to }: AngleArc): [number, number] {
  const half = ((to - from) / 2) * (Math.PI / 180);
  const clear = (LABEL_HALF_WIDTH + 2) / Math.sin(Math.min(half, Math.PI / 2));
  return polar((from + to) / 2, Math.min(RAY, Math.max(ARC + LABEL_GAP, clear)));
}

/** Rays from one vertex with arcs (or square corners) marking the angles between them. */
const AngleDiagram: React.FC<AngleDiagramProps> = ({ figure }) => (
  <svg className="angle-diagram" viewBox={VIEW_BOX} aria-hidden>
    {figure.arcs.map((arc, i) => (
      <path
        key={i}
        className="angle-diagram__marker"
        d={arc.to - arc.from === 90 && !arc.label ? squarePath(arc) : arcPath(arc)}
      />
    ))}
    {figure.rays.map((degrees) => {
      const [x, y] = polar(degrees, RAY);
      return <line key={degrees} className="angle-diagram__ray" x1="0" y1="0" x2={x} y2={y} />;
    })}
    {/* A zero-length line with a round cap: a dot that stays the same size at any scale. */}
    <line className="angle-diagram__vertex" x1="0" y1="0" x2="0" y2="0" />
    {figure.arcs.map((arc, i) => {
      if (!arc.label) return null;
      const [x, y] = labelPoint(arc);
      return (
        <text
          key={i}
          className="angle-diagram__label"
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {arc.label}
        </text>
      );
    })}
  </svg>
);

export { AngleDiagram };
