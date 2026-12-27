"use client";

import {
  type AnimationEvent,
  type MouseEvent,
  type SubmitEvent,
  useCallback,
  useState,
} from "react";
import { Icon } from "@/components/ui/icons.tsx";

type Status =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "rejected" }
  | { kind: "failed"; message: string };

const REJECTED = "Incorrect password. Try again.";
const OFFLINE = "Couldn’t reach the server. Check your connection.";

function endShake(event: AnimationEvent<HTMLDivElement>) {
  event.currentTarget.classList.remove("shake");
}

function shake(box: HTMLElement | null) {
  if (!box) {
    return;
  }
  box.classList.remove("shake");
  // Reading layout restarts the one-shot animation on a repeat rejection.
  box.getBoundingClientRect();
  box.classList.add("shake");
}

// Pointer presses on the reveal button leave focus, and the caret, in the field.
function keepFocus(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

export function LoginForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [visible, setVisible] = useState(false);
  const pending = status.kind === "pending";

  // Swapping the input type can reset the selection; put the caret back where it was.
  const toggle = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    const input = event.currentTarget.form?.elements.namedItem("password");
    if (input instanceof HTMLInputElement) {
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? start;
      window.requestAnimationFrame(() => input.setSelectionRange(start, end));
    }
    setVisible((current) => !current);
  }, []);

  const submit = useCallback(
    async (form: HTMLFormElement | null) => {
      const input = form?.elements.namedItem("password");
      if (!(input instanceof HTMLInputElement) || pending) {
        return;
      }
      if (input.value === "") {
        input.focus();
        return;
      }
      setStatus({ kind: "pending" });
      let response: Response;
      try {
        response = await fetch("/api/auth/login", {
          body: JSON.stringify({ password: input.value }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
      } catch {
        setStatus({ kind: "failed", message: OFFLINE });
        return;
      }
      if (response.ok) {
        window.location.replace(
          new URLSearchParams(window.location.search).get("next") === "seo"
            ? "/seo"
            : "/"
        );
        return;
      }
      if (response.status === 401) {
        setStatus({ kind: "rejected" });
        shake(input.parentElement);
        input.focus();
        input.select();
        return;
      }
      const body: { error?: string } | null = await response
        .json()
        .catch(() => null);
      setStatus({
        kind: "failed",
        message: body?.error ?? "Something went wrong on the server.",
      });
    },
    [pending]
  );

  const handleSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      submit(event.currentTarget);
    },
    [submit]
  );
  const retry = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => submit(event.currentTarget.form),
    [submit]
  );

  const handleChange = useCallback(() => {
    setStatus((current) =>
      current.kind === "rejected" ? { kind: "idle" } : current
    );
  }, []);

  return (
    <form className="login-form" noValidate onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="password">
        Password
      </label>
      <div className="password" onAnimationEnd={endShake}>
        <input
          aria-describedby="password-status"
          aria-invalid={status.kind === "rejected" || undefined}
          autoComplete="current-password"
          // react-doctor-disable-next-line react-doctor/no-autofocus -- the gate has one field; DESIGN.md asks for autofocus
          autoFocus
          className="input"
          id="password"
          name="password"
          onChange={handleChange}
          spellCheck={false}
          type={visible ? "text" : "password"}
        />
        <button
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="btn-icon reveal"
          onClick={toggle}
          onMouseDown={keepFocus}
          title={visible ? "Hide password" : "Show password"}
          type="button"
        >
          <Icon name={visible ? "eyeOff" : "viewed"} size={18} />
        </button>
      </div>
      <div aria-live="polite" className="login-status" id="password-status">
        {status.kind === "rejected" ? (
          <span className="text-danger">{REJECTED}</span>
        ) : null}
        {status.kind === "failed" ? (
          <span className="text-danger">
            {status.message}{" "}
            <button className="link" onClick={retry} type="button">
              Retry
            </button>
          </span>
        ) : null}
      </div>
      <button
        aria-busy={pending || undefined}
        aria-disabled={pending || undefined}
        className="btn btn-primary press login-submit"
        type="submit"
      >
        <span className="login-submit-face">
          <span data-hidden={pending || undefined}>
            <Icon name="lock" size={16} />
            Unlock
          </span>
          <span data-hidden={pending ? undefined : true}>Unlocking…</span>
        </span>
      </button>
    </form>
  );
}
