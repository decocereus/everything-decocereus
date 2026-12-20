import type { Call } from "./calls.ts";
import type { Exception, Firm } from "./firms.ts";

export const chapters = [
  { cue: 0, label: "Call" },
  { cue: 4, label: "Booking" },
  { cue: 6, label: "Texts" },
  { cue: 9, label: "Handoff" },
];

// Cues 0–5 are the phone call, 6–9 the narrated follow-up. The card, captions and transcript share these labels.
export function speaker(index: number) {
  if (index >= 6) {
    return "Dispatch update";
  }
  return index % 2 === 0 ? "Front desk" : "Caller";
}

export function clock(seconds: number) {
  return `0:${String(Math.floor(seconds)).padStart(2, "0")}`;
}

const times = {
  afternoon: {
    delay: "3:35 PM",
    eta: "4:20 PM",
    leaves: "4:05 PM",
    slot: "2 – 4 PM",
  },
  morning: {
    delay: "11:35 AM",
    eta: "12:20 PM",
    leaves: "12:05 PM",
    slot: "10 AM – noon",
  },
};

const logged = {
  "Dispatch board": "Added to board",
  "Jonas Software board": "Logged in Jonas",
  "ServiceTitan board": "Logged in ServiceTitan",
};

const statuses = [
  "Open",
  "Open",
  "Open",
  "Open",
  "Offered",
  "Booked",
  "Confirmed",
  "Delayed",
];

// The label above the ticket says what the front desk is doing right now.
function activityAt(
  firm: Firm,
  cue: number,
  { held, replied }: { held: boolean; replied: boolean }
) {
  if (cue >= 8) {
    return held ? "Callback promised" : "ETA sent";
  }
  if (cue === 6) {
    return replied ? "Confirmed via SMS" : "Confirmation sent";
  }
  const steps: Record<number, string> = {
    4: "Checking availability",
    5: logged[firm.boardTitle],
    7: "Updated arrival",
  };
  return steps[cue] ?? "Listening…";
}

export interface Text {
  label: string;
  reply: string;
  text: string;
}

// Derive the whole scene from one audio position so seeking can't leave a stale job on the board.
export function sceneAt(firm: Firm, call: Call, seconds: number) {
  const cue = Math.max(
    0,
    call.cues.findLastIndex(([at]) => at <= seconds)
  );
  const chapter = chapters.findLastIndex((item) => item.cue <= cue);
  const { slot, delay, leaves, eta } = times[call.period];
  const [tech] = call.tech.split(" ");
  const [customer] = call.customer.split(" ");
  const tomorrow = firm.afterHours && cue < 7;
  const held = cue >= 8 && call.id === "jordan-ac";
  const start = firm.afterHours ? "7:15 PM" : "9:15 AM";
  const sent = firm.afterHours ? "7:16 PM" : "9:16 AM";
  const texts: Text[] = [
    {
      label: sent,
      reply: firm.afterHours ? "YES, see you tomorrow!" : "",
      text: `${tech} is booked for ${firm.afterHours ? "tomorrow" : "today"}, ${slot}. We’ll text before arrival.${firm.afterHours ? " Reply YES to confirm." : ""}`,
    },
    {
      label: delay,
      reply: call.id === "jordan-water" ? "Yes, that works. Thanks!" : "",
      text: `Sorry, ${tech}’s last job is running over. We now expect to arrive at ${eta}. Does that still work?`,
    },
    held
      ? {
          label: "11:36 AM",
          reply: "I leave at noon. Can someone call me?",
          text: "We’ll hold the visit and call you by 11:51 AM to find a better time.",
        }
      : {
          label: leaves,
          reply: "",
          text: `${tech} is on the way to ${call.address}. Estimated arrival: ${eta}.`,
        },
  ];
  // The texts end at index 2, so the handoff keeps showing the last exchange.
  const message = cue >= 6 ? texts[Math.min(cue - 6, 2)] : undefined;
  let status = statuses[cue] ?? "En route";
  // Only an after-hours customer replies YES; a daytime text is still just booked.
  if (cue === 6 && !firm.afterHours) {
    status = "Booked";
  }
  if (held) {
    status = "On hold";
  }
  const activity = activityAt(firm, cue, {
    held,
    replied: Boolean(message?.reply),
  });
  const exception: Exception = held
    ? {
        action: `Call ${customer} by 11:51 AM`,
        reason: `She leaves at noon. Arrange a new time before sending ${tech}.`,
      }
    : firm.exception;
  return {
    accepted: cue >= 5,
    activity,
    chapter,
    cue,
    customer,
    day: tomorrow ? "Tomorrow" : "Today",
    eta,
    exception,
    handoff: cue === 9,
    held,
    message,
    sent: cue >= 6,
    slot,
    start,
    status,
    texts,
  };
}

export type Scene = ReturnType<typeof sceneAt>;

export function captions(call: Call) {
  const stamp = (seconds: number) =>
    new Date(seconds * 1000).toISOString().slice(11, 23);
  const cues = call.cues.map(([at, line], i) => {
    const until = call.cues[i + 1]?.[0] ?? call.duration;
    return `${stamp(at)} --> ${stamp(until)}\n${speaker(i)}: ${line}`;
  });
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n${cues.join("\n\n")}\n`)}`;
}
