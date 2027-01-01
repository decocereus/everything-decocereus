"use client";

import { useCallback, useRef, useState } from "react";
import styles from "./skills.module.css";

export function CopyBlock({
  compact = false,
  label,
  text,
  terminal = false,
}: {
  compact?: boolean;
  label: string;
  text: string;
  terminal?: boolean;
}) {
  const content = useRef<HTMLParagraphElement>(null);
  const [status, setStatus] = useState("Copy");

  const reset = useCallback(() => setStatus("Copy"), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      const selection = window.getSelection();
      if (selection && content.current) {
        selection.selectAllChildren(content.current);
        setStatus("Text selected");
      } else {
        setStatus("Copy manually");
      }
    }
  }, [text]);

  return (
    <section className={compact ? styles.quick : styles.example}>
      <div>
        <h3 className={compact ? "sr-only" : undefined}>{label}</h3>
        <button
          aria-label={`Copy ${label.toLowerCase()}`}
          onBlur={reset}
          onClick={copy}
          type="button"
        >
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
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <p ref={content}>
        {terminal ? <code>{text}</code> : <span>{text}</span>}
      </p>
    </section>
  );
}
