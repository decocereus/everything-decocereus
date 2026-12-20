"use client";

import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import {
  type ChangeEvent,
  type SubmitEvent,
  useCallback,
  useId,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Icon } from "@/components/ui/icons.tsx";
import { SLUG_PATTERN, slugify } from "@/lib/funnel.ts";
import { api } from "../../../convex/_generated/api.js";
import { DiscardGuard, useUnloadGuard } from "./discard.tsx";
import type { Searchable } from "./model.ts";

const DUPLICATE = "A prospect already uses this slug.";

// Just the name and page slug. Research and drafting are for agents and the dossier.
interface Draft {
  firmName: string;
  slug: string;
  // Once typed by hand, the slug stops following the name.
  slugEdited: boolean;
}

const EMPTY: Draft = {
  firmName: "",
  slug: "",
  slugEdited: false,
};

function isDirty(draft: Draft) {
  return Boolean(draft.firmName || draft.slug);
}

function slugError(slug: string, existing: readonly string[] | undefined) {
  if (!slug) {
    return "Enter a slug.";
  }
  if (!SLUG_PATTERN.test(slug)) {
    return "Use lowercase letters, numbers and hyphens, up to 80 characters.";
  }
  if (existing?.includes(slug)) {
    return DUPLICATE;
  }
}

function serverError(error: unknown) {
  const code = error instanceof ConvexError ? error.data : null;
  if (code === "DUPLICATE_SLUG") {
    return { slug: DUPLICATE };
  }
  if (code === "INVALID_SLUG") {
    return { slug: "Use lowercase letters, numbers and hyphens." };
  }
  if (code === "INVALID_NAME") {
    return { name: "Enter the firm’s name." };
  }
  return {
    form: "Couldn’t add the prospect. Your entries are kept; try again.",
  };
}

export function AddProspectDialog({
  existingSlugs,
  onCreated,
  onOpenChange,
  open,
  token,
}: {
  existingSlugs: string[] | undefined;
  onCreated: (prospect: Searchable) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  token: string;
}) {
  const create = useMutation(api.outreach.createProspect);
  const nameRef = useRef<HTMLInputElement>(null);
  const created = useRef(false);
  const id = useId();
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<{
    form?: string;
    name?: string;
    slug?: string;
  }>({});
  // The pending request's id: only that request may clear it.
  const [pendingId, setPendingId] = useState<number | null>(null);
  const pending = pendingId !== null;
  const attempt = useRef(0);
  const [confirming, setConfirming] = useState(false);
  const dirty = isDirty(draft);
  useUnloadGuard(open && dirty);

  const close = useCallback(() => {
    setConfirming(false);
    onOpenChange(false);
  }, [onOpenChange]);
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        onOpenChange(true);
      } else if (dirty && !created.current) {
        setConfirming(true);
      } else {
        close();
      }
    },
    [close, dirty, onOpenChange]
  );
  const keepEditing = useCallback(() => setConfirming(false), []);
  // After a create the console focuses the new row instead of the trigger.
  const finalFocus = useCallback(() => !created.current, []);
  const handleSettled = useCallback((next: boolean) => {
    if (!next) {
      created.current = false;
      setDraft(EMPTY);
      setErrors({});
    }
  }, []);

  const handleName = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const firmName = event.target.value;
    setDraft((current) => ({
      ...current,
      firmName,
      slug: current.slugEdited ? current.slug : slugify(firmName),
    }));
    setErrors((current) => ({ ...current, form: undefined, name: undefined }));
  }, []);
  const handleSlug = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const slug = event.target.value.trim().toLowerCase();
    setDraft((current) => ({ ...current, slug, slugEdited: true }));
    setErrors((current) => ({ ...current, form: undefined, slug: undefined }));
  }, []);

  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending) {
        return;
      }
      const firmName = draft.firmName.trim();
      const next = {
        name: firmName ? undefined : "Enter the firm’s name.",
        slug: slugError(draft.slug, existingSlugs),
      };
      if (next.name || next.slug) {
        setErrors(next);
        return;
      }
      attempt.current += 1;
      const mine = attempt.current;
      setPendingId(mine);
      setErrors({});
      try {
        await create({
          authToken: token,
          channel: "email",
          email: "",
          firmName,
          firmSlug: draft.slug,
          notes: "",
          outreachStatus: "lead",
          owner: "",
        });
        created.current = true;
        close();
        onCreated({ email: "", firmName, firmSlug: draft.slug, owner: "" });
      } catch (error) {
        setErrors(serverError(error));
      } finally {
        setPendingId((current) => (current === mine ? null : current));
      }
    },
    [close, create, draft, existingSlugs, onCreated, pending, token]
  );

  const liveSlugError =
    draft.slug && existingSlugs?.includes(draft.slug) ? DUPLICATE : undefined;
  const slugMessage = errors.slug ?? liveSlugError;

  return (
    <Dialog
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleSettled}
      open={open}
    >
      <DialogPortal>
        <DialogBackdrop className="scrim" />
        <DialogPopup
          className="dialog"
          finalFocus={finalFocus}
          initialFocus={nameRef}
        >
          <form className="dialog-form" noValidate onSubmit={handleSubmit}>
            <header className="dialog-head">
              <DialogTitle className="dialog-title">Add prospect</DialogTitle>
              <DialogClose aria-label="Close" className="btn-icon press">
                <Icon name="cancelled" size={18} />
              </DialogClose>
            </header>
            <div className="dialog-body">
              <div className="fields">
                <div className="field full">
                  <label htmlFor={`${id}-name`}>Firm name</label>
                  <input
                    aria-describedby={
                      errors.name ? `${id}-name-error` : undefined
                    }
                    aria-invalid={errors.name ? true : undefined}
                    autoComplete="off"
                    className="input"
                    id={`${id}-name`}
                    onChange={handleName}
                    ref={nameRef}
                    value={draft.firmName}
                  />
                  {errors.name ? (
                    <span className="field-error" id={`${id}-name-error`}>
                      {errors.name}
                    </span>
                  ) : null}
                </div>
                <div className="field full">
                  <label htmlFor={`${id}-slug`}>Prototype slug</label>
                  <input
                    aria-describedby={`${id}-slug-help`}
                    aria-invalid={slugMessage ? true : undefined}
                    autoCapitalize="off"
                    autoComplete="off"
                    className="input mono"
                    id={`${id}-slug`}
                    onChange={handleSlug}
                    spellCheck={false}
                    value={draft.slug}
                  />
                  <span className="meta text-muted" id={`${id}-slug-help`}>
                    {slugMessage ? (
                      <span className="field-error">{slugMessage} </span>
                    ) : null}
                    agents.decocereus.com/{draft.slug || "your-slug"}. Saving
                    doesn’t publish a page.
                  </span>
                </div>
              </div>
              <p className="meta mt-4 text-secondary">
                It joins Leads as a new lead. Add research and the email draft
                from its dossier, or let an agent fill them in.
              </p>
              {errors.form ? (
                <p className="field-error mt-3" role="alert">
                  {errors.form}
                </p>
              ) : null}
            </div>
            <footer className="dialog-foot">
              <DialogClose className="btn-quiet press" type="button">
                Cancel
              </DialogClose>
              <button
                aria-busy={pending || undefined}
                className="btn btn-primary press"
                type="submit"
              >
                {pending ? "Adding…" : "Add prospect"}
              </button>
            </footer>
          </form>
          <DiscardGuard
            onDiscard={close}
            onKeep={keepEditing}
            open={confirming}
          />
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
