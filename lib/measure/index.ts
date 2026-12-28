import type { CaptureResult, PostHog } from "posthog-js";
import { CHANGED, signal, visitor } from "./choice";
import { type Common, type Events, OWN } from "./events";

/**
 * PostHog on vighnir.com. instrumentation-client.ts starts it on every page; without NEXT_PUBLIC_POSTHOG_KEY, or when the
 * browser sends "Do Not Track" or "Global Privacy Control", nothing here runs.
 *
 * Two ways of counting, decided by the cookie question (lib/measure/card.ts):
 *   no answer, or no   the id lives in the page's memory and is gone with it. A reload counts as somebody new.
 *   yes                the id comes from our own entry in local storage (lib/measure/choice.ts), so visits of one browser
 *                      belong together.
 * In both, PostHog itself keeps everything in memory ("persistence") and is only told the id ("bootstrap"): there is one
 * place that stores anything, and taking a yes back empties it. Nothing here ever calls identify, so there is no person
 * profile at PostHog, only events that carry the same id.
 *
 * The library is loaded when the page is ready; what happens before waits in a short list with its time.
 *
 * IP: the browser option `ip` has no effect in posthog-js (its own type says so). The address is discarded by a setting
 * of the PostHog project ("Discard client IP data"), and the GeoIP transformation there is off.
 */
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "";
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

/* What the library adds by itself and may keep. Everything else it adds is taken out. */
const KEPT = new Set([
  "token", "distinct_id", "$device_id", "$session_id", "$window_id", "$pageview_id", "$insert_id", "$time", "$lib", "$lib_version",
  "$process_person_profile", "$is_identified", "$browser", "$browser_version", "$browser_language", "$os", "$os_version",
  "$device_type", "$screen_width", "$screen_height", "$viewport_width", "$viewport_height", "$host", "$pathname",
  "$current_url", "$referrer", "$referring_domain", "utm_source", "utm_medium", "utm_campaign",
]);

/** The last hand on every event: only the listed properties, no address with what stands behind "?" or "#". */
export function clean(event: CaptureResult | null): CaptureResult | null {
  if (!event) return null;
  const properties: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(event.properties)) {
    if (!KEPT.has(name) && !(name in OWN)) continue;
    if (name === "$current_url") properties[name] = location.origin + location.pathname;
    else if (name === "$referrer") properties[name] = /^https?:/.test(String(value)) ? new URL(String(value)).origin : value;
    /* A campaign's name, not whatever somebody has put into a link. */
    else if (name.startsWith("utm_")) { if (/^[\w .-]{1,60}$/.test(String(value))) properties[name] = value; }
    else properties[name] = value;
  }
  return { uuid: event.uuid, event: event.event, timestamp: event.timestamp, properties } as CaptureResult;
}

let posthog: PostHog | null = null;
let common: Partial<Common> = {};
let waiting: { name: string; properties: Record<string, unknown>; at: Date }[] = [];

/** One event. now: send it at once (the conversion). leaving: the page may be gone in a moment, so with a beacon. */
export function track<N extends keyof Events>(name: N, properties: Events[N], how?: "now" | "leaving"): void {
  if (posthog) {
    const all = { ...properties, ...common };
    /* Without options the library collects events for three seconds, and sends them when the page goes. */
    if (how) posthog.capture(name, all, { send_instantly: true, ...(how === "leaving" && { transport: "sendBeacon" as const }) });
    else posthog.capture(name, all);
    return;
  }
  /* "common" is added when it is sent: a yes that is taken back until then leaves nothing behind. */
  waiting.push({ name, properties, at: new Date() });
  if (how === "leaving") goodbye();
}

/** What every event of this page carries from now on, its page view included. */
export function always(properties: Partial<Common>): void {
  common = properties;
  posthog?.register(common);
}

/** Loads the library and hands over what has waited. */
export async function load(): Promise<void> {
  const { default: library } = await import("posthog-js");
  library.init(KEY, {
    api_host: HOST,
    persistence: "memory",
    bootstrap: { distinctID: visitor().id },
    person_profiles: "identified_only",
    before_send: clean,
    capture_pageview: "history_change",
    capture_pageleave: false,
    autocapture: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    rageclick: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_conversations: true,
    disable_product_tours: true,
    disable_web_experiments: true,
    advanced_disable_flags: true,
    advanced_disable_toolbar_metrics: true,
    disable_external_dependency_loading: true,
    mask_personal_data_properties: true,
    respect_dnt: true,
  });
  library.register(common);
  posthog = library;
  for (const { name, properties, at } of waiting) library.capture(name, { ...properties, ...common }, { timestamp: at });
  waiting = [];

  /* A yes was taken back, here or in another tab: the rest of this page is somebody new. Every other answer keeps the id. */
  addEventListener(CHANGED, () => {
    const { id } = visitor();
    if (library.get_distinct_id() === id) return;
    library.reset({ resetDeviceID: true, bootstrap: { distinctID: id } });
    library.register(common);
  });
}

/* Machines are not visitors. The library leaves them out by itself. */
const MACHINE = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i;

/**
 * Somebody leaves before the library was there: short visits count too, and most of all when a design is slow. What has
 * waited goes with one beacon, in the form in which the library itself sends its beacons.
 */
function goodbye(): void {
  if (navigator.webdriver || MACHINE.test(navigator.userAgent)) return;
  const { id } = visitor();
  const events = waiting.map(({ name, properties, at }) => ({
    event: name,
    timestamp: at.toISOString(),
    properties: { ...properties, ...common, token: KEY, distinct_id: id, $device_id: id, $process_person_profile: false, $lib: "web", $host: location.host, $pathname: location.pathname, $current_url: location.origin + location.pathname },
  }));
  waiting = [];
  const data = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(events))));
  navigator.sendBeacon(`${HOST}/e/?compression=base64&beacon=1`, new Blob([`data=${encodeURIComponent(data)}`], { type: "application/x-www-form-urlencoded" }));
}

/** Is there anything to measure in this browser? */
export const measured = (): boolean => KEY !== "" && !signal();

/** After everything the page itself needs has arrived, in a quiet moment. */
export function whenIdle(what: () => void): void {
  const soon = () => ("requestIdleCallback" in window ? requestIdleCallback(() => what(), { timeout: 3000 }) : setTimeout(what, 1000));
  if (document.readyState === "complete") soon();
  else addEventListener("load", soon, { once: true });
}
