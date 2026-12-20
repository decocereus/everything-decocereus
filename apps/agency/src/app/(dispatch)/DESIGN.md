# Dispatch demo

An owner opens an email between jobs. Within five seconds they should recognize their shop, see an open slot on their board and hear their front desk pick up. By the end they should know exactly which call still needs them.

## First frame

Use the same workspace before, during and after playback. Put the phone on the left in dark slate. Put the schedule and customer texts on the right on white. Keep the earlier stop in place while the open slot directly under it becomes a work order. The time the receptionist offers, the window on the board and the text the customer gets must match. That's the visual payoff.

Remove the van and poster, ribbon, problem paragraph, separate player bar, chapter tiles, alternate-call link and closing essay. Keep the local detail in the caller's city, technician, service note and nearby stop. No autoplay, entrance sequence or cover over the board.

### Desktop dimensions

All measurements are CSS pixels at default text size. Include padding and borders in each box. Use a centered wrap with a maximum width of 1160, minimum side gutters of 32 and a 16 gap. Split the remaining width 43fr / 57fr with zero minimum track widths. The left and right edges of the header, headline, stage and close align.

| Region | 1440 × 900 | 1280 × 800 |
| --- | --- | --- |
| Wrap | x 140 to 1300 | x 60 to 1220 |
| Header including rule | 0 to 60 | 0 to 56 |
| Hero, top space + byline + gap + heading + bottom space | 24 + 18 + 6 + 52 + 22 | 18 + 18 + 6 + 48 + 18 |
| Stage, 492 phone / 652 right | y 182 to 662 | y 164 to 644 |
| Right stack | 284 board + 12 gap + 184 SMS | Same |
| Disclosure and transcript row | 662 to 706 | 644 to 688 |
| Closing strip | 706 to 798 | 688 to 780 |

Use the compact budget at heights up to 830. Use minimum heights and let content grow at zoom or with longer translations. At widths 960 to 1149 reduce the gutters to 24, card padding to 16 and heading to 38/42. Below 960 stack in reading order, cap the wrap at 620 and use the phone layout below. Scope all overrides to `.dispatch`, including the global sticky header and section scroll margin. Keep the header in normal flow.

**Header.** Keep Brand, a muted × and the real firm logo in a white row with a bottom rule. Use 12 gaps, a 22 mark, 16/20 wordmark and a 148 × 36 maximum logo box with intrinsic proportions, left aligned. Keep square marks square. Far right, one 44-high filled link, 16 horizontal padding, radius 10, "Book 15 min". Make this label specific to dispatch.

**Hero.** Left align "Built for {firm.name}" in muted 13/18 with the name at weight 600. Below, use a single h1. Set the second sentence in the firm's accent, upright. No subheading. Use these pairs in the existing headline tuple.

| Board | First sentence | Second sentence |
| --- | --- | --- |
| Jonas Software | Hear the call. | Watch Jonas book the job. |
| ServiceTitan | Hear the call. | Watch ServiceTitan update. |
| Dispatch | Hear the call. | Watch your board fill in. |

## Type and color

Use the app's Geist Sans throughout, Geist Mono for the elapsed counter only. Set tabular numerals on times. Heading 48/52, compact 44/48, weight 650, tracking −0.045em. Caption 23/30, weight 500, −0.025em. Card headings 17/22 at 620. Body and controls 15/21 at 450 and 600 respectively. Schedule 14/19 at 540. Metadata 13/18 at 450. Reset inherited tracking to normal on metadata, rows and controls. Use the existing line icons at 18 with a 1.7 stroke and a filled play triangle.

| Role | Value |
| --- | --- |
| Paper, cards, ink, secondary, rule | `#FAF9F6`, `#FFFFFF`, `#111827`, `#566170`, `#E1E4E8` |
| Phone, primary text, secondary text, divider | `#17212E`, `#FFFFFF`, `#C1CBD7`, `#384555` |
| Confirmed, held or delayed | `#146042` on `#E9F6EE`, `#804500` on `#FFF4DF` |
| Surface | Radius 18, 1px rule on white, shadow `0 2px 4px #11182705, 0 12px 32px #1118270A` |

