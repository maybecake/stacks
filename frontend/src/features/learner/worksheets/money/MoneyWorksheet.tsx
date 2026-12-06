import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  MODE_OPTIONS,
  MONEY_LAYOUTS,
  formatMoney,
  generateMoneyProblems,
  type MoneyMode,
  type MoneyProblem,
} from "./money";
import { MONEY_CODEC } from "./moneyCode";
import { MoneyPiece } from "./MoneyPiece";
import "./money.css";

const DEFAULT_TITLE = "Money";
const INSTRUCTIONS: Record<MoneyMode, string> = {
  count: "Count the money. Write the total with a dollar sign and a decimal point.",
  change: "Find the change for each purchase.",
  shopping: "Find the total cost, then the change.",
  mix: "Count the money, find totals, and make change.",
};

const Answer: React.FC<{ label: string }> = ({ label }) => (
  <div className="money-problem__answer">
    {label} <span className="money-problem__blank" />
  </div>
);

const MoneyBody: React.FC<{ problem: MoneyProblem }> = ({ problem }) => {
  switch (problem.kind) {
    case "count":
      return (
        <>
          <div className="money-problem__pieces">
            {problem.pieces.map((v, i) => (
              <MoneyPiece key={i} value={v} />
            ))}
          </div>
          <Answer label="Total:" />
        </>
      );
    case "change":
      return (
        <>
          <p className="money-problem__story">
            {/^[aeiou]/.test(problem.item) ? "An" : "A"} {problem.item} costs{" "}
            <strong>{formatMoney(problem.price)}</strong>. You pay with{" "}
            <strong>{formatMoney(problem.paid)}</strong>.
          </p>
          <Answer label="Change:" />
        </>
      );
    case "shopping":
      return (
        <>
          <ul className="money-problem__receipt">
            {problem.items.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <strong>{formatMoney(item.price)}</strong>
              </li>
            ))}
          </ul>
          <div className="money-problem__answers">
            <Answer label="Total:" />
            <Answer label={`Change from ${formatMoney(problem.paid)}:`} />
          </div>
        </>
      );
  }
};

const MoneyWorksheet: React.FC = () => {
  const sheet = useSheetCode(MONEY_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(MONEY_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateMoneyProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            options={MONEY_LAYOUTS}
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
          <ProblemCard key={p.id} className="money-problem" number={showNumbers ? p.id : undefined}>
            <MoneyBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { MoneyWorksheet };
