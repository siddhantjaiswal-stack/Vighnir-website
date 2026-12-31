/*
 * "Join the waitlist": POST /v1/waitlist on the app's content server (the contract is at the top of its
 * waitlist/routes.ts). It has no look and no "thank you" of its own: it works on the form that stands in the
 * story's page, form.waitlist. The story's own form code looks at the address first ("Did you mean gmail.com?") and
 * then asks here:
 *
 *   if (!(await take(form, address))) return;    // the thank-you, the lamp and the sound come only after this line
 *
 * true means that the server has said yes. Otherwise the reason already stands in the form's .err line. While it waits,
 * the button shows the design's own animation (busy.ts), the line under it says whether the person is being checked or
 * the address is being sent, and after three seconds that this is taking long.
 *
 *   form.waitlist[data-state]    idle | waiting | joined | wrong | check | box | limited | unreachable | unsure
 *   .waitlist-check              empty, and no height, unless Cloudflare asks the person to tick a box
 *
 * Every change of the state is also told to the page as an event, "waitlist", with the state's name and nothing else: that is
 * how lib/measure knows that somebody has joined.
 *
 * data-sitekey and data-endpoint are written into the form by the server (lib/story.ts). Without a site key the page
 * has no field, and take() refuses. Cloudflare's check takes a few seconds, so it starts when the form comes near the
 * screen, or when the field is used, and runs while the person reads and types. Until then the page calls nobody. The address lives in the field and in one request body: never in the URL, in browser storage, in
 * analytics (ph-no-capture) or in a log.
 */

import { fetchDrawing, mountBusy, type Busy } from "./busy";
import { SENTENCE } from "./sentence.mjs";

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const CHECK_TIMEOUT_MS = 30_000;
const TICK_TIMEOUT_MS = 120_000;
const SEND_TIMEOUT_MS = 20_000;
/* Cloudflare's pass counts for five minutes: an older one is not sent, a new one is fetched first. */
const PASS_MS = 280_000;
/* After this long the line under the button says what we are still waiting for. */
const SLOW_MS = 3_000;
/* The same shape the server accepts. */
const EMAIL =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;

type State = "idle" | "waiting" | "joined" | "wrong" | "check" | "box" | "limited" | "unreachable" | "unsure";

/* "waiting" has its own words, WAIT and SLOW below. */
const MESSAGES: Record<Exclude<State, "waiting">, string> = {
  idle: "",
  joined: "",
  wrong: "Check the address. It should look like name@example.com.",
  check: "The check that you’re a person did not pass. Press the button again.",
  box: "Tick the box below to show you’re a person.",
  limited: "Too many tries from your network. Wait a minute, then try again.",
  unreachable: "We can’t reach the waitlist right now, so you have not been added. Please try again later.",
  unsure: "We could not confirm that it reached us. Try again: joining twice adds you only once.",
};

/* The box was never ticked: the check did not fail, so it is not said to have. */
const UNTICKED = "The box was not ticked, so you have not been added. Press the button again.";

const WAIT = {
  check: "Checking that you’re a person…",
  send: "Adding you to the list…",
};
const SLOW = {
  check: "Still checking that you’re a person. This is taking longer than usual…",
  send: "Still adding you to the list. This is taking longer than usual…",
};

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const turnstile = () => (window as unknown as { turnstile?: Turnstile }).turnstile;

type Check = { token: string } | { failed: "check" | "unreachable"; unticked?: boolean };

const found = document.querySelector<HTMLFormElement>("form.waitlist[data-sitekey]");
const waitlist = found && open(found);

export const take = async (form: HTMLFormElement, value: string): Promise<boolean> =>
  waitlist && form === found ? waitlist.join(value) : false;

