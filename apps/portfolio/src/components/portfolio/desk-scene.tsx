"use client";

import type { ReactNode } from "react";
import { toggleTheme } from "@/lib/theme.ts";
import "./desk-scene.css";
import spots from "./desk-spots.json" with { type: "json" };
import { InterestPopover } from "./interest-popover.tsx";
import { useIsPlaying } from "./music-player.tsx";

const percent = (spot: (typeof spots)[keyof typeof spots]) => ({
  height: `${spot.height}%`,
  left: `${spot.left}%`,
  top: `${spot.top}%`,
  width: `${spot.width}%`,
});

const LAMP = percent(spots.lamp);
const THINGS = [
  { interest: "anime", label: "The books", spot: percent(spots.anime) },
  { interest: "music", label: "The record player", spot: percent(spots.music) },
  { interest: "cat", label: "The cat", spot: percent(spots.cat) },
] as const;

/** The desk drawing, with buttons over the things on it that do something. */
export function DeskScene({ children }: { children: ReactNode }) {
  const playing = useIsPlaying();
  return (
    <div className="desk-scene" data-playing={playing || undefined}>
      {children}
      <button
        aria-label="The lamp: switch between light and dark"
        className="desk-lamp"
        onClick={toggleTheme}
        style={LAMP}
        type="button"
      />
      {THINGS.map((thing) => (
        <InterestPopover key={thing.interest} {...thing} />
      ))}
    </div>
  );
}
