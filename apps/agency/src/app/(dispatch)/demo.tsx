"use client";

import {
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Call } from "./calls.ts";
import { DispatchBookLink } from "./dispatch-book-link.tsx";
import type { Firm } from "./firms.ts";
import { captions, chapters, clock, sceneAt, speaker } from "./playback.ts";
import { trackEngaged } from "./tracking.ts";

const icons = {
  board: "M3 5H21V20H3ZM7 3V7M17 3V7M3 10H21M8 14H10M14 14H16M8 17H10",
  done: "M4 12L10 18L20 6",
  message: "M21 12A9 9 0 0 1 8 20L3 21L4 16A9 9 0 1 1 21 12ZM8 10H16M8 14H13",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6",
  pause: "M6 4h3v16H6zm9 0h3v16h-3z",
  person: "M4 21a8 8 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  phone: "M7 3H4Q2 3 3 8Q6 19 17 21Q21 22 21 19V16L16 14L13 16Q9 14 8 11L10 8Z",
  play: "M6 4v16l14-8Z",
  reset: "M3 4V10H9M3 10A9 9 0 1 1 5 18",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  swap: "M3 8H20L16 4M21 16H4L8 20",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      fill={name === "play" || name === "pause" ? "currentColor" : "none"}
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d={icons[name]} />
    </svg>
  );
}

type Scene = ReturnType<typeof sceneAt>;
interface FrameProps {
  call: Call;
  firm: Firm;
  scene: Scene;
}

function Board({ firm, call, scene }: FrameProps) {
  const { cue, day, delayed, slot, status, exception, handoff, held, eta } =
    scene;
  const [earlier, city] = firm.earlier;
  let match = `${call.tech} · ${call.skill}`;
  if (delayed) {
    match = `New arrival · ${eta}`;
  }
  if (held) {
    match = "Visit paused · Callback promised";
  }
  const title = firm.id === "jordan" ? "Dispatch board" : "ServiceTitan board";
  return (
    <div className="run-board" data-booked={scene.booked}>
      <div className="run-heading">
        <Icon name="board" />
        {title}
        <small>{day}</small>
      </div>
      {!handoff && (
        <div className="stop prior">
          <span>8 – 10 AM</span>
          <span>
            {earlier}
            <small>{city}</small>
          </span>
          <span>Booked</span>
        </div>
      )}
      <div className="stop featured" key={status}>
        <span>
          {slot}
          <small>{call.tech}</small>
        </span>
        <span>
          {cue >= 4 ? call.job : call.skill}
          <small>{cue >= 4 ? call.city : "Available"}</small>
        </span>
        <span data-hold={held || status === "Delayed"}>{status}</span>
      </div>
      {handoff ? (
        <div className="handoff">
          <strong>
            <Icon name="person" />
            For your dispatcher
          </strong>
          <b>{exception[0]}</b>
          <p>{exception[1]}</p>
        </div>
      ) : (
        <div className="ticket">
          <strong>{cue < 3 ? "Incoming call" : call.customer}</strong>
          <span>{cue < 3 ? call.city : `${call.address}, ${call.city}`}</span>
          {cue > 0 && (
            <p key={cue}>
              {cue < (call.id === "jordan-ac" ? 5 : 3) ? call.job : call.note}
            </p>
          )}
          {cue >= 4 && (
            <p className="checked" key={status}>
              <Icon name="done" />
              {match}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Conversation({ call, scene }: Pick<FrameProps, "call" | "scene">) {
  const { cue, texts, held, customer } = scene;
  const { label, text, reply } = texts[cue - 6];
  return (
    <div className="run-messages" key={cue}>
      <div className="run-heading">
        <Icon name="message" />
        Texts with {customer}
        <small>{label}</small>
      </div>
      {held === true && <p className="answer">{reply}</p>}
      <p>{text}</p>
      {!held && reply && <p className="answer">{reply}</p>}
      <small>Automatic update · {call.city}</small>
    </div>
  );
}

function Playback({ firm, call, scene }: FrameProps) {
  const { cue, booked, handoff } = scene;
  const outcome = scene.held
    ? `${scene.customer}’s visit is on hold`
    : `${scene.customer} has an arrival time`;
  return (
    <>
      <div className="story-copy" key={cue}>
        {booked && !handoff ? (
          <Conversation call={call} scene={scene} />
        ) : (
          <>
            <div className="speaking">
              <Icon name={handoff ? "done" : "phone"} />
              {handoff ? outcome : speaker(call, cue)}
              {!handoff && (
                <span aria-hidden="true" className="levels">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
            <p className={handoff ? "spoken recap" : "spoken"}>
              {handoff ? call.cues[cue][1] : `“${call.cues[cue][1]}”`}
            </p>
            {handoff === true && (
              <DispatchBookLink firmSlug={firm.slug} placement="demo" />
            )}
          </>
        )}
        {booked && !handoff && (
          <p className="voice-caption">{call.cues[cue][1]}</p>
        )}
      </div>
      <Board call={call} firm={firm} scene={scene} />
    </>
  );
}

interface PlayerProps {
  call: Call;
  children: ReactNode;
  firm: Firm;
  muted: boolean;
  other: Call;
  sound: () => void;
  switchCall: () => void;
}

function Player({
  children,
  firm,
  call,
  other,
  switchCall,
  muted,
  sound,
}: PlayerProps) {
  const audio: RefObject<HTMLAudioElement | null> = useRef(null);
  const stage: RefObject<HTMLElement | null> = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [silent, setSilent] = useState(false);
  const scene = sceneAt(firm, call, elapsed);
  const { duration } = call;
  const ended = elapsed >= duration;
  const started = playing || elapsed > 0;

  const focusStage = useCallback(() => {
    requestAnimationFrame(() => {
      const node = stage.current;
      if (
        node &&
        (node.getBoundingClientRect().top < 64 ||
          window.innerWidth <= 740 ||
          node.getBoundingClientRect().bottom > window.innerHeight - 50)
      ) {
        node.scrollIntoView({ block: "start" });
      }
    });
  }, []);
  const seek = useCallback(
    (time: number) => {
      const media = audio.current;
      if (media && !silent) {
        media.currentTime = time;
      }
      setElapsed(time);
      if (time >= duration) {
        media?.pause();
        setPlaying(false);
      }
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
      setPlaying(false);
      return;
    }
    trackEngaged(firm.slug, "demo_play");
    focusStage();
    if (ended) {
      seek(0);
    }
    setPlaying(true);
    if (!silent) {
      media.play().catch((error: Error) => {
        if (error.name !== "AbortError") {
          setSilent(true);
        }
      });
    }
  }, [ended, firm.slug, focusStage, playing, seek, silent]);
  const sync = useCallback(() => {
    if (audio.current && !silent) {
      setElapsed(Math.min(duration, audio.current.currentTime));
    }
  }, [duration, silent]);
  const finish = useCallback(() => {
    setPlaying(false);
    setElapsed(duration);
  }, [duration]);
  const pause = useCallback(() => setPlaying(false), []);
  const scrub = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      seek(event.currentTarget.valueAsNumber),
    [seek]
  );
  const jump = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      seek(Number(event.currentTarget.value));
      if (started) {
        focusStage();
      } else {
        toggle();
      }
    },
    [focusStage, seek, started, toggle]
  );
  const rewind = useCallback(() => {
    seek(0);
    focusStage();
  }, [seek, focusStage]);

  const unavailable = useCallback(() => setSilent(true), []);

  // If the recording can't load, the same captions and board still play.
  useEffect(() => {
    if (!(silent && playing) || ended) {
      return;
    }
    const timer = window.setInterval(
      () => setElapsed((time) => Math.min(duration, time + 0.25)),
      250
    );
    return () => window.clearInterval(timer);
  }, [duration, ended, playing, silent]);

  let label = started ? "Resume" : "Play demo";
  if (playing) {
    label = "Pause";
  }
  if (ended) {
    label = "Replay";
  }
  return (
    <>
      <section
        aria-label="Dispatch simulation"
        className="player"
        data-playing={playing && !ended}
        id="demo"
        ref={stage}
      >
        <audio
          muted={muted}
          onEnded={finish}
          onError={unavailable}
          onPause={pause}
          onTimeUpdate={sync}
          preload="metadata"
          ref={audio}
          src={`/dispatch/${call.id}.mp3`}
        >
          <track
            default
            kind="captions"
            label="English"
            src={captions(call)}
            srcLang="en"
          />
        </audio>
        <div className="stage-ribbon">
          <span>
            <i />
            {started ? chapters[scene.chapter].label : "Sample call"} ·{" "}
            {call.city}
          </span>
          <span>{scene.time}</span>
        </div>
        <div className={`showcase ${started ? "live" : "poster"}`}>
          {started ? (
            <Playback call={call} firm={firm} scene={scene} />
          ) : (
            <>
              <div className="story-copy">
                <div className="speaking">
                  <Icon name="phone" />
                  {call.customer} is calling
                </div>
                <p className="spoken">“{call.cues[1][1]}”</p>
              </div>
              {children}
            </>
          )}
        </div>
        <div className="controls">
          <button className="play" onClick={toggle} type="button">
            <Icon name={playing && !ended ? "pause" : "play"} />
            {label}
          </button>
          <input
            aria-label="Seek through demo"
            aria-valuetext={`${clock(elapsed)} of ${clock(duration)}`}
            max={duration}
            min="0"
            onChange={scrub}
            step="0.01"
            style={{
              backgroundImage: `linear-gradient(to right, var(--paint) ${(elapsed / duration) * 100}%, var(--rule) 0)`,
            }}
            type="range"
            value={elapsed}
          />
          <span className="counter">
            {clock(elapsed)} / {clock(duration)}
          </span>
          <button
            aria-label="Restart from beginning"
            className="control"
            onClick={rewind}
            type="button"
          >
            <Icon name="reset" />
          </button>
          <button
            aria-label={muted ? "Unmute demo" : "Mute demo"}
            className="control"
            disabled={silent}
            onClick={sound}
            type="button"
          >
            <Icon name={muted || silent ? "mute" : "sound"} />
          </button>
        </div>
        <div className="chapters">
          {chapters.map(({ label: title, cue }, i) => (
            <button
              aria-current={started && scene.chapter === i ? "step" : undefined}
              key={title}
              onClick={jump}
              type="button"
              value={call.cues[cue][0]}
            >
              <small>{clock(call.cues[cue][0])}</small>
              {title}
            </button>
          ))}
        </div>
      </section>
      <div className="extras">
        <p>
          {silent
            ? "Audio unavailable. Follow the captions."
            : "Simulated call with AI voices. No messages sent."}
        </p>
        <button onClick={switchCall} type="button">
          <Icon name="swap" />
          Try another call · {other.job}
        </button>
      </div>
      <details className="transcript">
        <summary>Read the transcript</summary>
        {call.cues.map(([start, line], i) => (
          <p key={start}>
            <b>{speaker(call, i)}</b>
            {line}
          </p>
        ))}
      </details>
    </>
  );
}

export function Demo({
  firm,
  children,
}: Pick<PlayerProps, "firm" | "children">) {
  const [muted, setMuted] = useState(false);
  const sound = useCallback(() => setMuted((value) => !value), []);
  const [alternate, setAlternate] = useState(false);
  const switchCall = useCallback(() => {
    setAlternate((value) => !value);
    requestAnimationFrame(() =>
      document.getElementById("demo")?.scrollIntoView({ block: "start" })
    );
  }, []);
  const call = firm.calls[alternate ? 1 : 0];
  return (
    <Player
      call={call}
      firm={firm}
      key={call.id}
      muted={muted}
      other={firm.calls[alternate ? 0 : 1]}
      sound={sound}
      switchCall={switchCall}
    >
      {children}
    </Player>
  );
}
