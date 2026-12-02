import React, { useMemo } from "react";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { PrismDrawing } from "./PrismDrawing";
import { STYLE_OPTIONS, VOLUME_LAYOUTS, generatePrismProblems, type PrismStyle } from "./volume";
import { VOLUME_CODEC } from "./volumeCode";
import "./volume.css";

const DEFAULT_TITLE = "Volume";
const INSTRUCTIONS: Record<PrismStyle, string> = {
  cubes: "Count the cubes to find each volume. Each cube is 1 cubic unit.",
  labeled: "Find each volume: length × width × height. Boxes are not drawn to scale.",
  mix: "Find each volume. Each small cube is 1 cubic unit; other boxes are not drawn to scale.",
};

const VolumeWorksheet: React.FC = () => {
  const sheet = useSheetCode(VOLUME_CODEC);
  const { settings, update } = sheet;
  const { style, layoutId, showNumbers, seed } = settings;
  const layout = findLayout(VOLUME_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generatePrismProblems(style, layout.cols * layout.rows, mulberry32(seed)),
    [style, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions={INSTRUCTIONS[style]}
      controls={
        <>
          <ChoiceGroup
            legend="Problems"
            options={STYLE_OPTIONS}
            value={style}
            onChange={(value) => update({ style: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={VOLUME_LAYOUTS}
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
            className="volume-problem"
            number={showNumbers ? p.id : undefined}
          >
            <PrismDrawing
              length={p.length}
              width={p.width}
              height={p.height}
              cubes={p.cubes}
              unit={p.unit}
            />
            <div className="volume-problem__answer">
              Volume = <span className="volume-problem__blank" /> cubic {p.unit}
            </div>
          </ProblemCard>
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { VolumeWorksheet };
