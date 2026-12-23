import { createWork, type Scene, type Sheet } from "./cafe-work.ts";
import model from "./model.json" with { type: "json" };

type Point = readonly [x: number, y: number, z: number];
const [alongX, alongY, alongZ] = model.axes;
const project = ([x, y, z]: Point) =>
  [0, 1].map((i) => x * alongX[i] + y * alongY[i] + z * alongZ[i]) as [
    number,
    number,
  ];

function required<T extends Element>(root: ParentNode, selector: string) {
  const node = root.querySelector<T>(selector);
  if (!node) {
    throw new Error(`Missing café element ${selector}`);
  }
  return node;
}
function place(node: Element, point: Point) {
  const [x, y] = project(point);
  node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
}
function show(node: SVGElement, visible: boolean) {
  const display = visible ? "" : "none";
  if (node.style.display !== display) {
    node.style.display = display;
  }
}
function write(node: Element, value: number) {
  const text = String(value);
  if (node.textContent !== text) {
    node.textContent = text;
  }
}

// The moods in gestures.css are keyed by data-stage.
const MOOD: Record<Scene, string> = { busy: "0", calm: "8", install: "4" };
const SMILE = "M-22-13Q0-4 22-13";
const FROWN = "M-14-9Q0-17 14-9";

function createPainter(stage: HTMLElement, room: SVGSVGElement) {
  const part = (name: string) =>
    required<SVGElement>(room, `[data-part="${name}"]`);
  const parts = (name: string) =>
    Array.from(room.querySelectorAll<SVGElement>(`[data-part="${name}"]`));
  const sheets = parts("sheet").map((node) => ({
    node,
    raw: required<SVGElement>(node, '[data-part="raw"]'),
    ticked: required<SVGElement>(node, '[data-part="ticked"]'),
  }));
  const stacked = parts("stacked");
  const machine = [part("machine"), part("back-legs")];
  const press = part("press");
  const slats = part("slats");
  const mouth = part("mouth");
  const lane = part("lane");
  const tray = part("tray");
  const beltCat = part("belt-cat");
  const floorCat = part("floor-cat");
  const waiting = part("waiting");
  const finished = part("finished");

  function paintSheets(items: Sheet[]) {
    const used = new Map(items.map((sheet) => [sheet.id, sheet]));
    for (const [id, { node, raw, ticked }] of sheets.entries()) {
      const sheet = used.get(id);
      show(node, sheet !== undefined);
      if (sheet) {
        place(node, [sheet.x, model.lane, sheet.z]);
        show(raw, !sheet.ticked);
        show(ticked, sheet.ticked);
      }
    }
  }
  return ({ work }: ReturnType<typeof createWork>) => {
    paintSheets(work.sheets);
    for (const [i, node] of stacked.entries()) {
      show(node, i < work.pile);
    }
    const height = work.lift + Math.sin(work.shake * 20) * work.shake * 3;
    const inView = work.lift < model.lift - 4;
    for (const node of machine) {
      place(node, [0, 0, height]);
      show(node, inView);
    }
    place(press, [0, 0, height - Math.sin(work.press * Math.PI) * 24]);
    show(press, inView);
    place(slats, [work.beltTravel, 0, 0]);

    const { cat } = work;
    const asking = cat?.mode === "asking";
    stage.classList.toggle("asking", asking);
    stage.classList.toggle("landed", work.lift === 0 && work.shake < 0.2);
    mouth.setAttribute("d", asking ? FROWN : SMILE);
    show(beltCat, cat !== null);
    floorCat.style.opacity = cat ? "0" : "1";
    if (cat) {
      const home = cat.mode === "tray" ? tray : lane;
      if (beltCat.parentNode !== home) {
        home.append(beltCat);
      }
      place(beltCat, [cat.x, cat.y, cat.z]);
    }
    write(waiting, work.pile + work.sheets.filter((s) => !s.ticked).length);
    write(finished, work.finished);
  };
}

