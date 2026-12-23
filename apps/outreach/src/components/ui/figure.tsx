import outbox from "@/assets/outbox.svg";

/** The machine beside its outbox, for screens with nothing else on them. */
export function Figure({ className }: { className: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: a small static SVG, nothing for next/image to do
    <img
      alt=""
      className={className}
      height={outbox.height}
      src={outbox.src}
      width={outbox.width}
    />
  );
}
