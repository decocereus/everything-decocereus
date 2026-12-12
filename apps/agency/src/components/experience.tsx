"use client";

import { Tabs } from "@base-ui/react/tabs";
import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { attachCafe } from "./cafe-motion.ts";

export function Experience({
  story,
  examples,
}: Readonly<{ story: ReactNode; examples: ReactNode }>) {
  const [selected, setSelected] = useState<string>("team");
  const runway = useRef<HTMLElement>(null);
  const choose = useCallback((id: string) => {
    setSelected(id);
    document.getElementById("examples")?.scrollIntoView({ block: "start" });
  }, []);
  useLayoutEffect(() => {
    const node = runway.current;
    if (node === null) {
      return;
    }
    return attachCafe(node, choose);
  }, [choose]);

  return (
    <>
      <section
        aria-label="An illustrated example at Daybreak Café"
        className="runway"
        id="story"
        ref={runway}
      >
        {story}
      </section>
      <section className="paper section" id="examples">
        <Tabs.Root onValueChange={setSelected} value={selected}>
          {examples}
        </Tabs.Root>
      </section>
    </>
  );
}
