import React from "react";
import type { Fraction } from "./fractions";
import "./fraction-display.css";

type FractionTextProps = {
  fraction: Fraction;
  /** Print empty boxes for the learner to fill in instead of these parts. */
  blank?: "num" | "den" | "both";
};

/** Whole number (for mixed numbers) beside a stacked numerator / denominator, or a lone whole number. */
const FractionText: React.FC<FractionTextProps> = ({ fraction, blank }) => {
  const box = <span className="fraction__blank" aria-label="blank" />;
  // A whole number written as a fraction (e.g. 3 in 3 × 2/5) prints as just the number.
  if (fraction.num === 0 && fraction.whole > 0 && !blank) {
    return <span className="fraction fraction__whole">{fraction.whole}</span>;
  }
  return (
    <span className="fraction">
      {fraction.whole > 0 && <span className="fraction__whole">{fraction.whole}</span>}
      <span className="fraction__stack">
        <span className="fraction__num">
          {blank === "num" || blank === "both" ? box : fraction.num}
        </span>
        <span className="fraction__den">
          {blank === "den" || blank === "both" ? box : fraction.den}
        </span>
      </span>
    </span>
  );
};

export { FractionText };
