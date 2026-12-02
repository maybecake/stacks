import React from "react";
import { formatTime } from "./elapsedTime";

type AnalogClockProps = {
  /** Minutes after 12:00. */
  time: number;
};

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** Point at `radius` from the center, `turns` of the way around clockwise from 12 o'clock. */
function around(turns: number, radius: number): [number, number] {
  const angle = turns * 2 * Math.PI;
  return [radius * Math.sin(angle), -radius * Math.cos(angle)];
}

/** A clock face with minute ticks, the numbers 1–12, and hour and minute hands. */
const AnalogClock: React.FC<AnalogClockProps> = ({ time }) => {
  const minutes = time % 60;
  const hours = (time / 60) % 12;
  // Both hands stop inside the ring of numbers so every number stays readable.
  const [hx, hy] = around(hours / 12, 18);
  const [mx, my] = around(minutes / 60, 27);
  return (
    <svg
      className="analog-clock"
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={formatTime(time)}
    >
      <circle className="analog-clock__face" r="47" />
      {TICKS.map((i) => {
        const [x1, y1] = around(i / 60, i % 5 === 0 ? 40 : 43);
        const [x2, y2] = around(i / 60, 46);
        return (
          <line
            key={i}
            className={`analog-clock__tick${i % 5 === 0 ? " analog-clock__tick--hour" : ""}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
          />
        );
      })}
      {NUMBERS.map((n) => {
        const [x, y] = around(n / 12, 34);
        return (
          <text
            key={n}
            className="analog-clock__number"
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {n}
          </text>
        );
      })}
      <line className="analog-clock__hand analog-clock__hand--hour" x1="0" y1="0" x2={hx} y2={hy} />
      <line className="analog-clock__hand" x1="0" y1="0" x2={mx} y2={my} />
      <circle className="analog-clock__pin" r="2.5" />
    </svg>
  );
};

export { AnalogClock };
