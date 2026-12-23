import { SITE } from "@/lib/site.ts";

export function Brand() {
  return (
    <a aria-label={`${SITE.name} home`} className="brand" href="#start">
      <svg aria-hidden="true" fill="none" viewBox="0 0 40 40">
        <path
          d="M32 1v21a13 13 0 1 1-13-13h6"
          stroke="currentColor"
          strokeWidth="5.7"
        />
        <path
          d="M25 15v7a6 6 0 1 1-6-6h1"
          stroke="currentColor"
          strokeWidth="4.2"
        />
        <circle cx="24.5" cy="4" fill="#ff8a48" r="3" />
      </svg>
      {SITE.name}
    </a>
  );
}

export function BookLink({
  button = false,
  dispatch = false,
  href,
  label,
  onClick,
}: {
  button?: boolean;
  dispatch?: boolean;
  href?: string;
  label?: string;
  onClick?: () => void;
}) {
  return (
    <a
      className={button ? "book btn" : "book"}
      href={href ?? (dispatch ? SITE.dispatchBookingUrl : SITE.bookingUrl)}
      onClick={onClick}
      rel="noopener"
      target="_blank"
    >
      {label ?? (dispatch ? "Book a 15-minute call" : "Book a call")}
      <svg
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        viewBox="0 0 20 20"
      >
        <path d="M4 16 16 4M4 4h12v12" />
      </svg>
    </a>
  );
}
