import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { ShapeFigure } from "./ShapeFigure";
import {
  MODE_OPTIONS,
  QUAD_NAMES,
  SHAPE_LAYOUTS,
  TRIANGLE_ANGLE_NAMES,
  TRIANGLE_SIDE_NAMES,
  generateShapeProblems,
  type ShapeMode,
  type ShapeProblem,
} from "./shapes";
import { SHAPES_CODEC } from "./shapesCode";
import "./shapes.css";

const DEFAULT_TITLE = "Classifying Shapes";
const MARKS_NOTE = "Ticks mark equal sides, arrows parallel sides, and a square a right angle.";
const INSTRUCTIONS: Record<ShapeMode, string> = {
  triangles: `Circle one word in each row to describe each triangle. ${MARKS_NOTE}`,
  quadrilaterals: `Circle every name that fits each shape. ${MARKS_NOTE}`,
  symmetry: "Draw every line of symmetry on each shape, then write how many there are.",
  mix: `Circle the words that fit each shape, or draw its lines of symmetry. ${MARKS_NOTE}`,
};

const Words: React.FC<{ words: readonly string[] }> = ({ words }) => (
  <div className="shape-problem__words">
    {words.map((w) => (
      <span key={w}>{w}</span>
    ))}
  </div>
);

const ShapeBody: React.FC<{ problem: ShapeProblem }> = ({ problem }) => {
  switch (problem.kind) {
    case "triangle":
      return (
        <>
          <ShapeFigure points={problem.points} marks label="triangle" />
          <Words words={TRIANGLE_SIDE_NAMES} />
          <Words words={TRIANGLE_ANGLE_NAMES} />
        </>
      );
    case "quadrilateral":
      return (
        <>
          <ShapeFigure points={problem.points} marks label="quadrilateral" />
          <Words words={QUAD_NAMES} />
        </>
      );
    case "symmetry":
      return (
        <>
          <ShapeFigure points={problem.points} label={problem.name} />
          <div className="shape-problem__count">
            Lines of symmetry: <span className="shape-problem__blank" />
          </div>
        </>
      );
  }
};

const ShapesWorksheet: React.FC = () => {
  const sheet = useSheetCode(SHAPES_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(SHAPE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateShapeProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
          <ProblemCard key={p.id} className="shape-problem" number={showNumbers ? p.id : undefined}>
            <ShapeBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { ShapesWorksheet };
