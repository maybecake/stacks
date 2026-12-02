import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  FACTOR_LAYOUTS,
  MODE_OPTIONS,
  MULTIPLES_COUNT,
  RANGE_OPTIONS,
  generateFactorProblems,
  type FactorMode,
  type FactorProblem,
} from "./factors";
import { FACTORS_CODEC } from "./factorsCode";
import "./factors.css";

const DEFAULT_TITLE = "Factors & Multiples";
const INSTRUCTIONS: Record<FactorMode, string> = {
  factors: "List all the factors of each number.",
  prime: "Circle prime or composite. A prime number has exactly two factors: 1 and itself.",
  multiples: `Write the first ${MULTIPLES_COUNT} multiples of each number.`,
  tree: "Make a factor tree, then write each number as a product of prime numbers.",
  mix: "Answer each question about factors, multiples and prime numbers.",
};

const blanks = (count: number, separator: string) =>
  Array.from({ length: count }, (_, i) => (
    <React.Fragment key={i}>
      {i > 0 && separator}
      <span className="factor-problem__blank" />
    </React.Fragment>
  ));

const FactorProblemBody: React.FC<{ problem: FactorProblem }> = ({ problem }) => {
  const n = <strong className="factor-problem__n">{problem.n}</strong>;
  switch (problem.kind) {
    case "factors":
      return (
        <>
          <div className="factor-problem__prompt">Factors of {n}:</div>
          <div className="factor-problem__line" />
          <div className="factor-problem__line" />
        </>
      );
    case "prime":
      return (
        <>
          <div className="factor-problem__big">{problem.n}</div>
          <div className="factor-problem__choices">
            <span>prime</span>
            <span>composite</span>
          </div>
        </>
      );
    case "multiples":
      return (
        <>
          <div className="factor-problem__prompt">
            First {MULTIPLES_COUNT} multiples of {n}:
          </div>
          <div className="factor-problem__multiples">{blanks(MULTIPLES_COUNT, "")}</div>
        </>
      );
    case "tree":
      return (
        <>
          <div className="factor-problem__tree">
            <div className="factor-problem__big">{problem.n}</div>
            <svg className="factor-problem__branches" viewBox="0 0 100 30" aria-hidden>
              <line x1="50" y1="2" x2="22" y2="28" />
              <line x1="50" y1="2" x2="78" y2="28" />
            </svg>
            <div className="factor-problem__circles">
              <span className="factor-problem__circle" />
              <span className="factor-problem__circle" />
            </div>
          </div>
          <div
            className={`factor-problem__blanks${problem.answer.length > 4 ? " factor-problem__blanks--long" : ""}`}
          >
            {problem.n} = {blanks(problem.answer.length, " × ")}
          </div>
        </>
      );
  }
};

const FactorsWorksheet: React.FC = () => {
  const sheet = useSheetCode(FACTORS_CODEC);
  const { settings, update } = sheet;
  const { mode, range, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(FACTOR_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateFactorProblems(mode, range, layout.cols * layout.rows, mulberry32(seed)),
    [mode, range, layout.cols, layout.rows, seed],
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
          <ChoiceGroup
            legend="Numbers"
            options={RANGE_OPTIONS}
            value={range}
            onChange={(value) => update({ range: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={FACTOR_LAYOUTS}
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
            className={`factor-problem factor-problem--${p.kind}`}
            number={showNumbers ? p.id : undefined}
          >
            <FactorProblemBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { FactorsWorksheet };
