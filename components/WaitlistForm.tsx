"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";

/*
 * "Join the waitlist": POST /v1/waitlist on the app's content server (the contract is at the top of its
 * waitlist/routes.ts). It has no look of its own: the page that places it styles these class names.
 *
 *   form.waitlist[data-state]    idle | waiting | joined | wrong | check | box | limited | unreachable | unsure
 *   .waitlist-label  .waitlist-field  .waitlist-button  .waitlist-sentence
 *   .waitlist-check              empty, and no height, unless Cloudflare asks the person to tick a box
 *   .waitlist-message            one line for every state; its room is held so nothing below it moves
 *
 * It renders nothing unless NEXT_PUBLIC_WAITLIST_TURNSTILE_SITE_KEY is set (read at build time). Cloudflare's
 * check is loaded only when the field or button is first used, so until then the page calls nobody.
 * The address lives in this component's memory and in one request body: never in the URL, in browser
 * storage, in analytics (ph-no-capture) or in a log.
 */

const SITE_KEY = (process.env.NEXT_PUBLIC_WAITLIST_TURNSTILE_SITE_KEY ?? "").trim();
const ENDPOINT = process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT || "https://api.vighnir.com/v1/waitlist";

/* The version of the sentence under the field: a key of WAITLIST_SENTENCES in the app repository's
   backend/shared/waitlist.ts. A new sentence needs a new version there, deployed before this page. */
const WORDING = "2026-12-28";
const SENTENCE = "We use it once: to tell you The Club is open.";

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const CHECK_TIMEOUT_MS = 30_000;
const TICK_TIMEOUT_MS = 120_000;
const SEND_TIMEOUT_MS = 20_000;
/* The same shape the server accepts. */
const EMAIL =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;

type State = "idle" | "waiting" | "joined" | "wrong" | "check" | "box" | "limited" | "unreachable" | "unsure";

const MESSAGES: Record<State, string> = {
  idle: "",
  waiting: "Adding you to the list…",
  joined: "Thank you. You’re on the list: we’ll write when The Club opens.",
  wrong: "Check the address. It should look like name@example.com.",
  check: "The check that you’re a person did not pass. Press the button again.",
  box: "Tick the box to show you’re a person.",
  limited: "Too many tries from your network. Wait a minute, then try again.",
  unreachable: "We can’t reach the waitlist right now, so you have not been added. Please try again later.",
  unsure: "We could not confirm that it reached us. Try again: joining twice adds you only once.",
};

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const turnstile = () => (window as unknown as { turnstile?: Turnstile }).turnstile;

type Check = { token: string } | { failed: "check" | "unreachable" };

