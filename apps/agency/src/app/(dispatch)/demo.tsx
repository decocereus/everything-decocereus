"use client";

import {
  type ChangeEvent,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import type { Call } from "./calls.ts";
import { DispatchBookLink } from "./dispatch-book-link.tsx";
import type { Firm } from "./firms.ts";
import {
  captions,
  chapters,
  clock,
  type Scene,
  sceneAt,
  speaker,
} from "./playback.ts";
import { trackEngaged } from "./tracking.ts";

const icons = {
  board: "M3 5H21V20H3ZM7 3V7M17 3V7M3 10H21M8 14H10M14 14H16M8 17H10",
  message: "M21 12A9 9 0 0 1 8 20L3 21L4 16A9 9 0 1 1 21 12ZM8 10H16M8 14H13",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6",
  pause: "M6 4h3v16H6zm9 0h3v16h-3z",
  person: "M4 21a8 8 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  phone: "M7 3H4Q2 3 3 8Q6 19 17 21Q21 22 21 19V16L16 14L13 16Q9 14 8 11L10 8Z",
  play: "M6 4v16l14-8Z",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
};

function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  const filled = name === "play" || name === "pause";
  return (
    <svg
      aria-hidden="true"
      fill={filled ? "currentColor" : "none"}
      height={size}
      stroke={filled ? "none" : "currentColor"}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d={icons[name]} />
    </svg>
  );
}

// A fixed, speech-like silhouette. Integer percentages keep server and client markup identical.
const BARS = Array.from({ length: 34 }, (_, i) =>
  Math.round(30 + 70 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7)))
);

interface FrameProps {
  call: Call;
  firm: Firm;
  scene: Scene;
  started: boolean;
}