Keep the six existing paint and stripe pairs. Remove the per-firm paper, ink and font overrides. Use sRGB mixes. For `--brand` mix 84% paint with 16% ink. For `--wash` mix 7% paint with white. For `--signal` mix 36% paint with white. Rounded reference values follow.

| Firm | Paint | Stripe | Brand | Signal |
| --- | --- | --- | --- | --- |
| Diablo | #C71915 | #13C3BD | #AA1918 | #EBACAB |
| Princeton | #BD0035 | #FF9865 | #A10433 | #E7A3B6 |
| Jordan | #006837 | #24ACD3 | #035B34 | #A3C9B7 |
| Guimarin | #C9540C | #F47521 | #AC4A10 | #ECC1A8 |
| Rock | #C8452B | #FFCE03 | #AB3E2A | #EBBCB3 |
| Rocket | #2F4395 | #1E73BE | #2A3C83 | #B4BBD9 |

Brand colors the heading emphasis, booking buttons with white text and the active board label on wash. Signal colors the active call selector, speaker label and played waveform on slate. Use stripe only for a 3px inset mark at the start of the new job. A red brand never means a failed booking. Show status in words. For a new firm default to ink, neutral wash and white signal until its pairs pass 4.5:1 for text and 3:1 for essential graphics on their actual backgrounds.

## Phone

Use 24 padding. Divide the 432 inner height into 44 for the header, 28 for location, 88 for playback, 44 for seeking, 20 breathing room and 208 for captions. Keep controls in the same coordinates in every state.

1. Handset icon and "Incoming call · 7:15 PM" at left. Use 9:15 AM for daytime firms. At right use two adjacent native pressed-state buttons, "Call 1" and "Call 2", each 64 × 44 with a 32-high inset pill. Selected uses signal with dark text. Show the city and job below as the sample title. Replace the title with the caller's name and street once spoken.
2. A white 172 × 52 button with a 20 play icon and "Play {seconds}s call" leads the next row. Round the actual demo duration to the nearest second. Keep the same width for Pause, Resume and Replay. To its right put a 36-high waveform of rounded 3px bars with 3px gaps. A 44 × 44 speaker button ends the row. Show "Sound on" or "Muted" beneath the wave. The initial frame must look playable with sound off at the device level too.
3. Use one native range with a 44-high hit area, 4px rail, 14px thumb and a right-aligned elapsed / total counter. Map it to the full recording. Keep chapter seeking via four compact time links in the expanded transcript using the existing chapter cues. No extra restart button.
4. Below a divider show one active speaker label, then one complete turn in white. Before play preview the actual first greeting. During playback change the label and line together. Never type out words. Reserve room for four lines and, at handoff only, the 44-high "Book 15 min" demo link. Use a white text link with an outward arrow here. Keep Replay available.

### What the owner hears

Record a real conversation or use voices that pass a listening check on a phone speaker. Start with the shop name immediately. For Guimarin use "W. B. Guimarin, this is Maya. How can I help?" For Diablo use "Diablo Plumbing, this is Kate. What's going on?" Maya Torres is the caller in Diablo's first example. Keep one receptionist per firm across both calls. Use the shop's familiar spoken name, natural contractions, a small pause for an answer and a distinct caller voice. Check pronunciation of names, cities, times and trade terms. No music, ringing delay, sales pitch or self-description as an assistant.

All twelve existing openings need new audio. Replace each MP3 and its script together, measure the new cue boundaries and duration, and verify the deployed asset isn't an old cached recording. Keep the ten cue roles. Cues 0 through 5 alternate "Front desk" and "Caller". At cue 6 the phone header changes to "Call ended" and the caption label to "Dispatch update". Keep any spoken follow-up separate from the conversation with a short pause and a distinct narrator. Use the same speaker mapping for the card, WebVTT and full transcript. Keep the simulation disclosure outside the conversation.

## Board, text and handoff

Keep both white cards mounted from the first paint. Use 20 horizontal insets. The board has a 52-high title row, 52 earlier stop, 64 featured stop and 116 detail area, including rules. Use a calendar icon, the exact `firm.boardTitle` and `scene.day` on the right. Set both stop rows on a 126 / flexible / 100 grid with 12 gaps. Align time and tech, job and city, then status. Use a light rule between stops. Keep the earlier 8 to 10 AM job from `firm.earlier` legible but secondary.

