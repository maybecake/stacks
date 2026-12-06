import React from "react";

type NumberLineDrawingProps = {
  den: number;
  wholes: number;
  /** Tick with a dot on it, counted in 1/den steps from 0. */
  dot?: number;
  /** Fraction ticks to label; whole numbers are always labelled. */
  labels?: "wholes" | "all";
  /** Ticks with an empty fraction to fill in instead of a label. */
  blanks?: number[];
};

// Every line spans the same width, so ticks for the same denominator line up across the sheet.
const VIEW_WIDTH = 320;
const LEFT = 16;
const RIGHT = VIEW_WIDTH - 16;
const LINE_Y = 18;
const WHOLE_TICK = 9;
const PART_TICK = 5;

/** A numerator over a denominator, centered on x. */
const SvgFraction: React.FC<{ x: number; num: React.ReactNode; den: React.ReactNode }> = ({
  x,
  num,
  den,
}) => (
  <g className="number-line__fraction">
    <text x={x} y={LINE_Y + 24}>
      {num}
    </text>
    <line className="number-line__bar" x1={x - 7} x2={x + 7} y1={LINE_Y + 27} y2={LINE_Y + 27} />
    <text x={x} y={LINE_Y + 39}>
      {den}
    </text>
  </g>
);

/** An empty fraction (two boxes and a bar) under a tick. */
const BlankFraction: React.FC<{ x: number }> = ({ x }) => (
  <g className="number-line__blank">
    <rect x={x - 9} y={LINE_Y + 10} width={18} height={17} rx={2} />
    <line x1={x - 11} x2={x + 11} y1={LINE_Y + 30} y2={LINE_Y + 30} />
    <rect x={x - 9} y={LINE_Y + 33} width={18} height={17} rx={2} />
  </g>
);

/** A number line from 0 to `wholes` with a tick every 1/den, optionally a dot and blanks. */
const NumberLineDrawing: React.FC<NumberLineDrawingProps> = ({
  den,
  wholes,
  dot,
  labels = "wholes",
  blanks = [],
}) => {
  const steps = den * wholes;
  const x = (tick: number) => LEFT + ((RIGHT - LEFT) * tick) / steps;
  // Only as tall as the labels need, so lines with just whole numbers stay compact.
  const height = blanks.length > 0 ? 72 : labels === "all" ? 62 : 48;

  return (
    <svg
      className="number-line"
      viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
      role="img"
      aria-label={`Number line from 0 to ${wholes} in steps of 1/${den}`}
    >
      <line className="number-line__axis" x1={LEFT} x2={RIGHT} y1={LINE_Y} y2={LINE_Y} />
      {Array.from({ length: steps + 1 }, (_, tick) => {
        const whole = tick % den === 0;
        const size = whole ? WHOLE_TICK : PART_TICK;
        return (
          <g key={tick}>
            <line
              className="number-line__tick"
              x1={x(tick)}
              x2={x(tick)}
              y1={LINE_Y - size}
              y2={LINE_Y + size}
            />
            {whole ? (
              <text className="number-line__whole" x={x(tick)} y={LINE_Y + 27}>
                {tick / den}
              </text>
            ) : blanks.includes(tick) ? (
              <BlankFraction x={x(tick)} />
            ) : (
              labels === "all" && <SvgFraction x={x(tick)} num={tick} den={den} />
            )}
          </g>
        );
      })}
      {dot !== undefined && <circle className="number-line__dot" cx={x(dot)} cy={LINE_Y} r={4.5} />}
    </svg>
  );
};

export { NumberLineDrawing };