function Board({ call, firm, scene, started }: FrameProps) {
  const { cue, exception, handoff, status } = scene;
  const [earlier, earlierCity] = firm.earlier;
  const filled = cue >= 4;
  const known = cue >= 3;
  // Jordan's noon cutoff is only spoken at cue 5.
  const noted = cue >= (call.id === "jordan-ac" ? 5 : 3);
  let tone = "neutral";
  if (["Booked", "Confirmed", "En route"].includes(status)) {
    tone = "ok";
  } else if (status === "Delayed" || status === "On hold") {
    tone = "hold";
  }
  return (
    <section aria-label={firm.boardTitle} className="card board">
      <div className="card-head">
        <Icon name="board" />
        <span>{firm.boardTitle}</span>
        <small>{scene.day}</small>
      </div>
      <div className="stop prior">
        <span>
          <b>8 – 10 AM</b>
          <small>{call.tech}</small>
        </span>
        <span>
          <b>{earlier}</b>
          <small>{earlierCity}</small>
        </span>
        <span className="status">Booked</span>
      </div>
      <div className="stop featured" data-filled={filled}>
        <span>
          <b>{scene.slot}</b>
          <small>{call.tech}</small>
        </span>
        <span className="job" key={filled ? "job" : "open"}>
          <b>{filled ? call.job : call.skill}</b>
          <small>{filled ? call.city : "Open window"}</small>
        </span>
        <span className="status" data-tone={tone} key={status}>
          {status}
        </span>
      </div>
      {handoff ? (
        <div className="detail">
          <div className="exception">
            <span className="exception-head">
              <Icon name="person" />1 for your dispatcher
              {exception.city ? (
                <small>Separate job · {exception.city}</small>
              ) : null}
            </span>
            <b>{exception.action}</b>
            <p>{exception.reason}</p>
          </div>
        </div>
      ) : (
        <div className="detail ticket">
          <span className="activity" key={scene.activity}>
            {started ? scene.activity : "Ready"}
          </span>
          <strong>{known ? call.customer : "New caller"}</strong>
          <span>
            {known ? `${call.address}, ${call.city}` : "Waiting for details"}
          </span>
          {cue >= 1 && (
            <span className="note">
              {noted ? `${call.job} · ${call.note}` : call.job}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function Messages({ firm, scene, started }: Omit<FrameProps, "call">) {
  const { cue, held, message } = scene;
  return (
    <section aria-label="Customer SMS" className="card sms">
      <div className="card-head">
        <Icon name="message" />
        <span>
          Customer SMS{started && cue >= 3 ? ` · ${scene.customer}` : ""}
        </span>
        {message ? (
          <small>
            <span className="auto">Sent automatically · </span>
            {message.label}
          </small>
        ) : null}
      </div>
      {message ? (
        <div className="thread" key={Math.min(cue, 8)}>
          {held ? <p className="bubble in">{message.reply}</p> : null}
          <p className="bubble out">{message.text}</p>
          {!held && message.reply ? (
            <p className="bubble in">{message.reply}</p>
          ) : null}
        </div>
      ) : (
        <div className="thread waiting">
          <p key={cue === 5 ? "preparing" : "waiting"}>
            {cue === 5 && started
              ? "Preparing confirmation"
              : "Waiting for a booking"}
          </p>
          <small>From {firm.name}</small>
        </div>
      )}
    </section>
  );
}

// The words that change around the controls: the Play label, the sample title and the polite board update.
function describe(
  call: Call,
  scene: Scene,
  state: { ended: boolean; playing: boolean; started: boolean }
) {
  let label = state.started
    ? "Resume"
    : `Play ${Math.round(call.duration)}s call`;
  if (state.playing) {
    label = "Pause";
  }
  if (state.ended) {
    label = "Replay";
  }
  const known = state.started && scene.cue >= 3;
  const place = known
    ? `${call.customer} · ${call.address}`
    : `${call.city} · ${call.job}`;
  let announcement = "";
  if (state.started) {
    announcement = scene.handoff
      ? `${scene.status}. 1 for your dispatcher: ${scene.exception.action}.`
      : `Board: ${scene.status}.`;
  }
  return { announcement, label, place };
}

interface Playback {
  elapsed: number;
  index: number;
  playing: boolean;
  silent: boolean;
  waiting: boolean;
}

type Action =
  | { type: "choose"; index: number }
  | { type: "play" | "pause" | "wait" | "flow" | "fail" }
  | { type: "seek"; at: number; stop: boolean }
  | { type: "advance"; by: number; max: number };

const idle: Playback = {
  elapsed: 0,
  index: 0,
  playing: false,
  silent: false,
  waiting: false,
};

function playback(state: Playback, action: Action): Playback {
  switch (action.type) {
    case "choose":
      // A new call starts from zero, paused, with a fresh chance to load its audio.
      return { ...idle, index: action.index };
    case "play":
      return { ...state, playing: true };
    case "pause":
      return { ...state, playing: false, waiting: false };
    case "wait":
      return { ...state, waiting: true };
    case "flow":
      return { ...state, waiting: false };
    case "fail":
      return { ...state, silent: true };
    case "seek":
      // The clock reports every frame. Keep the same state until the tenth changes.
      if (action.at === state.elapsed && !(action.stop && state.playing)) {
        return state;
      }
      return {
        ...state,
        elapsed: action.at,
        playing: action.stop ? false : state.playing,
      };
    case "advance":
      return {
        ...state,
        elapsed: Math.min(action.max, state.elapsed + action.by),
      };
    default:
      return state;
  }
}

interface PhoneProps {
  call: Call;
  choose: (event: MouseEvent<HTMLButtonElement>) => void;
  firm: Firm;
  muted: boolean;
  scene: Scene;
  scrub: (event: ChangeEvent<HTMLInputElement>) => void;
  sound: () => void;
  state: Playback;
  toggle: () => void;
}

function Phone({
  call,
  choose,
  firm,
  muted,
  scene,
  scrub,
  sound,
  state,
  toggle,
}: PhoneProps) {
  const { elapsed, index, playing, silent } = state;
  const { cue, handoff } = scene;
  const { duration } = call;
  const ended = elapsed >= duration;
  const { label, place } = describe(call, scene, {
    ended,
    playing,
    started: playing || elapsed > 0,
  });
  let soundLabel = muted ? "Muted" : "Sound on";
  if (silent) {
    soundLabel = "No audio";
  }
  const progress = elapsed / duration;
  const played = Math.round(progress * BARS.length);
  const [, line] = call.cues[cue];
  // Call turns are quoted speech, the dispatch updates are not.
  const quoted = cue < 6 ? `“${line}”` : line;
  return (
    <div className="call-phone">
      <div className="phone-top">
        <span className="phone-state">
          <Icon name="phone" />
          {scene.sent ? (
            "Call ended"
          ) : (
            <>
              <span className="incoming">Incoming call ·</span>
              {scene.start}
            </>
          )}
        </span>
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
              <span>Call {i + 1}</span>
            </button>
          ))}
        </fieldset>
      </div>
      <p className="phone-place">{place}</p>
      <div className="phone-play">
        <button className="play" onClick={toggle} type="button">
          <Icon name={playing && !ended ? "pause" : "play"} size={20} />
          {label}
        </button>
        <div className="wave-box">
          <span aria-hidden="true" className="call-wave">
            {BARS.map((height, i) => (
              <i
                data-played={i < played}
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative bars
                key={i}
                style={{ height: `${height}%` }}
              />
            ))}
          </span>
          <small>{soundLabel}</small>
        </div>
        <button
          aria-label={muted ? "Unmute call audio" : "Mute call audio"}
          aria-pressed={muted}
          className="speaker"
          disabled={silent}
          onClick={sound}
          type="button"
        >
          <Icon name={muted || silent ? "mute" : "sound"} />
        </button>
      </div>
      <div className="phone-seek">
        <input
          aria-label="Seek through the call"
          aria-valuetext={`${clock(elapsed)} of ${clock(duration)}`}
          max={duration}
          min="0"
          onChange={scrub}
          step="0.1"
          style={{ "--p": `${progress * 100}%` } as CSSProperties}
          type="range"
          value={elapsed}
        />
        <span className="counter">
          {clock(elapsed)} / {clock(duration)}
        </span>
      </div>
      <div className="caption">
        <span className="who" key={speaker(cue)}>
          {speaker(cue)}
        </span>
        <p key={cue}>{quoted}</p>
        {handoff ? (
          <div className="handoff-link">
            <DispatchBookLink firmSlug={firm.slug} placement="demo" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Transcript({
  call,
  jump,
  silent,
}: {
  call: Call;
  jump: (event: MouseEvent<HTMLButtonElement>) => void;
  silent: boolean;
}) {
  return (
    <div className="utility">
      <p className="disclosure">
        {silent
          ? "Audio unavailable. Follow the captions."
          : "Simulated call with AI voices. No messages sent."}
      </p>
      <details className="transcript">
        <summary>Transcript</summary>
        <div className="chapters">
          {chapters.map(({ cue: at, label: title }) => (
            <button
              key={title}
              onClick={jump}
              type="button"
              value={call.cues[at][0]}
            >
              <small>{clock(call.cues[at][0])}</small>
              {title}
            </button>
          ))}
        </div>
        <ol>
          {call.cues.map(([at, text], i) => (
            <li key={at}>
              <b>{speaker(i)}</b>
              {text}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

// On a phone the board sits below the call. Bring the whole stack into view once, on the first Play.
function alignOnce(node: HTMLElement | null) {
  if (!node || node.dataset.aligned) {
    return;
  }
  node.dataset.aligned = "true";
  const { top, bottom } = node.getBoundingClientRect();
  if (bottom > window.innerHeight) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      behavior: calm ? "auto" : "smooth",
      top: window.scrollY + top - 8,
    });
  }
}

export function Demo({ firm }: { firm: Firm }) {
  const audio: RefObject<HTMLAudioElement | null> = useRef(null);
  const stack: RefObject<HTMLElement | null> = useRef(null);
  const [state, dispatch] = useReducer(playback, idle);
  const [muted, setMuted] = useState(false);
  const { elapsed, index, playing, silent, waiting } = state;
  const call = firm.calls[index];
  const { duration } = call;
  const scene = sceneAt(firm, call, elapsed);
  const ended = elapsed >= duration;
  const started = playing || elapsed > 0;

  // The audio clock owns the sequence. Tenths are enough for captions and spare most renders.
  useEffect(() => {
    if (!playing || silent) {
      return;
    }
    let frame = 0;
    const tick = () => {
      const media = audio.current;
      if (media) {
        dispatch({
          at: Math.min(duration, Math.round(media.currentTime * 10) / 10),
          stop: false,
          type: "seek",
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, playing, silent]);

  // If the recording can't load, the same captions and board still play on a timer.
  useEffect(() => {
    if (!(silent && playing) || ended) {
      return;
    }
    const timer = window.setInterval(
      () => dispatch({ by: 0.25, max: duration, type: "advance" }),
      250
    );
    return () => window.clearInterval(timer);
  }, [duration, ended, playing, silent]);

  const seek = useCallback(
    (at: number) => {
      const media = audio.current;
      if (media && !silent) {
        media.currentTime = at;
      }
      const stop = at >= duration;
      if (stop) {
        media?.pause();
      }
      dispatch({ at, stop, type: "seek" });
    },
    [duration, silent]
  );

  const toggle = useCallback(() => {
    const media = audio.current;
    if (!media) {
      return;
    }
    if (playing && !ended) {
      media.pause();
      dispatch({ type: "pause" });
      return;
    }
    trackEngaged(firm.slug, "demo_play");
    alignOnce(stack.current);
    if (ended) {
      seek(0);
    }
    dispatch({ type: "play" });
    if (!silent) {
      media.play().catch((error: Error) => {
        if (error.name !== "AbortError") {
          dispatch({ type: "fail" });
        }
      });
    }
  }, [ended, firm.slug, playing, seek, silent]);

  const choose = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const next = Number(event.currentTarget.value);
      if (next !== index) {
        audio.current?.pause();
        dispatch({ index: next, type: "choose" });
      }
    },
    [index]
  );
  const scrub = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      seek(event.currentTarget.valueAsNumber),
    [seek]
  );
  const jump = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      seek(Number(event.currentTarget.value)),
    [seek]
  );
  const sound = useCallback(() => setMuted((value) => !value), []);
  const finish = useCallback(() => {
    dispatch({ type: "pause" });
    dispatch({ at: duration, stop: true, type: "seek" });
  }, [duration]);
  const paused = useCallback(() => dispatch({ type: "pause" }), []);
  const buffering = useCallback(() => dispatch({ type: "wait" }), []);
  const flowing = useCallback(() => dispatch({ type: "flow" }), []);
  const unavailable = useCallback(() => dispatch({ type: "fail" }), []);
  const { announcement } = describe(call, scene, { ended, playing, started });

  return (
    <>
      <section
        aria-label="Dispatch simulation"
        className="call-stage"
        data-playing={playing && !waiting && !ended}
        id="demo"
        ref={stack}
      >
        <audio
          muted={muted}
          onCanPlay={flowing}
          onEnded={finish}
          onError={unavailable}
          onPause={paused}
          onPlaying={flowing}
          onWaiting={buffering}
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
        <Phone
          call={call}
          choose={choose}
          firm={firm}
          muted={muted}
          scene={scene}
          scrub={scrub}
          sound={sound}
          state={state}
          toggle={toggle}
        />
        <div className="side">
          <Board call={call} firm={firm} scene={scene} started={started} />
          <Messages firm={firm} scene={scene} started={started} />
        </div>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </section>
      <Transcript call={call} jump={jump} silent={silent} />
    </>
  );
}
