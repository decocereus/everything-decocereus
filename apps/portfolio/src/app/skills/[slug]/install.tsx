"use client";

import { Tabs } from "@base-ui/react/tabs";
import { CopyBlock } from "../copy-block.tsx";
import styles from "../skills.module.css";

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
            Run this in your project folder, then select your agent. You’ll need
            Node.js 22.20 or newer.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="agent">
          <CopyBlock label="Install prompt" text={agentPrompt} />
          <p className={styles.tip}>
            Paste into a chat with an agent that can run commands in your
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
