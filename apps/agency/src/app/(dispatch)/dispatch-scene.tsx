import type { Call } from "./calls.ts";
import type { Firm } from "./firms.ts";
import { fit, type Scene, split, street } from "./playback.ts";

const INK = "#101d4c";
const AMBER = "#ffba54";

function Label({
  bold = false,
  children,
  max,
  mono = false,
  size,
  x,
  y,
}: {
  bold?: boolean;
  children: string;
  max?: number;
  mono?: boolean;
  size: number;
  x: number;
  y: number;
}) {
  const squeeze = max ? fit(children, size, max) : undefined;
  return (
    <text
      className={mono ? "mono" : undefined}
      fill={INK}
      fontSize={size}
      fontWeight={bold ? 670 : 530}
      lengthAdjust={squeeze ? "spacingAndGlyphs" : undefined}
      stroke="none"
      textLength={squeeze}
      x={x}
      y={y}
    >
      {children}
    </text>
  );
}

// The status mark at the end of the booked row: a check, a clock for a late tech, a pause for a held visit.
function Mark({ status }: { status: string }) {
  if (status === "Delayed") {
    return (
      <g className="mark">
        <circle cx="242" cy="116" fill={AMBER} r="12" strokeWidth="2" />
        <path d="M242 109v7l5 3" fill="none" strokeWidth="2.6" />
      </g>
    );
  }
  if (status === "On hold") {
    return (
      <g className="mark">
        <circle cx="242" cy="116" fill={AMBER} r="12" strokeWidth="2" />
        <path d="M238 110v12M246 110v12" fill="none" strokeWidth="3" />
      </g>
    );
  }
  return (
    <g className="mark">
      <circle className="tone" cx="242" cy="116" r="12" strokeWidth="0" />
      <path d="M236 116l4 4 8-9" fill="none" stroke="#fff9e9" strokeWidth="3" />
    </g>
  );
}

function Board({ call, scene }: { call: Call; scene: Scene }) {
  return (
    <g transform="translate(934 193) scale(.975)">
      {scene.booked ? (
        <g className="ticket" key={`${call.id}-ticket`}>
          <rect
            fill="#ffe7b6"
            height="50"
            rx="3"
            strokeWidth="0"
            width="249"
            x="14"
            y="91"
          />
          <Label bold mono size={16} x={23} y={122}>
            {scene.hour}
          </Label>
          <Label bold max={124} size={18} x={96} y={112}>
            {call.job}
          </Label>
          <Label max={124} size={15} x={96} y={133}>
            {`${scene.tech} · ${street(call.address)}`}
          </Label>
          <Mark key={scene.status} status={scene.status} />
        </g>
      ) : (
        <g>
          <Label mono size={16} x={23} y={121}>
            {scene.hour}
          </Label>
          <path d="M97 116h20" fill="none" stroke="#a9a6a1" strokeWidth="3" />
        </g>
      )}
    </g>
  );
}

// The text the caller just got, shown as a bubble above their phone.
function Message({ scene }: { scene: Scene }) {
  if (!scene.sms) {
    return null;
  }
  const { detail, title } = scene.sms;
  return (
    <g className="sms" key={title} transform="translate(239 176)">
      <path
        d="M12 4H211Q224 4 224 17v44Q224 73 211 73H44L13 92L21 73H12Q0 73 0 60V17Q0 4 12 4Z"
        fill={INK}
      />
      <path
        d="M10 0H206Q219 0 219 13v44Q219 69 206 69H41L10 88L18 69H10Q-3 69-3 56V13Q-3 0 10 0Z"
        fill="#fff9e9"
      />
      <circle className="tone" cx="20" cy="23" r="11" strokeWidth="1.5" />
      <path d="M14 23l4 4 8-9" fill="none" stroke="#fff9e9" strokeWidth="2.5" />
      <Label bold max={168} size={19} x={39} y={29}>
        {title}
      </Label>
      <Label max={196} size={16} x={15} y={53}>
        {detail}
      </Label>
    </g>
  );
}

// The one decision left for a person, stuck to the dispatcher's desk.
function Note({ call, scene }: { call: Call; scene: Scene }) {
  if (!scene.decision) {
    return null;
  }
  const [top, bottom] = split(scene.exception.action);
  return (
    <g
      className="note"
      key={scene.exception.action}
      transform="translate(1194 390) rotate(-5)"
    >
      <rect fill={INK} height="82" rx="2" width="160" x="2" y="3" />
      <path d="M0 0H160V62L141 82H0Z" fill="#ffcd61" strokeWidth="2.8" />
      <path d="M141 82V62H160Z" fill="#fff9e9" strokeWidth="2.3" />
      <g textAnchor="middle">
        <Label bold max={146} size={18} x={80} y={24}>
          {top}
        </Label>
        <Label bold max={146} size={18} x={80} y={45}>
          {bottom}
        </Label>
        <Label size={15} x={74} y={68}>
          {scene.exception.city ?? call.city}
        </Label>
      </g>
    </g>
  );
}

/** The illustrated street and office. The drawing is static markup; the board, text bubble and note follow the scene. */
export function DispatchScene({
  art,
  call,
  firm,
  scene,
}: {
  art: string;
  call: Call;
  firm: Firm;
  scene: Scene;
}) {
  return (
    <svg
      aria-label={`${call.customer} calls ${firm.name} about ${call.job.toLowerCase()} while the dispatch desk books the visit`}
      className="room"
      fill="#fff7df"
      role="img"
      stroke={INK}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3.25"
      viewBox="0 0 1600 596"
    >
      <g
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Bundled, hand-authored scene art composed at build time.
        dangerouslySetInnerHTML={{ __html: art }}
      />
      <Board call={call} scene={scene} />
      <Message scene={scene} />
      <Note call={call} scene={scene} />
    </svg>
  );
}
