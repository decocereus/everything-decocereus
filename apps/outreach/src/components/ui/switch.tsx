"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";

// A labelled switch. The label is part of the control, so it is the click target too.
export function Switch({
  checked,
  label,
  onCheckedChange,
}: {
  checked: boolean;
  label: string;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI renders the switch inside the label
    <label className="switch">
      <BaseSwitch.Root
        checked={checked}
        className="switch-track"
        onCheckedChange={onCheckedChange}
      >
        <BaseSwitch.Thumb className="switch-thumb" />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}
