import type { Metadata } from "next";
import { SITE } from "@/lib/site.ts";

const desk = {
  alt: "Amartya Singh at his desk with a record player, a guitar, and a cat asleep on a small machine.",
  height: 630,
  width: 1200,
};

export function pageMetadata(
  title: string,
  description: string,
  path: string
): Metadata {
  return {
    alternates: { canonical: path },
    description,
    openGraph: {
      description,
      images: [{ ...desk, url: "/opengraph-image.png" }],
      locale: "en_US",
      siteName: SITE.name,
      title,
      type: "website",
      url: path,
    },
    title,
    twitter: {
      card: "summary_large_image",
      creator: "@decocereus",
      description,
      images: [{ ...desk, url: "/twitter-image.png" }],
      title,
    },
  };
}
