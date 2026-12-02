import React, { useMemo } from "react";
import { FractionPies, Pie } from "../fractions/FractionPies";
import { FractionText } from "../fractions/FractionText";
import type { Fraction } from "../fractions/fractions";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  EQUIVALENCE_LAYOUTS,
  MAX_PIE_DENOMINATOR,
  MODE_OPTIONS,
  generateEquivalenceProblems,
  type EquivalenceMode,
  type EquivalenceProblem,
} from "./equivalentFractions";
import { EQUIVALENCE_CODEC } from "./equivalentFractionsCode";
import "./equivalent-fractions.css";

const DEFAULT_TITLE = "Equivalent Fractions";
const INSTRUCTIONS: Record<EquivalenceMode, string> = {
  missing: "Fill in the box to make the fractions equal.",
  simplify: "Write each fraction in simplest form.",
  compare: "Write <, > or = in each circle.",
  mix: "Fill in the boxes to make equal fractions or simplest form, and write <, > or = in the circles.",
};
const EMPTY: Fraction = { whole: 0, num: 0, den: 1 };

/** The equation for each kind of problem, plus what its pie charts should show. */
function describe(problem: EquivalenceProblem): {
  equation: React.ReactNode;
  pies: React.ReactNode;
} {
  switch (problem.kind) {
    case "missing":
      return {
        equation: (
          <>
            <FractionText fraction={problem.left} />
            <span className="equivalence-problem__op">=</span>
            <FractionText fraction={problem.right} blank={problem.blank} />
          </>
        ),
        // When the denominator is given, an empty pie cut into that many slices to shade in.
        pies: (
          <>
            <FractionPies fraction={problem.left} />
            {problem.blank === "num" && (
              <>
                <span className="equivalence-problem__op">=</span>
                <span className="fraction-pies" role="img" aria-label="Empty pie chart to shade">
                  <Pie shaded={0} den={problem.right.den} />
                </span>
              </>
            )}
          </>
        ),
      };
    case "simplify":
      return {
        equation: (
          <>
            <FractionText fraction={problem.fraction} />
            <span className="equivalence-problem__op">=</span>
            <FractionText fraction={EMPTY} blank="both" />
          </>
        ),
        pies: problem.fraction.den <= MAX_PIE_DENOMINATOR && (
          <FractionPies fraction={problem.fraction} />
        ),
      };
    case "compare":
      return {
        equation: (
          <>
            <FractionText fraction={problem.left} />
            <span className="equivalence-problem__circle" aria-label="write <, > or =" />
            <FractionText fraction={problem.right} />
          </>
        ),
        pies: (
          <>
            <FractionPies fraction={problem.left} />
            <span className="equivalence-problem__circle equivalence-problem__circle--small" />
            <FractionPies fraction={problem.right} />
          </>
        ),
      };
  }
}

const EquivalenceProblemCard: React.FC<{
  problem: EquivalenceProblem;
  showNumber: boolean;
  pies: boolean;
}> = ({ problem, showNumber, pies }) => {
  const { equation, pies: pieCharts } = describe(problem);
  return (
    <ProblemCard className="equivalence-problem" number={showNumber ? problem.id : undefined}>
      <div className="equivalence-problem__equation">{equation}</div>
      {pies && pieCharts && <div className="equivalence-problem__pies">{pieCharts}</div>}
    </ProblemCard>
  );
};

const EquivalentFractionsWorksheet: React.FC = () => {
  const sheet = useSheetCode(EQUIVALENCE_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, pies, showNumbers, seed } = settings;
  const layout = findLayout(EQUIVALENCE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateEquivalenceProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
    [mode, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions={INSTRUCTIONS[mode]}
      controls={
        <>
          <ChoiceGroup
            legend="Problems"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(value) => update({ mode: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={EQUIVALENCE_LAYOUTS}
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
          <EquivalenceProblemCard
            key={p.id}
            problem={p}
            showNumber={showNumbers}
            pies={pies && i < layout.cols}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { EquivalentFractionsWorksheet };
