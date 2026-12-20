"use client";

import {
  ConvexProvider,
  ConvexReactClient,
  useConvexConnectionState,
  useMutation,
} from "convex/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Tabs, TabsPanel } from "@/components/ui/tabs.tsx";
import { TooltipProvider } from "@/components/ui/tooltip.tsx";
import { UNKNOWN_FIRM, upcomingCalls } from "@/lib/bookings.ts";
import { defaultTouch, type FunnelStage, type Touch } from "@/lib/funnel.ts";
import { type LeadFilter, waitingCount } from "@/lib/leads.ts";
import { cursorOf, type MonthCursor, shiftMonth } from "@/lib/time.ts";
import { api } from "../../../convex/_generated/api.js";
import { Activity } from "./activity.tsx";
import { AddBookingDialog } from "./add-booking.tsx";
import { AddProspectDialog } from "./add-prospect.tsx";
import { Calendar, type CalendarMode } from "./calendar.tsx";
import { type ConnectionStatus, Header, type View } from "./header.tsx";
import { useLiveQuery, useNow } from "./hooks.ts";
import { Leads } from "./leads.tsx";
import {
  buildModel,
  matchesSearch,
  type Searchable,
  sheetExists,
} from "./model.ts";
import { Pipeline } from "./pipeline.tsx";
import { SetupDialog } from "./setup-dialog.tsx";
import { Sheet } from "./sheet.tsx";
import type { BookingDoc, ProspectDoc, SheetTarget } from "./types.ts";

const TOKEN_REFRESH_MS = 6 * 60 * 60 * 1000;
const ARRIVAL_MS = 850;
const NO_FIRMS = new Map<string, ProspectDoc>();
const VIEWS: View[] = ["leads", "pipeline", "calendar", "activity"];

export function OutreachConsole({
  convexToken,
  convexUrl,
}: {
  convexToken: string;
  convexUrl: string;
}) {
  const [client] = useState(() => new ConvexReactClient(convexUrl));
  return (
    <ConvexProvider client={client}>
      <TooltipProvider>
        <Console convexUrl={convexUrl} initialToken={convexToken} />
      </TooltipProvider>
    </ConvexProvider>
  );
}

function useConnection(): {
  pausedAt: number | null;
  status: ConnectionStatus;
} {
  const state = useConvexConnectionState();
  let status: ConnectionStatus = "connecting";
  if (state.isWebSocketConnected) {
    status = "live";
  } else if (state.hasEverConnected) {
    status = "reconnecting";
  }
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  if (status === "reconnecting" && pausedAt === null) {
    setPausedAt(Date.now());
  } else if (status !== "reconnecting" && pausedAt !== null) {
    setPausedAt(null);
  }
  return { pausedAt, status };
}

// Marks events that arrive while live. The first snapshot, and the first after a dropped
// connection (Convex resends every result on reconnect), only set the baseline.
function useArrivals(events: { _id: string }[] | undefined, live: boolean) {
  const seen = useRef(new Set<string>());
  const baseline = useRef(true);
  const timers = useRef(new Map<string, number>());
  const [arrived, setArrived] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!live) {
      baseline.current = true;
    }
  }, [live]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  useEffect(() => {
    if (!events) {
      return;
    }
    const known = seen.current;
    const fresh = events.filter((event) => !known.has(event._id));
    for (const event of fresh) {
      known.add(event._id);
    }
    if (baseline.current as boolean) {
      baseline.current = false;
      return;
    }
    if (fresh.length === 0) {
      return;
    }
    const ids = fresh.map((event) => event._id);
    setArrived((current) => new Set([...current, ...ids]));
    for (const id of ids) {
      const timer = window.setTimeout(() => {
        timers.current.delete(id);
        setArrived((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
      }, ARRIVAL_MS);
      timers.current.set(id, timer);
    }
  }, [events]);

  return arrived;
}

function isView(value: unknown): value is View {
  return VIEWS.includes(value as View);
}

// The Convex token, refreshed before it expires, and the one-time seed.
function useSession(initialToken: string) {
  const [token, setToken] = useState(initialToken);
  const ensureSeeded = useMutation(api.outreach.ensureSeeded);
  const refreshToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { cache: "no-store" });
    if (response.status === 401) {
      window.location.replace("/login");
      return;
    }
    if (response.ok) {
      const body: { token: string } = await response.json();
      setToken(body.token);
    }
  }, []);

  useEffect(() => {
    const id = window.setInterval(refreshToken, TOKEN_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [refreshToken]);

  useEffect(() => {
    ensureSeeded({ authToken: initialToken }).catch((error: unknown) =>
      console.error("Seeding prospects", error)
    );
  }, [ensureSeeded, initialToken]);

  return { refreshToken, token };
}

// Opens on Pipeline. Each view keeps its own scroll position across tab switches.
function useViews() {
  const [view, setView] = useState<View>("pipeline");
  const scrolls = useRef<Record<View, number>>({
    activity: 0,
    calendar: 0,
    leads: 0,
    pipeline: 0,
  });
  const changeView = useCallback(
    (next: unknown) => {
      if (isView(next)) {
        scrolls.current[view] = window.scrollY;
        setView(next);
      }
    },
    [view]
  );
  useLayoutEffect(() => {
    window.scrollTo(0, scrolls.current[view]);
  }, [view]);
  return { changeView, view };
}

// Focuses a Leads row once its firm arrives through the live query.
function useFocusRow(bySlug: Map<string, ProspectDoc> | undefined) {
  const [slug, setSlug] = useState<string | null>(null);
  const ready = slug !== null && Boolean(bySlug?.has(slug));
  useEffect(() => {
    if (!(ready && slug)) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      const row = document.getElementById(`lead-${slug}`);
      row?.scrollIntoView({ block: "center" });
      row?.focus({ preventScroll: true });
      setSlug(null);
    });
    return () => window.cancelAnimationFrame(id);
  }, [ready, slug]);
  return setSlug;
}

