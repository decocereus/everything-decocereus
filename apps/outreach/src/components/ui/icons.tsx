import type { SVGProps } from "react";

// 24-unit icons with 1.75 round strokes. Decorative: names come from the control.
const PATHS = {
  activity: "M2 12h5l3-8 4 16 3-8h5",
  booked:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M9 15l2 2 4-4",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4",
  cancelled: "M6 6l12 12M18 6 6 18",
  check: "M4 12l5 5L20 6",
  clicked: "M9 9l12 5-5 2-2 5ZM4 4l2 2M3 10h2m5-7v2m5 0-1 1M5 15l1-1",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  down: "M6 9l6 6 6-6",
  draft: "M4 16 16 4l4 4L8 20H4ZM14 6l4 4",
  engaged: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-11-4 6 4-6 4Z",
  external: "M7 17 18 6M8 6h10v10",
  eyeOff:
    "M3 3l18 18M10.6 5.1Q11.3 5 12 5q7 0 10 7-1 2.2-2.6 3.8M6.6 6.6Q3.6 8.4 2 12q3 7 10 7 2.6 0 4.6-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  leads: "M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6Z",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 15v2",
  mail: "M3 6h18v12H3ZM3 7l9 6 9-6",
  next: "M9 6l6 6-6 6",
  pipeline: "M3 4h18v16H3z M9 4v16M15 4v16M3 10h6m0 4h6",
  plus: "M12 4v16M4 12h16",
  prev: "M15 6l-6 6 6 6",
  rescheduled:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M9 15h6m-2-2 2 2-2 2",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  sent: "M21 3 3 10l7.6 3.3L14 21ZM10.6 13.3 21 3",
  setup:
    "M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
  up: "M6 15l6-6 6 6",
  video: "M3 5h12v14H3ZM15 10l6-4v12l-6-4",
  viewed: "M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 16,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.75}
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

// The Decocereus mark: a double-stroke lowercase d in white on cobalt, with the orange dot.
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="flex-none"
      height={size}
      viewBox="0 0 64 64"
      width={size}
    >
      <rect fill="#2563eb" height="64" rx="15" width="64" />
      <g fill="none" stroke="#fff" transform="translate(7 10) scale(1.25)">
        <path d="M32 1v21a13 13 0 1 1-13-13h6" strokeWidth="5.7" />
        <path d="M25 15v7a6 6 0 1 1-6-6h1" strokeWidth="4.2" />
        <circle cx="24.5" cy="4" fill="#ff995e" r="3" stroke="none" />
      </g>
    </svg>
  );
}
