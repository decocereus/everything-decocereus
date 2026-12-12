/** Version A pins the illustration for 2.55 viewport heights. Scrolling always stays native. */
const SCROLL_DISTANCE = 2.55;
const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

function ease(from: number, to: number, t: number) {
  const x = clamp((t - from) / (to - from), 0, 1);
  return x * x * (3 - 2 * x);
}

export function storyLength(height: number) {
  return Math.round(SCROLL_DISTANCE * clamp(height, 520, 1150));
}

export function createTimeline(weights: number[]) {
  const total = weights.reduce((sum, w) => sum + w, 0);
  const stops = [0];
  let position = 0;
  for (const weight of weights) {
    position += weight / total;
    stops.push(position);
  }
  return (progress: number, still: boolean) => {
    const t = clamp(progress, 0, 1);
    let chapter = 0;
    while (chapter < weights.length - 1 && t >= stops[chapter + 1]) {
      chapter += 1;
    }
    const local = (t - stops[chapter]) / (stops[chapter + 1] - stops[chapter]);
    // The unmatched refund is resolved partway through Maya's walkthrough.
    const cleared = chapter > 6 || (chapter === 6 && local > 0.52);
    const focus = still
      ? 0
      : ease(0.034, stops[2] + 0.026, t) *
        (1 - ease(stops[7] - 0.071, stops[7] + 0.022, t));
    const close = still
      ? 0
      : ease(stops[3], stops[4] + 0.017, t) * (1 - ease(stops[6], stops[7], t));
    const evening = still
      ? Number(chapter === 8)
      : ease(stops[6], stops[8] + 0.03, t);
    const owner = still ? 0 : 1 - ease(0.033, stops[1] + 0.042, t);
    const neighbors = still ? 0 : ease(stops[7] - 0.018, stops[8] + 0.018, t);
    return { chapter, cleared, close, evening, focus, neighbors, owner };
  };
}

export function sceneSize(
  w: number,
  h: number,
  minText: number,
  mobile: boolean,
  compact: boolean
) {
  const ideal = mobile ? clamp(h * 0.33, 202, 302) : clamp(h * 0.3, 170, 330);
  const available = ((h - Math.max(ideal, minText + 32)) * 1600) / 658;
  let width = clamp(available, Math.min(w, 860), Math.min(w, 1740));
  if (mobile) {
    width = clamp(available, w * 1.53, w * 2.39);
  }
  if (compact) {
    width = Math.min(w * 0.6, (h * 1600) / 658);
  }
  const intro = Math.ceil(
    Math.max(
      minText + 22,
      Math.min(h - (width * 658) / 1600, mobile ? 373 : 370)
    )
  );
  return { intro, width };
}

type Timeline = ReturnType<typeof createTimeline>;

export function camera(
  pose: ReturnType<Timeline>,
  mobile: boolean,
  scrollLeft: number,
  home: number,
  limit: number
) {
  if (!mobile) {
    const scale = 1 + pose.focus * 0.395 + pose.close * 0.055;
    return `translateX(${(11.4 * pose.focus + 0.6 * pose.close).toFixed(3)}%) scale(${scale.toFixed(4)})`;
  }
  // Keep the camera inside the lens. Swiping to either edge cancels its horizontal offset.
  const travel = home * pose.owner - (limit - home) * 0.95 * pose.neighbors;
  const left = scrollLeft / Math.max(1, home);
  const right = (limit - scrollLeft) / Math.max(1, limit - home);
  const x = travel * clamp(Math.min(left, right), 0, 1);
  return `translateX(${x.toFixed(2)}px) scale(${(1 + pose.focus * 0.145 + pose.close * 0.04).toFixed(4)})`;
}