function Console({
  convexUrl,
  initialToken,
}: {
  convexUrl: string;
  initialToken: string;
}) {
  const { refreshToken, token } = useSession(initialToken);
  const now = useNow();
  const connection = useConnection();
  const { changeView, view } = useViews();
  const [hideBots, setHideBots] = useState(true);
  const [filter, setFilter] = useState<FunnelStage | null>(null);
  const [query, setQuery] = useState("");
  const [leadFilter, setLeadFilter] = useState<LeadFilter>("waiting");
  const [leadQuery, setLeadQuery] = useState("");
  const [cursor, setCursor] = useState<MonthCursor>(() => cursorOf(Date.now()));
  const [mode, setMode] = useState<CalendarMode>("month");
  const [feedFirm, setFeedFirm] = useState("all");
  const [chosenTouch, setChosenTouch] = useState<Record<string, Touch>>({});
  const [sheet, setSheet] = useState<SheetTarget | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const sheetTrigger = useRef<HTMLElement | null>(null);

  const dashboard = useLiveQuery(api.outreach.getDashboard, {
    authToken: token,
  });
  const { data } = dashboard;
  const loadError = dashboard.error && !data ? dashboard.error : undefined;
  const arrived = useArrivals(data?.feedEvents, connection.status === "live");
  const model = useMemo(
    () => (data ? buildModel(data, hideBots) : undefined),
    [data, hideBots]
  );
  const upcoming = useMemo(
    () => (model ? upcomingCalls(model.bookings, now) : undefined),
    [model, now]
  );
  const nextCalls = useMemo(() => {
    const map = new Map<string, BookingDoc>();
    for (const booking of upcoming ?? []) {
      if (booking.firmSlug !== UNKNOWN_FIRM && !map.has(booking.firmSlug)) {
        map.set(booking.firmSlug, booking);
      }
    }
    return map;
  }, [upcoming]);

  const touchFor = useCallback(
    (prospect: ProspectDoc): Touch =>
      chosenTouch[prospect.firmSlug] ?? defaultTouch(prospect.channel),
    [chosenTouch]
  );
  const setTouch = useCallback(
    (slug: string, touch: Touch) =>
      setChosenTouch((current) => ({ ...current, [slug]: touch })),
    []
  );
  const toggleFilter = useCallback(
    (stage: FunnelStage) =>
      setFilter((current) => (current === stage ? null : stage)),
    []
  );
  const clearFilters = useCallback(() => {
    setFilter(null);
    setQuery("");
  }, []);
  const clearLeadFilters = useCallback(() => {
    setLeadFilter("waiting");
    setLeadQuery("");
  }, []);
  const waiting = useMemo(
    () => (data ? waitingCount(data.prospects) : undefined),
    [data]
  );
  const moveCursor = useCallback((next: MonthCursor | "today" | -1 | 1) => {
    if (next === "today") {
      setCursor(cursorOf(Date.now()));
    } else if (typeof next === "number") {
      setCursor((current) => shiftMonth(current, next));
    } else {
      setCursor(next);
    }
  }, []);

  const openSheet = useCallback(
    (target: SheetTarget, trigger?: HTMLElement) => {
      sheetTrigger.current =
        trigger ?? (document.activeElement as HTMLElement | null);
      setSheet(target);
    },
    []
  );
  const closeSheet = useCallback(() => setSheet(null), []);
  // A record that disappears closes the sheet; focus then falls back to the view heading.
  const liveSheet = sheet && model && !sheetExists(sheet, model) ? null : sheet;
  // Back to whatever opened the sheet; if that row is gone, to the view's heading.
  const sheetFocus = useCallback(() => {
    const trigger = sheetTrigger.current;
    sheetTrigger.current = null;
    if (trigger?.isConnected) {
      return trigger;
    }
    return document.getElementById(`${view}-title`);
  }, [view]);

  const openAdd = useCallback(() => setAddOpen(true), []);
  const showLeads = useCallback(() => changeView("leads"), [changeView]);
  const openSetup = useCallback(() => setSetupOpen(true), []);
  const openBooking = useCallback(() => setBookingOpen(true), []);

  // A new firm is a lead: Leads opens on All waiting, any search that would hide it cleared, and its row takes focus.
  const focusRow = useFocusRow(model?.bySlug);
  const handleCreated = useCallback(
    (created: Searchable) => {
      changeView("leads");
      setLeadFilter("waiting");
      setLeadQuery((current) =>
        matchesSearch(created, current) ? current : ""
      );
      focusRow(created.firmSlug);
    },
    [changeView, focusRow]
  );

  const handleBooked = useCallback(
    (slug: string, bookingId: string) =>
      openSheet({ bookingId, kind: "firm", slug }),
    [openSheet]
  );

  return (
    <Tabs onValueChange={changeView} value={view}>
      <Header
        connection={connection.status}
        onAdd={openAdd}
        onSetup={openSetup}
        pausedAt={connection.pausedAt}
        upcoming={upcoming?.length}
        waiting={waiting}
      />
      <main className="wrap main">
        <TabsPanel keepMounted value="leads">
          <Leads
            error={loadError}
            filter={leadFilter}
            onClear={clearLeadFilters}
            onFilter={setLeadFilter}
            onOpen={openSheet}
            onQuery={setLeadQuery}
            onRetry={refreshToken}
            onSetup={openSetup}
            prospects={model?.prospects}
            query={leadQuery}
            token={token}
          />
        </TabsPanel>
        <TabsPanel keepMounted value="pipeline">
          <Pipeline
            error={loadError}
            filter={filter}
            funnel={model?.funnel}
            hideBots={hideBots}
            nextCalls={nextCalls}
            now={now}
            onClear={clearFilters}
            onFilter={toggleFilter}
            onHideBots={setHideBots}
            onLeads={showLeads}
            onOpen={openSheet}
            onQuery={setQuery}
            onRetry={refreshToken}
            onTouch={setTouch}
            progress={model?.progress}
            prospects={model?.active}
            query={query}
            token={token}
            touchFor={touchFor}
          />
        </TabsPanel>
        <TabsPanel keepMounted value="calendar">
          <Calendar
            bookings={model?.bookings}
            bySlug={model?.bySlug ?? NO_FIRMS}
            cursor={cursor}
            mode={mode}
            now={now}
            onAddBooking={openBooking}
            onCursor={moveCursor}
            onMode={setMode}
            onOpen={openSheet}
            upcoming={upcoming}
          />
        </TabsPanel>
        <TabsPanel keepMounted value="activity">
          <Activity
            arrived={arrived}
            bookings={data?.bookings}
            bySlug={model?.bySlug ?? NO_FIRMS}
            error={loadError}
            events={model?.events}
            firm={feedFirm}
            hideBots={hideBots}
            now={now}
            onFirm={setFeedFirm}
            onHideBots={setHideBots}
            onOpen={openSheet}
            onRetry={refreshToken}
            prospects={model?.prospects}
          />
        </TabsPanel>
      </main>
      <Sheet
        finalFocus={sheetFocus}
        hideBots={hideBots}
        model={model}
        now={now}
        onClose={closeSheet}
        onRetarget={setSheet}
        onTouch={setTouch}
        target={liveSheet}
        token={token}
        touchFor={touchFor}
      />
      <SetupDialog
        convexUrl={convexUrl}
        events={data?.feedEvents}
        lastWebhookAt={data?.lastWebhookAt}
        onOpenChange={setSetupOpen}
        open={setupOpen}
        token={token}
      />
      <AddProspectDialog
        existingSlugs={data?.prospects.map((prospect) => prospect.firmSlug)}
        onCreated={handleCreated}
        onOpenChange={setAddOpen}
        open={addOpen}
        token={token}
      />
      <AddBookingDialog
        bookings={data?.bookings}
        now={now}
        onCreated={handleBooked}
        onOpenChange={setBookingOpen}
        open={bookingOpen}
        prospects={model?.prospects}
        token={token}
      />
    </Tabs>
  );
}
