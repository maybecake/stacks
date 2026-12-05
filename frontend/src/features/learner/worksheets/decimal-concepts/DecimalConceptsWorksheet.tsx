import React, { useMemo } from "react";
import { FractionText } from "../fractions/FractionText";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  DECIMAL_CONCEPT_LAYOUTS,
  MODE_OPTIONS,
  ROUND_NAMES,
  formatPlaced,
  generateDecimalConceptProblems,
  type DecimalConceptMode,
  type DecimalConceptProblem,
} from "./decimalConcepts";
import { DECIMAL_CONCEPTS_CODEC } from "./decimalConceptsCode";
import "./decimal-concepts.css";

const DEFAULT_TITLE = "Comparing & Rounding Decimals";
const INSTRUCTIONS: Record<DecimalConceptMode, string> = {
  compare: "Write <, > or = in each circle.",
  round: "Round each decimal to the place shown.",
  convert: "Write each fraction as a decimal, and each decimal as a fraction in simplest form.",
  order: "Write the decimals in order from least to greatest.",
  mix: "Compare, round, convert, or put the decimals in order.",
};
const EMPTY_FRACTION = { whole: 0, num: 0, den: 1 };

const Blank: React.FC<{ wide?: boolean }> = ({ wide }) => (
  <span className={`decimal-concept__blank${wide ? " decimal-concept__blank--wide" : ""}`} />
);

const DecimalConceptBody: React.FC<{ problem: DecimalConceptProblem }> = ({ problem }) => {
  switch (problem.kind) {
    case "compare":
      return (
        <div className="decimal-concept__compare">
          {formatPlaced(problem.a)}
          <span className="decimal-concept__circle" aria-label="write <, > or =" />
          {formatPlaced(problem.b)}
        </div>
      );
    case "round":
      return (
        <>
          <div className="decimal-concept__prompt">
            Round <strong>{formatPlaced(problem.n)}</strong> to the nearest{" "}
            {ROUND_NAMES[problem.to]}:
          </div>
          <Blank wide />
        </>
      );
    case "convert":
      return problem.toFraction ? (
        <div className="decimal-concept__equation">
          <strong>{formatPlaced(problem.decimal)}</strong> =
          <FractionText fraction={EMPTY_FRACTION} blank="both" />
        </div>
      ) : (
        <div className="decimal-concept__equation">
          <FractionText fraction={problem.fraction} /> = <Blank wide />
        </div>
      );
    case "order":
      return (
        <>
          <div className="decimal-concept__numbers">
            {problem.numbers.map((n) => (
              <strong key={formatPlaced(n)}>{formatPlaced(n)}</strong>
            ))}
          </div>
          <div className="decimal-concept__order">
            {problem.numbers.map((n, i) => (
              <React.Fragment key={formatPlaced(n)}>
                {i > 0 && " < "}
                <Blank />
              </React.Fragment>
            ))}
          </div>
        </>
      );
  }
};

const DecimalConceptsWorksheet: React.FC = () => {
  const sheet = useSheetCode(DECIMAL_CONCEPTS_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(DECIMAL_CONCEPT_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateDecimalConceptProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            options={DECIMAL_CONCEPT_LAYOUTS}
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
            className="decimal-concept"
            number={showNumbers ? p.id : undefined}
          >
            <DecimalConceptBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { DecimalConceptsWorksheet };
