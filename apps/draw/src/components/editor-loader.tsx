"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { fetchBoard } from "./board-store.ts";
import { OpeningBoard } from "./opening-board.tsx";

const importEditor = () => import("./editor.tsx");

// Excalidraw touches `window` on import, so the editor only ever loads in the browser.
const Editor = dynamic(importEditor, { loading: OpeningBoard, ssr: false });

/** Download the editor ahead of a click. */
export const preloadEditor = () => {
  importEditor().catch(() => {
    // Opening the board tries again.
  });
};

export default function EditorLoader({ boardId }: { boardId: string }) {
  // Ask for the board now, while the browser is still loading the editor.
  const [opening] = useState(() => {
    if (typeof window === "undefined") {
      return null;
    }
    const board = fetchBoard(boardId);
    board.catch(() => {
      // The editor handles this once it loads; until then it isn't unhandled.
    });
    return board;
  });
  return <Editor boardId={boardId} opening={opening} />;
}
