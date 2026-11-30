import { ImageResponse } from "next/og";
import {
  loadShareAssets,
  SHARE_COLORS,
  SHARE_SIZE,
} from "@/lib/share-image.ts";
import { SITE } from "@/lib/site.ts";

export const alt = `An exploded view of a clock with orange hands. ${SITE.name}.`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

/** Fits the clock inside the middle 630x630, which is what Slack and WhatsApp keep when they crop to a square. */
const CLOCK = { height: 481, width: 620 };

/**
 * The link preview for Slack, LinkedIn, WhatsApp, iMessage and Discord. They show the page
 * title next to or under the image, so the image carries no headline. The clock sits in the
 * centered square, so a square thumbnail shows the whole clock instead of half a sentence.
 */
export default async function Image() {
  const { clock, fonts } = await loadShareAssets();
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background: SHARE_COLORS.paper,
        color: SHARE_COLORS.ink,
        display: "flex",
        fontFamily: "Geist",
        height: "100%",
        justifyContent: "center",
        position: "relative",
        width: "100%",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/og renders plain img elements. */}
      <img alt="" height={CLOCK.height} src={clock} width={CLOCK.width} />
      {/* Outside the middle square, so a square crop drops it whole. The platform prints the domain. */}
      <div
        style={{
          bottom: 40,
          color: SHARE_COLORS.soft,
          display: "flex",
          fontSize: 22,
          left: 72,
          letterSpacing: "-0.01em",
          position: "absolute",
        }}
      >
        {SITE.name}
      </div>
    </div>,
    { ...size, fonts }
  );
}
