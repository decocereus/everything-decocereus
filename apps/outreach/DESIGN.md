# Outreach

The private control plane for Decocereus outreach. Agents use Treg to find established businesses and startups with recurring operational work, research the decision-makers and prepare outreach through the Agent API. Amartya reviews each lead, edits the draft if needed and sends it or skips the firm. He can then track engagement, read booking responses and join calls. All four views open the same firm dossier. Closing it restores the originating row, event or date.

## Visual system

This is a decocereus tool, so it follows “Back of house” in `.agents/skills/decocereus-design/SKILL.md`: a milk page, white panels, navy ink and cobalt for actions, links and today. Use space to group related details and light separators between records. Buttons, inputs, funnel cards, menus and dialogs have a 1.5px navy outline. Buttons stand on a 2px navy edge and press down onto it. Only the selected funnel card and an open dialog get the hard offset shadow. No soft shadows. Green means connected, booked, verified or live. Orange is the focus ring, the dot in the mark and the outbox in the drawing.

Use the existing Geist Sans and Geist Mono variable fonts. Set the root to 16px, color scheme light and the browser theme color to the canvas. The brand tokens (`--milk`, `--ink`, `--blue`, `--edge` and the rest) come from the skill’s `brand.css`, which loads in its own layer below this app’s components. The Tailwind v4 theme in `src/app/globals.css` points at them:

```css
@layer theme, base, brand, components, utilities;
@import "tailwindcss";
@import "../../../../.agents/skills/decocereus-design/brand.css" layer(brand);

@theme {
  --spacing: 0.25rem;
  --color-canvas: var(--milk);
  --color-panel: var(--raised);
  --color-soft: var(--milk);
  --color-hover: #f5eedb;
  --color-row-hover: #fffaec;
  --color-line: #13235526;
  --color-divider: #1323551a;
  --color-input: var(--ink);
  --color-ink: var(--ink);
  --color-secondary: #3a4365;
  --color-muted: #565e79;
  --color-icon: #565e79;
  --color-primary: var(--blue);
  --color-primary-hover: #1c39b8;
  --color-primary-down: #182f9c;
  --color-selection: #d6e3ff;
  --color-sent: #48506c;
  --color-sent-bg: #f1ebdb;
  --color-viewed: #1f3fc4;
  --color-viewed-bg: #e4edff;
  --color-engaged: #8f4500;
  --color-engaged-bg: #ffe9d6;
  --color-clicked: #6540b3;
  --color-clicked-bg: #f1eafd;
  --color-booked: var(--ok);
  --color-booked-bg: #e2f4e9;
  --color-live: #10a36f;
  --color-call: #eef8f1;
  --color-call-line: #0478573d;
  --color-danger: var(--bad);
  --color-danger-bg: #ffecec;
  --color-scrim: rgb(16 29 76 / 34%);
  --radius-control: 0.625rem;
  --radius-segment: 0.75rem;
  --radius-panel: 0.875rem;
  --radius-dialog: 1rem;
  --shadow-edge: 0 2px var(--ink);
  --shadow-menu: 3px 4px rgb(16 29 76 / 16%);
  --text-meta: 0.75rem;
  --text-meta--line-height: 1rem;
  --text-control: 0.8125rem;
  --text-control--line-height: 1.125rem;
  --text-body: 0.875rem;
  --text-body--line-height: 1.25rem;
  --text-section: 1.125rem;
  --text-section--line-height: 1.5rem;
  --text-title: 1.3125rem;
  --text-title--line-height: 1.75rem;
  --text-total: 2rem;
  --text-total--line-height: 2.25rem;
  --container-workspace: 80rem;
  --breakpoint-dialog: 37.5rem;
  --breakpoint-list: 47.5rem;
  --breakpoint-calendar: 58.125rem;
  --breakpoint-journey: 68.75rem;
  --ease-settle: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-shift: cubic-bezier(0.65, 0, 0.35, 1);
}

@theme inline {
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
}

:root {
  --press: 90ms;
  --feedback: 140ms;
  --dialog-in: 180ms;
  --sheet-in: 220ms;
  --overlay-out: 150ms;
  --reject: 230ms;
  --arrival: 850ms;
  --gutter: 96px;
  color-scheme: light;
}
```

