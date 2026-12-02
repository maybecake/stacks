import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { StackedProblem } from "../StackedProblem";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  DECIMAL_LAYOUTS,
  OPERATION_OPTIONS,
  PLACES_OPTIONS,
  SIZE_OPTIONS,
  alignDecimals,
  generateDecimalProblems,
  type DecimalOperation,
} from "./decimals";
import { DECIMALS_CODEC } from "./decimalsCode";
import "./decimals.css";

const DEFAULT_TITLE = "Decimal Practice";
const INSTRUCTIONS: Record<DecimalOperation, string> = {
  add: "Line up the decimal points, then add.",
  subtract: "Line up the decimal points, then subtract.",
  both: "Line up the decimal points, then add or subtract.",
};

const DecimalsWorksheet: React.FC = () => {
  const sheet = useSheetCode(DECIMALS_CODEC);
  const { settings, update } = sheet;
  const { operation, places, size, layoutId, zeros, showNumbers, seed } = settings;
  const layout = findLayout(DECIMAL_LAYOUTS, layoutId);

  const problems = useMemo(
    () =>
      generateDecimalProblems(
        { operation, places, size },
        layout.cols * layout.rows,
        mulberry32(seed),
      ),
    [operation, places, size, layout.cols, layout.rows, seed],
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
            legend="Decimal places"
            options={PLACES_OPTIONS}
            value={places}
            onChange={(value) => update({ places: value })}
          />
          <SelectField
            label="Number size"
            options={SIZE_OPTIONS}
            value={size}
            onChange={(value) => update({ size: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={DECIMAL_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Fill empty places with zeros (4.5 → 4.50)"
              checked={zeros}
              onChange={(checked) => update({ zeros: checked })}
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
        {problems.map((p) => (
          <ProblemCard
            key={p.id}
            className="decimal-problem"
            number={showNumbers ? p.id : undefined}
          >
            <StackedProblem operands={alignDecimals([p.a, p.b], zeros)} operator={p.op} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { DecimalsWorksheet };
