"use client";

import {
  type FocusEvent,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/ui/icons.tsx";
import { cx } from "@/lib/cx.ts";
import { copyText } from "./hooks.ts";

const COPIED_MS = 1500;

function selectAll(event: FocusEvent<HTMLInputElement>) {
  event.currentTarget.select();
}

// Clipboard state for one piece of text. New text clears the check and the denied
// fallback, and a copy that settles after the text changed is ignored.
export function useCopy(text: string) {
  const [copied, setCopied] = useState<string | null>(null);
  const [denied, setDenied] = useState<string | null>(null);
  const isCopied = copied === text;

  const copy = useCallback(async () => {
    if (await copyText(text)) {
      setDenied(null);
      setCopied(text);
    } else {
      setDenied(text);
    }
  }, [text]);

  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const id = window.setTimeout(() => setCopied(null), COPIED_MS);
    return () => window.clearTimeout(id);
  }, [isCopied]);

  return { copied: isCopied, copy, denied: denied === text };
}

// The face swaps to a green check and "Copied" in place, so the width never jumps.
export function CopyFace({
  copied,
  label,
}: {
  copied: boolean;
  label: string;
}) {
  return (
    <span className="copy-face">
      <span data-hidden={copied || undefined}>
        <Icon name="link" size={15} />
        {label}
      </span>
      <span className="text-booked" data-hidden={copied ? undefined : true}>
        <Icon name="check" size={15} />
        Copied
      </span>
    </span>
  );
}

export function CopyStatus({ copied }: { copied: boolean }) {
  return (
    <span className="sr-only" role="status">
      {copied ? "Copied" : ""}
    </span>
  );
}

// Offered when the clipboard is denied: the text, selected and ready for a manual copy.
export function ManualCopy({
  accessibleName,
  className,
  text,
}: {
  accessibleName: string;
  className?: string;
  text: string;
}) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current?.select();
  }, []);
  return (
    <span className={cx("manual-copy", className)}>
      <span className="meta text-muted">
        Clipboard access was denied. Select the link and copy it with ⌘C or
        Ctrl+C.
      </span>
      <input
        aria-label={`${accessibleName}, manual copy`}
        className="input mono"
        onFocus={selectAll}
        readOnly
        ref={field}
        value={text}
      />
    </span>
  );
}

export function CopyButton({
  accessibleName,
  className,
  label = "Copy link",
  ref,
  text,
}: {
  accessibleName: string;
  className?: string;
  label?: string;
  ref?: Ref<HTMLButtonElement>;
  text: string;
}) {
  const { copied, copy, denied } = useCopy(text);
  return (
    <>
      <button
        aria-label={accessibleName}
        className={cx("btn press", className)}
        onClick={copy}
        ref={ref}
        type="button"
      >
        <CopyFace copied={copied} label={label} />
      </button>
      <CopyStatus copied={copied} />
      {denied ? (
        <ManualCopy accessibleName={accessibleName} key={text} text={text} />
      ) : null}
    </>
  );
}
