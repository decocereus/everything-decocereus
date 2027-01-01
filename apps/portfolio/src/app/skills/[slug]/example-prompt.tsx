"use client";

import { useCallback, useRef, useState } from "react";
import styles from "../skills.module.css";

export function ExamplePrompt({ prompt }: { prompt: string }) {
  const text = useRef<HTMLParagraphElement>(null);
  const [label, setLabel] = useState("Copy");

  const reset = useCallback(() => setLabel("Copy"), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setLabel("Copied");
    } catch {
      const selection = window.getSelection();
      if (selection && text.current) {
        selection.selectAllChildren(text.current);
        setLabel("Text selected");
      } else {
        setLabel("Copy manually");
      }
    }
  }, [prompt]);

  return (
    <section className={styles.example}>
      <div>
        <h3>Example prompt</h3>
        <button onBlur={reset} onClick={copy} type="button">
          <svg
            aria-hidden="true"
            fill="none"
            height="16"
            stroke="currentColor"
            strokeWidth="1.6"
            viewBox="0 0 20 20"
            width="16"
          >
            <rect height="11" rx="2" width="10" x="7" y="7" />
            <path d="M4 13H3a1 1 0 0 1-1-1V4q0-2 2-2h8q1 0 1 1v1" />
          </svg>
          <span aria-live="polite">{label}</span>
        </button>
      </div>
      <p ref={text}>{prompt}</p>
    </section>
  );
}