Use body at weight 420 with −.012em tracking, controls at 520, names at 580 and headings at 620 with −.03em tracking. Totals use 600 and −.04em. Set tabular figures for counts, rates, dates and times. Use mono only for identifiers or technical values. Keep notes at 14/22 and readable at 200% zoom.

Use 4px between related lines, 8px inside control groups, 12px between icon and name, 16px between fields, 20–24px panel padding and 32px between sections. Panels have a single 1px line. Quiet actions have no outline until focus. Controls are 36px high with 12px horizontal padding. Use 44px targets on touch and 16px form text on phones. Keep one-pixel borders light. Interactive states also have text, icons or shape cues. Focus is the brand’s 3px orange ring, 2px out. Draw icons in a 24-unit viewBox with 1.75-unit round strokes, 16–18px in controls and 14px in badges.

## Architecture and interaction

Use App Router server components for the session boundary and shell. Keep Convex subscriptions, filters, clock, clipboard and overlays in client components. Use the local shadcn source wrappers backed by `@base-ui/react`. Add missing wrappers from Base UI only. No Radix, calendar suite or motion dependency.

| Element | Implementation |
| --- | --- |
| Views, month/agenda and Email/LinkedIn | Tabs with roving focus and labelled panels. Preserve each view's filters, month and scroll. |
| Filter cards | Native buttons with aria-pressed and a readable conversion explanation. |
| Bot filter, lead filters and touch choices | Switch with a visible label. RadioGroup for exclusive filters. Menu with radio items for tracked links. |
| Forms | Field, Input, Select, RadioGroup, native textarea and date/time inputs. Combobox for a searchable firm picker. |
| Sheet, Setup, Add prospect, Add booking | Dialog with Portal, Backdrop, Popup, Title and Close. AlertDialog for discarding edits. Popover for a crowded calendar day. |
| Feedback | Tooltip for secondary hints and absolute times. Inline errors and a polite status region for copy, save and connection changes. |

Keep the underlying page inert while a dialog is open. Lock document scroll, trap focus and restore the trigger on close. If the row disappears, focus its list heading. Use one scrolling body inside an overlay, with a sticky header and action footer. Allow Escape and backdrop dismissal through the same unsaved guard. Keep visible actions keyboard reachable. Decorative SVGs are hidden from screen readers. All icon-only buttons have an accessible name.

## Login

Center a 320px column on the canvas, with no card: the machine beside its outbox (`src/assets/outbox.svg`, drawn by `pnpm draw`), the mark and “Outreach” at 32px, a persistent Password label, a 44px input with Show password / Hide password, then a full-width primary Unlock button. No dashboard chrome. Allow scrolling on short screens.

Autofocus the password, allow paste and password managers, set autocomplete to current-password and submit on Enter. Keep the caret when revealing the password. Disable duplicate submits and show “Unlocking…” without changing width. On rejection, select the input and announce “Incorrect password. Try again.” Keep a network failure distinct and offer Retry. Never ship sample passwords or a bypass.

## Header

Center the 76px header contents and the page on the same 1280px measure. Place the 26px mark, Outreach at 19px and a small Live badge on the left. The dot stays still. Show Live only while Convex is connected. Use Connecting or Reconnecting with a hollow indicator otherwise. Keep the last results visible and identify stale data. A working subscription says nothing about Cal.com delivery.

Leave 32px to the segmented Leads, Pipeline, Calendar and Activity tabs. Use a cream track with 4px padding and a white active segment with a navy outline. Open Pipeline on load. Keep the active tab steady as data arrives. Leads counts distinct `lead` and `draft` firms before search or filters. Use a cobalt count on pale blue when waiting and a neutral badge at zero. Calendar counts upcoming calls. Reserve space for both badges.

Right align a quiet secondary + Prospect button, Setup and Lock. Open Setup over the current view. Lock ends the session and returns to login. Preserve existing server checks and authenticated Convex access.

## Leads

Place a segmented filter above the queue beside search by firm, owner or email. Default to All waiting. Ready to send includes `draft` firms with an email address, subject and body. Needs review includes new `lead` firms and incomplete drafts. All waiting combines both groups. Skipped shows only `skipped` firms.

