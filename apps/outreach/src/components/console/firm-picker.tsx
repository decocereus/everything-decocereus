"use client";

import { useCallback } from "react";
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxTrigger,
} from "@/components/ui/combobox.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { matchesSearch } from "./model.ts";
import type { ProspectDoc } from "./types.ts";

function label(prospect: ProspectDoc) {
  return prospect.firmName;
}

function filter(prospect: ProspectDoc, query: string) {
  return matchesSearch(prospect, query);
}

function same(a: ProspectDoc, b: ProspectDoc) {
  return a._id === b._id;
}

// A searchable firm picker: matches firm, slug, owner and email.
export function FirmPicker({
  id,
  invalid,
  onChange,
  prospects,
  value,
}: {
  id: string;
  invalid?: boolean;
  onChange: (prospect: ProspectDoc | null) => void;
  prospects: readonly ProspectDoc[];
  value: ProspectDoc | null;
}) {
  const handleChange = useCallback(
    (next: unknown) => {
      const picked =
        next && typeof next === "object" && "_id" in next ? next._id : null;
      onChange(prospects.find((prospect) => prospect._id === picked) ?? null);
    },
    [onChange, prospects]
  );
  return (
    <Combobox
      autoHighlight
      filter={filter}
      isItemEqualToValue={same}
      items={prospects}
      itemToStringLabel={label}
      onValueChange={handleChange}
      value={value}
    >
      <div className="picker">
        <ComboboxInput
          aria-invalid={invalid || undefined}
          className="input"
          id={id}
          placeholder="Search firm, owner or email"
        />
        <ComboboxTrigger aria-label="Show firms" className="picker-trigger">
          <Icon name="down" size={15} />
        </ComboboxTrigger>
      </div>
      <ComboboxPortal>
        <ComboboxPositioner className="z-[60]" sideOffset={6}>
          <ComboboxPopup className="menu picker-popup">
            <ComboboxEmpty className="picker-empty">
              No matching firm
            </ComboboxEmpty>
            <ComboboxList className="picker-list">
              {(prospect: ProspectDoc) => (
                <ComboboxItem
                  className="menu-item picker-item"
                  key={prospect._id}
                  value={prospect}
                >
                  <span className="min-w-0">
                    <span className="block truncate">{prospect.firmName}</span>
                    <span className="meta block truncate text-muted">
                      {[prospect.firmSlug, prospect.owner]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </ComboboxPositioner>
      </ComboboxPortal>
    </Combobox>
  );
}
