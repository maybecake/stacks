import React from "react";
import { BAR_TOPICS, tickValue, type BarGraphProblem, type LinePlotProblem } from "./graphs";

const WIDTH = 300;

/** Vertical bar graph with a gridline at every step of the scale. */
const BarGraph: React.FC<{ problem: BarGraphProblem }> = ({ problem }) => {
  const { categories, values, scale } = problem;
  const height = 170;
  const [left, right, top, bottom] = [40, WIDTH - 6, 8, height - 22];
  const steps = Math.min(10, Math.ceil(Math.max(...values) / scale) + 1);
  const y = (v: number) => bottom - ((bottom - top) * v) / (steps * scale);
  const slot = (right - left) / categories.length;
  const barWidth = slot * 0.55;

  return (
    <svg
      className="graph-figure"
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={`Bar graph: ${BAR_TOPICS[problem.topic].title}`}
    >
      {Array.from({ length: steps + 1 }, (_, i) => (
        <g key={i}>
          <line
            className="graph-figure__grid"
            x1={left}
            x2={right}
            y1={y(i * scale)}
            y2={y(i * scale)}
          />
          <text className="graph-figure__scale" x={left - 4} y={y(i * scale) + 3}>
            {i * scale}
          </text>
        </g>
      ))}
      {values.map((v, i) => (
        <g key={categories[i]}>
          <rect
            className="graph-figure__bar"
            x={left + slot * i + (slot - barWidth) / 2}
            y={y(v)}
            width={barWidth}
            height={bottom - y(v)}
          />
          <text className="graph-figure__category" x={left + slot * (i + 0.5)} y={bottom + 14}>
            {categories[i]}
          </text>
        </g>
      ))}
      <line className="graph-figure__axis" x1={left} x2={left} y1={top} y2={bottom} />
      <line className="graph-figure__axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <text
        className="graph-figure__axis-label"
        transform={`translate(10 ${(top + bottom) / 2}) rotate(-90)`}
      >
        {BAR_TOPICS[problem.topic].axis}
      </text>
    </svg>
  );
};

/** Line plot: an X over the number line for every measurement. */
const LinePlot: React.FC<{ problem: LinePlotProblem }> = ({ problem }) => {
  const { counts } = problem;
  const height = 110;
  const [left, right, axisY] = [24, WIDTH - 24, height - 26];
  const x = (tick: number) => left + ((right - left) * tick) / (counts.length - 1);
  const cross = 4.5;

  return (
    <svg
      className="graph-figure"
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label="Line plot"
    >
      <line className="graph-figure__axis" x1={left - 12} x2={right + 12} y1={axisY} y2={axisY} />
      {counts.map((count, tick) => (
        <g key={tick}>
          <line
            className="graph-figure__axis"
            x1={x(tick)}
            x2={x(tick)}
            y1={axisY - 4}
            y2={axisY + 4}
          />
          <text className="graph-figure__tick" x={x(tick)} y={axisY + 19}>
            {tickValue(problem, tick)}
          </text>
          {Array.from({ length: count }, (_, k) => {
            const cy = axisY - 12 - k * 13;
            return (
              <path
                key={k}
                className="graph-figure__x"
                d={`M${x(tick) - cross} ${cy - cross}L${x(tick) + cross} ${cy + cross}M${x(tick) + cross} ${cy - cross}L${x(tick) - cross} ${cy + cross}`}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
};

export { BarGraph, LinePlot };
