"use client";

import { useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/ui/icons.tsx";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuPortal,
  MenuPositioner,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu.tsx";
import { TOUCHES, type Touch, trackedUrl } from "@/lib/funnel.ts";
import { api } from "../../../convex/_generated/api.js";
import { CopyFace, CopyStatus, ManualCopy, useCopy } from "./copy.tsx";
import { DemoRequest } from "./demo-request.tsx";
import type { ProspectDoc } from "./types.ts";

type Mark = "idle" | "pending" | "failed" | "done";

function isTouch(value: unknown): value is Touch {
  return TOUCHES.some((touch) => touch.value === value);
}

// One split control: Copy link on the face, touch choice and Mark sent behind the chevron.
// Copying never records a send.
export function OutreachSplit({
  onTouch,
  prospect,
  token,
  touch,
}: {
  onTouch: (slug: string, touch: Touch) => void;
  prospect: ProspectDoc;
  token: string;
  touch: Touch;
}) {
  const markSent = useMutation(api.outreach.markSent);
  const [mark, setMark] = useState<Mark>("idle");
  const { _id: id, firmName, firmSlug } = prospect;
  const url = trackedUrl(firmSlug, touch);
  const copyName = `Copy tracked link for ${firmName}, ${touch}`;
  const { copied, copy, denied } = useCopy(url);
  const draft = prospect.outreachStatus === "draft";

  const handleTouch = useCallback(
    (value: unknown) => {
      if (isTouch(value)) {
        onTouch(firmSlug, value);
      }
    },
    [firmSlug, onTouch]
  );
  const handleMark = useCallback(async () => {
    if (mark === "pending") {
      return;
    }
    setMark("pending");
    try {
      await markSent({ authToken: token, id });
      setMark("done");
    } catch {
      setMark("failed");
    }
  }, [id, mark, markSent, token]);

  useEffect(() => {
    if (mark !== "done") {
      return;
    }
    const timer = window.setTimeout(() => setMark("idle"), 2500);
    return () => window.clearTimeout(timer);
  }, [mark]);

  if (!prospect.prototypeLive) {
    return (
      <div className="split-cell">
        <DemoRequest prospect={prospect} token={token} />
      </div>
    );
  }

  return (
    <div className="split-cell">
      <div className="split">
        <button
          aria-label={copyName}
          className="split-main press"
          onClick={copy}
          type="button"
        >
          <CopyFace copied={copied} label="Copy link" />
        </button>
        <Menu>
          <MenuTrigger
            aria-label={`Choose touch${draft ? " or mark sent" : ""} for ${firmName}, now ${touch}`}
            className="split-touch press"
          >
            <span className="mono">{touch}</span>
            <Icon name="down" size={14} />
          </MenuTrigger>
          <MenuPortal>
            <MenuPositioner align="end" className="z-50" sideOffset={6}>
              <MenuPopup className="menu">
                <MenuRadioGroup onValueChange={handleTouch} value={touch}>
                  {TOUCHES.map((option) => (
                    <MenuRadioItem
                      className="menu-item"
                      closeOnClick
                      key={option.value}
                      value={option.value}
                    >
                      <span className="touch-code">{option.value}</span>
                      {option.label}
                      <MenuRadioItemIndicator className="ml-auto flex text-primary">
                        <Icon name="check" size={15} />
                      </MenuRadioItemIndicator>
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
                {draft ? (
                  <>
                    <MenuSeparator className="menu-sep" />
                    <MenuItem className="menu-item" onClick={handleMark}>
                      <Icon name="sent" size={15} />
                      Mark sent
                    </MenuItem>
                  </>
                ) : null}
              </MenuPopup>
            </MenuPositioner>
          </MenuPortal>
        </Menu>
      </div>
      <CopyStatus copied={copied} />
      <span aria-live="polite" className="split-note">
        {mark === "pending" ? "Marking sent…" : null}
        {mark === "done" && !draft ? (
          <span className="text-booked">Marked sent</span>
        ) : null}
      </span>
      {mark === "failed" ? (
        <span className="split-note text-danger" role="alert">
          Couldn’t mark sent.{" "}
          <button className="link" onClick={handleMark} type="button">
            Retry
          </button>
        </span>
      ) : null}
      {denied ? (
        <ManualCopy accessibleName={copyName} key={url} text={url} />
      ) : null}
    </div>
  );
}
