import type { Metadata, Viewport } from "next";
import {
  ac,
  type Call,
  clarionFurnace,
  clarionSump,
  drain,
  guimarinRooftop,
  guimarinWater,
  heat,
  jordanAc,
  rockBoiler,
  rocketAc,
  rocketDrain,
  rockSewer,
  silverstateCooler,
  silverstateOffice,
  sink,
  stewartAc,
  stewartWater,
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
  // The front-desk voice on both calls.
  desk: string;
  earlier: [string, string];
  exception: Exception;
  id:
    | "diablo"
    | "princeton"
    | "jordan"
    | "guimarin"
    | "rock"
    | "rocket"
    | "stewart"
    | "silverstate"
    | "clarion";
  logo: string;
  // Intrinsic pixel size, so the header reserves the logo's box before it loads.
  logoSize: [number, number];
  // How the masthead shows the logo on the stage: a cream silhouette, or the original colors on a cream pill when a silhouette would lose detail.
  mark: "white" | "pill";
  name: string;
  // Social and search description. The page itself shows no intro paragraph.
  problem: string;
  // The comparison on the warm paper below the stage.
  running: string;
  slug: string;
  // Stage color, checked at 7:1 or better against the cream #fff9e9 type.
  stage: string;
  state: string;
  today: string;
  // The office wall: a lighter tone of the stage.
  wall: string;
}

export const diablo: Firm = {
  afterHours: true,
  boardTitle: "ServiceTitan board",
  calls: [sink, drain],
  desk: "Kate",
  earlier: ["Water heater", "Dublin"],
  exception: {
    action: "Confirm utility room access",
    city: "San Ramon",
    reason: "The tenant hasn’t confirmed anyone can let the plumber in.",
  },
  id: "diablo",
  logo: "/dispatch/diablo.webp",
  logoSize: [520, 241],
  mark: "pill",
  name: "Diablo Plumbing",
  problem:
    "Hear an evening call to Diablo Plumbing get booked into ServiceTitan, confirmed by text and followed up the next day.",
  running:
    "The job is on tomorrow’s ServiceTitan board before the caller hangs up. Your dispatcher confirms one tenant’s access.",
  slug: "diablo-plumbing",
  stage: "#8e1917",
  state: "CA",
  today:
    "Evening calls go to voicemail, and the morning starts with callbacks.",
  wall: "#b23a2a",
};

export const princeton: Firm = {
  afterHours: false,
  boardTitle: "ServiceTitan board",
  calls: [heat, ac],
  desk: "Claire",
  earlier: ["Boiler service", "Princeton"],
  exception: {
    action: "Find a geothermal specialist",
    city: "Hopewell",
    reason: "No qualified tech is free today. Call back within 15 minutes.",
  },
  id: "princeton",
  logo: "/dispatch/princeton.png",
  logoSize: [256, 256],
  mark: "white",
  name: "Princeton Air Conditioning",
  problem:
    "Hear a call to Princeton Air matched to a qualified tech in ServiceTitan, with a two-hour window texted before the call ends.",
  running:
    "The right tech is booked and the window is texted before the call ends. Your dispatcher finds the geothermal specialist.",
  slug: "princeton-air-conditioning",
  stage: "#850b2c",
  state: "NJ",
  today:
    "Customers wait on hold while someone checks which tech can work on their system.",
  wall: "#a8304a",
};

export const jordan: Firm = {
  afterHours: false,
  boardTitle: "Dispatch board",
  calls: [jordanAc, water],
  desk: "Hannah",
  earlier: ["Duct sealing", "Crawford"],
  exception: {
    action: "Call back by 4:20 PM",
    city: "Winterville",
    reason: "The customer can’t wait past 5 PM for a drain visit.",
  },
  id: "jordan",
  logo: "/dispatch/jordan.png",
  logoSize: [300, 66],
  mark: "white",
  name: "Jordan Air + Heat + Plumbing",
  problem:
    "Hear a call to Jordan Air land on the dispatch board, then watch the customer get a revised arrival time by text.",
  running:
    "Customers get new times by text, and anyone who can’t wait is flagged. Your dispatcher makes the callback.",
  slug: "jordan-air-heat-plumbing",
  stage: "#064d2d",
  state: "GA",
  today:
    "When a tech runs late, the office calls each customer to rework the day.",
  wall: "#1f7048",
};

export const guimarin: Firm = {
  afterHours: true,
  boardTitle: "Jonas Software board",
  calls: [guimarinRooftop, guimarinWater],
  desk: "Maya",
  earlier: ["Boiler service", "West Columbia"],
  exception: {
    action: "Approve the chiller quote",
    city: "Columbia",
    reason: "The mechanic needs approval before assignment.",
  },
  id: "guimarin",
  logo: "/dispatch/guimarin.svg",
  logoSize: [300, 118],
  mark: "white",
  name: "W. B. Guimarin & Co.",
  problem:
    "Hear an after-hours call to W. B. Guimarin become a Jonas Software work order, confirmed by text and updated the next day.",
  running:
    "The job is already on the Jonas board. Your dispatcher just needs to approve the chiller quote.",
  slug: "w-b-guimarin-and-co",
  stage: "#963509",
  state: "SC",
  today:
    "An after-hours voicemail leaves the morning crew to call back and write up the job.",
  wall: "#b74d21",
};

