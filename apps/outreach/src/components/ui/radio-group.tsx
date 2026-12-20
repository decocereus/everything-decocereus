"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useCallback } from "react";
import { cx } from "@/lib/cx.ts";

interface Option<T extends string> {
  label: string;
  title?: string;
  value: T;
}

// Exclusive choices drawn as a segmented track, with arrow-key roving focus.
export function Segmented<T extends string>({
  className,
  labelledBy,
  label,
  onValueChange,
  options,
  value,
}: {
  className?: string;
  label?: string;
  labelledBy?: string;
  onValueChange: (value: T) => void;
  options: readonly Option<T>[];
  value: T;
}) {
  const handleChange = useCallback(
    (next: unknown) => {
      const match = options.find((option) => option.value === next);
      if (match) {
        onValueChange(match.value);
      }
    },
    [onValueChange, options]
  );
  return (
    <BaseRadioGroup
      aria-label={label}
      aria-labelledby={labelledBy}
      className={cx("segment", className)}
      onValueChange={handleChange}
      value={value}
    >
      {options.map((option) => (
        <Radio.Root
          aria-label={option.title}
          className="segment-item"
          key={option.value}
          nativeButton
          render={<button type="button" />}
          value={option.value}
        >
          {option.label}
        </Radio.Root>
      ))}
    </BaseRadioGroup>
  );
}
