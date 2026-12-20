export const SITE = {
  bookingUrl: "https://cal.com/decocereus/intro",
  description:
    "Tell me where your business loses time or money. I’ll figure out what’s worth automating and build it for you.",
  dispatchBookingUrl: "https://cal.com/decocereus/intro",
  email: "amartya@decocereus.com",
  name: "decocereus",
  shareDescription:
    "Tell me which task eats up your week. I’ll show you where AI can help and build a system you own.",
  shareTitle: "I’ll tell you what’s worth automating.",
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
  { href: "#examples", label: "Who I help" },
  { href: "#about", label: "About me" },
  { href: "#process", label: "How I work" },
  { href: "#faq", label: "FAQ" },
] as const;
