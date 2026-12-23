"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { attachCafe } from "./cafe-motion.ts";

/** The hero. The café plays by itself behind the words, which are readable from the first frame. */
export function Cafe({
  children,
  drawing,
}: Readonly<{ children: ReactNode; drawing: ReactNode }>) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = stage.current;
    return node === null ? undefined : attachCafe(node);
  }, []);
  return (
    <div className="stage cafe" data-stage="0" ref={stage}>
      <div className="intro">{children}</div>
      <div className="pan">{drawing}</div>
    </div>
  );
}
