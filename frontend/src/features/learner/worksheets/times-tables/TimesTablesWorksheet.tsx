import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  FACT_LAYOUTS,
  OPERATION_OPTIONS,
  TABLE_OPTIONS,
  generateFactProblems,
  type FactOperation,
} from "./timesTables";
import { FACTS_CODEC } from "./timesTablesCode";
import "./times-tables.css";

const DEFAULT_TITLE = "Times Tables";
const INSTRUCTIONS: Record<FactOperation, string> = {
  multiply: "Multiply as quickly and carefully as you can.",
  divide: "Divide as quickly and carefully as you can.",
  both: "Multiply or divide as quickly and carefully as you can. Watch the sign!",
};

const TimesTablesWorksheet: React.FC = () => {
  const sheet = useSheetCode(FACTS_CODEC);
  const { settings, update } = sheet;
  const { operation, tables, layoutId, scoreBox, showNumbers, seed } = settings;
  const layout = findLayout(FACT_LAYOUTS, layoutId);
  const count = layout.cols * layout.rows;

  const problems = useMemo(
    () => generateFactProblems(tables, operation, count, mulberry32(seed)),
    [tables, operation, count, seed],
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
          <SelectField
            label="Tables"
            options={TABLE_OPTIONS}
            value={tables}
            onChange={(value) => update({ tables: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={FACT_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Time and score boxes"
              checked={scoreBox}
              onChange={(checked) => update({ scoreBox: checked })}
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
      <div className="fact-drill">
        {scoreBox && (
          <div className="fact-drill__score">
            <span>
              Time: <span className="fact-drill__score-blank" />
            </span>
            <span>
              Correct: <span className="fact-drill__score-blank" /> / {count}
            </span>
          </div>
        )}
        <ProblemGrid layout={layout}>
          {problems.map((p) => (
            <ProblemCard
              key={p.id}
              className="fact-problem"
              number={showNumbers ? p.id : undefined}
            >
              <span className="fact-problem__text">
                {p.a} {p.op} {p.b} =
              </span>
              <span className="fact-problem__blank" />
            </ProblemCard>
          ))}
        </ProblemGrid>
      </div>
    </WorksheetPage>
  );
};

export { TimesTablesWorksheet };