Use full-width white `.data-panel` rows with 20–24px padding and faint separators. Keep the reading order on small screens.

| Area | Content |
| --- | --- |
| Firm | Mark and firm name above "San Ramon, CA · ~30 staff". Show a quiet Owner-led chip when confirmed or an amber PE flag for a reported investor or ownership change. |
| Evidence | Owner and email with a compact confidence pill. Use emerald for Verified, amber for Unverified and neutral for Pattern. Follow the job role with a two-line pain quote, a savings pill such as ~$34k/yr and an emerald Demo live link or neutral No demo yet. Omit absent research. |
| Actions | Cobalt Review & Send opens the dossier with the Email panel in view and focus on its heading. Quiet Skip saves `skipped` and removes the firm from All waiting. |

Announce the skipped firm in a brief status message with keyboard-accessible Undo. Undo restores the previous status. Agent updates must preserve `skipped` so the firm stays out of the queue. Keep skipped rows available for inspection without send actions.

## Pipeline

Show active outreach, including sent firms, engagement and bookings. Keep waiting and skipped firms out of Pipeline. Start 32px below the header with five separate equal-width filter buttons, 14px apart. Use 18–20px padding. A small stage icon and label sit above a left-aligned tabular total. Put a small step percentage at the opposite baseline. Sent has no preceding step. Use a soft neutral pill for rates, mint for Booked. A selected card has a cobalt edge and 3px translucent focus halo. Click again or clear the named filter beside Prospects to reset.

Use the existing funnel helpers. Count distinct firms independently at each stage. Sent comes from outreach status. Viewed, Engaged, CTA Clicked and Booked require their own evidence. A booking can skip the click. Match cancellations to bookings. For each rate use the intersection with the previous set divided by the size of that previous set, rounded to a whole percent. Show “—” for zero denominator. Explain the fraction on focus or hover. A card filters to its full membership, including firms that progressed further. Search narrows that result without rewriting the funnel.

Leave 32px to the Prospects heading and result count. Align Hide bots & tests, on by default, and a 208px search field to the right. Search firm, owner and email. Share the visibility preference with Activity and detail. Filter evidence before computing progress, place, stage and counts. Keep the list order stable during live updates.

Use a rounded white table with a 42px pale header and 80px minimum rows. Use 22px outer insets, 14px gaps and faint horizontal separators. No internal vertical rules. The full row opens the dossier via a stretched firm-name button. Keep link actions separate in the focus order and above its hit area.

| Column | Width | Content |
| --- | --- | --- |
| Firm / Contact | 1.5fr | 38px rounded firm mark or deterministic initials, wrapping firm name, owner or email below. Use “No contact” if absent. |
| Stage | min 120px, .64fr | Highest observed stage. Use a 24px tinted badge with text and icon. Sent uses a neutral cream, Viewed blue, Engaged amber, CTA Clicked violet and Booked emerald. |
| Journey | 1.04fr | Strongest observed action and relevant context. “Clicked header CTA” over “Played demo · e1”. Dwell alone never implies a play. |
| Next call / Last activity | 1fr | Green calendar icon and relative day over time and zone. Otherwise show relative activity and location when known. Include the exact timestamp on focus. |
| Outreach | 144px | One split Copy link button. The smaller end shows the selected touch and a chevron. Keep Copy link on one line. |

The menu spells out e1 First email, e2 Follow-up email and li LinkedIn. Default by channel and remember each firm's selection across the list and sheet. Use `trackedUrl(slug, touch)`. Copying never marks a send. Show a check and Copied for 1.5s on success. On denial show the selectable URL and manual copy instructions.

## Calendar

Choose Month and Agenda as the two views. Keep a shared month cursor with previous, next and Today. Show the month and year on the left and the operator zone, view switch and Add booking on the right. Use Asia/Kolkata by default, displayed as IST · UTC+5:30. Derive dates from instants with Intl and IANA zones, including daylight saving and date changes. Keep “today” and relative times current while open.

