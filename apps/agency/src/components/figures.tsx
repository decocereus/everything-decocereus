"use client";

import {
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { STEPS } from "@/lib/content.ts";

function useInView<T extends Element>(threshold: number) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (node === null) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.at(-1)?.isIntersecting ?? false),
      { threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** Calls `next` every `delay` ms while `active`, unless the visitor prefers less motion. */
function useTour(active: boolean, delay: number, next: () => void) {
  useEffect(() => {
    if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(next, delay);
    return () => clearInterval(timer);
  }, [active, delay, next]);
}

/** Pauses a drawing while it's offscreen. */
export function Live({ children }: Readonly<{ children: ReactNode }>) {
  const [ref, inView] = useInView<HTMLDivElement>(0.6);
  return (
    <div className={inView ? "live seen" : "live"} ref={ref}>
      {children}
    </div>
  );
}

/** One key at a time goes down, and its name lights up. */
export function AppsBoard({
  children,
  names,
}: Readonly<{ children: ReactNode; names: readonly string[] }>) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [pressed, setPressed] = useState(0);
  const next = useCallback(
    () => setPressed((i) => (i + 1) % names.length),
    [names.length]
  );
  useTour(inView, 1300, next);
  useEffect(() => {
    const keys = ref.current?.querySelectorAll(".key") ?? [];
    for (const [i, key] of Array.from(keys).entries()) {
      key.classList.toggle("down", i === pressed);
    }
  }, [pressed, ref]);
  return (
    <div className={inView ? "live seen" : "live"} ref={ref}>
      {children}
      <ul className="names">
        {names.map((name, i) => (
          <li className={i === pressed ? "chip on" : "chip"} key={name}>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The cup slides along the ruler to the chosen step. It tours the steps until someone picks one. */
export function Timeline({ children }: Readonly<{ children: ReactNode }>) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25);
  const [step, setStep] = useState(0);
  const [touring, setTouring] = useState(true);
  const next = useCallback(() => setStep((i) => (i + 1) % STEPS.length), []);
  useTour(inView && touring, 2500, next);
  const choose = useCallback(
    (
      event:
        | FocusEvent<HTMLButtonElement>
        | PointerEvent<HTMLButtonElement>
        | React.MouseEvent<HTMLButtonElement>
    ) => {
      setTouring(false);
      setStep(Number(event.currentTarget.value));
    },
    []
  );
  const hover = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === "mouse") {
        choose(event);
      }
    },
    [choose]
  );
  return (
    <div
      className="timeline"
      data-step={step}
      ref={ref}
      style={{ "--day": STEPS[step].day } as CSSProperties}
    >
      {children}
      <ol className="steps">
        {STEPS.map((item, i) => (
          <li key={item.title}>
            <button
              aria-pressed={i === step}
              className="card"
              onClick={choose}
              onFocus={choose}
              onPointerEnter={hover}
              type="button"
              value={i}
            >
              <b>{item.title}</b>
              <span>{item.body}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
