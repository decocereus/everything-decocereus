import type { Call, Line } from "./calls.ts";
import type { Exception, Firm } from "./firms.ts";

// The movie has four beats. Each starts on a cue: the call, the booking, the new arrival time, the decision.
export const beats = [
  { cue: 0, label: "The call" },
  { cue: 6, label: "Booked" },
  { cue: 7, label: "New arrival time" },
  { cue: 9, label: "One decision" },
];

// Cues 0–5 are the phone call, 6–9 the narrated follow-up. Captions and the transcript share these roles.
export function speaker(index: number) {
  if (index >= 6) {
    return "Dispatch update";
  }
  return index % 2 === 0 ? "Front desk" : "Caller";
}

// The name shown above the stage line and in the transcript.
export function voice(firm: Firm, call: Call, index: number) {
  if (index >= 6) {
    return "Dispatch";
  }
  return index % 2 === 0 ? firm.desk : first(call.customer);
}

export function clock(seconds: number) {
  return `0:${String(Math.floor(seconds)).padStart(2, "0")}`;
}

function first(name: string) {
  return name.split(" ")[0];
}

const SUFFIX: Record<string, string> = {
  Avenue: "Ave",
  Court: "Ct",
  Lane: "Ln",
  Road: "Rd",
  Street: "St",
};

const NUMBER = /^\d+\s+/;
const KIND = /\b(Avenue|Court|Lane|Road|Street)$/;

// "1612 Main Street" → "Main St", short enough for a monitor row.
export function street(address: string) {
  return address.replace(NUMBER, "").replace(KIND, (word) => SUFFIX[word]);
}

const times = {
  afternoon: { delay: "3:35 PM", eta: "4:20 PM", hour: "2:00", short: "2–4" },
  morning: {
    delay: "11:35 AM",
    eta: "12:20 PM",
    hour: "10:00",
    short: "10–12",
  },
};

const statuses = ["Open", "Open", "Open", "Open", "Offered", "Booked"];

export interface Card {
  detail: string;
  title: string;
}

function cueAt(call: Call, seconds: number) {
  return Math.max(
    0,
    call.cues.findLastIndex(([at]) => at <= seconds)
  );
}

function statusAt(firm: Firm, cue: number, held: boolean) {
  if (held) {
    return "On hold";
  }
  if (cue === 6) {
    // Only an after-hours customer replies YES; a daytime text is still just booked.
    return firm.afterHours ? "Confirmed" : "Booked";
  }
  if (cue === 7) {
    return "Delayed";
  }
  return statuses[cue] ?? "En route";
}

// The text the customer just got, summed up for the bubble over their phone.
function textAt(
  firm: Firm,
  call: Call,
  cue: number,
  held: boolean
): Card | undefined {
  const tech = first(call.tech);
  const { eta, short } = times[call.period];
  if (held) {
    return {
      detail: `${first(call.customer)} leaves at noon`,
      title: "Call requested",
    };
  }
  if (cue >= 8) {
    return { detail: `${tech} · ${street(call.address)}`, title: "On the way" };
  }
  if (cue === 7) {
    return { detail: `${tech} · now ${eta}`, title: "New arrival time" };
  }
  if (cue === 6) {
    return {
      detail: `${tech} · ${firm.afterHours ? "tomorrow" : "today"} ${short}`,
      title: firm.afterHours ? "Text confirmed" : "Window texted",
    };
  }
}

function timeAt(firm: Firm, call: Call, cue: number) {
  if (cue >= 7) {
    return firm.afterHours ? `Next ${call.period}` : times[call.period].delay;
  }
  if (firm.afterHours) {
    return cue === 6 ? "7:16 PM" : "7:15 PM";
  }
  return cue === 6 ? "9:16 AM" : "9:15 AM";
}

// Derive the whole picture from one audio position so seeking can't leave a stale job on the board.
export function sceneAt(firm: Firm, call: Call, seconds: number) {
  const cue = cueAt(call, seconds);
  const tech = first(call.tech);
  const held = cue >= 8 && call.id === "jordan-ac";
  const tomorrow = firm.afterHours && cue < 7;
  const exception: Exception = held
    ? {
        action: `Call ${first(call.customer)} by 11:51 AM`,
        reason: `She leaves at noon. Arrange a new time before sending ${tech}.`,
      }
    : firm.exception;
  return {
    beat: beats.findLastIndex((item) => item.cue <= cue),
    booked: cue >= 6,
    cue,
    day: tomorrow ? "Tomorrow" : "Today",
    decision: cue >= 9,
    eta: times[call.period].eta,
    exception,
    held,
    hour: times[call.period].hour,
    night: tomorrow,
    place: `${call.city}, ${firm.state}`,
    sms: textAt(firm, call, cue, held),
    status: statusAt(firm, cue, held),
    tech,
    time: timeAt(firm, call, cue),
  };
}

export type Scene = ReturnType<typeof sceneAt>;

export function lineAt(call: Call, seconds: number) {
  return Math.max(
    0,
    call.lines.findLastIndex(([at]) => at <= seconds)
  );
}

// The underlined phrase: the one the line names, or its last two words.
export function focus([, text, phrase]: Line) {
  return phrase ?? text.replace("|", " ").split(" ").slice(-2).join(" ");
}

// Two balanced lines for the sticky note.
export function split(text: string): [string, string] {
  const words = text.split(" ");
  let best: [string, string] = [text, ""];
  let longest = Number.POSITIVE_INFINITY;
  for (let i = 1; i < words.length; i += 1) {
    const pair: [string, string] = [
      words.slice(0, i).join(" "),
      words.slice(i).join(" "),
    ];
    const size = Math.max(pair[0].length, pair[1].length);
    if (size < longest) {
      longest = size;
      best = pair;
    }
  }
  return best;
}

// SVG text can't wrap. Squeeze a line that would overrun its box instead of letting it spill.
export function fit(text: string, size: number, max: number) {
  return text.length * size * 0.54 > max ? max : undefined;
}

export function captions(call: Call) {
  const stamp = (seconds: number) =>
    new Date(seconds * 1000).toISOString().slice(11, 23);
  const cues = call.cues.map(([at, line], i) => {
    const until = call.cues[i + 1]?.[0] ?? call.duration;
    return `${stamp(at)} --> ${stamp(until)}\n${speaker(i)}: ${line}`;
  });
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n${cues.join("\n\n")}\n`)}`;
}
