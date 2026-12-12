import { camera, createTimeline, sceneSize, storyLength } from "./timeline.ts";

function changeCaption(
  lines: HTMLElement[],
  old: number,
  chapter: number,
  fast: boolean,
  still: boolean
) {
  if (old === chapter) {
    return;
  }
  for (const [i, line] of lines.entries()) {
    line.setAttribute("aria-hidden", String(i !== chapter));
  }
  if (old < 0) {
    return;
  }
  for (const animation of lines[old].getAnimations()) {
    animation.cancel();
  }
  if (fast || still) {
    return;
  }
  const shift = Math.sign(chapter - old) * 7;
  lines[chapter].animate(
    [
      { opacity: 0.35, transform: `translateY(${shift}px)` },
      { opacity: 1, transform: "none" },
    ],
    { duration: 175, easing: "cubic-bezier(.2,.8,.25,1)" }
  );
}

function required<T extends Element>(root: ParentNode, selector: string) {
  const node = root.querySelector<T>(selector);
  if (!node) {
    throw new Error(`Missing café element ${selector}`);
  }
  return node;
}

/** Only the camera and current beat change on scroll. Keep the vector art out of React's render loop. */
export function attachCafe(
  runway: HTMLElement,
  onPerson: (id: string) => void
) {
  const stage = required<HTMLElement>(runway, ".stage");
  const pan = required<HTMLElement>(stage, ".pan");
  const room = required<SVGSVGElement>(pan, ".room");
  const sun = required<SVGElement>(room, ".daylight");
  const sky = required<SVGElement>(room, ".sunset");
  const header = required<HTMLElement>(document, "header");
  const pause = required<HTMLButtonElement>(document, "#motion");
  const lines = Array.from(
    stage.querySelectorAll<HTMLElement>("[data-weight]")
  );
  const timeline = createTimeline(
    lines.map((line) => Number(line.dataset.weight))
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width:820px)");
  const compact = matchMedia(
    "(min-width:555px) and (max-height:650px) and (min-aspect-ratio:3/2)"
  );
  let index = -1,
    run = 1,
    startY = 0,
    frame = 0,
    previousTime = 0,
    previousY = 0,
    measuredWidth = 0,
    measuredHeight = 0,
    home = 0,
    maxPan = 0;
  let paused = false,
    active = true,
    disposed = false;

  function paint(now: number, immediate = false) {
    const y = window.scrollY;
    const { scrollLeft } = pan;
    const still = reduced.matches || paused;
    const pose = timeline((y - startY) / run, still);
    const speed = Math.abs(y - previousY) / Math.max(10, now - previousTime);
    previousTime = now;
    previousY = y;
    if (pose.chapter !== index) {
      const fast =
        immediate || speed > 2.2 || Math.abs(pose.chapter - index) > 1;
      stage.classList.toggle("fast", fast);
      stage.dataset.stage = String(pose.chapter);
      changeCaption(lines, index, pose.chapter, fast, still);
      index = pose.chapter;
    }
    if (stage.dataset.cleared !== String(pose.cleared)) {
      stage.dataset.cleared = String(pose.cleared);
    }
    room.style.transform = camera(
      pose,
      small.matches && !compact.matches,
      scrollLeft,
      home,
      maxPan
    );
    sun.style.transform = `translate(${-5 + 46 * pose.evening}px,${68 * pose.evening}px)`;
    sky.style.opacity = String(pose.evening * 0.22);
  }

  function onScroll() {
    if (frame || !active) {
      return;
    }
    frame = requestAnimationFrame((now) => {
      frame = 0;
      paint(now);
    });
  }

  function measure(force = false) {
    if (disposed) {
      return;
    }
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const moved = width !== measuredWidth;
    // Ignore address-bar resizing during a phone swipe.
    if (
      !(force || moved) &&
      small.matches &&
      Math.abs(measuredHeight - height) < 145
    ) {
      return;
    }
    measuredWidth = width;
    measuredHeight = height;
    const bar = header.offsetHeight;
    const available = height - bar;
    const mobile = small.matches && !compact.matches;
    const tallest = Math.max(...lines.map((el) => el.offsetHeight));
    const size = sceneSize(width, available, tallest, mobile, compact.matches);
    stage.style.setProperty("--sceneW", `${size.width}px`);
    stage.style.setProperty("--intro", `${size.intro}px`);
    stage.style.setProperty("--short-row", `${Math.max(213, available)}px`);
    const stageHeight = stage.offsetHeight;
    const excess = Math.max(0, stageHeight - available);
    stage.style.top = `${bar - excess}px`;
    run = storyLength(height);
    runway.style.height = `${stageHeight + run}px`;
    startY = window.scrollY + runway.getBoundingClientRect().top - bar + excess;
    maxPan = Math.max(0, pan.scrollWidth - pan.clientWidth);
    home = mobile
      ? Math.round(
          Math.max(
            0,
            Math.min(maxPan, 0.374 * size.width - pan.clientWidth / 2)
          )
        )
      : 0;
    if (moved) {
      pan.scrollLeft = home;
    }
    paint(performance.now(), true);
  }

  function motion() {
    const still = paused || reduced.matches;
    stage.classList.toggle("frozen", still);
    stage.classList.toggle("off", !active || document.hidden);
    document.body.classList.toggle("paused", still || document.hidden);
    pause.hidden = reduced.matches;
    pause.setAttribute("aria-pressed", String(paused));
    pause.textContent = paused ? "Resume motion" : "Reduce motion";
    paint(performance.now(), true);
  }
  function toggle() {
    paused = !paused;
    motion();
  }
  function pick(event: MouseEvent) {
    const node = event.target;
    if (
      !(node instanceof Element) ||
      node.closest(".onsite,.proposal,.deploy,.building,.walkthrough,.call")
    ) {
      return;
    }
    const id = node.closest("[data-person]")?.getAttribute("data-person");
    if (id) {
      onPerson(id);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    motion();
  });
  observer.observe(stage);
  const resize = () => measure();
  const restore = () => measure(true);
  document.addEventListener("scroll", onScroll, { passive: true });
  pan.addEventListener("scroll", onScroll, { passive: true });
  pan.addEventListener("click", pick);
  pause.addEventListener("click", toggle);
  window.addEventListener("resize", resize);
  window.addEventListener("pageshow", restore);
  document.addEventListener("visibilitychange", motion);
  reduced.addEventListener("change", motion);
  measure(true);
  motion();
  document.fonts.ready.then(restore);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("scroll", onScroll);
    pan.removeEventListener("scroll", onScroll);
    pan.removeEventListener("click", pick);
    pause.removeEventListener("click", toggle);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pageshow", restore);
    document.removeEventListener("visibilitychange", motion);
    reduced.removeEventListener("change", motion);
    document.body.classList.remove("paused");
  };
}
