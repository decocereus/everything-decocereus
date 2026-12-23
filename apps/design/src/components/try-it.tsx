"use client";

import { type MouseEvent, useCallback, useEffect, useState } from "react";

interface Color {
  hex: string;
  name: string;
  text: string;
  token: string;
  use: string;
}

/** Click a color to copy it. */
export function Swatches({ colors }: Readonly<{ colors: Color[] }>) {
  const [copied, setCopied] = useState("");
  const copy = useCallback(async (event: MouseEvent<HTMLButtonElement>) => {
    const { value } = event.currentTarget;
    await navigator.clipboard.writeText(value);
    setCopied(value);
  }, []);
  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(""), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <>
      <ul className="swatches">
        {colors.map((color) => (
          <li key={color.token}>
            <button
              onClick={copy}
              style={{
                background: `var(--${color.token})`,
                color: `var(--${color.text})`,
              }}
              type="button"
              value={color.hex}
            >
              <b>{color.name}</b>
              <code>{copied === color.hex ? "Copied" : color.hex}</code>
            </button>
            <p>{color.use}</p>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="hidden">
        {copied ? `Copied ${copied}` : ""}
      </p>
    </>
  );
}

const CHIPS = ["Gmail", "Slack", "Xero"];
const CARDS = [
  { body: "The shadow means it’s selected.", title: "First call" },
  { body: "Everything else is an outline.", title: "Within 2 days" },
];

export function Parts() {
  const [chip, setChip] = useState(0);
  const [card, setCard] = useState(0);
  const chooseChip = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      setChip(Number(event.currentTarget.value)),
    []
  );
  const chooseCard = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      setCard(Number(event.currentTarget.value)),
    []
  );
  return (
    <div className="parts">
      <div>
        <h3>Buttons press down</h3>
        <div className="row">
          <button className="btn" type="button">
            Book a call
          </button>
          <button className="btn small primary" type="button">
            Add a lead
          </button>
          <button className="btn small quiet" type="button">
            Cancel
          </button>
        </div>
      </div>
      <div>
        <h3>Chips turn orange</h3>
        <div className="row">
          {CHIPS.map((name, i) => (
            <button
              aria-pressed={i === chip}
              className="chip"
              key={name}
              onClick={chooseChip}
              type="button"
              value={i}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="wide">
        <h3>Cards lift when you pick them</h3>
        <div className="cards">
          {CARDS.map((item, i) => (
            <button
              aria-pressed={i === card}
              className="card"
              key={item.title}
              onClick={chooseCard}
              type="button"
              value={i}
            >
              <b>{item.title}</b>
              <span>{item.body}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
