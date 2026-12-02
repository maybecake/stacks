import React from "react";
import { useNavigate, useParams } from "react-router-dom";
// Shared styles load before any generator's own stylesheet, so generators can override them.
import "./worksheets.css";
import { AdditionWorksheet } from "./addition/AdditionWorksheet";
import { AnglesWorksheet } from "./angles/AnglesWorksheet";
import { AreaPerimeterWorksheet } from "./area-perimeter/AreaPerimeterWorksheet";
import { CoordinatesWorksheet } from "./coordinates/CoordinatesWorksheet";
import { DecimalsWorksheet } from "./decimals/DecimalsWorksheet";
import { ElapsedTimeWorksheet } from "./elapsed-time/ElapsedTimeWorksheet";
import { EquivalentFractionsWorksheet } from "./equivalent-fractions/EquivalentFractionsWorksheet";
import { FactorsWorksheet } from "./factors/FactorsWorksheet";
import { FractionMultiplicationWorksheet } from "./fraction-multiplication/FractionMultiplicationWorksheet";
import { FractionsWorksheet } from "./fractions/FractionsWorksheet";
import { LongDivisionWorksheet } from "./long-division/LongDivisionWorksheet";
import { MeasurementWorksheet } from "./measurement/MeasurementWorksheet";
import { MultiplicationWorksheet } from "./multiplication/MultiplicationWorksheet";
import { OrderOfOperationsWorksheet } from "./order-of-operations/OrderOfOperationsWorksheet";
import { PlaceValueWorksheet } from "./place-value/PlaceValueWorksheet";
import { VolumeWorksheet } from "./volume/VolumeWorksheet";

type WorksheetGenerator = {
  id: string;
  label: string;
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
      { id: "addition", label: "Addition", component: AdditionWorksheet },
      { id: "place-value", label: "Place Value", component: PlaceValueWorksheet },
      { id: "multiplication", label: "Multiplication", component: MultiplicationWorksheet },
      { id: "long-division", label: "Long Division", component: LongDivisionWorksheet },
      { id: "factors", label: "Factors & Multiples", component: FactorsWorksheet },
      {
        id: "order-of-operations",
        label: "Order of Operations",
        component: OrderOfOperationsWorksheet,
      },
    ],
  },
  {
    label: "Fractions & decimals",
    generators: [
      { id: "fractions", label: "Add & Subtract Fractions", component: FractionsWorksheet },
      {
        id: "equivalent-fractions",
        label: "Equivalent Fractions",
        component: EquivalentFractionsWorksheet,
      },
      {
        id: "fraction-multiplication",
        label: "Multiplying Fractions",
        component: FractionMultiplicationWorksheet,
      },
      { id: "decimals", label: "Decimals", component: DecimalsWorksheet },
    ],
  },
  {
    label: "Geometry",
    generators: [
      { id: "area-perimeter", label: "Area & Perimeter", component: AreaPerimeterWorksheet },
      { id: "angles", label: "Angles", component: AnglesWorksheet },
      { id: "volume", label: "Volume", component: VolumeWorksheet },
      { id: "coordinates", label: "Coordinate Plane", component: CoordinatesWorksheet },
    ],
  },
  {
    label: "Measurement",
    generators: [
      { id: "measurement", label: "Unit Conversions", component: MeasurementWorksheet },
      { id: "elapsed-time", label: "Elapsed Time", component: ElapsedTimeWorksheet },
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
        {WORKSHEET_GROUPS.map((group) => (
          <div
            key={group.label}
            className="worksheets__picker-group"
            role="group"
            aria-label={group.label}
          >
            <span className="worksheets__picker-label">{group.label}</span>
            {group.generators.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`worksheets__picker-item${g.id === activeId ? " worksheets__picker-item--active" : ""}`}
                aria-pressed={g.id === activeId}
                onClick={() => navigate(`/learner/worksheets/${g.id}`)}
              >
                {g.label}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <ActiveGenerator key={active.id} />
    </div>
  );
};

export { Worksheets };
