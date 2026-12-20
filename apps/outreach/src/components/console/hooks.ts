"use client";

import { useQueries } from "convex/react";
import {
  type FunctionArgs,
  type FunctionReference,
  type FunctionReturnType,
  getFunctionName,
  makeFunctionReference,
} from "convex/server";
import { useEffect, useMemo, useState } from "react";

// A clock that keeps "today" and relative times current while the page stays open.
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

// Like useQuery, but reports errors instead of throwing and keeps the last result
// while a new subscription (new token, reconnect) is still loading.
export function useLiveQuery<Query extends FunctionReference<"query">>(
  query: Query,
  args: FunctionArgs<Query> | "skip"
): { data: FunctionReturnType<Query> | undefined; error: Error | undefined } {
  const key = args === "skip" ? "skip" : JSON.stringify(args);
  // The same query for a fresh token is still the same data.
  const scope =
    args === "skip" ? "skip" : JSON.stringify({ ...args, authToken: null });
  const name = getFunctionName(query);
  // Rebuilt from the serialized key so a new args object with the same values keeps the subscription.
  const queries = useMemo(
    (): Record<string, { args: FunctionArgs<Query>; query: Query }> =>
      key === "skip"
        ? {}
        : {
            value: {
              args: JSON.parse(key),
              query: makeFunctionReference<"query">(name) as Query,
            },
          },
    [key, name]
  );
  const result = useQueries(queries).value as
    | FunctionReturnType<Query>
    | Error
    | undefined;
  const [last, setLast] = useState<{
    scope: string;
    value: FunctionReturnType<Query>;
  } | null>(null);
  const fresh = result instanceof Error ? undefined : result;
  if (fresh !== undefined && fresh !== last?.value) {
    setLast({ scope, value: fresh });
  }
  // A different firm's timeline never stands in for this one.
  const kept = last?.scope === scope ? last.value : undefined;
  return {
    data: fresh ?? kept,
    error: result instanceof Error ? result : undefined,
  };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
