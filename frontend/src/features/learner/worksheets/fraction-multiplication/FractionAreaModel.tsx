import React, { useId } from "react";
import { formatFraction, type Fraction } from "../fractions/fractions";

type FractionAreaModelProps = {
  /** Shaded as columns. */
  a: Fraction;
  /** Hatched as rows; where the two overlap is the product. */
  b: Fraction;
};

/**
 * A unit square cut into a.den columns and b.den rows: a's columns are shaded and b's rows
 * hatched, so the boxes with both show a × b (e.g. 2/3 × 3/4 → 6 of 12 boxes).
 */
const FractionAreaModel: React.FC<FractionAreaModelProps> = ({ a, b }) => {
  const hatch = useId();
  const cols = Array.from({ length: a.den - 1 }, (_, i) => (i + 1) / a.den);
  const rows = Array.from({ length: b.den - 1 }, (_, i) => (i + 1) / b.den);
  return (
    <svg
      className="fraction-area-model"
      viewBox="-0.03 -0.03 1.06 1.06"
      role="img"
      aria-label={`Area model for ${formatFraction(a)} × ${formatFraction(b)}`}
    >
      <defs>
        <pattern
          id={hatch}
          width="0.06"
          height="0.06"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line className="fraction-area-model__hatch" x1="0" y1="0" x2="0" y2="0.08" />
        </pattern>
      </defs>
      <rect className="fraction-area-model__shade" width={a.num / a.den} height="1" />
      <rect width="1" height={b.num / b.den} fill={`url(#${hatch})`} />
      {cols.map((x) => (
        <line key={`c${x}`} className="fraction-area-model__line" x1={x} y1="0" x2={x} y2="1" />
      ))}
      {rows.map((y) => (
        <line key={`r${y}`} className="fraction-area-model__line" x1="0" y1={y} x2="1" y2={y} />
      ))}
      <rect className="fraction-area-model__outline" width="1" height="1" />
    </svg>
  );
};

export { FractionAreaModel };
