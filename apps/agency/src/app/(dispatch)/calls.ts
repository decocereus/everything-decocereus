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
    [0, "Good evening. I’m Diablo Plumbing’s AI assistant. How can I help?"],
    [4.83, "My kitchen sink’s leaking. Can someone come tomorrow?"],
    [8.15, "Is the water contained? And can I get your name and address?"],
    [
      11.69,
      "Yes, the water’s off. I’m Maya Torres, at 42 Cedar Lane in Pleasanton.",
    ],
    [16.85, "Luis can be there tomorrow between ten and noon. Does that work?"],
    [20.87, "Yes. Please text me when he’s on the way."],
    [
      23.83,
      "It’s seven sixteen in the evening. The job is in ServiceTitan, and Maya confirms by text.",
    ],
    [
      30.78,
      "Next morning, Luis is running late. Maya gets a new estimate before her window closes.",
    ],
    [37.1, "When Luis leaves his last stop, Maya gets his arrival time."],
    [
      41.62,
      "One stop still needs a call. The tenant hasn’t confirmed access to a locked utility room.",
    ],
  ],
  customer: "Maya Torres",
  duration: 48.9,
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
    [
      0,
      "Thanks for calling Diablo Plumbing. I’m the AI assistant. What’s going on?",
    ],
    [5.23, "Our shower drain is clogged. Could a plumber come tomorrow?"],
    [8.62, "Is anything backing up? And who am I speaking with?"],
    [11.71, "No, just a slow drain. James Reed, 18 Maple Street in Livermore."],
    [
      16.57,
      "I can book Ava tomorrow between two and four. Is that good for you?",
    ],
    [20.83, "Perfect. Can you text me the details?"],
    [
      23.41,
      "James confirms by text. His drain repair is already on tomorrow’s ServiceTitan board.",
    ],
    [
      29.97,
      "An earlier job runs long. James gets a revised estimate without having to call the office.",
    ],
    [36.61, "Ava’s now on her way. James knows when to expect her."],
    [
      40.8,
      "Only the unconfirmed stop needs a call. The dispatcher checks access before sending a plumber.",
    ],
  ],
  customer: "James Reed",
  duration: 48.2,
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
    [
      0,
      "Thanks for calling Princeton Air. I’m the AI assistant. How can I help today?",
    ],
    [5.17, "My heat pump’s blowing cold air. I can’t wait around all day."],
    [
      9.17,
      "Do you have backup heat? And what’s the name and address for the visit?",
    ],
    [12.84, "Yes, backup heat works. Nina Patel, 16 Elm Road in West Windsor."],
    [
      17.87,
      "Alex works on heat pumps. He can come between ten and noon today.",
    ],
    [21.98, "Great. Can you let me know if that changes?"],
    [
      24.99,
      "Nina gets a two-hour window by text. The appointment is on Alex’s ServiceTitan schedule.",
    ],
    [
      31.58,
      "The previous visit runs over. Nina gets a new estimate before noon.",
    ],
    [36.66, "Alex heads out. Nina gets the arrival text she asked for."],
    [
      41.05,
      "One other caller needs a specialist. The office gets a callback deadline instead of promising an unavailable technician.",
    ],
  ],
  customer: "Nina Patel",
  duration: 50.41,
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
    [
      0,
      "Thanks for calling Princeton Air. I’m the AI assistant. How can I help?",
    ],
    [
      4.81,
      "Our upstairs air conditioning stopped working. Do I need to stay home all day?",
    ],
    [
      9.6,
      "Let’s find a shorter window. Is downstairs still cool? And where are you located?",
    ],
    [
      14.48,
      "Downstairs is fine. I’m Owen Clark, at 23 Mill Road in Plainsboro.",
    ],
    [
      19.54,
      "Dana handles zoned systems. Would two to four this afternoon work for you?",
    ],
    [24.2, "Yes. Please let me know when she’s heading over."],
    [
      27.08,
      "Dana’s schedule updates in ServiceTitan. Owen has a confirmed window before the call ends.",
    ],
    [
      33.69,
      "Dana needs more time on her last job. Owen gets a revised estimate.",
    ],
    [38.86, "Now Dana’s on the road. Owen gets the arrival time on his phone."],
    [
      43.8,
      "A geothermal repair still needs a specialist. The dispatcher gets a reminder to call that customer back.",
    ],
  ],
  customer: "Owen Clark",
  duration: 52.05,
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
    [0, "Thanks for calling Jordan Air. I’m the AI assistant. How can I help?"],
    [
      4.77,
      "It’s getting warm upstairs. Is there anyone who could come out today?",
    ],
    [
      8.82,
      "Is the air conditioner still running? And what’s your name and address?",
    ],
    [
      12.55,
      "Yes, it’s blowing warm air. Grace Allen, 28 Pine Street in Athens.",
    ],
    [17.62, "Will can be there between ten and noon. Would that work?"],
    [20.83, "Yes, but I have to leave at noon. Please keep me posted."],
    [
      24.71,
      "Grace gets the appointment by text. Her noon cutoff goes on the dispatch board.",
    ],
    [
      30.25,
      "Will’s last job runs over. Grace gets a new arrival estimate before she has to chase it down.",
    ],
    [36.87, "Grace can’t make the new time. She asks for a call."],
    [
      40.5,
      "The visit goes on hold. Your team sees who needs a callback, why, and when it’s due.",
    ],
  ],
  customer: "Grace Allen",
  duration: 47.33,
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
    [
      0,
      "Thanks for calling Jordan Air. I’m the AI assistant. How can I help today?",
    ],
    [5.08, "We’ve got no hot water. Can you fit us in this afternoon?"],
    [8.77, "Is the tank leaking? And can I get your name and address?"],
    [12.09, "No leak. I’m Mark Hayes, at 19 Birch Lane in Watkinsville."],
    [16.1, "Sarah has an opening between two and four today. Does that work?"],
    [20.02, "That works. Just send me a text if she’s running late."],
    [
      23.27,
      "The appointment goes on the board. Mark gets the time and his plumber’s name by text.",
    ],
    [
      29.1,
      "Sarah needs a little longer at her last stop. Mark gets a new estimate and says it works.",
    ],
    [35.17, "Sarah heads out, and Mark gets a text with her arrival time."],
    [
      39.52,
      "Another customer can’t wait past five. The promised callback stays on the board for your dispatcher.",
    ],
  ],
  customer: "Mark Hayes",
  duration: 47.38,
  id: "jordan-water",
  job: "Water heater",
  note: "No hot water · No leak",
  period: "afternoon",
  skill: "Plumbing",
  tech: "Sarah H.",
};
