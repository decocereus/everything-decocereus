import type { Firm } from "./firms.ts";

function Neighborhood({ id }: { id: Firm["id"] }) {
  if (id === "diablo") {
    return (
      <>
        <path
          d="M24 199 90 148l21 6 67-49 14 2 55-42 37 13 26-2 88 57 24-12 31 9 73 48 60 66H20Z"
          fill="#e7c995"
        />
        <path
          d="m108 175 71-70 13 2 55-42-38 56 54-37 32 38-50-10-55 60zm194-84 96 42 28-8 86 63z"
          fill="#fff0cd"
          stroke="none"
        />
        <path
          d="M29 204q95-72 192-34 95-51 185-24 62-40 145 25l35 72H31Z"
          fill="#c1bc78"
        />
        <path
          d="M31 232q61-55 145-35t188 0q105-47 204-9v52H31Z"
          fill="url(#print)"
          stroke="none"
        />
      </>
    );
  }
  return (
    <>
      <path
        d="M27 224q57-113 187-82 48-33 103 0 107-69 218 12l44 92H30Z"
        fill="#c4d8be"
      />
      <path
        d="M58 179V114l58-43 62 43v93H58Z"
        fill={id === "jordan" ? "#fff7db" : "#e69072"}
      />
      <path
        d="M59 120h118m-118 7h118m-118 7h118m-118 7h118m-118 7h118m-118 7h118"
        opacity=".23"
      />
      <path
        d="M58 98V66h14v32M46 116l70-56 76 56h-15l-61-45-58 45Z"
        fill="var(--van-ink)"
      />
      <path
        d="M82 118h16v27H82zm49 0h16v27h-16zM106 92h17v18h-17z"
        fill="#fef9ea"
      />
      <path d="M90 118v27m49-27v27m-56-14h15m33 0h16m-32-38v17m-9-9h17" />
      {id === "princeton" ? (
        <path
          d="M369 156V80h8V64l10-34 11 34v16h7v79M367 80h40m-30-16h21m-15 12v-6m8 6v-6m-8 41V94q4-10 9 0v17Z"
          fill="#fef9ea"
        />
      ) : (
        <path
          d="M355 161l19-35h-11l19-31h-9l16-33 15 33h-8l20 31h-11l19 35Z"
          fill="#79ac83"
        />
      )}
    </>
  );
}

export function ServiceVan({ firm }: { firm: Firm }) {
  return (
    <svg
      aria-hidden="true"
      className="service-van"
      fill="none"
      stroke="var(--van-ink)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.3"
      viewBox="0 0 610 304"
    >
      <defs>
        <pattern height="5" id="print" patternUnits="userSpaceOnUse" width="5">
          <circle
            cx="1.5"
            cy="1.5"
            fill="var(--van-ink)"
            opacity=".42"
            r=".9"
            stroke="none"
          />
        </pattern>
        <g id="oak">
          <path d="M0 92V47" strokeWidth="6" />
          <path
            d="M-23 61c-21-2-21-29-7-32-4-16 9-26 19-24C2-11 24 0 24 13c16 1 18 20 13 25 15 22-10 35-22 29-6 10-32 8-38-6Z"
            fill="#8eaf7d"
          />
          <path
            d="M-23 61c-15-1-19-15-16-22 16 11 42 9 49-14 6 13 22 13 27 13 15 22-10 35-22 29-6 10-32 8-38-6Z"
            fill="url(#print)"
            stroke="none"
          />
          <path d="M0 77V29m0 34 20-16M0 53l-18-15" />
        </g>
        <g id="wheel">
          <circle fill="var(--van-ink)" r="32" />
          <circle fill="#b1c5c8" r="21" />
          <circle fill="white" r="15" />
          <circle fill="var(--van-ink)" r="6" />
          <path d="M-9 0h-2m20 0h2M0-9v-2m0 20v2" strokeWidth="3" />
        </g>
      </defs>
      <circle cx="455" cy="88" fill="#ffcc70" r="59" stroke="none" />
      <path
        d="M51 53h93c-2-11-12-16-23-14-6-25-40-23-45 2-13-4-23 1-25 12Zm364 30h117c-3-10-12-15-23-15-7-27-44-29-52-2-12-5-23 1-25 9-6-1-12 2-17 8Z"
        fill="#fff"
        strokeWidth="1.8"
      />
      <path d="M162 47q9 0 12 8 2-8 11-9m112-13q9 0 13 7 3-8 12-8m8 23q6 0 9 6 2-6 9-6" />
      <Neighborhood id={firm.id} />
      <use href="#oak" transform="translate(487 133) scale(1.1)" />
      <use href="#oak" transform="translate(541 91) scale(1.48 1.66)" />
      <use href="#oak" transform="translate(64 154) scale(.92)" />
      <path d="M12 244h581M31 258h494m10 0h31M62 276h48m355 0h48m23 0h8" />
      <path
        d="M13 240q-4-19 14-17 3-19 21-11 15-17 29 3 20-10 22 10 21-2 19 15Zm459 0q-2-17 17-21 11-20 25-7 9-15 25-6 16-17 27 8 24-6 20 26Z"
        fill="#a2bd78"
      />
      <ellipse
        cx="300"
        cy="264"
        fill="url(#print)"
        rx="207"
        ry="11"
        stroke="none"
      />
      <g strokeWidth="3.3">
        <path d="M140 109V89h13v20m141 0V89h13v20" fill="#9bacb6" />
        <path d="M98 79h253v14H98z" fill="#ffbb56" />
        <path d="M105 86h239" strokeDasharray="9 12" strokeWidth="7" />
        <path
          d="M101 243v-123q0-15 15-15h264q16 0 26 16l34 53 40 12q13 4 13 19v38Z"
          fill="#fff"
        />
        <path
          d="M103 184h227l19 30h142v20H102Z"
          fill="var(--paint)"
          stroke="none"
        />
        <path
          d="M102 179h232l19 29h138"
          stroke="var(--stripe)"
          strokeWidth="6"
        />
        <path
          d="M102 200h236l12 18h142v22H102Z"
          fill="url(#print)"
          stroke="none"
        />
        <path d="M353 119h29q6 0 11 9l30 47h-70Z" fill="#97d9e3" />
        <path d="m359 159 23-35m-16 44 22-34" stroke="#fff" strokeWidth="5" />
        <path
          d="M340 112v68l15 23v22h39l28-40m-298-71v57m228 15h14"
          strokeWidth="1.9"
        />
        <path d="M408 180v-16q0-6 7-6h7v22Z" fill="var(--van-ink)" />
        <path
          d="M95 231h69v16H95zm107 0h197v16H202zm250 0h47v16h-47Z"
          fill="#94a8b1"
        />
        <path d="M471 195h19l3 14h-17Z" fill="#ffcd61" />
        <path d="M100 186h10v32h-10Z" fill="#f75034" />
        <path
          d="M134 244a40 40 0 0 1 80 0m173 0a40 40 0 0 1 80 0"
          fill="#fff"
        />
        <use href="#wheel" x="174" y="236" />
        <use href="#wheel" x="427" y="236" />
      </g>
      <image
        height="64"
        href={firm.logo}
        width={firm.id === "princeton" ? 68 : 175}
        x={firm.id === "princeton" ? 141 : 142}
        y="111"
      />
      {firm.id === "princeton" && (
        <text
          fill="black"
          fontSize="21"
          fontWeight="850"
          stroke="none"
          x="211"
          y="139"
        >
          PRINCETON
          <tspan x="211" y="160">
            AIR
          </tspan>
        </text>
      )}
    </svg>
  );
}
