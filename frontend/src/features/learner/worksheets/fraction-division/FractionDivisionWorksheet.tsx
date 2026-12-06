import React, { useMemo } from "react";
import { FractionText } from "../fractions/FractionText";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  FRACTION_DIVISION_LAYOUTS,
  MODE_OPTIONS,
  generateFractionDivisionProblems,
  storyText,
  type FractionDivisionMode,
  type FractionDivisionProblem,
} from "./fractionDivision";
import { FRACTION_DIVISION_CODEC } from "./fractionDivisionCode";
import { FractionDivisionModel } from "./FractionDivisionModel";
import "./fraction-division.css";

const DEFAULT_TITLE = "Dividing Unit Fractions";
const INSTRUCTIONS: Record<FractionDivisionMode, string> = {
  fraction: "Divide each unit fraction by the whole number.",
  whole: "Divide each whole number by the unit fraction.",
  word: "Solve each problem. Write a division equation, then the answer.",
  mix: "Divide. For word problems, write a division equation, then the answer.",
};

const FractionDivisionCard: React.FC<{
  problem: FractionDivisionProblem;
  showNumber: boolean;
  model: boolean;
}> = ({ problem, showNumber, model }) => {
  const { wholeFirst, whole, den, story } = problem;
  const unit = <FractionText fraction={{ whole: 0, num: 1, den }} />;
  const wholeNumber = <span className="fraction-division__whole">{whole}</span>;

  if (story !== null) {
    return (
      <ProblemCard
        className="fraction-division fraction-division--word"
        number={showNumber ? problem.id : undefined}
      >
        <p className="fraction-division__story">{storyText(problem)}</p>
        <div className="fraction-division__answer-line">
          Answer: <span className="fraction-division__answer" />
        </div>
      </ProblemCard>
    );
  }
  return (
    <ProblemCard className="fraction-division" number={showNumber ? problem.id : undefined}>
      <div className="fraction-division__equation">
        {wholeFirst ? wholeNumber : unit}
        <span className="fraction-division__op">÷</span>
        {wholeFirst ? unit : wholeNumber}
        <span className="fraction-division__op">=</span>
        <span className="fraction-division__answer" />
      </div>
      {model && <FractionDivisionModel wholeFirst={wholeFirst} whole={whole} den={den} />}
    </ProblemCard>
  );
};

const FractionDivisionWorksheet: React.FC = () => {
  const sheet = useSheetCode(FRACTION_DIVISION_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, models, showNumbers, seed } = settings;
  const layout = findLayout(FRACTION_DIVISION_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateFractionDivisionProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            options={FRACTION_DIVISION_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Bar & area models on the first row"
              checked={models}
              onChange={(checked) => update({ models: checked })}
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
          <FractionDivisionCard
            key={p.id}
            problem={p}
            showNumber={showNumbers}
            model={models && i < layout.cols}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { FractionDivisionWorksheet };
