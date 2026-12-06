import React from "react";
import type { Denomination } from "./money";

/** Coin diameters in mm, so coins keep their real sizes relative to each other. */
const COIN_DIAMETER: Partial<Record<Denomination, number>> = {
  25: 24.3,
  10: 17.9,
  5: 21.2,
  1: 19.1,
};
const COIN_NAME: Partial<Record<Denomination, string>> = {
  25: "quarter",
  10: "dime",
  5: "nickel",
  1: "penny",
};
/** Every coin gets the same box, a quarter filling it, so smaller coins draw smaller. */
const QUARTER_MM = 24.3;

/** A plain labelled coin (circle) or bill (rectangle), not a picture of real currency. */
const MoneyPiece: React.FC<{ value: Denomination }> = ({ value }) => {
  if (value >= 100) {
    const dollars = value / 100;
    return (
      <svg
        className="money-piece money-piece--bill"
        viewBox="0 0 66 28"
        role="img"
        aria-label={`${dollars}-dollar bill`}
      >
        <rect className="money-piece__bill" x="1" y="1" width="64" height="26" rx="2" />
        <rect className="money-piece__inner" x="4" y="4" width="58" height="20" rx="1" />
        <text className="money-piece__label" x="33" y="18.5">
          ${dollars}
        </text>
      </svg>
    );
  }
  const d = COIN_DIAMETER[value]!;
  return (
    <svg
      className={`money-piece money-piece--coin money-piece--${COIN_NAME[value]}`}
      viewBox="-13 -13 26 26"
      role="img"
      aria-label={COIN_NAME[value]}
    >
      <circle className="money-piece__coin" r={(d / QUARTER_MM) * 12} />
      <text className="money-piece__label money-piece__label--coin" y="3">
        {value}¢
      </text>
    </svg>
  );
};

export { MoneyPiece };
