import type { IconName } from "@/components/ui/icons.tsx";
import type { Stage } from "@/lib/funnel.ts";

export type Tone = Stage | "cancelled" | "past";

const TONE_ICON: Record<Tone, IconName> = {
  booked: "booked",
  cancelled: "cancelled",
  clicked: "clicked",
  draft: "draft",
  engaged: "engaged",
  past: "clock",
  sent: "sent",
  viewed: "viewed",
};

export function toneIcon(tone: Tone): IconName {
  return TONE_ICON[tone];
}
