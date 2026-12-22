import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { BoardMeta, OpenedBoard } from "@/lib/boards.ts";

// The browser keeps a copy of what it last saw, so boards open at once and
// catch up with the server in the background. The server is always the truth:
// the editor merges its copy over this one as soon as it arrives.
const BOARD_CACHE = "draw-boards";
const LIST_KEY = "draw:boards:v1";
const boardUrl = (id: string) => `/api/boards/${id}`;

/** The board document as the server stores and sends it. */
export interface RemoteDoc {
  appState?: { viewBackgroundColor?: string };
  elements: ExcalidrawElement[];
  name: string;
}

/** Call the API. A lost session clears the saved copies and goes to sign-in. */
async function api(path: string, method = "GET", body?: object) {
  const res = await fetch(path, {
    body: body && JSON.stringify(body),
    cache: "no-store",
    headers: body && { "content-type": "application/json" },
    method,
  });
  if (res.status === 401) {
    localStorage.removeItem(LIST_KEY);
    await globalThis.caches?.delete(BOARD_CACHE);
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  return res;
}

async function apiJson(path: string, method?: string, body?: object) {
  const res = await api(path, method, body);
  if (!res.ok) {
    throw new Error(`${path} failed: ${res.status}`);
  }
  return res.json();
}

export async function savedBoard(id: string): Promise<RemoteDoc | undefined> {
  try {
    const res = await (await caches.open(BOARD_CACHE)).match(boardUrl(id));
    return await res?.json();
  } catch {
    // Storage blocked or unavailable: wait for the server instead.
  }
}

export async function rememberBoard(id: string, doc: RemoteDoc) {
  try {
    const cache = await caches.open(BOARD_CACHE);
    await cache.put(boardUrl(id), Response.json(doc));
  } catch {
    // Storage full or blocked: the next open waits for the server.
  }
}

async function forgetBoard(id: string) {
  try {
    await (await caches.open(BOARD_CACHE)).delete(boardUrl(id));
  } catch {
    // Nothing was saved.
  }
}

/** Read a board from the server; null if it doesn't exist. */
export async function fetchBoard(id: string): Promise<OpenedBoard | null> {
  const res = await api(boardUrl(id));
  if (res.status === 404) {
    await forgetBoard(id);
    return null;
  }
  if (!res.ok) {
    throw new Error(`load failed: ${res.status}`);
  }
  return res.json();
}

export function savedBoards(): BoardMeta[] | null {
  try {
    return JSON.parse(localStorage.getItem(LIST_KEY) ?? "null");
  } catch {
    return null;
  }
}

export async function fetchBoards(): Promise<BoardMeta[]> {
  const { boards } = await apiJson("/api/boards");
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(boards));
  } catch {
    // Storage full or blocked: the next visit waits for the server.
  }
  return boards;
}

export const createBoard = (name: string): Promise<{ id: string }> =>
  apiJson("/api/boards", "POST", { name });

export const renameBoard = (id: string, name: string) =>
  apiJson(boardUrl(id), "PATCH", { name });

export async function deleteBoard(id: string) {
  await apiJson(boardUrl(id), "DELETE");
  await forgetBoard(id);
}
