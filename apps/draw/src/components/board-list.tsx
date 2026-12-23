"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { BoardMeta } from "@/lib/boards.ts";
import { BoardRow, Submit } from "./board-row.tsx";
import {
  createBoard,
  deleteBoard,
  fetchBoards,
  renameBoard,
  savedBoards,
} from "./board-store.ts";
import { Figure } from "./figure.tsx";
import { Mark } from "./mark.tsx";
import { ThemeToggle } from "./theme-toggle.tsx";

export function BoardList() {
  const router = useRouter();
  const [boards, setBoards] = useState<BoardMeta[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Make a change if there is one, then show the server's list. */
  const sync = useCallback(
    async (failure: string, change?: () => Promise<unknown>) => {
      try {
        await change?.();
        setBoards(await fetchBoards());
        setError(null);
      } catch {
        setError(failure);
      }
    },
    []
  );

  useEffect(() => {
    setBoards(savedBoards());
    sync("Couldn't load the latest boards.");
  }, [sync]);

  const create = useCallback(
    async (fd: FormData) => {
      try {
        const { id } = await createBoard(String(fd.get("name") ?? ""));
        router.push(`/b/${id}`);
      } catch {
        setError("Couldn't create the board.");
      }
    },
    [router]
  );
  const rename = useCallback(
    async (fd: FormData) => {
      const name = String(fd.get("name") ?? "").trim();
      if (name) {
        await sync("Couldn't rename the board.", () =>
          renameBoard(String(fd.get("id")), name)
        );
      }
    },
    [sync]
  );
  const remove = useCallback(
    (fd: FormData) =>
      sync("Couldn't delete the board.", () =>
        deleteBoard(String(fd.get("id")))
      ),
    [sync]
  );

  return (
    <main className="page">
      <header className="page-head">
        <span className="product">
          <Mark />
          Draw
        </span>
        <nav className="head-actions">
          <Link className="quiet-link" href="/connect">
            Connect an agent
          </Link>
          <ThemeToggle />
        </nav>
      </header>
      <h1>
        Boards
        {boards?.length ? <span className="count">{boards.length}</span> : null}
      </h1>
      <form action={create} className="row">
        <input
          aria-label="New board name"
          className="input"
          name="name"
          placeholder="Name a new board"
        />
        <Submit label="New board" pendingLabel="Creating" />
      </form>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {boards?.length ? (
        <ul className="list">
          {boards.map((b) => (
            <BoardRow
              board={{ ...b, updatedAt: b.updatedAt ?? b.createdAt }}
              key={b.id}
              remove={remove}
              rename={rename}
            />
          ))}
        </ul>
      ) : null}
      {boards || error ? null : <p className="loading">Loading boards</p>}
      {boards?.length === 0 ? (
        <div className="empty">
          <Figure />
          <p>
            No boards yet. Name one above, or ask a connected agent to draw
            something.
          </p>
        </div>
      ) : null}
    </main>
  );
}
