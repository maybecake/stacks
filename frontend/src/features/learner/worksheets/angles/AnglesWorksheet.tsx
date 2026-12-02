import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { AngleDiagram } from "./AngleDiagram";
import {
  ANGLE_CLASSES,
  ANGLE_LAYOUTS,
  MODE_OPTIONS,
  generateAngleProblems,
  type AngleMode,
  type AngleProblem,
} from "./angles";
import { ANGLES_CODEC } from "./anglesCode";
import "./angles.css";

const DEFAULT_TITLE = "Angles";
const INSTRUCTIONS: Record<AngleMode, string> = {
  classify: "Circle the word that names each angle.",
  measure: "Use a protractor to measure each angle.",
  missing: "Find the missing angle. A straight line is 180°; a square corner is 90°.",
  mix: "Name, measure, or find each missing angle. A straight line is 180°; a square corner is 90°.",
};

const AngleAnswer: React.FC<{ problem: AngleProblem }> = ({ problem }) => {
  switch (problem.kind) {
    case "classify":
      return (
        <div className="angle-problem__choices">
          {ANGLE_CLASSES.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      );
    case "measure":
      return (
        <div className="angle-problem__answer">
          Angle = <span className="angle-problem__blank" />°
        </div>
      );
    case "missing":
      return (
        <div className="angle-problem__answer">
          ? = <span className="angle-problem__blank" />°
        </div>
      );
  }
};

const AnglesWorksheet: React.FC = () => {
  const sheet = useSheetCode(ANGLES_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(ANGLE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateAngleProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            options={ANGLE_LAYOUTS}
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
          <ProblemCard key={p.id} className="angle-problem" number={showNumbers ? p.id : undefined}>
            <AngleDiagram figure={p.figure} />
            <AngleAnswer problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { AnglesWorksheet };
