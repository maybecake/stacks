import React from "react";
import { useNavigate, useParams } from "react-router-dom";
// Shared styles load before any generator's own stylesheet, so generators can override them.
import "./worksheets.css";
import { AdditionWorksheet } from "./addition/AdditionWorksheet";
import { AnglesWorksheet } from "./angles/AnglesWorksheet";
import { AreaPerimeterWorksheet } from "./area-perimeter/AreaPerimeterWorksheet";
import { CoordinatesWorksheet } from "./coordinates/CoordinatesWorksheet";
import { DecimalConceptsWorksheet } from "./decimal-concepts/DecimalConceptsWorksheet";
import { DecimalsWorksheet } from "./decimals/DecimalsWorksheet";
import { ElapsedTimeWorksheet } from "./elapsed-time/ElapsedTimeWorksheet";
import { EquivalentFractionsWorksheet } from "./equivalent-fractions/EquivalentFractionsWorksheet";
import { FactorsWorksheet } from "./factors/FactorsWorksheet";
import { FractionDivisionWorksheet } from "./fraction-division/FractionDivisionWorksheet";
import { FractionMultiplicationWorksheet } from "./fraction-multiplication/FractionMultiplicationWorksheet";
import { FractionsWorksheet } from "./fractions/FractionsWorksheet";
import { GraphsWorksheet } from "./graphs/GraphsWorksheet";
import { LongDivisionWorksheet } from "./long-division/LongDivisionWorksheet";
import { MeasurementWorksheet } from "./measurement/MeasurementWorksheet";
import { MoneyWorksheet } from "./money/MoneyWorksheet";
import { MultiDigitWorksheet } from "./multi-digit/MultiDigitWorksheet";
import { MultiplicationWorksheet } from "./multiplication/MultiplicationWorksheet";
import { NumberLineWorksheet } from "./number-line/NumberLineWorksheet";
import { OrderOfOperationsWorksheet } from "./order-of-operations/OrderOfOperationsWorksheet";
import { PatternsWorksheet } from "./patterns/PatternsWorksheet";
import { PlaceValueWorksheet } from "./place-value/PlaceValueWorksheet";
import { ShapesWorksheet } from "./shapes/ShapesWorksheet";
import { TimesTablesWorksheet } from "./times-tables/TimesTablesWorksheet";
import { VolumeWorksheet } from "./volume/VolumeWorksheet";
import { WorksheetPicker } from "./WorksheetPicker";
import type { PickerOption } from "./worksheetSearch";

type WorksheetGenerator = PickerOption & {
  component: React.FC;
};

type WorksheetGroup = {
  label: string;
  generators: WorksheetGenerator[];
};

