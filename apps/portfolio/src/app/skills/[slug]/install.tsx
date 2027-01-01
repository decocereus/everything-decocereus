"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useCallback, useRef, useState } from "react";
import styles from "../skills.module.css";

export function CopyBlock({
  label,
  text,
  terminal = false,
}: {
  label: string;
  text: string;
  terminal?: boolean;
}) {
  const content = useRef<HTMLParagraphElement>(null);
  const [status, setLabel] = useState("Copy");

  const reset = useCallback(() => setLabel("Copy"), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      const selection = window.getSelection();
      if (selection && content.current) {
        selection.selectAllChildren(content.current);
        setLabel("Text selected");
      } else {
        setLabel("Copy manually");
      }
    }
  }, [text]);

  return (
    <section className={styles.example}>
      <div>
        <h3>{label}</h3>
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

export function Install({
  agentPrompt,
  command,
  download,
  requirements,
}: {
  agentPrompt: string;
  command: string;
  download: string;
  requirements: string;
}) {
  return (
    <div className={styles.install}>
      <Tabs.Root defaultValue="terminal">
        <Tabs.List aria-label="Installation method" className={styles.methods}>
          <Tabs.Tab value="terminal">Terminal</Tabs.Tab>
          <Tabs.Tab value="agent">AI agent</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="terminal">
          <CopyBlock label="Install command" terminal text={command} />
          <p className={styles.tip}>
            Run in your project folder with Node.js 22.20 or newer. Choose your
            agent when prompted.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="agent">
          <CopyBlock label="Install prompt" text={agentPrompt} />
          <p className={styles.tip}>
            Paste this into an agent that can run terminal commands in your
            project.
          </p>
        </Tabs.Panel>
      </Tabs.Root>
      <div className={styles.download}>
        <a download href={download}>
          <svg
            aria-hidden="true"
            fill="none"
            height="17"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            viewBox="0 0 20 20"
            width="17"
          >
            <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
          </svg>
          Download ZIP
        </a>
        <span>{requirements}</span>
      </div>
    </div>
  );
}
