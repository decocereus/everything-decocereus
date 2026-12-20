"use client";

import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Call, Line } from "./calls.ts";
import { DispatchBookLink } from "./dispatch-book-link.tsx";
import { DispatchScene } from "./dispatch-scene.tsx";
import type { Firm } from "./firms.ts";
import {
  beats,
  captions,
  clock,
  focus,
  lineAt,
  type Scene,
  sceneAt,
  voice,
} from "./playback.ts";
import { trackEngaged } from "./tracking.ts";

// Pitch-preserving 1.1× keeps the human recordings natural and every call under a minute.
const RATE = 1.1;
// Where the phone camera looks, as a share of the scene's width: the caller, the front desk, the dispatcher's note.
const CALLER = 0.2;
const DESK = 0.64;
const NOTE = 0.8;

const icons = {
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  play: "M6 3l14 9-14 9Z",
  replay: "M3 4v6h6M3 10a9 9 0 1 1 1 7",
};

function shot(call: Call, scene: Scene, now: number) {
  const since = (cue: number) => now - call.cues[cue][0];
  if (scene.beat === 0) {
    return scene.cue >= 4 ? DESK : CALLER;
  }
  if (scene.beat === 1) {
    return since(6) < 3 ? CALLER : DESK;
  }
  if (scene.beat === 2) {
    return since(7) < 3.5 ? CALLER : DESK;
  }
  return NOTE;
}

function Caption({ line }: { line: Line }) {
  const phrase = focus(line);
  return (
    <p className="line">
      {line[1].split("|").map((part) => {
        const at = part.indexOf(phrase);
        if (at < 0) {
          return <span key={part}>{part} </span>;
        }
        return (
          <span key={part}>
            {part.slice(0, at)}
            <em>{phrase}</em>
            {part.slice(at + phrase.length)}{" "}
          </span>
        );
      })}
    </p>
  );
}

function Transcript({
  call,
  firm,
  jump,
}: {
  call: Call;
  firm: Firm;
  jump: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <details className="transcript">
      <summary>Full call transcript</summary>
      <div className="chapters">
        {beats.map(({ cue, label }) => (
          <button
            key={label}
            onClick={jump}
            type="button"
            value={call.cues[cue][0]}
          >
            <small>{clock(call.cues[cue][0])}</small>
            {label}
          </button>
        ))}
      </div>
      {call.cues.map(([at, text], i) => (
        <p key={at}>
          <b>
            {clock(at)} · {voice(firm, call, i)}
          </b>
          {text}
        </p>
      ))}
    </details>
  );
}

function Controls({
  call,
  firmSlug,
  hear,
  jump,
  loud,
  playing,
  scene,
  silent,
  toggle,
}: {
  call: Call;
  firmSlug: string;
  hear: () => void;
  jump: (event: MouseEvent<HTMLButtonElement>) => void;
  loud: boolean;
  playing: boolean;
  scene: Scene;
  silent: boolean;
  toggle: () => void;
}) {
  let sound = "Hear the call";
  if (loud) {
    sound = "Mute";
  } else if (silent) {
    sound = "No audio";
  }
  return (
    <div className="controls">
      <button
        aria-pressed={loud}
        className="sound"
        disabled={silent}
        onClick={hear}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path className="speaker" d="M3 9h4l5-5v16l-5-5H3Z" />
          {loud ? (
            <path d="M16 9l6 6m0-6-6 6" />
          ) : (
            <path d="M15.6 8a6 6 0 0 1 0 8M19 5a10.3 10.3 0 0 1 0 14" />
          )}
        </svg>
        <span>{sound}</span>
      </button>
      <button
        aria-label={playing ? "Pause" : "Play"}
        className="pause"
        onClick={toggle}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path className="solid" d={playing ? icons.pause : icons.play} />
        </svg>
      </button>
      <div className="dots">
        {beats.map(({ cue, label }, i) => (
          <button
            aria-current={scene.beat === i}
            aria-label={`Jump to ${label.toLowerCase()}`}
            key={label}
            onClick={jump}
            type="button"
            value={call.cues[cue][0]}
          >
            <i />
          </button>
        ))}
      </div>
      <button
        aria-label="Replay"
        className="replay"
        onClick={jump}
        type="button"
        value={0}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d={icons.replay} />
        </svg>
        <span>Replay</span>
      </button>
      {scene.beat === 3 ? (
        <span className="end">
          <DispatchBookLink firmSlug={firmSlug} placement="demo" />
        </span>
      ) : null}
    </div>
  );
}