function open(form: HTMLFormElement) {
  const siteKey = form.dataset.sitekey ?? "";
  const endpoint = form.dataset.endpoint ?? "";
  const input = form.querySelector<HTMLInputElement>("input[type=email]")!;
  const button = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  const line = form.querySelector<HTMLElement>(".err")!;
  const box = form.querySelector<HTMLElement>(".waitlist-check")!;

  let state: State = "idle";
  let widgetId: string | null = null;
  let loading = false;
  let token = "";
  let passedAt = 0;
  /* The check has said that it failed: the next press asks for a new one. */
  let broken = false;
  let shown: Busy | null = null;
  let phase: keyof typeof SLOW = "check";
  let slow = false;
  let late = 0;
  let waiting: ((check: Check) => void) | null = null;
  let timer = 0;
  let busy = false;
  /* True while Cloudflare's box waits for a tick. It can ask before anyone has pressed the button. */
  let interactive = false;

  const words = (of: State) => (of === "waiting" ? (slow ? SLOW : WAIT)[phase] : MESSAGES[of]);
  /* The line is read out when it changes: the same words are not written twice. */
  const tell = (text: string) => {
    if (line.textContent !== text) line.textContent = text;
  };
  /* Counts the three seconds, from the press and again after a ticked box. */
  const startClock = () => {
    window.clearTimeout(late);
    slow = false;
    late = window.setTimeout(() => {
      slow = true;
      if (state === "waiting") tell(words(state));
    }, SLOW_MS);
  };
  const fresh = () => token !== "" && Date.now() - passedAt < PASS_MS;

  const setState = (next: State, text?: string) => {
    state = next;
    form.dataset.state = next;
    tell(text ?? words(next));
    /* The button works while we do. When the person has a box to tick, it waits for them. */
    if (next === "waiting") shown ??= mountBusy(button);
    else if (next !== "joined") {
      shown?.stop();
      shown = null;
    }
    const inFlight = next === "waiting" || next === "box";
    input.readOnly = inFlight;
    input.setAttribute("aria-invalid", String(next === "wrong"));
    /* aria-disabled, not disabled, once used: the focus stays where the person left it. */
    button.setAttribute("aria-disabled", String(inFlight));
    form.dispatchEvent(new CustomEvent("waitlist", { detail: next, bubbles: true }));
  };

  /* Hand the result to the submit that is waiting for it, if one is. */
  const settle = (check: Check) => {
    window.clearTimeout(timer);
    waiting?.(check);
    waiting = null;
  };

  /* A submit is waiting and the box needs a tick: say so, and give the person time to do it. */
  const waitForTick = () => {
    window.clearTimeout(timer);
    window.clearTimeout(late);
    timer = window.setTimeout(() => settle({ failed: "check", unticked: true }), TICK_TIMEOUT_MS);
    setState("box");
  };

  const startCheck = () => {
    fetchDrawing(button);
    if (widgetId !== null) return;
    const draw = () => {
      const api = turnstile();
      if (!api || widgetId !== null) return;
      widgetId = api.render(box, {
        sitekey: siteKey,
        action: "waitlist",
        theme: "dark",
        size: box.clientWidth > 0 && box.clientWidth < 300 ? "compact" : "flexible",
        appearance: "interaction-only",
        "response-field": false,
        callback: (value: string) => {
          token = value;
          passedAt = Date.now();
          broken = false;
          settle({ token: value });
        },
        /* The check renews itself after this, without a word to anybody. */
        "expired-callback": () => {
          token = "";
        },
        "error-callback": () => {
          token = "";
          broken = true;
          /* The box is gone with the error: the next press must not wait for a tick that cannot come. */
          interactive = false;
          settle({ failed: "check" });
          return true;
        },
        "before-interactive-callback": () => {
          interactive = true;
          if (waiting) waitForTick();
        },
        "after-interactive-callback": () => {
          interactive = false;
          if (state !== "box") return;
          startClock();
          setState("waiting");
        },
      });
    };
    if (turnstile()) {
      draw();
      return;
    }
    if (loading) return;
    loading = true;
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.addEventListener("load", () => {
      loading = false;
      draw();
    });
    script.addEventListener("error", () => {
      /* Taken out, so the next try asks for it again. */
      loading = false;
      script.remove();
      settle({ failed: "unreachable" });
    });
    document.head.appendChild(script);
  };

  const getToken = () =>
    new Promise<Check>((resolve) => {
      if (fresh()) {
        resolve({ token });
        return;
      }
      /* Too old, or failed while nobody was waiting. */
      if (token || broken) resetCheck();
      waiting = resolve;
      if (interactive) {
        waitForTick();
        return;
      }
      timer = window.setTimeout(() => settle({ failed: "unreachable" }), CHECK_TIMEOUT_MS);
      startCheck();
    });

  /* A token works once. */
  const resetCheck = () => {
    token = "";
    broken = false;
    interactive = false;
    if (widgetId !== null) turnstile()?.reset(widgetId);
  };

  /* Once joined there is nothing left to check: a widget left running could ask for another tick. */
  const removeCheck = () => {
    token = "";
    interactive = false;
    if (widgetId !== null) turnstile()?.remove(widgetId);
    widgetId = null;
  };

  const wrongAddress = () => {
    setState("wrong");
    input.focus();
  };

  async function join(value: string): Promise<boolean> {
    if (busy) {
      /* Pressed again meanwhile: the story has cleared the line, so it says again what we wait for. */
      tell(words(state));
      return false;
    }
    const address = value.trim().toLowerCase();
    if (address.length > 254 || address.indexOf("@") > 64 || !EMAIL.test(address)) {
      wrongAddress();
      return false;
    }
    busy = true;
    /* With a pass already here there is nothing to say about the check. */
    phase = fresh() ? "send" : "check";
    startClock();
    setState("waiting");

    const check = await getToken();
    if ("failed" in check) {
      window.clearTimeout(late);
      resetCheck();
      setState(check.failed, check.unticked ? UNTICKED : undefined);
      busy = false;
      return false;
    }
    phase = "send";
    setState("waiting");

    let joined = false;
    const abort = new AbortController();
    const stop = window.setTimeout(() => abort.abort(), SEND_TIMEOUT_MS);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: address, wording: SENTENCE.version, turnstileToken: check.token }),
        credentials: "omit",
        referrerPolicy: "origin",
        signal: abort.signal,
      });
      const answer: { ok?: unknown; error?: unknown; field?: unknown } = (await response.json().catch(() => null)) ?? {};
      if (response.status === 200 && answer.ok === true) {
        joined = true;
        setState("joined");
      } else if (response.status === 400 && answer.field === "email") {
        wrongAddress();
      } else if (response.status === 403 && answer.error === "turnstile_failed") {
        setState("check");
      } else if (response.status === 429) {
        setState("limited");
      } else if (response.status === 503 || (response.status >= 400 && response.status < 500)) {
        /* The server's own 503 and every refusal promise that nothing was written. */
        setState("unreachable");
      } else {
        /* A cut-off success or a gateway error can come after the address was stored. */
        setState("unsure");
      }
    } catch {
      /* No answer at all: it may or may not have arrived. */
      setState("unsure");
    } finally {
      window.clearTimeout(stop);
      window.clearTimeout(late);
      if (joined) removeCheck();
      else resetCheck();
    }
    if (joined && shown) {
      const done = shown;
      shown = null;
      /* While the ending plays, nothing can be changed or sent. */
      input.readOnly = true;
      button.setAttribute("aria-disabled", "true");
      await done.joined();
      input.readOnly = false;
      button.setAttribute("aria-disabled", "false");
      /* Taken out after the story has swapped the form for its thank-you, so the old words never show again. */
      window.setTimeout(done.stop, 0);
    }
    busy = false;
    return joined;
  }

  /* "Near" is within one screen, and counts only once the reader has moved: before the story is built the end of the
     page is not yet far down. */
  const comeNear = () => {
    if (window.scrollY <= 0) return;
    const at = form.getBoundingClientRect();
    if (!at.height || at.top > window.innerHeight * 2 || at.bottom < -window.innerHeight) return;
    window.removeEventListener("scroll", comeNear);
    startCheck();
  };
  window.addEventListener("scroll", comeNear, { passive: true });
  comeNear();

  input.addEventListener("focus", startCheck);
  input.addEventListener("input", () => {
    startCheck();
    if (!busy && state !== "idle") setState("idle");
  });
  /* The server sends the button switched off, so that nothing can be sent before this code is here. What was typed
     until now stays in the field: nothing writes to it. */
  button.disabled = false;
  if (input.value || document.activeElement === input) startCheck();

  return { join };
}
