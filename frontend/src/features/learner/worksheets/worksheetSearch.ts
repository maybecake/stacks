export type PickerOption = {
  id: string;
  label: string;
  /** Extra words search should match, e.g. "clock" for elapsed time. */
  keywords?: string;
};

export type PickerGroup = {
  label: string;
  generators: PickerOption[];
};

/** Groups with only the options matching every word of the query (in label, group or keywords). */
export function filterGroups(groups: PickerGroup[], query: string): PickerGroup[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return groups;
  return groups
    .map((group) => ({
      ...group,
      generators: group.generators.filter((option) => {
        const text = `${option.label} ${group.label} ${option.keywords ?? ""}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.generators.length > 0);
}
