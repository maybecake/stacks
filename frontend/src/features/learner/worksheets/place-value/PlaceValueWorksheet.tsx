import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  DIGIT_OPTIONS,
  MODE_OPTIONS,
  PLACE_NAMES,
  PLACE_VALUE_LAYOUTS,
  formatNumber,
  generatePlaceValueProblems,
  type PlaceValueMode,
  type PlaceValueProblem,
} from "./placeValue";
import { PLACE_VALUE_CODEC } from "./placeValueCode";
import "./place-value.css";

const DEFAULT_TITLE = "Place Value";
const INSTRUCTIONS: Record<PlaceValueMode, string> = {
  round: "Round each number to the place shown.",
  expanded: "Write each number in expanded form, or as a number.",
  compare: "Write < or > in each circle.",
  mix: "Round, write in expanded form, or compare each pair with < or >.",
};

const PlaceValueBody: React.FC<{ problem: PlaceValueProblem }> = ({ problem }) => {
  const blank = <span className="place-value-problem__blank" />;
  switch (problem.kind) {
    case "round":
      return (
        <>
          <div className="place-value-problem__prompt">
            Round <strong>{formatNumber(problem.n)}</strong> to the nearest{" "}
            {PLACE_NAMES[problem.place]}:
          </div>
          {blank}
        </>
      );
    case "expanded":
      return problem.reverse ? (
        <div className="place-value-problem__answer">
          <strong>{problem.parts.map(formatNumber).join(" + ")}</strong> = {blank}
        </div>
      ) : (
        <>
          <div className="place-value-problem__prompt">
            <strong>{formatNumber(problem.n)}</strong> =
          </div>
          <div className="place-value-problem__line" />
        </>
      );
    case "compare":
      return (
        <div className="place-value-problem__compare">
          {formatNumber(problem.a)}
          <span className="place-value-problem__circle" aria-label="write < or >" />
          {formatNumber(problem.b)}
        </div>
      );
  }
};

const PlaceValueWorksheet: React.FC = () => {
  const sheet = useSheetCode(PLACE_VALUE_CODEC);
  const { settings, update } = sheet;
  const { mode, digits, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(PLACE_VALUE_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generatePlaceValueProblems(mode, digits, layout.cols * layout.rows, mulberry32(seed)),
    [mode, digits, layout.cols, layout.rows, seed],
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
            options={DIGIT_OPTIONS}
            value={digits}
            onChange={(value) => update({ digits: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={PLACE_VALUE_LAYOUTS}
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
            className="place-value-problem"
            number={showNumbers ? p.id : undefined}
          >
            <PlaceValueBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { PlaceValueWorksheet };
