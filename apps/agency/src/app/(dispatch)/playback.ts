import type { Call } from "./calls.ts";
import type { Firm } from "./firms.ts";

export const chapters = [
  { cue: 0, label: "Call" },
  { cue: 4, label: "Booking" },
  { cue: 6, label: "Texts" },
  { cue: 9, label: "Handoff" },
];

export function speaker(call: Call, index: number) {
  if (index >= 6) {
    return "Narrator";
  }
  return index % 2 === 0 ? "AI assistant" : call.customer;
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

function statusAt(cue: number, held: boolean) {
  if (cue >= 8) {
    return held ? "On hold" : "En route";
  }
  if (cue === 7) {
    return "Delayed";
  }
  if (cue === 6) {
    return "Confirmed";
  }
  return cue >= 4 ? "Offered" : "Open";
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
  const tomorrow = firm.id === "diablo" && cue < 7;
  const day = tomorrow ? "Tomorrow" : "Today";
  const booked = cue >= 6;
  const delayed = cue >= 7;
  const updated = cue >= 8;
  const held = updated && call.id === "jordan-ac";
  const handoff = cue === 9;
  const start = firm.id === "diablo" ? "7:15 PM" : "9:15 AM";
  const sent = firm.id === "diablo" ? "7:16 PM" : "9:16 AM";
  const update = held ? "11:36 AM" : leaves;
  const time = [sent, delay, update, update][cue - 6] ?? start;
  const status = statusAt(cue, held);
  const texts = [
    {
      label: sent,
      reply: tomorrow ? "YES, see you tomorrow!" : "",
      text: `${tech} is booked for ${firm.id === "diablo" ? "tomorrow" : "today"}, ${slot}. We’ll text before arrival.${tomorrow ? " Reply YES to confirm." : ""}`,
    },
    {
      label: delay,
      reply: call.id === "jordan-water" ? "Yes, that works. Thanks!" : "",
      text: `Sorry, ${tech}’s last job is running over. We now expect to arrive at ${eta}. Does that still work?`,
    },
    {
      label: leaves,
      reply: "",
      text: `${tech} is on the way to ${call.address}. Estimated arrival: ${eta}.`,
    },
  ];
  if (held) {
    texts[2] = {
      label: "11:36 AM",
      reply: "I leave at noon. Can someone call me?",
      text: "We’ll hold the visit and call you by 11:51 AM to find a better time.",
    };
  }
  const exception = held
    ? [
        `Call ${customer} by 11:51 AM`,
        `The new arrival time is after ${customer} leaves. The visit is on hold. Arrange a new time before sending ${tech}.`,
      ]
    : firm.exception;
  return {
    booked,
    chapter,
    cue,
    customer,
    day,
    delayed,
    eta,
    exception,
    handoff,
    held,
    slot,
    status,
    texts,
    time,
  };
}

export function captions(call: Call) {
  const stamp = (seconds: number) =>
    new Date(seconds * 1000).toISOString().slice(11, 23);
  const cues = call.cues.map(([at, line], i) => {
    const until = call.cues[i + 1]?.[0] ?? call.duration;
    return `${stamp(at)} --> ${stamp(until)}\n${speaker(call, i)}: ${line}`;
  });
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n${cues.join("\n\n")}\n`)}`;
}