On desktop use a flexible calendar, 22px gap and 322px Upcoming calls column. Start weeks Monday. Center muted weekday names above a seven-column grid with 104px minimum days. Soften adjacent months. Put today in a solid cobalt circle. Each event button shows local time over the firm or attendee. Use emerald for upcoming, neutral for past, and rose with struck name for cancelled. Include status, date, time, attendee and firm in the accessible name. For more than two events offer “+N more” and a day popover with the full sorted list. Use native table semantics with weekday headers and focusable event buttons. Agenda lists the same month's calls by date and time with full labels, including cancelled calls.

Upcoming calls spans months and sorts active bookings by start. Show the count, a small date tile, “In 3 hours” or “Tomorrow, 9:30 PM”, firm, attendee and duration. Use “Now” during a known call window. Include Join call only for an active booking with a valid meeting URL. Open the call in a new tab without opening the dossier. Clicking anywhere else opens that specific booking in its firm's sheet. Keep today's calls visible when paging months. Display an empty month and an empty upcoming list independently.

The badge counts calls, while the funnel counts firms with uncancelled bookings. Do not infer attendance from elapsed time. Label past events Past unless completion is known. A scheduling confirmation alone does not mean the call happened. A reschedule replaces the old active slot and retains its history. Repeated receipts for a provider UID must not create duplicate calls.

**Booking entry and attribution.** Add booking opens a 510px dialog with a searchable firm, attendee name/email, start date, time, zone, duration, optional meeting URL and notes. Validate the instant and positive duration, flag matching bookings and preserve inputs on failure. Explain that a manual record updates Outreach only. For an unmatched provider booking, show the attendee, an Unlinked label and Link to firm. Open a searchable picker with firm, slug and owner. Confirm the match before associating the original UID. Keep unlinked bookings on the calendar and out of per-firm totals. If time is missing, offer a Needs time list instead of assigning an arbitrary date.

## Activity

Center a 900px-wide feed. Put the shared hide switch and All firms picker beside Activity. Group newest first under Today, Yesterday and Earlier in the operator zone. Each row has a tinted event icon, bold firm followed by a plain-language verb, location and touch below, and a right-aligned time. Show test and bot flags explicitly when included. Open the corresponding dossier on activation. Route unlinked events to attribution. Highlight only new arrivals after the initial subscription. When scrolled down, keep the current row still and offer “N new events” above. The recent feed is capped. Load the full firm timeline separately.

## Firm dossier

Open a 550px right-side sheet over a 34% ink scrim. Use a milk background and a navy left edge. Keep 24px gutters. The sticky header pairs the firm and stage with Close. For a live demo, show the untracked prototype URL at `agents.decocereus.com/<slug>` with an external-link icon.

### Call details

Prioritize the selected event, otherwise the next active call, then the most recent booking. Omit the block when none exists. Provide a date picker for multiple bookings. Use a mint panel with 18px padding, subtle green line and 14px corners. Pair Confirmed, Rescheduled or Cancelled with duration. Set the operator date and time at 20/26. Show the attendee's local time, date if different and zone beneath. Place attendee name and email beside Join meeting. Keep cancelled and past calls quiet and remove Join. Show each original booking question above its answer as plain text, preserving line breaks. Distinguish an absent answer from a failed read.

### Send outreach

Place a white card directly below Call details, or first when there is no booking. Show it for `lead` and `draft` firms or whenever `emailSubject` or `emailBody` exists. For a `sent` firm, collapse the saved message under Sent email with the send time. Keep sent and skipped messages read-only.

Default to Email. Add a compact Email / LinkedIn switch only when `linkedinNote` exists.

- **To** shows `Owner Name <email>`, the confidence pill and Copy email. Use the firm's contact even when a different attendee booked the call.
- **Subject** shows a selectable line with Copy subject.
- **Body** preserves paragraphs and highlights the firm's clickable first-email prototype URL ending in `?s=e1`. Keep it independent of the tracked link selector. Provide Copy body and an Edit draft toggle for subject and body. Save edits to Convex using the same safeguards as Edit details.
- **Open in Mail** is the cobalt action. One click opens a `mailto:` with the displayed recipient, subject and body encoded together. If anything is missing, point to Edit details or Edit draft and disable the action. Keep the copy controls available if Mail cannot open.
- **Mark sent** records `sentAt` once and sets `sent` on the same firm. Only use it after sending in Mail. Opening Mail or copying text leaves the status unchanged. Block duplicate clicks while saving. On success move the firm into Pipeline and update the Leads badge. On failure retain the draft and offer Retry.

