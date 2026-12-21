# Dispatch demo: the living movie

An owner opens an email between jobs. Within five seconds they should see their own shop in a warm illustrated street, read their front desk picking up, and watch a job land on their board. By the end they should know the one decision still left to them.

The page is a short illustrated film in the Daybreak Café style of the agency home page. It plays silently on arrival, loops, and turns into the real recorded call the moment the owner asks to hear it. Below it, warm paper carries the plain comparison and the invitation.

## Story in four beats

Every call has ten cues, recorded by human voices. Beats are fixed cue starts: `[0, 6, 7, 9]`.

| Beat | Cues | What the scene shows |
| --- | --- | --- |
| The call | 0–5 | Caller on the street, phone ringing at the desk, the open slot on the board shows the hour and a dash |
| Booked | 6 | Ring stops, the ticket lands in the slot, the caller gets a confirmation text, the caller's face relaxes |
| New arrival time | 7–8 | The tech runs late, the ticket shows the amber clock, the text updates with the new time |
| One decision | 9 | A yellow sticky note lands on the desk with the single action for a person |

Jordan's AC call ends differently: the visit is put on hold and the note says "Call Grace by 11:51 AM". That's the case where the shop wants a person.

After-hours firms (Diablo, W.B. Guimarin, Silver State) open at night: moon, stars, the rooftop unit's alarm flashing, the clock at 7:15 PM. At beat 3 the scene crossfades to the next morning: sun, alarm off.

## Stage

Full bleed in the firm's stage color. Everything on it is cream `#fff9e9`.

- **Masthead.** The white decocereus mark × the firm logo, with an underlined `Book a call ↗` far right (placement `header`). The masthead logo is light: transparent logos get a cream silhouette (`mark: "white"`). Diablo, Rock, Stewart, Silver State and Mr. Holland’s keep their original colors on a cream pill (`mark: "pill"`), because their logos have opaque backgrounds, cartoons or detailed badges.
- **Cue line.** Geist Mono, small: who is speaking · city, state · clock.
- **Caption.** Geist display, `clamp(34px, 4.4vw, 68px)`, weight 560, tight tracking, at most two short lines. One phrase gets the curved orange underline. Captions come from `call.lines`, not the raw transcript. Each line is a start time, the text (`|` breaks the line) and an optional underlined phrase. Without a phrase, the underline falls on the last two words. Lines before cue 6 never mention AI.
- **Controls.** "Hear the call" (cream pill), Pause/Play, four beat dots, Replay. At beat 4 an underlined `Book 15 min ↗` (placement `demo`) joins the row.
- **Scene.** One `1600 × 596` SVG. The left third is the street and exterior. The right two thirds are the office, with Maya and Leo at the desk, the board, the cat and the sticky note.

### Palettes

Stage colors keep cream type above 7:1. `wall` is the office back wall, a lighter shade of the stage.

| Firm | Stage | Wall | Cream contrast | Desk voice | Board |
| --- | --- | --- | --- | --- | --- |
| W.B. Guimarin, Columbia SC | `#963509` | `#b74d21` | 7.11 | Maya | Jonas Software |
| Rocket Cooling, FL | `#233884` | `#3754b5` | 10.14 | Rachel | Dispatch board |
| Rock Plumbing, Heating and Air, CO | `#8f2519` | `#b0412c` | 8.17 | Lauren | Dispatch board |
| Diablo Plumbing, CA | `#8e1917` | `#b23a2a` | 8.68 | Kate | ServiceTitan |
| Princeton Air, NJ | `#850b2c` | `#a8304a` | 9.60 | Claire | ServiceTitan |
| Jordan Air Heat Plumbing, GA | `#064d2d` | `#1f7048` | 9.48 | Hannah | Dispatch board |
| Stewart Plumbing, Southaven MS | `#2b4596` | `#4a66bd` | 8.34 | Megan | ServiceTitan |
| Silver State HVAC, Las Vegas NV | `#0a5677` | `#1f7699` | 7.65 | Tessa | Dispatch board |
| Mr. Holland’s Home Services, WI | `#0d4670` | `#2a6492` | 9.39 | Nora | Dispatch board |

Accent stays the agency orange `#ff8547`. The ticket's attention states use amber. The browser theme color matches the stage.

### Exteriors

Each firm has a backdrop, an exterior and two callers in `scene/<id>.svg`. The van carries the firm logo in its original colors.

