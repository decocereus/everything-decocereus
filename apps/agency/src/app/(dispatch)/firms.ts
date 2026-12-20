import type { Metadata } from "next";
import { ac, type Call, drain, heat, jordanAc, sink, water } from "./calls.ts";

export interface Firm {
  automatic: string;
  calls: [Call, Call];
  earlier: [string, string];
  exception: [string, string];
  headline: [string, string];
  id: "diablo" | "princeton" | "jordan";
  logo: string;
  manual: string;
  name: string;
  problem: string;
  slug: string;
}

export const diablo: Firm = {
  automatic:
    "The assistant books the repair, checks for a reply and sends arrival updates. Your dispatcher follows up on doors the plumber might find locked.",
  calls: [sink, drain],
  earlier: ["Water heater", "Dublin"],
  exception: [
    "Access unconfirmed · San Ramon",
    "Call the property manager before dispatch. The tenant hasn’t confirmed access to the utility room.",
  ],
  headline: ["After hours,", "who books the job?"],
  id: "diablo",
  logo: "/dispatch/diablo.webp",
  manual:
    "Your dispatcher picks up messages from the 24-hour answering service, enters repairs in ServiceTitan and calls to confirm tomorrow’s visits.",
  name: "Diablo Plumbing",
  problem:
    "Watch an AI assistant turn an evening call into a confirmed ServiceTitan visit and keep the customer updated the next day.",
  slug: "diablo-plumbing",
};

export const princeton: Firm = {
  automatic:
    "The assistant checks skills and availability during the call. It texts a specific window and flags the jobs that need a specialist.",
  calls: [heat, ac],
  earlier: ["Boiler service", "Princeton"],
  exception: [
    "Specialist needed · Hopewell",
    "Call back within 15 minutes. No geothermal specialist is free today. Check the on-call roster before offering a time.",
  ],
  headline: ["A two-hour window", "on the first call."],
  id: "princeton",
  logo: "/dispatch/princeton.png",
  manual:
    "Your dispatcher checks who can service the equipment, finds an opening and calls back with a time. Until then, the customer keeps the day open.",
  name: "Princeton Air Conditioning",
  problem:
    "Watch an AI assistant match a caller to a qualified tech in ServiceTitan and follow up before the customer has to call again.",
  slug: "princeton-air-conditioning",
};

export const jordan: Firm = {
  automatic:
    "The assistant sends the revised estimate. When it won’t work, your team gets the customer’s details and a deadline for the callback.",
  calls: [jordanAc, water],
  earlier: ["Duct sealing", "Crawford"],
  exception: [
    "Call back by 4:20 PM · Winterville",
    "A customer can’t wait past 5 PM for a drain visit. Call to arrange a different time before dispatch.",
  ],
  headline: ["A late truck.", "An early heads-up."],
  id: "jordan",
  logo: "/dispatch/jordan.png",
  manual:
    "Your dispatcher checks availability, estimates arrival times and calls waiting customers when a job runs long.",
  name: "Jordan Air + Heat + Plumbing",
  problem:
    "Watch an AI assistant check your dispatch system, text a revised arrival time and put a promised callback on the board.",
  slug: "jordan-air-heat-plumbing",
};

export const FIRM_SLUGS: ReadonlySet<string> = new Set(
  [diablo, princeton, jordan].map((firm) => firm.slug)
);

export function dispatchMetadata(firm: Firm): Metadata {
  const { slug } = firm;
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
