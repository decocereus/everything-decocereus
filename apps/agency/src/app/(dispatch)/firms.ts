import type { Metadata } from "next";
import {
  ac,
  type Call,
  drain,
  guimarinRooftop,
  guimarinWater,
  heat,
  jordanAc,
  rockBoiler,
  rocketAc,
  rocketDrain,
  rockSewer,
  sink,
  water,
} from "./calls.ts";

// The one job the simulation leaves for a person: what to do, where, and why.
export interface Exception {
  action: string;
  // Set when it's a separate job from the call, shown as "Separate job · {city}".
  city?: string;
  reason: string;
}

export interface Firm {
  // Calls arrive in the evening and the visit is booked for the next day.
  afterHours: boolean;
  boardTitle: "ServiceTitan board" | "Jonas Software board" | "Dispatch board";
  calls: [Call, Call];
  earlier: [string, string];
  exception: Exception;
  headline: [string, string];
  id: "diablo" | "princeton" | "jordan" | "guimarin" | "rock" | "rocket";
  logo: string;
  // Intrinsic pixel size, so the header reserves the logo's box before it loads.
  logoSize: [number, number];
  name: string;
  // Social and search description. The page itself shows no intro paragraph.
  problem: string;
  slug: string;
}

export const diablo: Firm = {
  afterHours: true,
  boardTitle: "ServiceTitan board",
  calls: [sink, drain],
  earlier: ["Water heater", "Dublin"],
  exception: {
    action: "Confirm utility room access",
    city: "San Ramon",
    reason: "The tenant hasn’t confirmed anyone can let the plumber in.",
  },
  headline: ["Hear the call.", "Watch ServiceTitan update."],
  id: "diablo",
  logo: "/dispatch/diablo.webp",
  logoSize: [520, 241],
  name: "Diablo Plumbing",
  problem:
    "Hear an evening call to Diablo Plumbing get booked into ServiceTitan, confirmed by text and followed up the next day.",
  slug: "diablo-plumbing",
};

export const princeton: Firm = {
  afterHours: false,
  boardTitle: "ServiceTitan board",
  calls: [heat, ac],
  earlier: ["Boiler service", "Princeton"],
  exception: {
    action: "Find a geothermal specialist",
    city: "Hopewell",
    reason: "No qualified tech is free today. Call back within 15 minutes.",
  },
  headline: ["Hear the call.", "Watch ServiceTitan update."],
  id: "princeton",
  logo: "/dispatch/princeton.png",
  logoSize: [256, 256],
  name: "Princeton Air Conditioning",
  problem:
    "Hear a call to Princeton Air matched to a qualified tech in ServiceTitan, with a two-hour window texted before the call ends.",
  slug: "princeton-air-conditioning",
};

export const jordan: Firm = {
  afterHours: false,
  boardTitle: "Dispatch board",
  calls: [jordanAc, water],
  earlier: ["Duct sealing", "Crawford"],
  exception: {
    action: "Call back by 4:20 PM",
    city: "Winterville",
    reason: "The customer can’t wait past 5 PM for a drain visit.",
  },
  headline: ["Hear the call.", "Watch your board fill in."],
  id: "jordan",
  logo: "/dispatch/jordan.png",
  logoSize: [300, 66],
  name: "Jordan Air + Heat + Plumbing",
  problem:
    "Hear a call to Jordan Air land on the dispatch board, then watch the customer get a revised arrival time by text.",
  slug: "jordan-air-heat-plumbing",
};

export const guimarin: Firm = {
  afterHours: true,
  boardTitle: "Jonas Software board",
  calls: [guimarinRooftop, guimarinWater],
  earlier: ["Boiler service", "West Columbia"],
  exception: {
    action: "Approve the chiller quote",
    city: "Columbia",
    reason: "The mechanic needs approval before assignment.",
  },
  headline: ["Hear the call.", "Watch Jonas book the job."],
  id: "guimarin",
  logo: "/dispatch/guimarin.svg",
  logoSize: [300, 118],
  name: "W. B. Guimarin & Co.",
  problem:
    "Hear an after-hours call to W. B. Guimarin become a Jonas Software work order, confirmed by text and updated the next day.",
  slug: "w-b-guimarin-and-co",
};

export const rock: Firm = {
  afterHours: false,
  boardTitle: "Dispatch board",
  calls: [rockBoiler, rockSewer],
  earlier: ["Furnace tune-up", "Englewood"],
  exception: {
    action: "Confirm a new install day",
    city: "Highlands Ranch",
    reason: "The supplier moved a water heater part to Thursday.",
  },
  headline: ["Hear the call.", "Watch your board fill in."],
  id: "rock",
  logo: "/dispatch/rock.webp",
  logoSize: [356, 168],
  name: "Rock Plumbing, Heating & Air",
  problem:
    "Hear a call to Rock Plumbing, Heating & Air booked with the right tech on the dispatch board, with every timing change texted.",
  slug: "rock-plumbing-heating-and-air",
};

export const rocket: Firm = {
  afterHours: false,
  boardTitle: "ServiceTitan board",
  calls: [rocketAc, rocketDrain],
  earlier: ["Maintenance visit", "Estero"],
  exception: {
    action: "Clear the tech with the HOA gate",
    city: "Bonita Springs",
    reason: "The condo needs the tech’s name before the gate will open.",
  },
  headline: ["Hear the call.", "Watch ServiceTitan update."],
  id: "rocket",
  logo: "/dispatch/rocket.png",
  logoSize: [378, 168],
  name: "Rocket Cooling",
  problem:
    "Hear a call to Rocket Cooling booked in ServiceTitan with clean notes, and watch the homeowner get each arrival update by text.",
  slug: "rocket-cooling",
};

export const FIRM_SLUGS: ReadonlySet<string> = new Set(
  [diablo, princeton, jordan, guimarin, rock, rocket].map((firm) => firm.slug)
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
