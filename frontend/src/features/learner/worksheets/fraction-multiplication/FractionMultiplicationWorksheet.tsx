import React, { useMemo } from "react";
import { FractionPies } from "../fractions/FractionPies";
import { FractionText } from "../fractions/FractionText";
import { findLayout } from "../gridLayout";
import { ProblemCard, ProblemGrid } from "../ProblemGrid";
import { mulberry32 } from "../random";
import { useSheetCode } from "../useSheetCode";
import { CheckboxField, ChoiceGroup, FieldGroup, SelectField } from "../WorksheetFields";
import { WorksheetPage } from "../WorksheetPage";
import { FractionAreaModel } from "./FractionAreaModel";
import {
  FRACTION_PRODUCT_LAYOUTS,
  KIND_OPTIONS,
  generateFractionProductProblems,
  isWholeNumber,
  type FractionProductProblem,
} from "./fractionMultiplication";
import { FRACTION_PRODUCT_CODEC } from "./fractionMultiplicationCode";
import "./fraction-multiplication.css";

const DEFAULT_TITLE = "Multiplying Fractions";

/**
 * A picture of the product: whole × fraction as equal groups of pies (3 × 2/5 = 2/5 + 2/5 + 2/5),
 * fraction × fraction as an area model. Mixed number × fraction has no simple picture.
 */
const ProductModel: React.FC<{ problem: FractionProductProblem }> = ({ problem }) => {
  const { a, b } = problem;
  const whole = isWholeNumber(a) ? a : isWholeNumber(b) ? b : null;
  if (whole) {
    const fraction = whole === a ? b : a;
    return (
      <div className="fraction-product__model">
        {Array.from({ length: whole.whole }, (_, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="fraction-product__plus">+</span>}
            <FractionPies fraction={fraction} />
          </React.Fragment>
        ))}
      </div>
    );
  }
  if (a.whole === 0 && b.whole === 0) {
    return (
      <div className="fraction-product__model">
        <FractionAreaModel a={a} b={b} />
      </div>
    );
  }
  return null;
};

const FractionProductCard: React.FC<{
  problem: FractionProductProblem;
  showNumber: boolean;
  model: boolean;
}> = ({ problem, showNumber, model }) => (
  <ProblemCard className="fraction-product" number={showNumber ? problem.id : undefined}>
    <div className="fraction-product__equation">
      <FractionText fraction={problem.a} />
      <span className="fraction-product__op">×</span>
      <FractionText fraction={problem.b} />
      <span className="fraction-product__op">=</span>
      <span className="fraction-product__answer" />
    </div>
    {model && <ProductModel problem={problem} />}
  </ProblemCard>
);

const FractionMultiplicationWorksheet: React.FC = () => {
  const sheet = useSheetCode(FRACTION_PRODUCT_CODEC);
  const { settings, update } = sheet;
  const { kind, layoutId, models, showNumbers, seed } = settings;
  const layout = findLayout(FRACTION_PRODUCT_LAYOUTS, layoutId);

  const problems = useMemo(
    () => generateFractionProductProblems(kind, layout.cols * layout.rows, mulberry32(seed)),
    [kind, layout.cols, layout.rows, seed],
  );

  return (
    <WorksheetPage
      sheet={sheet}
      defaultTitle={DEFAULT_TITLE}
      instructions="Multiply. Write each answer in simplest form, as a mixed number if it is more than 1."
      controls={
        <>
          <ChoiceGroup
            legend="Problems"
            options={KIND_OPTIONS}
            value={kind}
            onChange={(value) => update({ kind: value })}
          />
          <SelectField
            label="Layout & quantity"
            options={FRACTION_PRODUCT_LAYOUTS}
            value={layoutId}
            onChange={(value) => update({ layoutId: value })}
          />
          <FieldGroup label="Options">
            <CheckboxField
              label="Pictures (pies or area models) on the first row"
              checked={models}
              onChange={(checked) => update({ models: checked })}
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
      <ProblemGrid layout={layout}>
        {problems.map((p, i) => (
          <FractionProductCard
            key={p.id}
            problem={p}
            showNumber={showNumbers}
            model={models && i < layout.cols}
          />
        ))}
      </ProblemGrid>
    </WorksheetPage>
  );
};

export { FractionMultiplicationWorksheet };