LinkedIn shows the connection note with a live character count. Keep it under 300 characters. Include Copy note and an external Open LinkedIn link when `linkedinUrl` exists.

### What we know

Always show Owner, Email and Status. Use "Add owner" or "Add email" for missing contact details. Omit empty optional rows. In two columns, show available location, staff count, job role with an external Job Post link, ownership, estimated savings with units and assumptions, and website. Give the full pain quote and Prep notes their own full-width rows. Keep booking answers separate. When available, end with a muted source and date such as "Sourced via Treg · Dec 19".

Edit details reveals labelled fields for manual overrides, including missing facts, channel and multiline prep notes. Reuse existing notes. Never infer savings from incomplete data.

### Saving edits

Keep a local draft. Show Unsaved changes with Cancel and Save changes in a sticky footer. Disable Save when unchanged or pending. Allow Cmd/Ctrl+Enter. Keep errors inline and retain the draft. After authenticated Convex acknowledgement, show Saved, update the list and return to read mode. Live updates must never overwrite dirty fields. Present conflicting changes for review. On dismissal, navigation or Lock while dirty, offer Keep editing and Discard changes. Protect a dirty draft during page unload.

### Tracked link and engagement

Share the row's touch state. Place a compact e1 / e2 / li selector opposite the heading. Show the full selectable URL ending in `?s=<touch>` with one Copy link button. Wrap long slugs safely.

Summarize observed views, demo play, CTA placement, place and touch in a compact line. Follow with an oldest-first timeline connected by a faint vertical thread. Include every recorded view, engagement trigger, send when known, CTA, booking change and cancellation. Each line pairs icon and verb with timestamp. Distinguish touch at event time from the currently selected link.

**Data required for implementation.** Current event fields include booking UID, start, attendee name and email. Persist provider state, replacements, end or duration, attendee zone, meeting URL and booking questions/answers where available. Manual and unlinked records need explicit provenance and attribution. Store research, source, draft and send details on the firm. Preserve authenticated reads and writes. Render provider text safely, validate HTTPS meeting destinations and avoid exposing private notes in page URLs or logs.

## Setup and Add prospect

Use centered 510px dialogs, 24px padding, 18px corners and max height calc(100dvh - 32px). Keep the page behind still.

### Setup

Setup shows the Cal.com webhook URL `https://agents.decocereus.com/api/webhooks/cal`, Copy URL and the last receipt with time and zone or “No webhook received yet”. Explain that the operator opens `https://agents.decocereus.com/?internal=1` in each browser to exclude it. Include Copy opt-out URL. Send test event shows Sending, then Waiting for event, then Test received with time only after the matching flagged event returns. Keep this visible with tests hidden. Distinguish a successful activity test from webhook delivery. Include timeout and Retry.

### Agent API in Setup

Show the Convex base URL `https://utmost-wolf-519.convex.site/api` and these paths relative to the site origin.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/prospects` | Check existing firms and skipped leads. |
| `POST /api/prospects/upsert` | Add or refresh a firm with research and drafts. |
| `PATCH /api/prospects` | Update selected prospect fields. |
| `GET /api/bookings` | Read bookings. |
| `GET /api/summary` | Read the outreach summary. |

The **Copy agent instructions** button puts this prompt on the clipboard. Only the agent reads the local config. Keep credentials out of the browser and clipboard.

> Read credentials locally from `~/.config/decocereus-outreach/config.json`. Use the API at `https://utmost-wolf-519.convex.site/api`. Never print credentials. Check `GET /prospects` first. Use Treg to find established businesses and startups with steady demand and costly manual work. Prioritize US service operators and startups with field or back-office operations. Find the person who owns the workflow. Preserve skipped firms, sent records and manual edits. Use `POST /prospects/upsert` for leads and `PATCH /prospects` for corrections. Include source, owner, email confidence, job post, staff size, pain quote, savings estimate, email draft and LinkedIn note when available. Leave drafts for my review.