The second row begins as an actual open window with the skill and available tech. When the receptionist offers it, fill that same row with the job, city and technician. Use wash behind the new row. The bottom area carries the changing activity label above the customer, address and service note. Don't show details ahead of the caller. For example, Jordan's noon cutoff arrives at cue 5.

The message card has a 44-high header with a message icon, "Customer SMS", then the first name once known, and the message time at right. Reserve the rest for the latest exchange. Before booking show "Waiting for a booking" and the firm as sender. Use a right-aligned wash bubble with ink text and a smaller incoming neutral bubble on the left. Radius 14, padding 8 × 12, maximum width 88%. Keep the current exchange in view without an inner scroll. Use `scene.texts` for wording, timestamp and reply. Only show an actual reply. For a hold, show the customer's request first. Use "Sent automatically" in the header once sent if space allows.

| Audio cue | Board activity and row | Message |
| --- | --- | --- |
| Idle | Ready · Open | Waiting |
| 0 to 3 | Listening… · Open. Add the issue, then contact details as heard. | Waiting |
| 4 | Checking availability · Offered | Waiting |
| 5 | Logged in Jonas, Logged in ServiceTitan or Added to board after the verbal yes. Show Booked. | Preparing confirmation |
| 6 | Confirmed via SMS only with a YES reply. Otherwise show Confirmation sent. | Booking window and any reply |
| 7 | Updated arrival · Delayed. Change Tomorrow to Today for evening calls. | Revised ETA and any reply |
| 8 | ETA sent · En route, or Callback promised · On hold | Departure text, or the hold exchange |
| 9 and ended | Keep the final stop and replace only the detail area with one exception. | Keep the cue 8 exchange visible |

Drive every change from `sceneAt(firm, call, elapsed)`. Add the accepted state at cue 5 to the existing model, keeping SMS at 6. If the customer hasn't yet accepted at the start of the line, use the measured end of their assent. Keep the sample clock separate from elapsed audio. At cue 9 retain the last message time and text, since the texts array ends at index 2. Never index it with 3.

At handoff use an amber inset with a person icon, "1 for your dispatcher", a bold action and one short reason. For most calls the exception is **another job**. Say "Separate job" next to its city. For Guimarin, keep Darnell en route and show "Approve the chiller quote · Columbia" with "The mechanic needs approval before assignment." Use `scene.exception` for each firm. For Jordan AC alone, keep Grace on hold and show "Call Grace by 11:51 AM" with "She leaves at noon. Arrange a new time before sending Will." Never send an en route message for this case.

## At 390 × 844

Use 16 side gutters for 358 of content. A static 56 header has room for a compact 108-wide Decocereus lockup, 12 cross, flexible firm logo up to 106 × 30 and a 104 × 44 booking link with three 8 gaps. Drop the arrow. Below 370 keep the Decocereus mark with its accessible name and let the firm logo shrink. Leave the full firm name in the byline.

Use 16 top space, 18 byline, 4 gap, two 34-high heading lines at 30px and 16 bottom space. Break between sentences. The phone starts at y 178. Fit the opening state, Play, the whole board and the SMS heading in the initial viewport.

| Piece | Height | Adaptation |
| --- | --- | --- |
| Phone | 324 | 14 padding. Header 44, location 22, playback 54, range 44, caption area 132. Use 13px header, 56-wide call buttons, 148-wide Play and a shorter waveform. |
| Gap | 10 | |
| Board | 258 | 12 horizontal padding. Header 44, prior 46, featured 60, detail 108. Columns 88 / flexible / 76 with 6 gaps. Use 13/17 rows. Allow two lines for job and city. |
| Gap | 10 | |
| SMS | 174 | 12 horizontal padding, 38 header and 14/19 message text. Bubbles may use full width. |

