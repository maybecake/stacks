import React from "react";

type StackedProblemProps = {
  /** Numbers to stack, one character per column. Spaces leave a column blank. */
  operands: string[];
  operator: string;
  /** Blank rows for partial products, ruled off before the answer row. */
  workRows?: number;
  /** Columns including the operator's; defaults to the widest operand plus a spare column for a carry. */
  width?: number;
};

/**
 * Column arithmetic on a faint grid: right-aligned numbers, the operator beside the last one,
 * a rule, then blank rows to write in. Every character sits in its own place-value column.
 */
const StackedProblem: React.FC<StackedProblemProps> = ({
  operands,
  operator,
  workRows = 0,
  width = Math.max(...operands.map((o) => o.length)) + 2,
}) => {
  const blankRow = (key: string) => (
    <div key={key} className="stacked-problem__row stacked-problem__row--blank">
      {Array.from({ length: width }, (_, i) => (
        <span key={i} className="stacked-problem__cell" />
      ))}
    </div>
  );

  return (
    <div className="stacked-problem" style={{ "--stacked-cols": width } as React.CSSProperties}>
      {operands.map((operand, row) => {
        const cells = operand.padStart(width).split("");
        if (row === operands.length - 1) cells[0] = operator;
        return (
          <div key={row} className="stacked-problem__row">
            {cells.map((char, i) => (
              <span key={i} className="stacked-problem__cell">
                {char.trim()}
              </span>
            ))}
          </div>
        );
      })}
      <div className="stacked-problem__rule" />
      {workRows > 0 && (
        <>
          {Array.from({ length: workRows }, (_, i) => blankRow(`work-${i}`))}
          <div className="stacked-problem__rule" />
        </>
      )}
      {blankRow("answer")}
    </div>
  );
};

export { StackedProblem };
