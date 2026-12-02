import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { AnalogClock } from "./AnalogClock";
import {
  ELAPSED_LAYOUTS,
  MODE_OPTIONS,
  STEP_OPTIONS,
  formatDuration,
  formatTime,
  generateElapsedProblems,
  type ElapsedMode,
  type ElapsedProblem,
} from "./elapsedTime";
import { ELAPSED_CODEC } from "./elapsedTimeCode";
import "./elapsed-time.css";

const DEFAULT_TITLE = "Elapsed Time";
const INSTRUCTIONS: Record<ElapsedMode, string> = {
  clocks: "How much time passed from the first clock to the second?",
  end: "Find the end time.",
  start: "Find the start time.",
  duration: "Find how much time passed.",
  mix: "Find the missing time, or how much time passed.",
};

const Blank: React.FC = () => <span className="elapsed-problem__blank" />;

/** "___ hr ___ min" for writing a length of time. */
const DurationBlank: React.FC = () => (
  <span className="elapsed-problem__answer">
    <Blank /> hr <Blank /> min
  </span>
);

const ElapsedBody: React.FC<{ problem: ElapsedProblem }> = ({ problem }) => {
  const { kind, start, duration, end } = problem;
  const row = (label: string, value: React.ReactNode) => (
    <div className="elapsed-problem__row">
      <span className="elapsed-problem__label">{label}</span>
      {value}
    </div>
  );
  switch (kind) {
    case "clocks":
      return (
        <>
          <div className="elapsed-problem__clocks">
            <figure>
              <AnalogClock time={start} />
              <figcaption>Start</figcaption>
            </figure>
            <span className="elapsed-problem__arrow" aria-hidden>
              →
            </span>
            <figure>
              <AnalogClock time={end} />
              <figcaption>End</figcaption>
            </figure>
          </div>
          {row("Time passed:", <DurationBlank />)}
        </>
      );
    case "end":
      return (
        <>
          {row("Start:", <strong>{formatTime(start)}</strong>)}
          {row("Time spent:", <strong>{formatDuration(duration)}</strong>)}
          {row("End:", <Blank />)}
        </>
      );
    case "start":
      return (
        <>
          {row("Start:", <Blank />)}
          {row("Time spent:", <strong>{formatDuration(duration)}</strong>)}
          {row("End:", <strong>{formatTime(end)}</strong>)}
        </>
      );
    case "duration":
      return (
        <>
          {row("Start:", <strong>{formatTime(start)}</strong>)}
          {row("End:", <strong>{formatTime(end)}</strong>)}
          {row("Time spent:", <DurationBlank />)}
        </>
      );
  }
};

const ElapsedTimeWorksheet: React.FC = () => {
  const sheet = useSheetCode(ELAPSED_CODEC);
  const { settings, update } = sheet;
  const { mode, step, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(ELAPSED_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateElapsedProblems(mode, step, layout.cols * layout.rows, mulberry32(seed)),
    [mode, step, layout.cols, layout.rows, seed],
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
            legend="Times"
            options={STEP_OPTIONS}
            value={step}
            onChange={(value) => update({ step: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={ELAPSED_LAYOUTS}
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
            className={`elapsed-problem elapsed-problem--${p.kind}`}
            number={showNumbers ? p.id : undefined}
          >
            <ElapsedBody problem={p} />
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { ElapsedTimeWorksheet };
