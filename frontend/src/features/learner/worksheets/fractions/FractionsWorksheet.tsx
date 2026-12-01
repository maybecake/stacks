import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { FractionPies } from "./FractionPies";
import {
  DENOMINATOR_OPTIONS,
  FRACTION_LAYOUTS,
  KIND_OPTIONS,
  OPERATION_OPTIONS,
  generateFractionProblems,
  type Fraction,
  type FractionOperation,
  type FractionProblem,
} from "./fractions";
import { FRACTIONS_CODEC } from "./fractionsCode";
import "./fractions.css";

const DEFAULT_TITLE = "Fraction Practice";
const INSTRUCTIONS: Record<FractionOperation, string> = {
  add: "Add the fractions. Write each answer in simplest form.",
  subtract: "Subtract the fractions. Write each answer in simplest form.",
  both: "Add or subtract the fractions. Write each answer in simplest form.",
};

/** Whole number (for mixed numbers) beside a stacked numerator / denominator. */
const FractionText: React.FC<{ fraction: Fraction }> = ({ fraction }) => (
  <span className="fraction">
    {fraction.whole > 0 && <span className="fraction__whole">{fraction.whole}</span>}
    <span className="fraction__stack">
      <span className="fraction__num">{fraction.num}</span>
      <span className="fraction__den">{fraction.den}</span>
    </span>
  </span>
);

const FractionProblemCard: React.FC<{
  problem: FractionProblem;
  showNumber: boolean;
  pies: boolean;
}> = ({ problem, showNumber, pies }) => (
  <ProblemCard className="fraction-problem" number={showNumber ? problem.id : undefined}>
    <div className="fraction-problem__equation">
      <FractionText fraction={problem.a} />
      <span className="fraction-problem__op">{problem.op}</span>
      <FractionText fraction={problem.b} />
      <span className="fraction-problem__op">=</span>
      <span className="fraction-problem__answer" />
    </div>
    {pies && (
      <div className="fraction-problem__pies">
        <FractionPies fraction={problem.a} />
        <span className="fraction-problem__pies-op">{problem.op}</span>
        <FractionPies fraction={problem.b} />
      </div>
    )}
  </ProblemCard>
);

const FractionsWorksheet: React.FC = () => {
  const sheet = useSheetCode(FRACTIONS_CODEC);
  const { settings, update } = sheet;
  const { operation, kind, denominators, layoutId, pies, showNumbers, seed } = settings;
  const layout = findLayout(FRACTION_LAYOUTS, layoutId);

  const problems = useMemo(
    () =>
      generateFractionProblems(
        { operation, kind, denominators },
        layout.cols * layout.rows,
        mulberry32(seed),
      ),
    [operation, kind, denominators, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions={INSTRUCTIONS[operation]}
      controls={
        <>
          <ChoiceGroup
            legend="Operation"
            options={OPERATION_OPTIONS}
            value={operation}
            onChange={(value) => update({ operation: value })}
          />
          <ChoiceGroup
            legend="Fraction type"
            options={KIND_OPTIONS}
            value={kind}
            onChange={(value) => update({ kind: value })}
          />
          <SelectField
            label="Denominators"
            options={DENOMINATOR_OPTIONS}
            value={denominators}
            onChange={(value) => update({ denominators: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={FRACTION_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Pie charts on the first row"
              checked={pies}
              onChange={(checked) => update({ pies: checked })}
            />
            <CheckboxField
              label="Show problem numbers"
              checked={showNumbers}
              onChange={(checked) => update({ showNumbers: checked })}
            />
          </FieldGroup>
        </>
      }
    >
      <ProblemGrid layout={layout}>
        {problems.map((p, i) => (
          <FractionProblemCard
            key={p.id}
            problem={p}
            showNumber={showNumbers}
            // The first row of problems gets pie charts to show what's being added.
            pies={pies && i < layout.cols}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { FractionsWorksheet };
