import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  LEVEL_OPTIONS,
  OPERATIONS_LAYOUTS,
  generateOperationsProblems,
  type OperationsLevel,
} from "./orderOfOperations";
import { OPERATIONS_CODEC } from "./orderOfOperationsCode";
import "./order-of-operations.css";

const DEFAULT_TITLE = "Order of Operations";
const INSTRUCTIONS: Record<OperationsLevel, string> = {
  basic: "Multiply and divide first (left to right), then add and subtract (left to right).",
  parentheses: "Work inside parentheses first, then × and ÷, then + and −.",
  nested: "Work from the innermost group out: ( ) first, then [ ], then × and ÷, then + and −.",
};

const OrderOfOperationsWorksheet: React.FC = () => {
  const sheet = useSheetCode(OPERATIONS_CODEC);
  const { settings, update } = sheet;
  const { level, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(OPERATIONS_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateOperationsProblems(level, layout.cols * layout.rows, mulberry32(seed)),
    [level, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions={INSTRUCTIONS[level]}
      controls={
        <>
          <ChoiceGroup
            legend="Level"
            options={LEVEL_OPTIONS}
            value={level}
            onChange={(value) => update({ level: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={OPERATIONS_LAYOUTS}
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
            className="operations-problem"
            number={showNumbers ? p.id : undefined}
          >
            <div className="operations-problem__expression">
              {p.text} = <span className="operations-problem__blank" />
            </div>
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { OrderOfOperationsWorksheet };
