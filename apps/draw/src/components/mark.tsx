/** The decocereus mark. The dot stays orange on every background. */
export function Mark() {
  return (
    <svg aria-hidden="true" className="mark" fill="none" viewBox="0 0 40 40">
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
