export const SITE = {
  bookingUrl: "https://cal.com/decocereus/intro",
  description:
    "I build AI into the business you already run. I set up or build the tool that takes over your routine work, or make your AI system better.",
  dispatchBookingUrl: "https://cal.com/decocereus/intro",
  email: "amartya@decocereus.com",
  name: "decocereus",
  shareDescription:
    "I set up or build the tool that takes over your routine work. If you already have an AI system, I’ll make it better.",
  shareTitle: "I build AI into the business you already run.",
  title: "AI Consulting & Automation",
  url: "https://agents.decocereus.com",
  x: { handle: "@decocereus", url: "https://x.com/decocereus" },
} as const;
export const LINKS = [
  { href: "https://www.decocereus.com", icon: "portfolio", label: "Portfolio" },
  { href: "https://github.com/decocereus", icon: "github", label: "GitHub" },
  {
    href: "https://www.linkedin.com/in/amartyasingh07/",
    icon: "linkedin",
    label: "LinkedIn",
  },
  { href: SITE.x.url, icon: "x", label: "Twitter" },
] as const;

export const NAV = [
  { href: "#what", label: "What I do" },
  { href: "#about", label: "About me" },
  { href: "#process", label: "How I work" },
  { href: "#faq", label: "FAQ" },
] as const;