export const rock: Firm = {
  afterHours: false,
  boardTitle: "Dispatch board",
  calls: [rockBoiler, rockSewer],
  desk: "Lauren",
  earlier: ["Furnace tune-up", "Englewood"],
  exception: {
    action: "Confirm a new install day",
    city: "Highlands Ranch",
    reason: "The supplier moved a water heater part to Thursday.",
  },
  id: "rock",
  logo: "/dispatch/rock.webp",
  logoSize: [356, 168],
  mark: "pill",
  name: "Rock Plumbing, Heating & Air",
  problem:
    "Hear a call to Rock Plumbing, Heating & Air booked with the right tech on the dispatch board, with every timing change texted.",
  running:
    "Customers get each timing change by text. Your dispatcher picks a new install day in Highlands Ranch.",
  slug: "rock-plumbing-heating-and-air",
  stage: "#8f2519",
  state: "CO",
  today:
    "Every booking and supplier delay means another round of calls from the office.",
  wall: "#b0412c",
};

export const rocket: Firm = {
  afterHours: false,
  boardTitle: "ServiceTitan board",
  calls: [rocketAc, rocketDrain],
  desk: "Rachel",
  earlier: ["Maintenance visit", "Estero"],
  exception: {
    action: "Clear the tech with the HOA gate",
    city: "Bonita Springs",
    reason: "The condo needs the tech’s name before the gate will open.",
  },
  id: "rocket",
  logo: "/dispatch/rocket.png",
  logoSize: [378, 168],
  mark: "white",
  name: "Rocket Cooling",
  problem:
    "Hear a call to Rocket Cooling booked in ServiceTitan with clean notes, and watch the homeowner get each arrival update by text.",
  running:
    "The customer gets a new arrival time by text. Your dispatcher clears the gate with the HOA.",
  slug: "rocket-cooling",
  stage: "#233884",
  state: "FL",
  today:
    "When a call runs long, someone has to check the schedule and call the next customer.",
  wall: "#3754b5",
};

export const stewart: Firm = {
  afterHours: false,
  boardTitle: "ServiceTitan board",
  calls: [stewartWater, stewartAc],
  desk: "Megan",
  earlier: ["Drain cleaning", "Horn Lake"],
  exception: {
    action: "Book the HOA utility locate",
    city: "Olive Branch",
    reason:
      "The sewer camera found the break. The HOA needs utilities marked before anyone digs.",
  },
  id: "stewart",
  logo: "/dispatch/stewart.webp",
  logoSize: [438, 168],
  mark: "pill",
  name: "Stewart Plumbing, Heating, Cooling & Drains",
  problem:
    "Hear a call to Stewart Plumbing matched to the right tech in ServiceTitan, with every arrival update texted to the customer.",
  running:
    "The right tech is booked and every new arrival time goes out by text. Your dispatcher books the HOA utility locate.",
  slug: "stewart-plumbing",
  stage: "#2b4596",
  state: "MS",
  today:
    "Matching each call to the right tech, then calling customers with new times, keeps the office on the phone all day.",
  wall: "#4a66bd",
};

export const silverstate: Firm = {
  afterHours: true,
  boardTitle: "Dispatch board",
  calls: [silverstateCooler, silverstateOffice],
  desk: "Tessa",
  earlier: ["RTU maintenance", "Summerlin"],
  exception: {
    action: "Get roof access approved",
    city: "Las Vegas",
    reason:
      "The Charleston Boulevard plaza needs security to approve the tech’s roof access.",
  },
  id: "silverstate",
  logo: "/dispatch/silverstate.webp",
  logoSize: [477, 168],
  mark: "pill",
  name: "Silver State HVAC, Refrigeration, and Plumbing",
  problem:
    "Hear an evening call to Silver State become a work order with the equipment record attached, confirmed by text and updated the next day.",
  running:
    "The work order is on tomorrow’s board with the unit’s record attached. Your dispatcher clears roof access with plaza security.",
  slug: "silver-state-hvac",
  stage: "#0a5677",
  state: "NV",
  today:
    "Evening calls wait for the morning, when someone looks up the equipment and writes the work order.",
  wall: "#1f7699",
};

export const clarion: Firm = {
  afterHours: false,
  boardTitle: "Dispatch board",
  calls: [clarionFurnace, clarionSump],
  desk: "Nora",
  earlier: ["Panel upgrade", "Hartford"],
  exception: {
    action: "Get the permit signed off",
    city: "Wauwatosa",
    reason:
      "The city needs the mechanical permit closed before final inspection.",
  },
  id: "clarion",
  logo: "/dispatch/clarion.webp",
  logoSize: [301, 168],
  mark: "pill",
  name: "Mr. Holland’s Home Services",
  problem:
    "Hear a call to Mr. Holland’s booked as a return visit with the part already set aside, and every arrival change texted.",
  running:
    "Parts holds and return visits are booked while the customer is on the phone. Your dispatcher gets the Wauwatosa permit signed off.",
  slug: "clarion-home-services",
  stage: "#0d4670",
  state: "WI",
  today:
    "Techs call the office about parts, and someone tracks holds, callbacks and permits by hand.",
  wall: "#2a6492",
};

export const FIRM_SLUGS: ReadonlySet<string> = new Set(
  [
    diablo,
    princeton,
    jordan,
    guimarin,
    rock,
    rocket,
    stewart,
    silverstate,
    clarion,
  ].map((firm) => firm.slug)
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

// The browser chrome matches the stage instead of the agency blue.
export function dispatchViewport(firm: Firm): Viewport {
  return { themeColor: firm.stage };
}
