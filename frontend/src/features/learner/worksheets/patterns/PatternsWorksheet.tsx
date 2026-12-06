import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  MODE_OPTIONS,
  PATTERN_LAYOUTS,
  STEP_OPTIONS,
  generatePatternProblems,
  pairTerms,
  type PatternMode,
  type PatternProblem,
} from "./patterns";
import { PATTERNS_CODEC } from "./patternsCode";
import "./patterns.css";

const DEFAULT_TITLE = "Patterns & Rules";
const INSTRUCTIONS: Record<PatternMode, string> = {
  sequence: "Fill in the missing numbers and write the rule for each pattern.",
  table: "Fill in the missing numbers and write the rule for each table.",
  pairs: "Fill in both patterns, then compare them.",
  mix: "Fill in the missing numbers, write the rules, and compare the patterns.",
};

const Blank: React.FC = () => <span className="pattern__blank" aria-label="blank" />;

const Rule: React.FC = () => (
  <div className="pattern__rule">
    Rule: <span className="pattern__rule-line" />
  </div>
);

const PatternBody: React.FC<{ problem: PatternProblem }> = ({ problem }) => {
  switch (problem.kind) {
    case "sequence":
      return (
        <>
          <div className="pattern__sequence">
            {problem.terms.map((t, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="pattern__comma">,</span>}
                {problem.blanks.includes(i) ? <Blank /> : <span>{t}</span>}
              </React.Fragment>
            ))}
          </div>
          <Rule />
        </>
      );
    case "table":
      return (
        <>
          <table className="pattern__table">
            <tbody>
              <tr>
                <th scope="row">In</th>
                {problem.inputs.map((n, i) => (
                  <td key={i}>{problem.blankInputs.includes(i) ? "" : n}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Out</th>
                {problem.outputs.map((n, i) => (
                  <td key={i}>{problem.blankOutputs.includes(i) ? "" : n}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <Rule />
        </>
      );
    case "pairs": {
      const rows = [
        { name: "A", add: problem.addA, given: problem.givenA },
        { name: "B", add: problem.addB, given: problem.givenB },
      ];
      return (
        <>
          <table className="pattern__table pattern__table--pairs">
            <tbody>
              {rows.map(({ name, add, given }) => (
                <tr key={name}>
                  <th scope="row">
                    {name}: start at 0, add {add}
                  </th>
                  {pairTerms(add).map((n, i) => (
                    <td key={i}>{i < given ? n : ""}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pattern__rule">
            Each term in B is <span className="pattern__short-line" /> times the term in A.
          </div>
        </>
      );
    }
  }
};

const PatternsWorksheet: React.FC = () => {
  const sheet = useSheetCode(PATTERNS_CODEC);
  const { settings, update } = sheet;
  const { mode, steps, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(PATTERN_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generatePatternProblems(mode, steps, layout.cols * layout.rows, mulberry32(seed)),
    [mode, steps, layout.cols, layout.rows, seed],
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
          {mode !== "pairs" && (
            <ChoiceGroup
              legend="Rules"
              options={STEP_OPTIONS}
              value={steps}
              onChange={(value) => update({ steps: value })}
            />
          )}
          <SelectField
            label="Layout & quantity"
            options={PATTERN_LAYOUTS}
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
          <ProblemCard key={p.id} className="pattern" number={showNumbers ? p.id : undefined}>
            <PatternBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { PatternsWorksheet };
