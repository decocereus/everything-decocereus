import type { MetadataRoute } from "next";
import { SKILL_GUIDES } from "@/lib/constants.ts";
import { SITE } from "@/lib/site.ts";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      changeFrequency: "monthly",
      priority: 1,
      url: SITE.url,
    },
    { url: `${SITE.url}/skills` },
    ...SKILL_GUIDES.map(({ slug }) => ({ url: `${SITE.url}/skills/${slug}` })),
  ];
}
