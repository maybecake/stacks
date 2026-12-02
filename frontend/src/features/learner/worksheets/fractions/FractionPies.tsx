import React from "react";
import { formatFraction, toImproperNumerator, type Fraction } from "./fractions";
import "./fraction-display.css";

type PieProps = {
  /** Shaded slices, 0..den. */
  shaded: number;
  den: number;
};

type FractionPiesProps = {
  fraction: Fraction;
  className?: string;
};

/** Point on the unit circle for a slice boundary, starting at 12 o'clock and going clockwise. */
function slicePoint(slice: number, den: number): [number, number] {
  const angle = (slice / den) * 2 * Math.PI - Math.PI / 2;
  return [Math.cos(angle), Math.sin(angle)];
}

function wedgePath(shaded: number, den: number): string {
  const [x0, y0] = slicePoint(0, den);
  const [x1, y1] = slicePoint(shaded, den);
  const largeArc = shaded / den > 0.5 ? 1 : 0;
  return `M0 0 L${x0} ${y0} A1 1 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

/** One circle cut into `den` equal slices with the first `shaded` filled in. */
const Pie: React.FC<PieProps> = ({ shaded, den }) => (
  <svg className="fraction-pie" viewBox="-1.08 -1.08 2.16 2.16" aria-hidden>
    {shaded === den ? (
      <circle className="fraction-pie__fill" r="1" />
    ) : (
      shaded > 0 && <path className="fraction-pie__fill" d={wedgePath(shaded, den)} />
    )}
    {Array.from({ length: den }, (_, i) => {
      const [x, y] = slicePoint(i, den);
      return <line key={i} className="fraction-pie__slice" x1="0" y1="0" x2={x} y2={y} />;
    })}
    <circle className="fraction-pie__outline" r="1" />
  </svg>
);

/**
 * A fraction drawn as pie charts: one circle per whole (or part of a whole), so
 * 1 2/3 and 5/3 both show one full circle and one circle with 2 of 3 slices shaded.
 */
const FractionPies: React.FC<FractionPiesProps> = ({ fraction, className }) => {
  const { den } = fraction;
  const pieces = toImproperNumerator(fraction);
  const circles = Math.ceil(pieces / den);

  return (
    <span
      className={`fraction-pies${className ? ` ${className}` : ""}`}
      role="img"
      aria-label={`Pie chart showing ${formatFraction(fraction)}`}
    >
      {Array.from({ length: circles }, (_, i) => (
        <Pie key={i} shaded={Math.min(den, pieces - i * den)} den={den} />
      ))}
    </span>
  );
};

export { FractionPies, Pie };
