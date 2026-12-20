export interface Call {
  address: string;
  city: string;
  cues: [number, string][];
  customer: string;
  duration: number;
  id: string;
  job: string;
  note: string;
  period: "morning" | "afternoon";
  skill: string;
  tech: string;
}

export const sink: Call = {
  address: "42 Cedar Lane",
  city: "Pleasanton",
  cues: [
    [0.0, "Diablo Plumbing, this is Kate. What’s going on?"],
    [
      3.24,
      "Hi, yeah, my kitchen sink’s leaking under the cabinet. Any chance someone can come tomorrow?",
    ],
    [
      9.03,
      "Oh no. Okay, were you able to shut the water off? And can I grab your name and address?",
    ],
    [14.95, "Yeah, it’s off. It’s Maya Torres, 42 Cedar Lane in Pleasanton."],
    [
      19.52,
      "Thanks, Maya. Let me check tomorrow’s board. Okay, Luis can be there between ten and noon. Want a text when he’s on the way?",
    ],
    [27.51, "Yes, please. That’d be great, thanks."],
    [
      31.35,
      "7:16 PM. The job’s on tomorrow’s ServiceTitan board, and Maya confirms by text.",
    ],
    [
      38.44,
      "Next morning, Luis is running behind. Maya gets a new arrival time before her window closes.",
    ],
    [44.96, "Luis leaves his last stop, and Maya gets his arrival time."],
    [
      49.35,
      "One stop still needs your dispatcher. A tenant in San Ramon hasn’t confirmed access to the utility room.",
    ],
  ],
  customer: "Maya Torres",
  duration: 56.5,
  id: "diablo-sink",
  job: "Sink leak",
  note: "Contained · Water shut off",
  period: "morning",
  skill: "Leak repair",
  tech: "Luis R.",
};

export const drain: Call = {
  address: "18 Maple Street",
  city: "Livermore",
  cues: [
    [0.0, "Diablo Plumbing, Kate speaking. How can I help?"],
    [
      3.26,
      "Hey, our shower drain’s pretty much clogged. Could a plumber come out tomorrow?",
    ],
    [
      8.18,
      "Sure. Is anything backing up into the tub or the toilet? And who am I speaking with?",
    ],
    [
      14.06,
      "No, it’s just draining really slow. James Reed, 18 Maple Street in Livermore.",
    ],
    [
      20.43,
      "Got it, James. Ava’s open tomorrow between two and four. Does that work for you?",
    ],
    [25.37, "Perfect. Yeah, just text me the details."],
    [
      29.63,
      "James replies yes to the text. The drain job is already on tomorrow’s ServiceTitan board.",
    ],
    [
      36.15,
      "Next afternoon, an earlier job runs long. James gets a revised time without calling the office.",
    ],
    [42.92, "Ava’s on her way, and James knows when to expect her."],
    [
      46.79,
      "One stop still needs your dispatcher. A tenant in San Ramon hasn’t confirmed access to the utility room.",
    ],
  ],
  customer: "James Reed",
  duration: 53.91,
  id: "diablo-drain",
  job: "Shower drain",
  note: "Slow drain · No backup",
  period: "afternoon",
  skill: "Drain cleaning",
  tech: "Ava K.",
};

export const heat: Call = {
  address: "16 Elm Road",
  city: "West Windsor",
  cues: [
    [0.0, "Princeton Air, this is Claire. How can I help?"],
    [
      3.52,
      "Hi. My heat pump’s blowing cold air, and I really can’t sit around all day waiting.",
    ],
    [
      9.36,
      "Totally understand. Is your backup heat working? And what’s the name and address?",
    ],
    [
      14.8,
      "Yes, the backup heat’s on. Nina Patel, 16 Elm Road in West Windsor.",
    ],
    [
      19.75,
      "Okay, Nina. Alex works on heat pumps, and he can be there between ten and noon today. Does that work?",
    ],
    [26.87, "Yes, that’s great. Can you let me know if anything changes?"],
    [
      31.18,
      "Nina gets her two-hour window by text. The visit is on Alex’s ServiceTitan schedule.",
    ],
    [
      37.37,
      "Alex’s previous visit runs over. Nina gets a new arrival time before noon.",
    ],
    [42.86, "Alex heads out, and Nina gets the arrival text she asked for."],
    [
      47.13,
      "One other call needs your dispatcher. A geothermal repair in Hopewell needs a specialist before anyone books it.",
    ],
  ],
  customer: "Nina Patel",
  duration: 54.45,
  id: "princeton-heat",
  job: "Heat pump",
  note: "Backup heat working",
  period: "morning",
  skill: "Heat pumps",
  tech: "Alex M.",
};