### Add prospect

Ask for Firm name and suggest a lowercase hyphenated slug until manually edited. Show the resulting prototype URL and explain that saving does not publish a page. Validate unique slugs against `^[a-z0-9-]{1,80}$`. Default to Email and `lead`. Leave optional research and drafting to the dossier. Keep Cancel and Add prospect visible. On success open Leads on All waiting, clear filters hiding the new firm and focus the new row.

## Responsive rules

At 760px and below, stack the firm, evidence and actions. Put search below the filters. Let the tabs and filters wrap in pairs when needed. Wrap long addresses and URLs without separating copy buttons from their fields.

| Width | Layout |
| --- | --- |
| More than 1100px | 48px minimum gutters, max 1280px content. Single header row, five cards, full table, two calendar columns. |
| 931–1100px | 24px gutters. Hide the Journey column first. Keep history in the sheet. Use 282px for upcoming calls and a 14px gap. |
| 761–930px | Tabs take a second full row. Keep five compact metrics. Put upcoming calls above the calendar in two columns. |
| 601–760px | 16px gutters. Use a 3 + 2 metric grid, 8px gaps. Rows become list items with name and badge above time and copy. Put filters below the heading. |
| 600px and below | Stack upcoming calls above the month. Show the next two and a Show all action. Use compact time buttons with names in Agenda and full accessible labels. A busy day opens a day list. Make dialogs and sheets full-screen with safe-area padding, single-column fields and keyboard-safe footers. |
| 375px and below | Collapse + Prospect to a labelled plus icon. Compact the connection indicator and card labels. Allow wrapping in calendar controls. Keep all five counts visible. |

## Motion and states

Use CSS for transitions. Animate transform and opacity. Skip entrances on frequent keyboard operations. Keep filters, focus, dates, live counts, rows and tab switches immediate. Hover only on fine pointers with hover capability.

| Trigger | Behavior |
| --- | --- |
| Press and feedback | Scale the button face to .98 over press, with its hit area fixed. Swap copy/check over feedback with settle. Move the switch thumb 11px over feedback with shift. |
| Dialog or menu | Fade and scale .98 to 1 over dialog-in with settle. Anchor menus to the trigger edge. |
| Sheet | Fade and translate from 28px right over sheet-in with settle. Fade the backdrop in parallel. Reverse from current values over overlay-out. |
| Incorrect password | One linear reject shake of the field at 0, −4, 3, −2, 0px. Keep error text still. |
| New activity | Fade a mint background layer from .85 to 0 over arrival with ease-out. Never pulse Live or replay on navigation. |

Under reduced motion, eliminate spatial transforms, shake and delays. Snap controls to their final state. Keep static arrival tint briefly, copy text, focus and errors. Avoid animating layout, shadows or blur.

Keep header and labels steady on load. Use static row and number placeholders with aria-busy until the first results arrive. Never show zero for unknown totals. Keep prior results during refresh. Offer Retry in the failed region. Distinguish "No leads waiting", "No outreach sent", "Clear filters", "No calls this month", "No upcoming calls" and "No events recorded".

## Acceptance checks

- At 1440, 1024, 768, 390 and 320px verify long firm names, large counts, full CTA labels, link copying, calendar controls and keyboard-safe saving.
- Check lead counts and filters as agents add and update firms. Test Skip, Undo and a repeat import of a skipped firm. Check that copied agent instructions contain no credentials.
- Review two firms in succession. Check each Mail recipient, subject, line breaks and tracked URL against the saved draft. Verify only Mark sent changes status and a retry preserves the first timestamp.
- Trace a booked firm from Pipeline, Calendar and Activity to the same record. Test two bookings for one firm, a reschedule across midnight, a cancellation, a missing URL, an unlinked booking and a daylight-saving change.
- Check an independent booking without a click, duplicate views, hidden tests, a disconnected feed and denied clipboard access. Compare each card with the filtered firms.
- Use keyboard alone to unlock, change tabs, filter, copy, mark sent, open a booking, edit and dismiss. Check focus restoration, failed saves, the unsaved guard, reduced motion and 200% zoom.