/** A muted movie of one call that plays on arrival. Sound joins the recording at the current moment. */
export function Demo({
  art,
  children,
  firm,
}: {
  art: string;
  children: ReactNode;
  firm: Firm;
}) {
  const audio: RefObject<HTMLAudioElement | null> = useRef(null);
  const pan: RefObject<HTMLDivElement | null> = useRef(null);
  const stage: RefObject<HTMLElement | null> = useRef(null);
  const now = useRef(0);
  const camera = useRef(-1);
  const press: RefObject<[number, number] | null> = useRef(null);
  const [index, setIndex] = useState(0);
  const [moment, setMoment] = useState({ cue: 0, line: 0 });
  const [playing, setPlaying] = useState(true);
  const [loud, setLoud] = useState(false);
  const [silent, setSilent] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const call = firm.calls[index];
  const scene = sceneAt(firm, call, call.cues[moment.cue][0]);
  // Off screen or in a background tab, a muted movie waits. A playing recording keeps going.
  const running = playing && (loud || !(offscreen || hidden));

  const sync = useCallback(
    (instant = false) => {
      const at = now.current;
      const cue = Math.max(
        0,
        call.cues.findLastIndex(([start]) => start <= at)
      );
      const line = lineAt(call, at);
      setMoment((old) =>
        old.cue === cue && old.line === line ? old : { cue, line }
      );
      const view = pan.current;
      const target = shot(call, sceneAt(firm, call, call.cues[cue][0]), at);
      if (view && target !== camera.current) {
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        view.scrollTo({
          behavior:
            calm || instant || camera.current < 0 ? "instant" : "smooth",
          left: Math.max(0, view.scrollWidth * target - view.clientWidth / 2),
        });
        camera.current = target;
      }
    },
    [call, firm]
  );

  // The recording owns the clock while it plays; otherwise the movie keeps its own at the same pace.
  useEffect(() => {
    if (!running) {
      return;
    }
    let last = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const media = audio.current;
      if (loud && media) {
        now.current = media.currentTime;
      } else {
        now.current += ((time - last) / 1000) * RATE;
      }
      last = time;
      if (now.current >= call.duration) {
        // After the call, the pictures loop silently.
        now.current = 0;
        media?.pause();
        setLoud(false);
      }
      sync();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [call.duration, loud, running, sync]);

  useEffect(() => {
    const node = stage.current;
    if (!node) {
      return;
    }
    const watch = new IntersectionObserver(([entry]) =>
      setOffscreen(!entry.isIntersecting)
    );
    watch.observe(node);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    const resize = () => {
      camera.current = -1;
      sync(true);
    };
    window.addEventListener("resize", resize);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("resize", resize);
    };
  }, [sync]);

  const listen = useCallback(() => {
    const media = audio.current;
    if (!media) {
      return;
    }
    media.currentTime = now.current;
    media.preservesPitch = true;
    media.playbackRate = RATE;
    media.play().catch((error: Error) => {
      if (error.name !== "AbortError") {
        setLoud(false);
        setSilent(true);
      }
    });
  }, []);

  const hear = useCallback(() => {
    if (loud) {
      audio.current?.pause();
      setLoud(false);
      return;
    }
    if (silent) {
      return;
    }
    trackEngaged(firm.slug, "demo_play");
    setLoud(true);
    setPlaying(true);
    listen();
  }, [firm.slug, listen, loud, silent]);

  const toggle = useCallback(() => {
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    if (loud) {
      listen();
    }
  }, [listen, loud, playing]);

  const seek = useCallback(
    (at: number) => {
      now.current = at;
      if (loud) {
        listen();
      }
      setPlaying(true);
      sync();
    },
    [listen, loud, sync]
  );

  const jump = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      seek(Number(event.currentTarget.value)),
    [seek]
  );
  // A chapter link in the transcript also brings the movie back into view.
  const chapter = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      seek(Number(event.currentTarget.value));
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      stage.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    },
    [seek]
  );

  const choose = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const next = Number(event.currentTarget.value);
      if (next === index) {
        return;
      }
      audio.current?.pause();
      now.current = 0;
      camera.current = -1;
      setLoud(false);
      setIndex(next);
      setMoment({ cue: 0, line: 0 });
      setPlaying(true);
    },
    [index]
  );

  // A tap on the picture means "let me hear it"; a swipe across it only pans.
  const down = useCallback((event: PointerEvent) => {
    press.current = [event.clientX, event.clientY];
  }, []);
  const tap = useCallback(
    (event: MouseEvent) => {
      const start = press.current;
      if (
        start &&
        Math.hypot(start[0] - event.clientX, start[1] - event.clientY) < 9
      ) {
        hear();
      }
    },
    [hear]
  );

  const ended = useCallback(() => {
    now.current = 0;
    setLoud(false);
    sync();
  }, [sync]);
  const failed = useCallback(() => {
    setLoud(false);
    setSilent(true);
  }, []);

  const line = call.lines[moment.line];

  return (
    <>
      <section
        aria-label="Dispatch movie"
        className="stage"
        data-booked={scene.booked}
        data-call={index}
        data-decision={scene.decision}
        data-night={scene.night}
        data-running={running}
        id="demo"
        ref={stage}
      >
        <div className="title">
          <p className="cue">
            {voice(firm, call, scene.cue)}
            <i />
            {scene.place}
            <i />
            {scene.time}
          </p>
          <Caption key={`${call.id}-${line[0]}`} line={line} />
          <Controls
            call={call}
            firmSlug={firm.slug}
            hear={hear}
            jump={jump}
            loud={loud}
            playing={playing}
            scene={scene}
            silent={silent}
            toggle={toggle}
          />
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents lint/a11y/noNoninteractiveElementInteractions: The Hear the call button is the keyboard path; tapping the picture is a shortcut. */}
        <div className="pan" onClick={tap} onPointerDown={down} ref={pan}>
          <DispatchScene art={art} call={call} firm={firm} scene={scene} />
        </div>
        <audio
          onEnded={ended}
          onError={failed}
          preload="metadata"
          ref={audio}
          src={`/dispatch/${call.id}.mp3?v=2`}
        >
          <track
            default
            kind="captions"
            label="English"
            src={captions(call)}
            srcLang="en"
          />
        </audio>
      </section>
      <div className="paper">
        <div className="wrap">
          {children}
          <div className="utility">
            <p>Simulated call · No real messages sent</p>
            <fieldset className="calls">
              <legend className="sr-only">Sample calls</legend>
              {firm.calls.map((item, i) => (
                <button
                  aria-label={`Call ${i + 1}: ${item.job}`}
                  aria-pressed={i === index}
                  key={item.id}
                  onClick={choose}
                  type="button"
                  value={i}
                >
                  Call {i + 1}
                </button>
              ))}
            </fieldset>
          </div>
          <Transcript call={call} firm={firm} jump={chapter} />
        </div>
      </div>
    </>
  );
}