/** Which stretch of the counter fills the frame. Tall frames look closer, so the machine stays large on phones. */
export function frameRoom(width: number, height: number, near: boolean) {
  const [left, top, roomWidth, roomHeight] = model.view;
  const tall = width < height * 1.25;
  if (!(tall || near)) {
    // The whole model, sitting near the bottom of the frame.
    const scale = Math.min(
      width / roomWidth,
      (height + Math.min(26, height * 0.05)) / roomHeight
    );
    const spare = Math.max(0, height - roomHeight * scale) / 2;
    return { scale, x: (width - roomWidth * scale) / 2, y: spare };
  }
  const close = near ? [372, 846] : [250, 900];
  const [from, to] = tall ? close : [40, 1560];
  const middle = tall ? (from + to) / 2 : 720;
  const span = project([to, 60, 170])[0] - project([from, 60, 170])[0];
  const [, highest] = project([middle, 0, tall ? 600 : 520]);
  const [, lowest] = project([middle, 206, tall ? -40 : 40]);
  const room = lowest - highest;
  const scale = tall
    ? Math.min(width / span, (height / room) * 1.15)
    : Math.max(width / span, height / room);
  const [centerX] = project([middle, 60, 170]);
  // Wide frames keep the labels above the crew in view.
  const raise = tall ? 0 : Math.max(0, 34 - (height / scale - room) * 0.1);
  const centerY = (highest + lowest) / 2 - raise;
  return {
    scale,
    x: width / 2 - (centerX - left) * scale,
    y: height / 2 - (centerY - top) * scale,
  };
}

const CUES: readonly (readonly [seconds: number, scene: Scene])[] = [
  [0.7, "install"],
  [5.2, "calm"],
];

/** Plays the counter by itself. React renders the drawing once and never again. */
export function attachCafe(stage: HTMLElement) {
  const pan = required<HTMLElement>(stage, ".pan");
  const room = required<SVGSVGElement>(pan, ".room");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const counter = createWork();
  const paint = createPainter(stage, room);
  let near = false;
  let clock = 0;
  let cue = 0;
  let last = 0;
  let request = 0;
  let onscreen = true;

  function frame() {
    const { scale, x, y } = frameRoom(pan.clientWidth, pan.clientHeight, near);
    room.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`;
  }
  function enter(scene: Scene) {
    counter.work.scene = scene;
    stage.dataset.stage = MOOD[scene];
    if (scene !== "busy") {
      near = true;
      frame();
    }
  }
  /** The finished picture: work done, cat in the tray. */
  function settle() {
    cue = CUES.length;
    enter("calm");
    for (let i = 0; i < 1700 && counter.work.cat?.mode !== "tray"; i += 1) {
      counter.step(1 / 60, true);
    }
    for (let i = 0; i < 60; i += 1) {
      counter.step(1 / 60, true);
    }
    paint(counter);
  }
  function tick(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    clock += dt;
    while (cue < CUES.length && clock >= CUES[cue][0]) {
      enter(CUES[cue][1]);
      cue += 1;
    }
    counter.step(dt / 2);
    counter.step(dt / 2);
    paint(counter);
    request = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(request);
    last = 0;
    const playing = onscreen && !document.hidden && !reduced.matches;
    stage.classList.toggle("off", !playing);
    if (reduced.matches) {
      settle();
    } else if (playing) {
      request = requestAnimationFrame(tick);
    }
  }

  enter("busy");
  for (let i = 0; i < 240; i += 1) {
    counter.step(1 / 60);
  }
  paint(counter);
  frame();
  // Force the first frame to apply before camera moves start to animate.
  room.getBoundingClientRect();
  stage.classList.add("ready");
  const size = new ResizeObserver(frame);
  size.observe(pan);
  const view = new IntersectionObserver((entries) => {
    onscreen = entries.at(-1)?.isIntersecting ?? true;
    run();
  });
  view.observe(stage);
  document.addEventListener("visibilitychange", run);
  reduced.addEventListener("change", run);
  return () => {
    cancelAnimationFrame(request);
    size.disconnect();
    view.disconnect();
    document.removeEventListener("visibilitychange", run);
    reduced.removeEventListener("change", run);
  };
}
