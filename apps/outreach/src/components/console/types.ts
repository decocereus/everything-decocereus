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

// "+1 contact" when the firm has people beyond the owner, else "".
export function extraContactsLabel(prospect: ProspectDoc): string {
  const count = prospect.secondaryContacts?.length ?? 0;
  if (count === 0) {
    return "";
  }
  return `+${count} ${count === 1 ? "contact" : "contacts"}`;
}

export function prepNotesOf(prospect: ProspectDoc): string {
  return prospect.prepNotes ?? prospect.notes;
}
