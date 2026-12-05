import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { StackedProblem } from "../StackedProblem";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  COLUMN_LAYOUTS,
  DIGIT_OPTIONS,
  OPERATION_OPTIONS,
  REGROUPING_OPTIONS,
  generateColumnProblems,
  type ColumnOperation,
} from "./multiDigit";
import { COLUMN_CODEC } from "./multiDigitCode";
import "./multi-digit.css";

const DEFAULT_TITLE = "Adding & Subtracting";
const INSTRUCTIONS: Record<ColumnOperation, string> = {
  add: "Add. Start with the ones column and carry when you need to.",
  subtract: "Subtract. Start with the ones column and regroup when you need to.",
  both: "Add or subtract. Watch the sign, and start with the ones column.",
};

const MultiDigitWorksheet: React.FC = () => {
  const sheet = useSheetCode(COLUMN_CODEC);
  const { settings, update } = sheet;
  const { operation, digits, regrouping, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(COLUMN_LAYOUTS, layoutId);

  const problems = useMemo(
    () =>
      generateColumnProblems(
        { operation, digits, regrouping },
        layout.cols * layout.rows,
        mulberry32(seed),
      ),
    [operation, digits, regrouping, layout.cols, layout.rows, seed],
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
            legend="Number size"
            options={DIGIT_OPTIONS}
            value={digits}
            onChange={(value) => update({ digits: value })}
          />
          <SelectField
            label="Regrouping"
            options={REGROUPING_OPTIONS}
            value={regrouping}
            onChange={(value) => update({ regrouping: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={COLUMN_LAYOUTS}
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
            className="multi-digit-problem"
            number={showNumbers ? p.id : undefined}
          >
            <StackedProblem
              operands={[String(p.a), String(p.b)]}
              operator={p.op}
              // Room for a carried digit, plus the operator.
              width={digits + 2}
            />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { MultiDigitWorksheet };
