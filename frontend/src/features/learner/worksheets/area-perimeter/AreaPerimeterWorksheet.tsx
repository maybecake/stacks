import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  QUESTION_OPTIONS,
  SHAPE_LAYOUTS,
  SHAPE_OPTIONS,
  STYLE_OPTIONS,
  generateShapeProblems,
  type MeasureQuestion,
  type ShapeProblem,
  type ShapeStyle,
} from "./areaPerimeter";
import { SHAPE_CODEC } from "./areaPerimeterCode";
import { ShapeDrawing } from "./ShapeDrawing";
import "./area-perimeter.css";

const DEFAULT_TITLE = "Area & Perimeter";
const QUESTION_TEXT: Record<MeasureQuestion, string> = {
  area: "Find the area of each shape.",
  perimeter: "Find the perimeter of each shape.",
  both: "Find the area and perimeter of each shape.",
};
const STYLE_TEXT: Record<ShapeStyle, string> = {
  grid: " Each square is 1 square unit.",
  labeled: " Shapes are not drawn to scale.",
};

const ShapeProblemCard: React.FC<{
  problem: ShapeProblem;
  question: MeasureQuestion;
  style: ShapeStyle;
  showNumber: boolean;
}> = ({ problem, question, style, showNumber }) => {
  const unit = problem.unit;
  return (
    <ProblemCard className="shape-problem" number={showNumber ? problem.id : undefined}>
      <ShapeDrawing points={problem.points} style={style} unit={unit} />
      <div className="shape-problem__answers">
        {question !== "perimeter" && (
          <div className="shape-problem__answer">
            Area = <span className="shape-problem__blank" /> sq {unit}
          </div>
        )}
        {question !== "area" && (
          <div className="shape-problem__answer">
            Perimeter = <span className="shape-problem__blank" /> {unit}
          </div>
        )}
      </div>
    </ProblemCard>
  );
};

const AreaPerimeterWorksheet: React.FC = () => {
  const sheet = useSheetCode(SHAPE_CODEC);
  const { settings, update } = sheet;
  const { question, shape, style, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(SHAPE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateShapeProblems({ shape, style }, layout.cols * layout.rows, mulberry32(seed)),
    [shape, style, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions={QUESTION_TEXT[question] + STYLE_TEXT[style]}
      controls={
        <>
          <ChoiceGroup
            legend="Find"
            options={QUESTION_OPTIONS}
            value={question}
            onChange={(value) => update({ question: value })}
          />
          <ChoiceGroup
            legend="Shapes"
            options={SHAPE_OPTIONS}
            value={shape}
            onChange={(value) => update({ shape: value })}
          />
          <SelectField
            label="Drawing style"
            options={STYLE_OPTIONS}
            value={style}
            onChange={(value) => update({ style: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={SHAPE_LAYOUTS}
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
          <ShapeProblemCard
            key={p.id}
            problem={p}
            question={question}
            style={style}
            showNumber={showNumbers}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { AreaPerimeterWorksheet };
