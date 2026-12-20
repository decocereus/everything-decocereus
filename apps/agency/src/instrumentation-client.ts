import posthog from "posthog-js";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const region = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us";

// ?internal=1 on any page marks this browser as Amartya's, ?internal=0 clears the mark.
// The dispatch pages read the same dc_internal key to mute their own tracking.
// Storage can throw in locked-down browsers. Then the browser simply counts.
function internalBrowser() {
  const url = new URL(window.location.href);
  const flag = url.searchParams.get("internal");
  if (flag !== null) {
    url.searchParams.delete("internal");
    window.history.replaceState(window.history.state, "", url);
  }
  try {
    const store = window.localStorage;
    if (flag === "1") {
      store.setItem("dc_internal", "1");
    }
    if (flag === "0") {
      store.removeItem("dc_internal");
    }
    return (
      store.getItem("dc_internal") === "1" &&
      url.searchParams.get("test") !== "1"
    );
  } catch {
    return false;
  }
}

// Analytics run only where the key is set, so local and preview builds send nothing unless you opt in.
// Memory persistence sets no cookies and writes nothing to storage, so the site needs no consent banner.
const internal = internalBrowser();
if (key && !internal) {
  posthog.init(key, {
    api_host: "/ingest",
    defaults: "2026-08-30",
    persistence: "memory",
    person_profiles: "identified_only",
    ui_host: `https://${region}.posthog.com`,
  });
}
