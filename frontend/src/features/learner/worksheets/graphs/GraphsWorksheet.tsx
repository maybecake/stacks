import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { BarGraph, LinePlot } from "./GraphFigures";
import {
  BAR_TOPICS,
  GRAPH_LAYOUTS,
  LINE_PLOT_TOPICS,
  MODE_OPTIONS,
  generateGraphProblems,
  type GraphMode,
  type GraphProblem,
} from "./graphs";
import { GRAPHS_CODEC } from "./graphsCode";
import "./graphs.css";

const DEFAULT_TITLE = "Graphs & Data";
const INSTRUCTIONS: Record<GraphMode, string> = {
  bar: "Use each bar graph to answer the questions.",
  "line-plot": "Use each line plot to answer the questions. Each X is one measurement.",
  mix: "Use each graph to answer the questions. On a line plot, each X is one measurement.",
};

const GraphCard: React.FC<{ problem: GraphProblem; showNumber: boolean }> = ({
  problem,
  showNumber,
}) => (
  <ProblemCard className="graph-problem" number={showNumber ? problem.id : undefined}>
    <div className="graph-problem__figure">
      <div className="graph-problem__title">
        {problem.kind === "bar"
          ? BAR_TOPICS[problem.topic].title
          : LINE_PLOT_TOPICS[problem.topic].title}
      </div>
      {problem.kind === "bar" ? <BarGraph problem={problem} /> : <LinePlot problem={problem} />}
    </div>
    <ol className="graph-problem__questions">
      {problem.questions.map((q) => (
        <li key={q}>
          <span>{q}</span>
          <span className="graph-problem__blank" />
        </li>
      ))}
    </ol>
  </ProblemCard>
);

const GraphsWorksheet: React.FC = () => {
  const sheet = useSheetCode(GRAPHS_CODEC);
  const { settings, update } = sheet;
  const { mode, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(GRAPH_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateGraphProblems(mode, layout.cols * layout.rows, mulberry32(seed)),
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
            legend="Graphs"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(value) => update({ mode: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={GRAPH_LAYOUTS}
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
          <GraphCard key={p.id} problem={p} showNumber={showNumbers} />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { GraphsWorksheet };
