import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import {
  DIRECTION_OPTIONS,
  MEASUREMENT_LAYOUTS,
  SYSTEM_OPTIONS,
  conversionsFor,
  generateMeasurementProblems,
  unitName,
  type MeasurementProblem,
} from "./measurement";
import { MEASUREMENT_CODEC } from "./measurementCode";
import "./measurement.css";

const DEFAULT_TITLE = "Measurement Conversions";

const MeasurementCard: React.FC<{ problem: MeasurementProblem; showNumber: boolean }> = ({
  problem,
  showNumber,
}) => {
  const { conversion, kind, amount, extra } = problem;
  const { big, small } = conversion;
  const given =
    kind === "up"
      ? `${amount.toLocaleString("en-US")} ${unitName(small, amount)}`
      : `${amount} ${unitName(big, amount)}${kind === "mixed" ? ` ${extra} ${unitName(small, extra)}` : ""}`;
  const target = kind === "up" ? big.many : small.many;
  return (
    <ProblemCard className="measurement-problem" number={showNumber ? problem.id : undefined}>
      <div className="measurement-problem__equation">
        {given} = <span className="measurement-problem__blank" /> {target}
      </div>
    </ProblemCard>
  );
};

const MeasurementWorksheet: React.FC = () => {
  const sheet = useSheetCode(MEASUREMENT_CODEC);
  const { settings, update } = sheet;
  const { system, direction, layoutId, chart, showNumbers, seed } = settings;
  const layout = findLayout(MEASUREMENT_LAYOUTS, layoutId);

  const problems = useMemo(
    () =>
      generateMeasurementProblems(
        { system, direction },
        layout.cols * layout.rows,
        mulberry32(seed),
      ),
    [system, direction, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions="Convert each measurement. Fill in the blank."
      controls={
        <>
          <ChoiceGroup
            legend="Units"
            options={SYSTEM_OPTIONS}
            value={system}
            onChange={(value) => update({ system: value })}
          />
          <SelectField
            label="Problems"
            options={DIRECTION_OPTIONS}
            value={direction}
            onChange={(value) => update({ direction: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={MEASUREMENT_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Conversion chart at the top"
              checked={chart}
              onChange={(checked) => update({ chart: checked })}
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
      {chart && (
        <ul className="measurement-chart" aria-label="Conversion chart">
          {conversionsFor(system).map((c) => (
            <li key={`${c.big.one}-${c.small.one}`}>
              1 {c.big.one} = {c.factor.toLocaleString("en-US")} {c.small.many}
            </li>
          ))}
        </ul>
      )}
      <ProblemGrid layout={layout}>
        {problems.map((p) => (
          <MeasurementCard key={p.id} problem={p} showNumber={showNumbers} />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { MeasurementWorksheet };
