const PATHS = {
  GitHub:
    "M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49l-.01-1.92c-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .08 1.53 1.06 1.53 1.06.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.64-1.36-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.92a9.4 9.4 0 0 1 2.5.35c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.56 5.06.36.32.68.94.68 1.89l-.01 2.8c0 .27.18.59.69.49A10.24 10.24 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z",
  LinkedIn:
    "M5.34 7.5H1.67V22h3.67V7.5ZM3.5 2A2.15 2.15 0 1 0 3.5 6.3 2.15 2.15 0 0 0 3.5 2ZM22.33 13.68c0-4.37-2.33-6.4-5.45-6.4a4.72 4.72 0 0 0-4.28 2.35V7.5H8.93V22h3.67v-7.18c0-1.9.36-3.74 2.72-3.74 2.33 0 2.36 2.18 2.36 3.86V22h3.67l.98-8.32Z",
  X: "M18.9 2h3.68l-8.04 9.19L24 22h-7.41l-5.8-7.58L4.16 22H.48l8.59-9.82L0 2h7.59l5.24 6.93L18.9 2Zm-1.29 18.1h2.04L6.48 3.8H4.29L17.61 20.1Z",
} as const;

export function SocialIcon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      viewBox="0 0 20 20"
    >
      <path d="M4 16 16 4M4 4h12v12" />
    </svg>
  );
}

export function Mark() {
  return (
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
  );
}
