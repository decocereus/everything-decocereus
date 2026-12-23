export const HELP = [
  {
    body: "I find the job that costs you the most time, then set up or build a tool to do it.",
    drawing: "by-hand",
    examples: "Orders, invoices, bookings and customer emails.",
    title: "Your team does it by hand",
  },
  {
    body: "I add it to the product or internal system you already have, so you don’t start again.",
    drawing: "in-software",
    examples: "Search, support, drafting and document checks.",
    title: "You want AI in your software",
  },
  {
    body: "I find where it gets things wrong, fix it and test it on your real cases.",
    drawing: "repair",
    examples: "Wrong answers and missed cases.",
    title: "Your AI system needs work",
  },
] as const;

// Facts and qualifiers come from docs/about-amartya.md. Don't name employers here.
export const PAST = [
  {
    body: "I helped build the app 20+ airlines used for check-ins, baggage and flight schedules.",
    drawing: "past-suitcase",
    title: "Airports",
  },
  {
    body: "I worked on a booking product, from the first search to the payment.",
    drawing: "past-bell",
    title: "Hotels",
  },
  {
    body: "Setting up a player’s wallet took about a minute. I cut it to about 15 seconds.",
    drawing: "past-stopwatch",
    title: "Games",
  },
  {
    body: "I built an AI writing app on my own. It went from first line of code to launch in about six weeks.",
    drawing: "past-typewriter",
    title: "AI",
  },
] as const;

/** `day` is where the cup stops on the ruler. */
export const STEPS = [
  {
    body: "You walk me through a recent job. I work out what it costs you.",
    day: 0,
    title: "First call",
  },
  {
    body: "I recommend what to set up, build or leave alone. We agree on the scope.",
    day: 2,
    title: "Within 2 days",
  },
  {
    body: "I build it, test it and set it up in your accounts.",
    day: 16,
    title: "14 days to build",
  },
  {
    body: "I fix any issues after handover. It’s included.",
    day: 46,
    title: "30 days of support",
  },
] as const;

export const FAQ = [
  {
    answer:
      "I’ll estimate how much time the work takes and what it costs when something goes wrong. If a simpler change would solve it, I’ll say so.",
    headline: "We start with what it costs you today.",
    question: "How do we know it’s worth doing?",
  },
  {
    answer:
      "I look at how it works today and where it fails. Then I tell you what I’d keep, what I’d fix and what I’d replace.",
    headline: "Yes. I start with what you’ve built.",
    question: "Can you work on a system we already have?",
  },
  {
    answer:
      "We test both the normal path and the exceptions. An approved reminder can go out automatically. A disputed invoice stops for your review.",
    headline: "You decide which steps need approval.",
    question: "How much will I need to supervise?",
  },
  {
    answer:
      "You own the setup, your accounts and your data. I only ask for the access the work needs. Your data is never used to train AI models. I can sign an NDA before our call.",
    headline: "You keep control.",
    question: "Who owns the system and the data?",
  },
] as const;
