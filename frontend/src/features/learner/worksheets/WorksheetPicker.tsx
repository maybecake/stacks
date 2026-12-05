import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { filterGroups, type PickerGroup } from "./worksheetSearch";

type WorksheetPickerProps = {
  groups: PickerGroup[];
  activeId: string;
  onSelect: (id: string) => void;
};

/**
 * Dropdown for choosing a worksheet: a button showing the current one, opening a search box
 * over a list grouped by topic. Arrow keys move, Enter picks, Escape closes.
 */
const WorksheetPicker: React.FC<WorksheetPickerProps> = ({ groups, activeId, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const optionId = (id: string) => `${listId}-${id}`;

  const visibleGroups = useMemo(() => filterGroups(groups, query), [groups, query]);
  const visible = visibleGroups.flatMap((group) => group.generators);
  const highlighted = visible[Math.min(highlight, visible.length - 1)];
  const active = groups
    .flatMap((group) => group.generators.map((g) => ({ ...g, group: group.label })))
    .find((g) => g.id === activeId);

  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  };

  const openPicker = () => {
    const index = groups.flatMap((g) => g.generators).findIndex((g) => g.id === activeId);
    setHighlight(Math.max(0, index));
    setOpen(true);
  };

  const choose = (id: string) => {
    onSelect(id);
    close(true);
  };

  // Close when clicking anywhere outside the picker.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      setQuery("");
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the highlighted option scrolled into view.
  const highlightedDomId = highlighted ? optionId(highlighted.id) : undefined;
  useEffect(() => {
    if (open && highlightedDomId) {
      document.getElementById(highlightedDomId)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlightedDomId]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = visible.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setHighlight((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlight((i) => (i <= 0 ? last : i - 1));
        break;
      case "Enter":
        event.preventDefault();
        if (highlighted) choose(highlighted.id);
        break;
      case "Escape":
        event.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  return (
    <div className="worksheet-picker" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="worksheet-picker__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close(false) : openPicker())}
      >
        <span className="worksheet-picker__current">
          {active && <span className="worksheet-picker__current-group">{active.group}</span>}
          <span className="worksheet-picker__current-label">
            {active?.label ?? "Choose a worksheet"}
          </span>
        </span>
        <span className="worksheet-picker__chevron" aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className="worksheet-picker__panel">
          <input
            className="worksheet-picker__search"
            type="search"
            role="combobox"
            aria-label="Search worksheets"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={highlightedDomId}
            aria-autocomplete="list"
            placeholder="Search worksheets…"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            onKeyDown={onKeyDown}
          />
          <ul className="worksheet-picker__list" id={listId} role="listbox" aria-label="Worksheets">
            {visibleGroups.map((group) => (
              <li key={group.label} role="presentation">
                <div className="worksheet-picker__group" role="presentation">
                  {group.label}
                </div>
                <ul role="group" aria-label={group.label}>
                  {group.generators.map((option) => (
                    <li
                      key={option.id}
                      id={optionId(option.id)}
                      role="option"
                      aria-selected={option.id === highlighted?.id}
                      className={[
                        "worksheet-picker__option",
                        option.id === highlighted?.id && "worksheet-picker__option--highlighted",
                        option.id === activeId && "worksheet-picker__option--current",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      // Keep focus in the search box while clicking.
                      onPointerDown={(e) => e.preventDefault()}
                      onPointerMove={() => setHighlight(visible.indexOf(option))}
                      onClick={() => choose(option.id)}
                    >
                      {option.label}
                      {option.id === activeId && (
                        <span className="worksheet-picker__check" aria-label="current">
                          ✓
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {visible.length === 0 && (
            <p className="worksheet-picker__empty">No worksheets match “{query}”.</p>
          )}
        </div>
      )}
    </div>
  );
};

export { WorksheetPicker };
