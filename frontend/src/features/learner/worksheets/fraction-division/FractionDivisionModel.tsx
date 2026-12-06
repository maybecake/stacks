import React from "react";

type FractionDivisionModelProps = {
  wholeFirst: boolean;
  whole: number;
  den: number;
};

const WIDTH = 240;
const STRIP_HEIGHT = 30;
const BAR_GAP = 8;
const GRID_HEIGHT = 64;
const PAD = 2;

/**
 * whole ÷ 1/den: `whole` bars in a row, each cut into `den` parts, to count the parts.
 * 1/den ÷ whole: one whole cut into `den` columns, the first column (1/den) shaded and split
 * into `whole` equal rows, so one cell is the share: 1/(den × whole) of the whole.
 */
const FractionDivisionModel: React.FC<FractionDivisionModelProps> = ({
  wholeFirst,
  whole,
  den,
}) => {
  if (wholeFirst) {
    // One bar per whole with a gap between, so the wholes are easy to tell apart.
    const bar = (WIDTH - BAR_GAP * (whole - 1)) / whole;
    const part = bar / den;
    return (
      <svg
        className="fraction-division-model"
        viewBox={`${-PAD} ${-PAD} ${WIDTH + 2 * PAD} ${STRIP_HEIGHT + 2 * PAD}`}
        role="img"
        aria-label={`${whole} wholes, each cut into ${den} parts`}
      >
        {Array.from({ length: whole }, (_, w) => {
          const left = w * (bar + BAR_GAP);
          return (
            <g key={w}>
              {Array.from({ length: den - 1 }, (_, i) => (
                <line
                  key={i}
                  className="fraction-division-model__line"
                  x1={left + part * (i + 1)}
                  x2={left + part * (i + 1)}
                  y1={0}
                  y2={STRIP_HEIGHT}
                />
              ))}
              <rect
                className="fraction-division-model__outline"
                x={left}
                width={bar}
                height={STRIP_HEIGHT}
              />
            </g>
          );
        })}
      </svg>
    );
  }

  const col = WIDTH / den;
  const row = GRID_HEIGHT / whole;
  return (
    <svg
      className="fraction-division-model"
      viewBox={`${-PAD} ${-PAD} ${WIDTH + 2 * PAD} ${GRID_HEIGHT + 2 * PAD}`}
      role="img"
      aria-label={`1/${den} of a whole split into ${whole} equal parts`}
    >
      <rect className="fraction-division-model__part" width={col} height={GRID_HEIGHT} />
      <rect className="fraction-division-model__share" width={col} height={row} />
      {Array.from({ length: den - 1 }, (_, i) => (
        <line
          key={`c${i}`}
          className="fraction-division-model__line"
          x1={col * (i + 1)}
          x2={col * (i + 1)}
          y1={0}
          y2={GRID_HEIGHT}
        />
      ))}
      {Array.from({ length: whole - 1 }, (_, i) => (
        <line
          key={`r${i}`}
          className="fraction-division-model__line fraction-division-model__line--dashed"
          x1={0}
          x2={WIDTH}
          y1={row * (i + 1)}
          y2={row * (i + 1)}
        />
      ))}
      <rect className="fraction-division-model__whole" width={col} height={GRID_HEIGHT} />
      <rect className="fraction-division-model__outline" width={WIDTH} height={GRID_HEIGHT} />
    </svg>
  );
};

export { FractionDivisionModel };
