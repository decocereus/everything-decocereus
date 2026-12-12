export const SITE = {
  bookingUrl: "https://cal.com/decocereus/intro",
  description:
    "I help businesses cut costs and take on more work with AI, from automating a single workflow to building a custom platform for your whole operation.",
  email: "amartya@decocereus.com",
  name: "decocereus agents",
  shareDescription:
    "Tell me which task eats up your week. I’ll show you where AI can help and build a system you own.",
  shareTitle: "I’ll tell you what’s worth automating.",
  title: "AI consulting and custom software",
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