- **Guimarin.** A brick downtown storefront with a striped awning. A rooftop chiller with an alarm light that flashes at night.
- **Rocket.** A Florida stucco house with palms. A condenser on the pad breathing steam.
- **Rock.** Snow-capped Front Range peaks behind a craftsman home with a slate roof and stone piers, a pine, and a condenser with snow on the lid.
- **Diablo.** The golden Mount Diablo hills behind a clay-tile bungalow with an arched window, an oak, and a strapped water heater with copper pipe.
- **Princeton.** A brick colonial with a slate roof, chimney, dentils, shutters and a pediment door, distant pines, and a heat pump.
- **Jordan.** A mint craftsman with a blue roof and porch, Georgia pines, a round shade tree, and an AC unit with heat shimmer.
- **Stewart.** A red-brick ranch with a slate roof and porch, pines, a magnolia in bloom, and an AC unit with heat shimmer.
- **Silver State.** Red-rock ridges behind a stucco plaza with a teal awning, a palm, and a rooftop unit with an alarm light that flashes at night.
- **Mr. Holland’s.** Evergreens behind a red farmhouse with snow on the roof edge, a pine, a snow-lidded condenser, and a furnace flue breathing steam.

## Playback

- A rAF clock drives everything. Muted, it runs at 1.1×. With sound on, the audio's `currentTime` drives it. React state changes only when the caption line or cue changes.
- It autoplays muted when the page loads and loops silently at the end. It pauses when it's offscreen or the tab is hidden, unless sound is on.
- "Hear the call" (or tapping the scene) starts `/dispatch/<call>.mp3?v=2` at the current moment, at 1.1× with `preservesPitch`, and fires `trackEngaged(slug, "demo_play")`. The button becomes Mute. If audio fails, it reads "No audio" and the movie keeps playing.
- The dots and the transcript chapters seek. Replay starts from zero. The Call 1 · Call 2 toggle sits under the stage on paper.
- Scene state lives in data attributes on `.stage` (`data-call`, `data-booked`, `data-decision`, `data-night`, `data-running`). CSS does the rest. When `data-running` is false, every animation pauses.

### Phone (≤ 820px)

The scene keeps its full width and sits in a horizontal scroller about 45svh tall. The camera pans by beat: caller, then desk, back to the caller for the text, then the note. The owner can swipe across the scene. Type and controls shrink, and Replay becomes icon-only.

### Motion

Idle loops are borrowed from the café: blinking, glancing, typing, steam, the cat breathing. Events are the ticket landing, the bubble popping in, and the note sticking with a small overshoot. The night-to-morning change is a 1.2s opacity and translate crossfade. Under `prefers-reduced-motion: reduce`, there are no loops and no transitions, so states swap instantly and the camera jumps.

## Paper

Below the stage, warm paper `#fff9e9` with ink type.

- **Today / With this _running_.** Two short columns in the firm's own words (`today`, `running`), with id `your-team`.
- **Utility row.** "Simulated call · No real messages sent" and the call toggle.
- **Full call transcript.** A `<details>` holding the call switcher, the four chapter jumps and every cue with clock and speaker.
- **Invite.** "Want to see this hooked up to your real board?" with `Book 15 min with Amartya ↗` (placement `footer`).

Keep `#start`, the skip link to `#demo`, `DispatchTracker` and all three booking placements.

## Files

| File | Role |
| --- | --- |
| `firms.ts` | Firm data: palette, desk name, logo treatment, copy, calls |
| `calls.ts` | Cue timings matched to the MP3s and the curated caption `lines` |
| `playback.ts` | Pure helpers: beats, `sceneAt`, captions, speaker names, text fitting |
| `scene-art.ts` | Build-time composition of `scene/base.svg` with `scene/<id>.svg`, logo and board placeholders |
| `scene/` | Shared office and van (`base.svg`) and the nine firm exteriors. All defs ids are `ds-` prefixed and unique |
| `dispatch-scene.tsx` | The SVG with live overlays: board ticket, text bubble, sticky note |
| `demo.tsx` | Client player: clock, audio, controls, camera, transcript |
| `dispatch-page.tsx` | Page shell: masthead, stage, paper, invite |
| `dispatch.css` | Overrides scoped to `.dispatch`, on top of the café styles |

`tests/dispatch.test.mjs` checks:

- The recordings, cues and captions stay in step.
- The four beats.
- Night-to-morning on the after-hours firms.
- The Jordan hold.
- Contrast.
- Scene file structure.
- Every booking link and anchor the page must keep.