/** Add new generators here; each one owns its controls and renders a <WorksheetSheet>. */
const WORKSHEET_GROUPS: WorksheetGroup[] = [
  {
    label: "Numbers",
    generators: [
      {
        id: "addition",
        label: "Addition to 20",
        keywords: "plus sum counting facts",
        component: AdditionWorksheet,
      },
      {
        id: "add-subtract",
        label: "Add & Subtract",
        keywords: "addition subtraction carry borrow regroup multi-digit column",
        component: MultiDigitWorksheet,
      },
      {
        id: "place-value",
        label: "Place Value",
        keywords: "rounding round expanded form compare digits",
        component: PlaceValueWorksheet,
      },
      {
        id: "times-tables",
        label: "Times Tables",
        keywords: "multiplication facts drill division timed",
        component: TimesTablesWorksheet,
      },
      {
        id: "multiplication",
        label: "Multiplication",
        keywords: "times multiply area model",
        component: MultiplicationWorksheet,
      },
      {
        id: "long-division",
        label: "Long Division",
        keywords: "divide quotient remainder",
        component: LongDivisionWorksheet,
      },
      {
        id: "factors",
        label: "Factors & Multiples",
        keywords: "prime composite factor tree",
        component: FactorsWorksheet,
      },
      {
        id: "order-of-operations",
        label: "Order of Operations",
        component: OrderOfOperationsWorksheet,
        keywords: "parentheses brackets pemdas",
      },
      {
        id: "patterns",
        label: "Patterns & Rules",
        keywords: "sequence input output in out table function rule algebra",
        component: PatternsWorksheet,
      },
    ],
  },
  {
    label: "Fractions & decimals",
    generators: [
      {
        id: "fractions",
        label: "Add & Subtract Fractions",
        keywords: "plus minus pie mixed improper",
        component: FractionsWorksheet,
      },
      {
        id: "equivalent-fractions",
        label: "Equivalent Fractions",
        component: EquivalentFractionsWorksheet,
        keywords: "simplify simplest compare pie",
      },
      {
        id: "number-line",
        label: "Fractions on a Number Line",
        keywords: "number line point mark improper ticks",
        component: NumberLineWorksheet,
      },
      {
        id: "fraction-multiplication",
        label: "Multiplying Fractions",
        component: FractionMultiplicationWorksheet,
        keywords: "times multiply area model",
      },
      {
        id: "fraction-division",
        label: "Dividing Unit Fractions",
        keywords: "divide division share word problems bar model",
        component: FractionDivisionWorksheet,
      },
      {
        id: "decimals",
        label: "Decimals",
        keywords: "tenths hundredths add subtract",
        component: DecimalsWorksheet,
      },
      {
        id: "decimal-concepts",
        label: "Comparing & Rounding Decimals",
        keywords: "compare round order fractions convert tenths hundredths thousandths",
        component: DecimalConceptsWorksheet,
      },
    ],
  },
  {
    label: "Geometry",
    generators: [
      {
        id: "area-perimeter",
        label: "Area & Perimeter",
        keywords: "shapes rectangle square units",
        component: AreaPerimeterWorksheet,
      },
      {
        id: "angles",
        label: "Angles",
        keywords: "protractor degrees acute obtuse right",
        component: AnglesWorksheet,
      },
      {
        id: "shapes",
        label: "Classifying Shapes",
        keywords:
          "triangle quadrilateral square rectangle rhombus parallelogram trapezoid symmetry polygon",
        component: ShapesWorksheet,
      },
      { id: "volume", label: "Volume", keywords: "cubes box prism 3d", component: VolumeWorksheet },
      {
        id: "coordinates",
        label: "Coordinate Plane",
        keywords: "graph grid points plot x y",
        component: CoordinatesWorksheet,
      },
    ],
  },
  {
    label: "Measurement",
    generators: [
      {
        id: "measurement",
        label: "Unit Conversions",
        keywords: "measurement length weight capacity metric customary",
        component: MeasurementWorksheet,
      },
      {
        id: "elapsed-time",
        label: "Elapsed Time",
        keywords: "clock hours minutes time",
        component: ElapsedTimeWorksheet,
      },
      {
        id: "money",
        label: "Money",
        keywords: "coins bills dollars cents change shopping count",
        component: MoneyWorksheet,
      },
    ],
  },
  {
    label: "Data",
    generators: [
      {
        id: "graphs",
        label: "Graphs & Data",
        keywords: "bar graph line plot chart data statistics fractions",
        component: GraphsWorksheet,
      },
    ],
  },
];

const WORKSHEET_GENERATORS = WORKSHEET_GROUPS.flatMap((group) => group.generators);

const Worksheets: React.FC = () => {
  const { worksheet } = useParams();
  const navigate = useNavigate();
  const active = WORKSHEET_GENERATORS.find((g) => g.id === worksheet) ?? WORKSHEET_GENERATORS[0];
  const activeId = active.id;
  const ActiveGenerator = active.component;

  return (
    <div className="worksheets">
      <nav className="worksheets__picker" aria-label="Worksheet type">
        <WorksheetPicker
          groups={WORKSHEET_GROUPS}
          activeId={activeId}
          onSelect={(id) => navigate(`/learner/worksheets/${id}`)}
        />
      </nav>
      <ActiveGenerator key={active.id} />
    </div>
  );
};

export { Worksheets };
