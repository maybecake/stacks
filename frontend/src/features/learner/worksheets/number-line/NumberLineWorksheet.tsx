import React, { useMemo } from "react";
import { FractionText } from "../fractions/FractionText";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  MODE_OPTIONS,
  NUMBER_LINE_LAYOUTS,
  RANGE_OPTIONS,
  generateNumberLineProblems,
  type NumberLineMode,
  type NumberLineProblem,
} from "./numberLine";
import { NUMBER_LINE_CODEC } from "./numberLineCode";
import { NumberLineDrawing } from "./NumberLineDrawing";
import "./number-line.css";

const DEFAULT_TITLE = "Fractions on a Number Line";
const INSTRUCTIONS: Record<NumberLineMode, string> = {
  identify: "Write the fraction that each dot shows.",
  place: "Draw a dot on the number line to show each fraction.",
  missing: "Write the missing fractions under the number lines.",
  mix: "Name the dots, mark the fractions, and fill in the missing labels.",
};
const EMPTY_FRACTION = { whole: 0, num: 0, den: 1 };

const NumberLineBody: React.FC<{ problem: NumberLineProblem }> = ({ problem }) => {
  const { den, wholes } = problem;
  switch (problem.kind) {
    case "identify":
      return (
        <>
          <NumberLineDrawing den={den} wholes={wholes} dot={problem.at} />
          <div className="number-line-problem__prompt">
            The dot is at <FractionText fraction={EMPTY_FRACTION} blank="both" />
          </div>
        </>
      );
    case "place":
      return (
        <>
          <div className="number-line-problem__prompt">
            Mark <FractionText fraction={{ whole: 0, num: problem.at, den }} />
          </div>
          <NumberLineDrawing den={den} wholes={wholes} />
        </>
      );
    case "missing":
      return <NumberLineDrawing den={den} wholes={wholes} labels="all" blanks={problem.blanks} />;
  }
};

const NumberLineWorksheet: React.FC = () => {
  const sheet = useSheetCode(NUMBER_LINE_CODEC);
  const { settings, update } = sheet;
  const { mode, range, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(NUMBER_LINE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateNumberLineProblems(mode, range, layout.cols * layout.rows, mulberry32(seed)),
    [mode, range, layout.cols, layout.rows, seed],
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
          <ChoiceGroup
            legend="Number line"
            options={RANGE_OPTIONS}
            value={range}
            onChange={(value) => update({ range: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={NUMBER_LINE_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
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
        {problems.map((p) => (
          <ProblemCard
            key={p.id}
            className="number-line-problem"
            number={showNumbers ? p.id : undefined}
          >
            <NumberLineBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { NumberLineWorksheet };
