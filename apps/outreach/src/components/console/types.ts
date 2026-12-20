import type { Doc } from "../../../convex/_generated/dataModel.js";

export type EventDoc = Doc<"events">;
export type ProspectDoc = Doc<"prospects">;
export type BookingDoc = Doc<"bookings">;

// What the dossier opens on: a firm, optionally at one of its bookings, or a booking no firm claims yet.
export type SheetTarget =
  // section "send" opens with the Send outreach panel in view and focused.
  | { bookingId?: string; kind: "firm"; section?: "send"; slug: string }
  | { bookingId: string; kind: "unlinked" };

// Opens the dossier. The trigger, when given, gets focus back on close.
export type OpenSheet = (target: SheetTarget, trigger?: HTMLElement) => void;

export function prepNotesOf(prospect: ProspectDoc): string {
  return prospect.prepNotes ?? prospect.notes;
}
