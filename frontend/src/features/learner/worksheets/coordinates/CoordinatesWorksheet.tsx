import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { CoordinateGrid } from "./CoordinateGrid";
import {
  COORDINATE_LAYOUTS,
  MODE_OPTIONS,
  generateCoordinateProblems,
  type CoordinateMode,
  type CoordinateProblem,
} from "./coordinates";
import { COORDINATES_CODEC } from "./coordinatesCode";
import "./coordinates.css";

const DEFAULT_TITLE = "Coordinate Plane";
const INSTRUCTIONS: Record<CoordinateMode, string> = {
  read: "Write the coordinates (x, y) of each point.",
  plot: "Plot and label each point on the grid.",
  mix: "Write the coordinates of each point, or plot and label the points listed.",
};

const CoordinateCard: React.FC<{ problem: CoordinateProblem; showNumber: boolean }> = ({
  problem,
  showNumber,
}) => (
  <ProblemCard className="coordinate-problem" number={showNumber ? problem.id : undefined}>
    <CoordinateGrid points={problem.kind === "read" ? problem.points : []} />
    <ul className="coordinate-problem__list">
      {problem.points.map((p) => (
        <li key={p.label}>
          <strong>{p.label}</strong>{" "}
          {problem.kind === "read" ? (
            <>
              (<span className="coordinate-problem__blank" />,{" "}
              <span className="coordinate-problem__blank" />)
            </>
          ) : (
            `(${p.x}, ${p.y})`
          )}
        </li>
      ))}
    </ul>
  </ProblemCard>
);

const CoordinatesWorksheet: React.FC = () => {
  const sheet = useSheetCode(COORDINATES_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(COORDINATE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateCoordinateProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            options={COORDINATE_LAYOUTS}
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
          <CoordinateCard key={p.id} problem={p} showNumber={showNumbers} />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { CoordinatesWorksheet };
