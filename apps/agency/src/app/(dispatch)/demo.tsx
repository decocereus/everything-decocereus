"use client";

import { type MouseEvent, useCallback, useRef, useState } from "react";
import type { Firm } from "./firms.ts";

const icons = {
  alert: "M12 3 22 21H2ZM12 10V14M12 17V17.2",
  arrow: "M4 12H20M14 6L20 12L14 18",
  board: "M3 5H21V20H3ZM7 3V7M17 3V7M3 10H21M8 14H10M14 14H16M8 17H10",
  done: "M4 12L10 18L20 6",
  phone: "M7 3H4Q2 3 3 8Q6 19 17 21Q21 22 21 19V16L16 14L13 16Q9 14 8 11L10 8Z",
  retry: "M3 4V10H9M3 10A9 9 0 1 1 5 18",
  swap: "M3 8H20L16 4M21 16H4L8 20",
  text: "M21 12A9 9 0 0 1 8 20L3 21L4 16A9 9 0 1 1 21 12ZM8 10H16M8 14H13",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="19"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
      width="19"
    >
      <path d={icons[name]} />
    </svg>
  );
}

const slots = [
  {
    arrival: "12:20 PM",
    delay: "11:35 AM",
    departed: "12:05 PM",
    time: "10 AM – noon",
  },
  {
    arrival: "4:20 PM",
    delay: "3:35 PM",
    departed: "4:05 PM",
    time: "2 – 4 PM",
  },
];
const steps = ["Incoming call", "Find a time", "Confirmation", "Arrival texts"];

interface Visit {
  call: Firm["calls"][number];
  firm: Firm;
  reply: "waiting" | "accepted" | "callback";
  slot: number;
  step: number;
}

function Exception({ task }: { task: Firm["exception"] }) {
  const [status, setStatus] = useState<"open" | "taken" | "done">("open");
  const done = status === "done";
  const owner = status === "taken";
  const updateCallback = useCallback(() => {
    setStatus(owner ? "done" : "taken");
  }, [owner]);
  const [service, city, note] = task;
  const message = done
    ? "Callback completed. The dispatcher will arrange the next visit."
    : note;
  return (
    <details className="exception" data-done={done}>
      <summary className="flag">
        <Icon name={done ? "done" : "alert"} />
        <strong>
          {
            { done: "Called", open: "Needs a call", taken: "Your callback" }[
              status
            ]
          }
        </strong>
        <span>
          {service} · {city}
        </span>
      </summary>
      <div className="review">
        <p>{message}</p>
        {status !== "done" && (
          <button onClick={updateCallback} type="button">
            {owner ? "Mark callback complete" : "Take this callback"}{" "}
            <Icon name="arrow" />
          </button>
        )}
      </div>
    </details>
  );
}

function Board({ firm, call, step, slot, reply }: Visit) {
  const tomorrow = firm.id === "diablo";
  const [service, city, tech] = firm.scheduled;
  const showEta = step === 3 && reply !== "callback";
  return (
    <div className="board" id="board">
      <div className="board-heading">
        <Icon name="board" />
        <h2>Dispatch board</h2>
        <span>{tomorrow && step < 3 ? "Tomorrow" : "Today"}</span>
      </div>
      <div className="job-labels job">
        <span>Window</span>
        <span>Job</span>
        <span>Tech</span>
        <span>Status</span>
      </div>
      <div className="job">
        <span>8 – 10 AM</span>
        <span>
          {service}
          <small>{city}</small>
        </span>
        <span>{tech}</span>
        <span className="state">
          {tomorrow && step < 2 ? "Booked" : "Confirmed"}
        </span>
      </div>
      {slots.map(({ time, arrival }, i) => {
        const match = slot === i && step > 0;
        const booked = match && step >= 2;
        let status = match ? "Matched" : "Open";
        if (booked) {
          status =
            step === 3
              ? {
                  accepted: "En route",
                  callback: "On hold",
                  waiting: "Delayed",
                }[reply]
              : "Confirmed";
        }
        return (
          <div className={`job ${match ? "matched" : ""}`} key={time}>
            <span>{time}</span>
            <span>
              {booked ? call.service : "Available"}
              <small>
                {booked === true && (showEta ? `ETA ${arrival}` : call.city)}
              </small>
            </span>
            <span>{call.techs[i]}</span>
            <span
              className={`state ${booked ? "" : "vacant"}`}
              data-hold={booked && step === 3 && reply !== "accepted"}
            >
              {status}
            </span>
          </div>
        );
      })}
      {reply === "callback" && (
        <Exception
          task={[
            call.service,
            call.city,
            `${call.caller} can’t make the new arrival time. You promised a callback within 15 minutes. Call to arrange another window before sending ${call.techs[slot]}.`,
          ]}
        />
      )}
      <Exception task={firm.exception} />
    </div>
  );
}

function Messages({ firm, call, step, slot, reply }: Visit) {
  const { time, arrival, delay, departed } = slots[slot];
  const [name] = call.techs[slot].split(" ");
  const tomorrow = firm.id === "diablo";
  return (
    <>
      <h2>
        <Icon name="text" />
        Texts to {call.caller.split(" ")[0]}
      </h2>
      <div className="messages">
        <p>
          <small>{tomorrow ? "7:16 PM" : "9:16 AM"} · Booking</small>
          {name} will be at your home in {call.city}{" "}
          {tomorrow ? "tomorrow" : "today"}, {time}. We’ll text when {name} is
          on the way.{tomorrow && " Reply YES to confirm."}
        </p>
        {tomorrow && step === 2 && (
          <p className="reply">YES, see you tomorrow!</p>
        )}
        {step === 3 && (
          <>
            <p>
              <small>
                {tomorrow && "Next day · "}
                {delay} · Delay
              </small>
              {name}’s last job is running over. Sorry for the wait. We now
              expect to arrive at {arrival}. Reply CALL if that won’t work.
            </p>
            {reply === "callback" && (
              <>
                <p className="reply">CALL</p>
                <p>
                  We’ll hold the visit and call you within 15 minutes to find a
                  better time.
                </p>
              </>
            )}
            {reply === "accepted" && (
              <p>
                <small>{departed} · On the way</small>
                {name} is on the way and should be there at {arrival}.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}

function Guide({
  visit,
  selectSlot,
  changeCall,
}: {
  visit: Visit;
  selectSlot: (slot: number) => void;
  changeCall: () => void;
}) {
  const { firm, call, step, slot } = visit;
  const chooseTime = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      selectSlot(Number(event.currentTarget.value));
    },
    [selectSlot]
  );
  if (step === 0) {
    return (
      <>
        <div className="call-line">
          <span className="dispatch-phone">
            <Icon name="phone" />
          </span>
          <div>
            <h2>{call.caller}</h2>
            <span>
              {call.city} · {firm.id === "diablo" ? "7:15 PM" : "9:15 AM"}
            </span>
          </div>
          <svg
            aria-hidden="true"
            className="dispatch-wave"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="3"
            viewBox="0 0 85 36"
          >
            <path d="M2 16v4m5-9v14m5-17v20m5-14v8m5-17v26m5-29v32m5-23v14m5-10v6m5-9v12m5-16v20m5-23v26m5-19v12m5-9v6m5-12v18m5-15v12m5-11v10m5-7v4" />
          </svg>
        </div>
        <blockquote>“{call.quote}”</blockquote>
        <button className="change-call" onClick={changeCall} type="button">
          <Icon name="swap" />
          Try a different call
        </button>
      </>
    );
  }
  if (step === 1) {
    return (
      <>
        <h2>
          <Icon name="board" />
          {call.skill}
        </h2>
        <p>
          {call.reason}{" "}
          {firm.id === "diablo"
            ? "The 24-hour answering service passed the request to the assistant."
            : ""}
        </p>
        <p>
          Choose a window for {firm.id === "diablo" ? "tomorrow" : "today"}.
        </p>
        <div className="times">
          {slots.map(({ time }, i) => (
            <button
              aria-pressed={slot === i}
              key={time}
              onClick={chooseTime}
              type="button"
              value={i}
            >
              {time}
              <small>
                {call.techs[i]} {slot === i && <Icon name="done" />}
              </small>
            </button>
          ))}
        </div>
      </>
    );
  }
  return <Messages {...visit} />;
}

export function Demo({ firm }: { firm: Firm }) {
  const [run, setRun] = useState(0);
  const restart = useCallback(() => setRun((previous) => previous + 1), []);
  return <Walkthrough firm={firm} key={run} restart={restart} />;
}

function Walkthrough({ firm, restart }: { firm: Firm; restart: () => void }) {
  const [step, setStep] = useState(0);
  const [slot, setSlot] = useState(0);
  const [caller, setCaller] = useState(0);
  const demo = useRef<HTMLElement>(null);
  const [reply, setReply] = useState<Visit["reply"]>("waiting");
  const showStep = useCallback(() => {
    demo.current?.focus({ preventScroll: true });
    demo.current?.scrollIntoView({ block: "start" });
  }, []);
  const reset = useCallback(() => {
    restart();
    requestAnimationFrame(() => document.getElementById("demo")?.focus());
  }, [restart]);
  const changeCall = useCallback(
    () => setCaller((previous) => 1 - previous),
    []
  );
  const advance = useCallback(() => {
    setStep((previous) => previous + 1);
    showStep();
  }, [showStep]);
  const accept = useCallback(() => {
    setReply("accepted");
    showStep();
  }, [showStep]);
  const requestCall = useCallback(() => {
    setReply("callback");
    showStep();
  }, [showStep]);
  const reviewCallback = useCallback(() => {
    const callback = demo.current?.querySelector("details");
    if (callback) {
      callback.open = true;
      callback.querySelector("summary")?.focus({ preventScroll: true });
      callback.scrollIntoView({ block: "center" });
    }
  }, []);
  const visit = { call: firm.calls[caller], firm, reply, slot, step };
  const actions = [
    "Find an open time",
    firm.id === "diablo"
      ? "Book and confirm tomorrow"
      : "Book and text the customer",
    "Simulate a delay",
  ];
  return (
    <>
      <div className="demo-label">
        <strong>AI dispatch demo</strong>
        <span>Sample calls · No texts sent</span>
      </div>
      <section
        aria-label="Interactive dispatch demo"
        className="demo"
        id="demo"
        ref={demo}
        tabIndex={-1}
      >
        <div className="demo-top">
          <ol aria-label="Demo progress" data-step={step + 1}>
            {steps.map((label, i) => (
              <li
                aria-current={i === step ? "step" : undefined}
                className={i <= step ? "reached" : ""}
                key={label}
              >
                <span>{i < step ? <Icon name="done" /> : i + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          <button
            aria-label="Restart demo"
            className="restart"
            onClick={reset}
            type="button"
          >
            <Icon name="retry" /> <span>Restart</span>
          </button>
        </div>
        <div className="demo-body">
          <div className="guide">
            <div aria-live="polite">
              <div className="frame" key={`${step}-${caller}`}>
                <Guide
                  changeCall={changeCall}
                  selectSlot={setSlot}
                  visit={visit}
                />
              </div>
            </div>
            {step < 3 ? (
              <button className="advance" onClick={advance} type="button">
                {actions[step]}
                <Icon name="arrow" />
              </button>
            ) : null}
            {step === 3 && reply === "waiting" && (
              <div>
                <button className="advance" onClick={accept} type="button">
                  Show the arrival text <Icon name="arrow" />
                </button>
                <button
                  className="request-call"
                  onClick={requestCall}
                  type="button"
                >
                  Reply CALL to reschedule
                </button>
              </div>
            )}
            {step === 3 && reply !== "waiting" && (
              <button
                className="advance"
                onClick={reviewCallback}
                type="button"
              >
                {reply === "callback"
                  ? "Review the callback"
                  : "See who needs a call"}{" "}
                <Icon name="arrow" />
              </button>
            )}
            {step < 3 && (
              <a className="jump" href="#board">
                View dispatch board ↓
              </a>
            )}
          </div>
          <Board {...visit} />
        </div>
      </section>
    </>
  );
}