export default function WaitlistForm({ className }: Readonly<{ className?: string }>) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [ready, setReady] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const loading = useRef(false);
  const token = useRef("");
  const waiting = useRef<((check: Check) => void) | null>(null);
  const timer = useRef(0);
  const busy = useRef(false);
  /* True while Cloudflare's box waits for a tick. It can ask before anyone has pressed the button. */
  const interactive = useRef(false);

  useEffect(() => {
    setReady(true);
    return () => {
      window.clearTimeout(timer.current);
      if (widgetId.current !== null) turnstile()?.remove(widgetId.current);
      widgetId.current = null;
      token.current = "";
      interactive.current = false;
    };
  }, []);

  /* Hand the result to the submit that is waiting for it, if one is. */
  const settle = useCallback((check: Check) => {
    window.clearTimeout(timer.current);
    waiting.current?.(check);
    waiting.current = null;
  }, []);

  /* A submit is waiting and the box needs a tick: say so, and give the person time to do it. */
  const waitForTick = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => settle({ failed: "check" }), TICK_TIMEOUT_MS);
    setState("box");
  }, [settle]);

  const startCheck = useCallback(() => {
    if (!SITE_KEY || widgetId.current !== null) return;
    const draw = () => {
      const api = turnstile();
      if (!api || !box.current || widgetId.current !== null) return;
      widgetId.current = api.render(box.current, {
        sitekey: SITE_KEY,
        action: "waitlist",
        theme: "dark",
        size: box.current.clientWidth < 300 ? "compact" : "flexible",
        appearance: "interaction-only",
        "response-field": false,
        callback: (value: string) => {
          token.current = value;
          settle({ token: value });
        },
        "expired-callback": () => {
          token.current = "";
        },
        "error-callback": () => {
          token.current = "";
          settle({ failed: "check" });
          return true;
        },
        "before-interactive-callback": () => {
          interactive.current = true;
          if (waiting.current) waitForTick();
        },
        "after-interactive-callback": () => {
          interactive.current = false;
          setState((s) => (s === "box" ? "waiting" : s));
        },
      });
    };
    if (turnstile()) {
      draw();
      return;
    }
    if (loading.current) return;
    loading.current = true;
    let script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => {
      loading.current = false;
      draw();
    });
    script.addEventListener("error", () => {
      /* Taken out, so the next try asks for it again. */
      loading.current = false;
      script.remove();
      settle({ failed: "unreachable" });
    });
  }, [settle, waitForTick]);

  const getToken = () =>
    new Promise<Check>((resolve) => {
      if (token.current) {
        resolve({ token: token.current });
        return;
      }
      waiting.current = resolve;
      if (interactive.current) {
        waitForTick();
        return;
      }
      timer.current = window.setTimeout(() => settle({ failed: "unreachable" }), CHECK_TIMEOUT_MS);
      startCheck();
    });

  /* A token works once. */
  const resetCheck = () => {
    token.current = "";
    interactive.current = false;
    if (widgetId.current !== null) turnstile()?.reset(widgetId.current);
  };

  /* Once joined there is nothing left to check: a widget left running could ask for another tick. */
  const removeCheck = () => {
    token.current = "";
    interactive.current = false;
    if (widgetId.current !== null) turnstile()?.remove(widgetId.current);
    widgetId.current = null;
  };

  const wrongAddress = () => {
    setState("wrong");
    input.current?.focus();
  };

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || state === "joined") return;
    const address = email.trim().toLowerCase();
    if (address.length > 254 || address.indexOf("@") > 64 || !EMAIL.test(address)) {
      wrongAddress();
      return;
    }
    busy.current = true;
    setState("waiting");

    const check = await getToken();
    if ("failed" in check) {
      resetCheck();
      setState(check.failed);
      busy.current = false;
      return;
    }
    setState("waiting");

    let joined = false;
    const abort = new AbortController();
    const stop = window.setTimeout(() => abort.abort(), SEND_TIMEOUT_MS);
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: address, wording: WORDING, turnstileToken: check.token }),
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
      if (joined) removeCheck();
      else resetCheck();
      busy.current = false;
    }
  }

  if (!SITE_KEY) return null;

  const done = state === "joined";
  const inFlight = state === "waiting" || state === "box";

  return (
    <>
      <noscript>
        <style>{".waitlist{display:none}"}</style>
        <p className="waitlist-noscript">Joining the waitlist needs JavaScript.</p>
      </noscript>
      <form
        className={`waitlist ph-no-capture${className ? ` ${className}` : ""}`}
        data-state={state}
        method="post"
        noValidate
        onSubmit={send}
      >
        <label className="waitlist-label" htmlFor={`${id}-email`}>
          Your email
        </label>
        <input
          ref={input}
          className="waitlist-field"
          id={`${id}-email`}
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
          value={email}
          readOnly={done || inFlight}
          onFocus={() => {
            if (!done) startCheck();
          }}
          onChange={(event) => {
            setEmail(event.target.value);
            startCheck();
            if (!busy.current) setState("idle");
          }}
          aria-invalid={state === "wrong"}
          aria-describedby={`${id}-message ${id}-sentence`}
        />
        {/* aria-disabled, not disabled, once used: the focus stays where the person left it. */}
        <button className="waitlist-button" type="submit" disabled={!ready} aria-disabled={done || inFlight}>
          Join the waitlist
        </button>
        <p className="waitlist-sentence" id={`${id}-sentence`}>
          {SENTENCE} <Link href="/privacy#waitlist">Privacy</Link>
        </p>
        <div className="waitlist-check" ref={box} />
        <p className="waitlist-message" id={`${id}-message`} role="status" style={{ minHeight: "3em" }}>
          {MESSAGES[state]}
        </p>
      </form>
    </>
  );
}
