"use client";

import { useCallback, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
} from "@/components/ui/dialog.tsx";

// Asked before unsaved edits are thrown away, whether by Escape, the backdrop or Close.
export function DiscardGuard({
  onDiscard,
  onKeep,
  open,
}: {
  onDiscard: () => void;
  onKeep: () => void;
  open: boolean;
}) {
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        onKeep();
      }
    },
    [onKeep]
  );
  return (
    <AlertDialog onOpenChange={handleOpenChange} open={open}>
      <AlertDialogPortal>
        <AlertDialogBackdrop className="scrim scrim-top" />
        <AlertDialogPopup className="dialog alert">
          <AlertDialogTitle className="dialog-title">
            Discard unsaved changes?
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-secondary">
            Your edits haven’t been saved. Discarding them can’t be undone.
          </AlertDialogDescription>
          <div className="alert-actions">
            <AlertDialogClose className="btn press">
              Keep editing
            </AlertDialogClose>
            <button
              className="btn btn-danger press"
              onClick={onDiscard}
              type="button"
            >
              Discard changes
            </button>
          </div>
        </AlertDialogPopup>
      </AlertDialogPortal>
    </AlertDialog>
  );
}

// A dirty draft also survives an accidental reload or tab close.
export function useUnloadGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) {
      return;
    }
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}
