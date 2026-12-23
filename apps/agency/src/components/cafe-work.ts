import model from "./model.json" with { type: "json" };

/** busy: orders pile up. install: the machine lands and clears the pile. calm: it keeps up, and the cat gets on the belt. */
export type Scene = "busy" | "calm" | "install";

type Lands = "belt" | "pile";
interface Hop {
  fromX: number;
  fromZ: number;
  lands: Lands;
  time: number;
  toX: number;
  toZ: number;
}
export interface Sheet {
  hop: Hop | null;
  id: number;
  pastPile: boolean;
  stamp: number;
  stamped: boolean;
  ticked: boolean;
  x: number;
  z: number;
}
export interface Cat {
  asked: boolean;
  mode: "asking" | "riding" | "tray";
  time: number;
  x: number;
  y: number;
  z: number;
}

const GAP = 72;
const ENTRY = model.orders + 70;
const EXIT = model.done + 40;
const PULL = 260;
const HOP_TIME = 0.36;
const QUESTION_TIME = 2.4;
const NAP = 9;
const REST = 16;
const ramp = (t: number) => t * t * (3 - 2 * t);

/** One counter's worth of work. Pure numbers, so it can be tested and run ahead without a page. */
export function createWork() {
  const free = Array.from({ length: model.sheets }, (_, id) => id);
  const work = {
    beltTravel: 0,
    cat: null as Cat | null,
    finished: 0,
    lift: model.lift,
    pile: 7,
    press: 0,
    scene: "busy" as Scene,
    shake: 0,
    sheets: [] as Sheet[],
  };
  let fall = 0;
  let nextOrder = 0;
  let nextByHand = 0;
  let nextFeed = 0;
  let catWait = 0;

  const fitted = () => work.scene !== "busy" && work.lift < 2;
  const asking = () => work.cat?.mode === "asking";
  const speed = () => {
    if (asking()) {
      return 0;
    }
    return fitted() ? PULL : 120;
  };
  const pileTop = () => model.belt + work.pile * model.thickness;

  function add(x: number, z: number, ticked = false) {
    const id = free.pop();
    if (id === undefined) {
      return null;
    }
    const sheet: Sheet = {
      hop: null,
      id,
      pastPile: false,
      stamp: 0,
      stamped: false,
      ticked,
      x,
      z,
    };
    work.sheets.push(sheet);
    return sheet;
  }
  function hop(sheet: Sheet, toX: number, toZ: number, lands: Lands) {
    sheet.hop = {
      fromX: sheet.x,
      fromZ: sheet.z,
      lands,
      time: 0,
      toX,
      toZ,
    };
  }

  // The machine hangs from two ropes: it falls, bounces once and stays.
  function lower(dt: number) {
    if (work.scene === "busy" || (work.lift === 0 && fall === 0)) {
      return;
    }
    fall = (fall - 2600 * dt) * (1 - 1.2 * dt);
    work.lift += fall * dt;
    if (work.lift < 0) {
      work.lift = 0;
      if (fall < -160) {
        fall *= -0.22;
        work.shake = 1;
      } else {
        fall = 0;
      }
    }
  }

  const firstOnBelt = () =>
    Math.min(
      Number.POSITIVE_INFINITY,
      ...work.sheets.filter((sheet) => !sheet.hop).map((sheet) => sheet.x)
    );
  const catIsDue = () =>
    work.scene === "calm" && fitted() && work.pile < 6 && catWait <= 0;

  function takeOrders(dt: number) {
    if (asking()) {
      return;
    }
    nextOrder -= dt;
    const { cat } = work;
    const catAtEntry = cat?.mode === "riding" && cat.x < ENTRY + 150;
    const waitForCat = !cat && catIsDue();
    const room = fitted() || work.pile < 10;
    if (
      nextOrder > 0 ||
      firstOnBelt() <= ENTRY + 78 ||
      catAtEntry ||
      waitForCat ||
      !room
    ) {
      return;
    }
    add(ENTRY - 24, model.belt);
    if (!fitted()) {
      nextOrder = 1.25;
      return;
    }
    nextOrder = work.pile > 0 ? 1.5 : 0.78;
  }

  // Leo works through the pile by hand, slowly. The machine pulls straight from it.
  function clearPile(dt: number) {
    if (work.pile === 0 || asking()) {
      return;
    }
    if (fitted()) {
      nextFeed -= dt;
      if (nextFeed <= 0) {
        nextFeed = 0.38;
        moveFromPile(false, 66);
      }
      return;
    }
    nextByHand -= dt;
    if (work.scene === "busy" && nextByHand <= 0 && work.pile > 3) {
      nextByHand = 2.6;
      moveFromPile(true, 72);
    }
  }
  function moveFromPile(ticked: boolean, distance: number) {
    work.pile -= 1;
    const sheet = add(model.pile, pileTop(), ticked);
    if (sheet) {
      hop(sheet, model.pile + distance, model.belt, "belt");
    }
  }

  /** Returns false once the sheet has landed on the pile. */
  function fly(sheet: Sheet, flight: Hop, dt: number) {
    flight.time += dt / HOP_TIME;
    const t = Math.min(1, flight.time);
    sheet.x = flight.fromX + (flight.toX - flight.fromX) * t;
    sheet.z =
      flight.fromZ +
      (flight.toZ - flight.fromZ) * t +
      Math.sin(t * Math.PI) * 34;
    if (t < 1) {
      return true;
    }
    if (flight.lands === "pile") {
      work.pile += 1;
      return false;
    }
    sheet.hop = null;
    sheet.z = model.belt;
    return true;
  }
  function stamp(sheet: Sheet) {
    if (
      fitted() &&
      !sheet.ticked &&
      !sheet.stamped &&
      sheet.x >= model.machine
    ) {
      sheet.x = model.machine;
      sheet.stamped = true;
      sheet.stamp = 0.08;
      work.press = 1;
    }
  }
  function joinPile(sheet: Sheet) {
    const atPile = sheet.x >= model.pile - 68 && sheet.x < model.pile - 20;
    if (
      atPile &&
      !sheet.ticked &&
      !sheet.pastPile &&
      (!fitted() || work.pile > 0)
    ) {
      hop(sheet, model.pile, pileTop(), "pile");
    }
    sheet.pastPile ||= sheet.x > model.pile;
  }
  /** Returns false once the sheet has left the counter. */
  function ride(sheet: Sheet, ahead: number, dt: number) {
    let travel = speed() * dt;
    if (sheet.stamp > 0) {
      sheet.stamp -= dt;
      sheet.ticked ||= sheet.stamp < 0.05;
      travel = 0;
    }
    if (ahead - (sheet.x + travel) >= GAP) {
      sheet.x += travel;
    }
    stamp(sheet);
    joinPile(sheet);
    if (sheet.x > EXIT) {
      work.finished += 1;
      return false;
    }
    return true;
  }
  function moveSheets(dt: number) {
    let ahead = Number.POSITIVE_INFINITY;
    work.sheets.sort((a, b) => b.x - a.x);
    work.sheets = work.sheets.filter((sheet) => {
      const stays = sheet.hop
        ? fly(sheet, sheet.hop, dt)
        : ride(sheet, ahead, dt);
      if (!stays) {
        free.push(sheet.id);
      } else if (!sheet.hop) {
        ahead = sheet.x;
      }
      return stays;
    });
  }

  function rideCat(cat: Cat, dt: number) {
    if (work.pile === 0 || cat.x <= model.pile - 130) {
      cat.x += speed() * dt * 0.75;
    }
    if (!cat.asked && cat.x >= model.machine - 128) {
      cat.asked = true;
      cat.mode = "asking";
      cat.time = 0;
    } else if (cat.x >= model.tray.x) {
      cat.mode = "tray";
      cat.time = 0;
    }
  }
  function settleCat(cat: Cat, dt: number, still: boolean) {
    const t = ramp(Math.min(1, cat.time / 0.55));
    cat.y = model.lane + (model.tray.y - model.lane) * t;
    cat.z =
      model.belt +
      (model.counter + 6 - model.belt) * t +
      Math.sin(t * Math.PI) * 16;
    cat.time += dt;
    if (cat.time > NAP && !still) {
      work.cat = null;
      catWait = REST;
    }
  }
  function moveCat(dt: number, still: boolean) {
    const { cat } = work;
    if (!cat) {
      catWait -= dt;
      if (catIsDue() && work.pile < 4 && firstOnBelt() > ENTRY + 230) {
        work.cat = {
          asked: false,
          mode: "riding",
          time: 0,
          x: ENTRY - 50,
          y: model.lane,
          z: model.belt,
        };
      }
      return;
    }
    if (cat.mode === "riding") {
      rideCat(cat, dt);
    } else if (cat.mode === "asking") {
      cat.time += dt;
      if (cat.time > QUESTION_TIME) {
        cat.mode = "riding";
      }
    } else {
      settleCat(cat, dt, still);
    }
  }

  return {
    /** Moves everything on by `dt` seconds. `still` leaves the cat in its tray, for a finished picture. */
    step(dt: number, still = false) {
      lower(dt);
      work.shake *= 1 - Math.min(1, dt * 7);
      work.press = Math.max(0, work.press - dt / 0.3);
      work.beltTravel = (work.beltTravel + speed() * dt) % 32;
      takeOrders(dt);
      clearPile(dt);
      moveSheets(dt);
      moveCat(dt, still);
    },
    work,
  };
}
