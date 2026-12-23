/** The machine at its whiteboard, for screens with nothing else on them. */
export function Figure() {
  return (
    // biome-ignore lint/performance/noImgElement: a small static SVG, nothing for next/image to do
    <img
      alt=""
      className="figure"
      height={353}
      src="/whiteboard.svg"
      width={468}
    />
  );
}