Use 17/22 captions. Reserve the top 44 of the 132 caption area for the speaker label and the remaining 88 for four lines. At cue 9 put the mobile demo link on the right of the speaker label. Keep the controls still. Let longer copy grow the card. Keep tap targets at least 44 × 44. At 320 allow a second header line and hide the decorative bars before shrinking controls. No horizontal scrolling, clipping or truncating job details.

On the first explicit Play, if the stack extends below the screen, align its top once with 8px clearance. The 776 stack then fits in 844. Preserve focus. On shorter screens allow ordinary scrolling. Never chase cues, seek, pause, resume or call changes with automatic scrolling.

## Finish and behavior

Use a 44-high utility row below the stage. Keep "Simulated call with AI voices. No messages sent." separate from speaker labels, with "Transcript" on the right. Adapt the disclosure to the recording source. Use native details with the full transcript in flow. Stack the utility controls on narrow screens.

End with one white bordered strip, radius 14, padding 16 × 20, with a flexible comparison on the left and a 320-wide invitation on the right. Use aligned 88-wide labels, 14/20 copy and a 6 row gap. On phones stack the invitation underneath with a top rule. Use these defaults or equally short firm-specific lines.

- **Today** · Your dispatcher takes the call, books the visit and texts the customer.
- **Automated** · Your dispatcher only gets the jobs that need a decision.

Ask "Want to try this on your own board?" above the footer link "Book 15 min with Amartya". Keep `#start`, skip to `#demo`, `#your-team`, `DispatchTracker`, all three `DispatchBookLink` placements (`header`, `demo`, `footer`), booking attribution and `trackEngaged(firm.slug, "demo_play")` on the play path. Use the existing dispatch booking destination. Leave the main agency CTA unchanged. Review `firm.problem` separately for social metadata since hiding the paragraph leaves its descriptions in place.

Switching calls pauses the old audio, resets the scene to zero and preserves mute and keyboard focus. No autoplay on switch. Pause freezes the waveform and scene. Replay clears the handoff. Keep native keyboard seeking, visible 3px focus rings with 3px offsets, and accessible labels for icons and call choices including job names. Announce only major board changes politely. Avoid duplicate narration. If audio fails, visibly say "Audio unavailable. Follow the captions.", disable mute and retain the timed silent fallback, transcript and seek controls.

### CSS motion

Use the existing `--out: cubic-bezier(0.23, 1, 0.32, 1)`. Set press to 90ms, fade to 120ms, enter to 180ms and settle to 220ms. Use CSS only. No new dependencies.

| Event | Normal motion | Reduced motion |
| --- | --- | --- |
| Pointer press | Scale to .98 about center over 90ms, release over 150ms with out | Immediate |
| Playing | Alternate bar scaleY from .4 to 1 about center with ease-in-out, 320/410/490ms staggered by negative delays. Pause on buffering or pause. | Static waveform and explicit playing state |
| Caption or status | Fade new text in over 120ms. Leave its container still. | Immediate |
| Offered job | New row contents rise 5px into place with opacity 0 to 1 over 220ms, out. Only once per offer. | 100ms opacity only |
| Message or exception | New content rises 4px with opacity 0 to 1 over 180ms, out | 100ms opacity only |

Opt into movement under `prefers-reduced-motion: no-preference`. Keep pointer hover under `(hover: hover) and (pointer: fine)`. No animated dimensions, repeated row entrance on status changes, looping idle lights or delayed state changes. Render seeks and keyboard changes immediately. The audio clock owns the sequence.

### Acceptance checks for implementation

- Inspect all six logo pairs, both calls each, at 1440 × 900, 1280 × 800 and 390 × 844. Check 320, short landscape, 200% text and reduced motion. The first tap must start the correct firm without moving the controls off screen.
- Listen to all twelve openings on a phone. Verify the script, transcript, VTT, timestamps, duration and speaker labels against the final audio. Reject any robotic introduction or mismatched speaker.
- Seek forward to handoff, back before booking and across the day change. Switch calls while playing. Check mute, pause, replay, failed audio and keyboard-only navigation. No stale text, duplicate job, early confirmation or page jump.
- Verify the held Jordan visit and the separate Guimarin quote. Inspect tracking for play and all three booking placements with attribution intact. The simulation must never contact a customer or write to a real board.