export const ac: Call = {
  address: "23 Mill Road",
  city: "Plainsboro",
  cues: [
    [0.0, "Princeton Air, Claire speaking. What can I do for you?"],
    [
      4.26,
      "Hi, our upstairs AC stopped working. Do I need to stay home all day for this?",
    ],
    [
      10.6,
      "No, we can do better than that. Is downstairs still cooling? And where are you located?",
    ],
    [17.2, "Downstairs is fine. It’s Owen Clark, 23 Mill Road in Plainsboro."],
    [
      23.43,
      "Thanks, Owen. Dana handles zoned systems. Could you do two to four this afternoon?",
    ],
    [29.77, "Yep, that works. Just let me know when she’s heading over."],
    [
      34.81,
      "Owen gets his window by text. Dana’s ServiceTitan schedule is already updated.",
    ],
    [
      40.69,
      "Dana needs more time at her last job. Owen gets a revised arrival time.",
    ],
    [46.06, "Dana’s on the road, and Owen gets her arrival time."],
    [
      49.65,
      "One other call needs your dispatcher. A geothermal repair in Hopewell needs a specialist before anyone books it.",
    ],
  ],
  customer: "Owen Clark",
  duration: 57.26,
  id: "princeton-ac",
  job: "Upstairs AC",
  note: "One zone still cooling",
  period: "afternoon",
  skill: "Zoned AC",
  tech: "Dana K.",
};

export const jordanAc: Call = {
  address: "28 Pine Street",
  city: "Athens",
  cues: [
    [0.0, "Jordan Air, this is Hannah. How can I help you?"],
    [
      3.05,
      "Hi, it’s getting really warm upstairs. Is there any way someone could come out today?",
    ],
    [
      7.19,
      "Let’s see what we can do. Is the AC still running? And what’s your name and address?",
    ],
    [
      12.63,
      "It’s running, just blowing warm air. Grace Allen, 28 Pine Street in Athens.",
    ],
    [
      18.48,
      "Thanks, Grace. Will can be there between ten and noon today. Would that work?",
    ],
    [23.0, "Yes, but I have to leave right at noon. Can you keep me posted?"],
    [
      27.52,
      "Grace gets her window by text. Her noon cutoff is on the dispatch board.",
    ],
    [
      32.58,
      "Will’s last job runs over. Grace gets a new arrival time, and it’s past noon.",
    ],
    [
      38.51,
      "Grace can’t make it, so she asks for a call. The visit goes on hold.",
    ],
    [
      43.61,
      "Your dispatcher sees who to call, why, and by when. No one gets sent to an empty house.",
    ],
  ],
  customer: "Grace Allen",
  duration: 50.21,
  id: "jordan-ac",
  job: "AC repair",
  note: "Must leave at noon",
  period: "morning",
  skill: "AC repair",
  tech: "Will J.",
};

export const water: Call = {
  address: "19 Birch Lane",
  city: "Watkinsville",
  cues: [
    [0.0, "Jordan Air, Hannah speaking. What’s going on?"],
    [
      3.53,
      "Hey, we’ve got no hot water. Any chance you can fit us in this afternoon?",
    ],
    [
      7.55,
      "Oh, that’s no fun. Is the tank leaking at all? And can I get your name and address?",
    ],
    [12.34, "No leak. It’s Mark Hayes, 19 Birch Lane in Watkinsville."],
    [
      16.68,
      "Okay, Mark. Sarah has an opening between two and four today. Does that work?",
    ],
    [21.43, "That works. Just shoot me a text if she’s running late."],
    [
      25.55,
      "The visit goes on the board. Mark gets the time and his plumber’s name by text.",
    ],
    [
      30.75,
      "Sarah needs a little longer at her last stop. Mark gets a new time and says it works.",
    ],
    [36.75, "Sarah heads out, and Mark gets her arrival time."],
    [
      40.28,
      "One call still needs your dispatcher. A customer in Winterville can’t wait past 5 PM. The callback is due by 4:20.",
    ],
  ],
  customer: "Mark Hayes",
  duration: 48.93,
  id: "jordan-water",
  job: "Water heater",
  note: "No hot water · No leak",
  period: "afternoon",
  skill: "Plumbing",
  tech: "Sarah H.",
};

