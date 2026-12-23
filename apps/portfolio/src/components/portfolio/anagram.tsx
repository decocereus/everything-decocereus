"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PORTFOLIO_LORE } from "@/lib/constants.ts";
import styles from "./anagram.module.css";

// Each letter of code + secure, and the place it takes in decocereus.
const LETTERS = [
  { from: 0, letter: "c", to: 2 },
  { from: 1, letter: "o", to: 3 },
  { from: 2, letter: "d", to: 0 },
  { from: 3, letter: "e", to: 1 },
  { from: 5, letter: "s", to: 9 },
  { from: 6, letter: "e", to: 5 },
  { from: 7, letter: "c", to: 4 },
  { from: 8, letter: "u", to: 8 },
  { from: 9, letter: "r", to: 6 },
  { from: 10, letter: "e", to: 7 },
].map(({ letter, ...place }) => ({
  id: `${letter}${place.from}`,
  letter,
  style: { "--from": place.from, "--to": place.to + 0.5 } as CSSProperties,
}));

/** Ten tiles that spell code + secure, then slide into decocereus. */
export function Anagram() {
  const [solved, setSolved] = useState(false);
  const board = useRef<HTMLButtonElement>(null);
  const swap = useCallback(() => setSolved((current) => !current), []);

  // Plays once, when the tiles come into view.
  useEffect(() => {
    const node = board.current;
    if (node === null) {
      return;
    }
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          timer = window.setTimeout(() => setSolved(true), 700);
        }
      },
      { threshold: 0.9 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <button
      aria-label={PORTFOLIO_LORE.label}
      className={styles.board}
      data-solved={solved || undefined}
      onClick={swap}
      ref={board}
      type="button"
    >
      <span aria-hidden="true" className={styles.plus}>
        +
      </span>
      {LETTERS.map(({ id, letter, style }) => (
        <span aria-hidden="true" className={styles.tile} key={id} style={style}>
          {letter}
        </span>
      ))}
    </button>
  );
}
