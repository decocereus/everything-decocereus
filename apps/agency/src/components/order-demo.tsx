"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useState,
} from "react";
import { ORDERS } from "@/lib/orders.ts";

// Pause the conveyor while it is outside the viewport.
function watchMachine(panel: HTMLDivElement) {
  const observer = new IntersectionObserver(([entry]) => {
    panel.classList.toggle("idle", !entry.isIntersecting);
  });
  observer.observe(panel);
  return () => observer.disconnect();
}

export function OrderDemo({ children }: Readonly<{ children: ReactNode }>) {
  const [automatic, setAutomatic] = useState(true);
  const [selected, setSelected] = useState(1);
  const current = ORDERS[selected];
  const [title, body] = automatic ? current.auto : current.manual;
  const choose = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      setSelected(Number(event.currentTarget.value)),
    []
  );
  const flip = useCallback(() => setAutomatic((value) => !value), []);
  const shift = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setAutomatic(event.key === "ArrowRight");
    }
  }, []);
  return (
    <section
      aria-labelledby="orders-title"
      className="section fulfillment"
      id="orders"
    >
      <div className="wrap">
        <div className="dispatch-copy">
          <h2 id="orders-title">
            Can this order <em>ship?</em>
          </h2>
          <p>
            A customer orders 12 bags of coffee. I connect your checkout,
            warehouse and courier so the order can ship without anyone retyping
            it. Try changing what happens below.
          </p>
          <fieldset
            aria-label="Choose a sample order situation"
            className="situations"
          >
            {ORDERS.map((item, index) => (
              <button
                aria-pressed={index === selected}
                data-situation={item.id}
                key={item.id}
                onClick={choose}
                type="button"
                value={index}
              >
                {item.label}
              </button>
            ))}
          </fieldset>
        </div>
        <div className="order-art">
          <div
            className="machine-panel"
            data-auto={automatic}
            data-blocked={automatic && current.id !== "ready"}
            ref={watchMachine}
          >
            {children}
            <span aria-hidden="true" className="machine-status">
              {automatic ? current.status : "Check order"}
            </span>
            <button
              aria-checked={automatic}
              aria-label="Automate the sample order"
              className="lever"
              onClick={flip}
              onKeyDown={shift}
              role="switch"
              title="Switch between manual and automatic"
              type="button"
            />
          </div>
          <p className="switch-help">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M3 8h17l-5-5m6 13H4l5 5M3 16l5-5" />
            </svg>
            Flip the switch to compare manual and automated work.
          </p>
        </div>
        <div aria-atomic="true" aria-live="polite" className="order-notes">
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      </div>
    </section>
  );
}
