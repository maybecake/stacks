import { describe, expect, it } from "vitest";
import { filterGroups, type PickerGroup } from "./worksheetSearch";

const GROUPS: PickerGroup[] = [
  {
    label: "Numbers",
    generators: [
      { id: "addition", label: "Addition", keywords: "plus sum" },
      { id: "multiplication", label: "Multiplication", keywords: "times" },
    ],
  },
  {
    label: "Measurement",
    generators: [{ id: "elapsed-time", label: "Elapsed Time", keywords: "clock" }],
  },
];

const ids = (groups: PickerGroup[]) => groups.flatMap((g) => g.generators.map((o) => o.id));

describe("filterGroups", () => {
  it("returns everything for an empty query", () => {
    expect(filterGroups(GROUPS, "  ")).toBe(GROUPS);
  });

  it("matches labels, groups and keywords, ignoring case", () => {
    expect(ids(filterGroups(GROUPS, "MULTI"))).toEqual(["multiplication"]);
    expect(ids(filterGroups(GROUPS, "clock"))).toEqual(["elapsed-time"]);
    expect(ids(filterGroups(GROUPS, "numbers"))).toEqual(["addition", "multiplication"]);
  });

  it("needs every word to match and drops empty groups", () => {
    expect(ids(filterGroups(GROUPS, "numbers plus"))).toEqual(["addition"]);
    expect(filterGroups(GROUPS, "time plus")).toEqual([]);
    expect(filterGroups(GROUPS, "elapsed").map((g) => g.label)).toEqual(["Measurement"]);
  });
});