export const guimarinRooftop: Call = {
  address: "1612 Main Street",
  city: "Columbia",
  cues: [
    [0.0, "W. B. Guimarin, this is Maya. How can I help?"],
    [
      2.98,
      "Hi, the rooftop unit on our Main Street building threw an alarm and shut down.",
    ],
    [
      7.49,
      "Okay. Is anyone in the building tonight? And can I get your name and the address?",
    ],
    [
      12.35,
      "No, it’s empty till morning. Carl Mason, 1612 Main Street in Columbia.",
    ],
    [
      17.93,
      "Got it, Carl. Darnell works on rooftop units, and he can be there tomorrow between ten and noon. Want a text when he’s headed over?",
    ],
    [25.16, "Yes, that works. Thanks, Maya."],
    [
      28.42,
      "7:16 PM. The work order is in Jonas Software, and Carl confirms by text.",
    ],
    [
      35.16,
      "Next morning, Darnell’s first job runs long. Carl gets a new arrival time before his window closes.",
    ],
    [42.24, "Darnell heads to Main Street, and Carl gets his arrival time."],
    [
      46.36,
      "One job still needs your dispatcher. A chiller repair in Columbia needs its quote approved before a mechanic is assigned.",
    ],
  ],
  customer: "Carl Mason",
  duration: 54.43,
  id: "guimarin-rooftop",
  job: "Rooftop unit",
  note: "Unit shut down · Building empty",
  period: "morning",
  skill: "Rooftop units",
  tech: "Darnell W.",
};
export const guimarinWater: Call = {
  address: "40 Dorchester Road",
  city: "North Charleston",
  cues: [
    [0.0, "W. B. Guimarin, Maya speaking. What’s going on?"],
    [
      3.42,
      "Hi, the water heater at our office quit. Can someone come out tomorrow?",
    ],
    [
      8.57,
      "Sure. Is it leaking anywhere? And who am I speaking with, and what’s the address?",
    ],
    [
      13.22,
      "No leak, just cold water. It’s Renee Simmons, 40 Dorchester Road in North Charleston.",
    ],
    [
      19.46,
      "Thanks, Renee. Keisha handles commercial plumbing. She can come tomorrow between two and four. Does that work?",
    ],
    [25.37, "Perfect. Just text me if anything changes."],
    [
      29.56,
      "Renee confirms by text. The work order is already on tomorrow’s Jonas board.",
    ],
    [
      35.83,
      "Next afternoon, Keisha’s earlier call runs over. Renee gets a revised time without calling the office.",
    ],
    [42.96, "Keisha’s on her way, and Renee knows when to expect her."],
    [
      46.88,
      "One job still needs your dispatcher. A chiller repair in Columbia needs its quote approved before a mechanic is assigned.",
    ],
  ],
  customer: "Renee Simmons",
  duration: 54.84,
  id: "guimarin-water",
  job: "Water heater",
  note: "No hot water · No leak",
  period: "afternoon",
  skill: "Commercial plumbing",
  tech: "Keisha L.",
};
export const rockBoiler: Call = {
  address: "74 Aspen Court",
  city: "Littleton",
  cues: [
    [0.0, "Rock Plumbing, Heating and Air, this is Lauren. What’s going on?"],
    [
      3.87,
      "Hi, our boiler stopped heating the floors. Is there any way someone can come out today?",
    ],
    [
      8.86,
      "Oh, okay. Is the boiler showing an error code? And what’s your name and address?",
    ],
    [
      14.22,
      "Yeah, it’s flashing a code. Megan Benson, 74 Aspen Court in Littleton.",
    ],
    [
      19.58,
      "Thanks, Megan. Cody’s our boiler guy, and he can be there between ten and noon. Does that work?",
    ],
    [25.97, "Yes, great. Please text me when he’s close."],
    [
      29.61,
      "Megan gets her window by text. The visit is on Cody’s row of the dispatch board.",
    ],
    [
      35.2,
      "Cody’s earlier job runs long. Megan gets a new arrival time before she has to ask.",
    ],
    [41.39, "Cody heads to Littleton, and Megan gets his arrival time."],
    [
      45.15,
      "One install still needs your dispatcher. A part for a Highlands Ranch job moved to Thursday, so the homeowner needs a new day.",
    ],
  ],
  customer: "Megan Benson",
  duration: 53.37,
  id: "rock-boiler",
  job: "Boiler repair",
  note: "Error code · Floors cold",
  period: "morning",
  skill: "Hydronic boilers",
  tech: "Cody S.",
};
export const rockSewer: Call = {
  address: "9 Ridge Road",
  city: "Castle Rock",
  cues: [
    [0.0, "Rock Plumbing, Heating and Air, Lauren speaking. How can I help?"],
    [
      5.08,
      "Hey, our basement floor drain is backing up. Could somebody look at it today?",
    ],
    [9.73, "Sure. Is water coming up right now? And who am I speaking with?"],
    [14.12, "Just a little. Tom Russo, 9 Ridge Road in Castle Rock."],
    [
      19.06,
      "Okay, Tom. Ben runs our sewer camera truck, and he can come between two and four. Does that work?",
    ],
    [24.7, "Perfect. Text me when he’s leaving his last job."],
    [
      29.06,
      "Tom gets the confirmation by text. The job’s on the board with the camera truck assigned.",
    ],
    [
      34.73,
      "Ben’s last stop takes longer. Tom gets a new time before his window closes.",
    ],
    [40.58, "Ben’s on the road, and Tom knows when he’ll pull up."],
    [
      44.01,
      "One install still needs your dispatcher. A part for a Highlands Ranch job moved to Thursday, so the homeowner needs a new day.",
    ],
  ],
  customer: "Tom Russo",
  duration: 52.31,
  id: "rock-sewer",
  job: "Floor drain",
  note: "Slow backup · Basement",
  period: "afternoon",
  skill: "Sewer camera",
  tech: "Ben T.",
};
export const rocketAc: Call = {
  address: "310 Palm Court",
  city: "Naples",
  cues: [
    [0.0, "Rocket Cooling, this is Rachel. How can I help?"],
    [
      3.53,
      "Hi, my AC’s running, but the house is up to 82. Can someone come today?",
    ],
    [
      9.08,
      "Oh, that’s warm. Is the outside unit running? And can I get your name and address?",
    ],
    [
      14.7,
      "It’s running, just warm air inside. Linda Hale, 310 Palm Court in Naples.",
    ],
    [
      21.02,
      "Thanks, Linda. Marco can be there between ten and noon today. Want a text before he shows up?",
    ],
    [26.46, "Yes, please. Thank you so much."],
    [
      29.34,
      "Linda gets her window by text. The job is in ServiceTitan with clear notes for Marco.",
    ],
    [
      35.49,
      "Marco’s earlier call runs long. Linda gets a new arrival time before she wonders where he is.",
    ],
    [42.22, "Marco heads out, and Linda gets his arrival time."],
    [
      45.77,
      "One condo still needs your dispatcher. The Bonita Springs HOA needs the tech’s name before the gate will open.",
    ],
  ],
  customer: "Linda Hale",
  duration: 53.86,
  id: "rocket-ac",
  job: "AC not cooling",
  note: "Running · Blowing warm",
  period: "morning",
  skill: "AC repair",
  tech: "Marco D.",
};
export const rocketDrain: Call = {
  address: "55 Heron Way",
  city: "Fort Myers",
  cues: [
    [0.0, "Rocket Cooling, Rachel speaking. What’s going on?"],
    [
      3.81,
      "Hey, there’s water dripping from the AC closet. Can you get someone out this afternoon?",
    ],
    [
      8.76,
      "Yeah, let’s get that looked at. Is it still cooling? And who am I speaking with?",
    ],
    [14.16, "It’s cooling. Carlos Vega, 55 Heron Way in Fort Myers."],
    [
      18.86,
      "Thanks, Carlos. Jess handles drain lines, and she can be there between two and four today. Does that work?",
    ],
    [25.73, "Great. Just let me know when she’s close."],
    [
      29.59,
      "Carlos gets his window by text. The job is on Jess’s ServiceTitan route with the leak noted.",
    ],
    [
      36.4,
      "Jess’s last stop runs over. Carlos gets a new time without calling the office.",
    ],
    [42.16, "Jess is on the road, and Carlos gets her arrival time."],
    [
      45.93,
      "One condo still needs your dispatcher. The Bonita Springs HOA needs the tech’s name before the gate will open.",
    ],
  ],
  customer: "Carlos Vega",
  duration: 53.59,
  id: "rocket-drain",
  job: "AC drain leak",
  note: "Small leak · Still cooling",
  period: "afternoon",
  skill: "Drain lines",
  tech: "Jess P.",
};
