import React from "react";
import { WorksheetControls } from "./WorksheetControls";
import { TextField } from "./WorksheetFields";
import { WorksheetSheet } from "./WorksheetSheet";
import "./worksheets.css";

/** The parts of `useSheetCode` the page shell needs. */
type SheetState = {
  code: string;
  reseed: () => void;
  load: (input: string) => unknown;
  title: string;
  setTitle: (title: string) => void;
};

type WorksheetPageProps = {
  sheet: SheetState;
  defaultTitle: string;
  instructions: string;
  /** Generator-specific settings, shown between the sheet code and the title field. */
  controls: React.ReactNode;
  /** Replaces the default code loading, e.g. to also reset local input state. Returns false if invalid. */
  onLoad?: (input: string) => boolean;
  /** The problems printed on the sheet. */
  children: React.ReactNode;
};

/**
 * Shell shared by every generator: the controls sidebar (New sheet / Print, sheet code,
 * the generator's settings, title) beside the printable sheet.
 */
const WorksheetPage: React.FC<WorksheetPageProps> = ({
  sheet,
  defaultTitle,
  instructions,
  controls,
  onLoad,
  children,
}) => (
  <div className="worksheet">
    <WorksheetControls
      code={sheet.code}
      onReseed={sheet.reseed}
      onLoad={onLoad ?? ((input) => sheet.load(input) !== null)}
    >
      {controls}
      <TextField
        label="Worksheet title"
        value={sheet.title}
        placeholder={defaultTitle}
        onChange={sheet.setTitle}
      />
    </WorksheetControls>

    <WorksheetSheet
      title={sheet.title || defaultTitle}
      instructions={instructions}
      code={sheet.code}
    >
      {children}
    </WorksheetSheet>
  </div>
);

export { WorksheetPage };
