"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { useCallback } from "react";
import { Icon } from "@/components/ui/icons.tsx";
import { cx } from "@/lib/cx.ts";

export interface SelectOption {
  label: string;
  value: string;
}

export function Select({
  ariaLabel,
  className,
  id,
  onValueChange,
  options,
  value,
}: {
  ariaLabel?: string;
  className?: string;
  id?: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  value: string;
}) {
  const handleChange = useCallback(
    (next: unknown) => {
      if (typeof next === "string") {
        onValueChange(next);
      }
    },
    [onValueChange]
  );
  return (
    <BaseSelect.Root items={options} onValueChange={handleChange} value={value}>
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cx("btn select-trigger", className)}
        id={id}
      >
        <BaseSelect.Value className="truncate" />
        <BaseSelect.Icon className="ml-auto flex text-icon">
          <Icon name="down" size={14} />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          className="z-50"
          sideOffset={6}
        >
          <BaseSelect.Popup className="menu select-popup">
            {options.map((option) => (
              <BaseSelect.Item
                className="menu-item"
                key={option.value}
                value={option.value}
              >
                <BaseSelect.ItemText className="truncate">
                  {option.label}
                </BaseSelect.ItemText>
                <BaseSelect.ItemIndicator className="ml-auto flex text-primary">
                  <Icon name="check" size={14} />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
