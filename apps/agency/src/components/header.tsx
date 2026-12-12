"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/site.ts";
import { BookLink, Brand } from "./brand.tsx";

export function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        menu.current?.focus({ preventScroll: true });
      }
    };
    const outside = (event: Event) => {
      if (
        event.target instanceof Element &&
        !event.target.closest("#nav,.menu")
      ) {
        close();
      }
    };
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document
      .querySelector<HTMLAnchorElement>("#nav a")
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [close, open]);

  return (
    <header>
      <div className="mast">
        <Brand />
        <nav aria-label="Main" className={open ? "open" : undefined} id="nav">
          {NAV.map((item) => (
            <a href={item.href} key={item.href} onClick={close}>
              {item.label}
            </a>
          ))}
        </nav>
        <BookLink />
        <button
          aria-controls="nav"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="menu"
          onClick={toggle}
          ref={menu}
          type="button"
        >
          <svg
            aria-hidden="true"
            stroke="currentColor"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
          >
            <path d={open ? "M6 6l12 12M6 18L18 6" : "M3 8h18M3 16h18"} />
          </svg>
        </button>
      </div>
    </header>
  );
}
