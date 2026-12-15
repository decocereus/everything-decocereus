import type { Metadata } from "next";

interface Call {
  caller: string;
  city: string;
  quote: string;
  reason: string;
  service: string;
  skill: string;
  techs: [string, string];
}

export interface Firm {
  automatic: string;
  calls: [Call, Call];
  exception: [string, string, string];
  headline: [string, string];
  id: "diablo" | "princeton" | "jordan";
  logo: string;
  manual: string;
  name: string;
  problem: string;
  scheduled: [string, string, string];
}

export const diablo: Firm = {
  automatic:
    "The assistant books an open repair window and texts each household before tomorrow’s route. Your team gets the list of customers who still need a call.",
  calls: [
    {
      caller: "Maya Torres",
      city: "Pleasanton",
      quote:
        "My sink’s dripping into a bucket. Can you come tomorrow and let me know when you’re on the way?",
      reason: "The drip is contained. Maya asked for tomorrow.",
      service: "Sink leak",
      skill: "Leak repair",
      techs: ["Luis R.", "Ben W."],
    },
    {
      caller: "James Reed",
      city: "Livermore",
      quote:
        "Our guest shower drains really slowly. The other one works fine. Do you have time tomorrow?",
      reason: "James has a working shower and can wait until tomorrow.",
      service: "Shower drain",
      skill: "Drain cleaning",
      techs: ["Chris T.", "Ava K."],
    },
  ],
  exception: [
    "Pipe repair",
    "San Ramon",
    "The tenant hasn’t confirmed access to the locked utility room. Call the property manager before sending a plumber.",
  ],
  headline: ["Tomorrow’s jobs,", "confirmed."],
  id: "diablo",
  logo: "/dispatch/diablo.webp",
  manual:
    "Your dispatcher picks up messages from the 24-hour answering service, enters repairs in ServiceTitan and calls to confirm tomorrow’s visits.",
  name: "Diablo Plumbing",
  problem:
    "Book after-hours calls in ServiceTitan and text customers when their plumber leaves.",
  scheduled: ["Water heater", "Dublin", "Rosa P."],
};

export const princeton: Firm = {
  automatic:
    "The assistant checks trade and availability together. It books a qualified tech, sends arrival updates and leaves unusual equipment for your team to review.",
  calls: [
    {
      caller: "Nina Patel",
      city: "West Windsor",
      quote:
        "Our heat pump’s blowing cold. Backup heat works, but I can’t wait all day. What time can you come?",
      reason: "Backup heat is working. Both techs below service heat pumps.",
      service: "Heat pump",
      skill: "Heat pump repair",
      techs: ["Alex M.", "Kim L."],
    },
    {
      caller: "Owen Clark",
      city: "Plainsboro",
      quote:
        "Our upstairs AC is running but it won’t cool. Downstairs is fine. Is there an opening today?",
      reason: "One zone is still cooling. Both techs below handle zoned AC.",
      service: "AC repair",
      skill: "AC diagnostics",
      techs: ["Sam B.", "Dana K."],
    },
  ],
  exception: [
    "Geothermal",
    "Hopewell",
    "No geothermal specialist is free today. Check the on-call roster and call back with options by 10 AM.",
  ],
  headline: ["The right tech", "for each call."],
  id: "princeton",
  logo: "/dispatch/princeton.png",
  manual:
    "Your dispatcher checks who can handle the equipment, finds a gap between stops and keeps the board in sync with the customer.",
  name: "Princeton Air Conditioning",
  problem:
    "Give callers a two-hour window in ServiceTitan so they don’t wait all day for a callback.",
  scheduled: ["Boiler service", "Princeton", "Joe D."],
};

export const jordan: Firm = {
  automatic:
    "The assistant checks your dispatch system and texts a revised estimate when a stop runs over. If it won’t work, the promised callback stays on the board until someone makes it.",
  calls: [
    {
      caller: "Grace Allen",
      city: "Athens",
      quote:
        "The upstairs AC is blowing warm air. Can you come today and text me when you’re close?",
      reason: "Grace needs an AC visit today and a text before arrival.",
      service: "AC repair",
      skill: "Cooling repair",
      techs: ["Will J.", "Ty S."],
    },
    {
      caller: "Eli Hayes",
      city: "Watkinsville",
      quote:
        "We’ve got no hot water. Nothing’s leaking. Can you fit us in today and text me when you’re close?",
      reason: "No active leak. Eli wants a same-day visit and a heads-up.",
      service: "Water heater",
      skill: "Plumbing repair",
      techs: ["Dan T.", "Mae H."],
    },
  ],
  exception: [
    "Drain clearing",
    "Winterville",
    "The customer can’t stay past 2 PM and declined the new arrival time. The customer is waiting for a promised callback. Call to arrange another window.",
  ],
  headline: ["Running late?", "They’ll know."],
  id: "jordan",
  logo: "/dispatch/jordan.png",
  manual:
    "Your dispatcher checks availability, estimates arrival times and calls waiting customers when a job runs long.",
  name: "Jordan Air + Heat + Plumbing",
  problem:
    "Text a new arrival time when a stop runs long and track every promised callback.",
  scheduled: ["Duct sealing", "Crawford", "Amy R."],
};

export function dispatchMetadata(firm: Firm, slug: string): Metadata {
  const title = `Dispatch demo for ${firm.name} | Decocereus`;
  return {
    alternates: { canonical: `/${slug}` },
    description: firm.problem,
    openGraph: {
      description: firm.problem,
      images: [firm.logo],
      title,
      url: `/${slug}`,
    },
    robots: { follow: false, index: false },
    title,
    twitter: {
      card: "summary",
      description: firm.problem,
      images: [firm.logo],
      title,
    },
  };
}
