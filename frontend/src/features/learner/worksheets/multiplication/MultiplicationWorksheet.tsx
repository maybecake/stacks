import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { StackedProblem } from "../StackedProblem";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  LEVEL_OPTIONS,
  MULTIPLICATION_LAYOUTS,
  generateMultiplicationProblems,
  placeValueParts,
  type MultiplicationProblem,
} from "./multiplication";
import { MULTIPLICATION_CODEC } from "./multiplicationCode";
import "./multiplication.css";

const DEFAULT_TITLE = "Multiplication Practice";

/** Place-value boxes: each factor split into expanded form, one empty box per partial product. */
const AreaModel: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const across = placeValueParts(a);
  const down = placeValueParts(b);
  return (
    <table className="area-model" aria-label={`Area model for ${a} × ${b}`}>
      <thead>
        <tr>
          <th className="area-model__corner">×</th>
          {across.map((part) => (
            <th key={part}>{part}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {down.map((part) => (
          <tr key={part}>
            <th>{part}</th>
            {across.map((col) => (
              <td key={col} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const MultiplicationProblemCard: React.FC<{
  problem: MultiplicationProblem;
  showNumber: boolean;
  areaModel: boolean;
}> = ({ problem, showNumber, areaModel }) => {
  const a = String(problem.a);
  const b = String(problem.b);
  // Room for the largest possible product, so every card at a level has the same grid.
  const width = Math.max(a.length + b.length, Math.max(a.length, b.length) + 1);
  return (
    <ProblemCard className="multiplication-problem" number={showNumber ? problem.id : undefined}>
      <StackedProblem
        operands={[a, b]}
        operator="×"
        // One partial product per digit of a multi-digit multiplier.
        workRows={b.length > 1 ? b.length : 0}
        width={width}
      />
      {areaModel && <AreaModel a={problem.a} b={problem.b} />}
    </ProblemCard>
  );
};

const MultiplicationWorksheet: React.FC = () => {
  const sheet = useSheetCode(MULTIPLICATION_CODEC);
  const { settings, update } = sheet;
  const { level, layoutId, areaModels, showNumbers, seed } = settings;
  const layout = findLayout(MULTIPLICATION_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateMultiplicationProblems(level, layout.cols * layout.rows, mulberry32(seed)),
    [level, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions="Multiply. Use the boxes to keep your digits in the right place-value columns."
      controls={
        <>
          <ChoiceGroup
            legend="Problem size"
            options={LEVEL_OPTIONS}
            value={level}
            onChange={(value) => update({ level: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={MULTIPLICATION_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Area models on the first row"
              checked={areaModels}
              onChange={(checked) => update({ areaModels: checked })}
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
          <MultiplicationProblemCard
            key={p.id}
            problem={p}
            showNumber={showNumbers}
            areaModel={areaModels && i < layout.cols}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { MultiplicationWorksheet };
