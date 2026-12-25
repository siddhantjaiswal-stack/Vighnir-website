"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COMPLAINT_REASONS } from "@/lib/complaintReasons";

/*
 * The public complaint form: POST /v1/complaints on the app's content server (the contract is at the
 * top of its complaints/routes.ts). What the person types lives in this component's memory and in
 * that one request body: never in the URL, in browser storage or in a log.
 */

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SEND_TIMEOUT_MS = 20_000;
const MAX_BODY_BYTES = 8 * 1024;
/* The same two shapes the server accepts. */
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ()-]{6,22}$/;

type Field = "reason" | "subject" | "details" | "contact" | "check";
type Errors = Partial<Record<Field, string>>;
type Values = { reason: string; subject: string; details: string; contact: string };
type Receipt = { reference: string; receivedAt: string; hadContact: boolean };

const EMPTY: Values = { reason: "", subject: "", details: "", contact: "" };
const FIELD_ORDER: Field[] = ["reason", "subject", "details", "contact", "check"];

const FIELD_MESSAGES: Record<Field, string> = {
  reason: "Choose what the complaint is about.",
  subject: "This could not be read. Paste a shorter link, username or ID.",
  details: "This could not be read. Shorten it to 2,000 characters or fewer.",
  contact: "Enter an email address (name@example.com) or a phone number, or leave this empty.",
  check: "Complete the human check before sending.",
};

/* A version 4 UUID; randomUUID is missing on some older phones. */
function newKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function formatReceived(iso: string): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return iso;
  return `${at.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" })} IST`;
}

export default function ComplaintForm({
  siteKey,
  endpoint,
  email,
}: Readonly<{ siteKey: string; endpoint: string; email: string }>) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<React.ReactNode>(null);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [ready, setReady] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);

  const token = useRef("");
  const widgetId = useRef<string | null>(null);
  const inFlight = useRef(false);
  /* One key per filled-in form: the same content sent again reuses it, so it is filed once. */
  const submission = useRef<{ content: string; key: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const focusFirst = useRef(false);
  const focusAgain = useRef(false);

  useEffect(() => setReady(true), []);

  /* The widget lives as long as its box does: it goes with the form and comes back with a new one. */
  const mountCheck = useCallback(
    (box: HTMLDivElement | null) => {
      if (!box) return;
      let gone = false;
      let script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
      const draw = () => {
        if (gone || !window.turnstile || widgetId.current !== null) return;
        setCheckFailed(false);
        widgetId.current = window.turnstile.render(box, {
          sitekey: siteKey,
          theme: "dark",
          size: box.clientWidth < 300 ? "compact" : "flexible",
          "response-field": false,
          callback: (value: string) => {
            token.current = value;
            setCheckFailed(false);
            setErrors((e) => ({ ...e, check: undefined }));
          },
          "expired-callback": () => {
            token.current = "";
          },
          "error-callback": () => {
            token.current = "";
            setCheckFailed(true);
          },
        });
      };
      const failed = () => {
        script?.remove();
        setCheckFailed(true);
      };
      if (window.turnstile) {
        draw();
      } else {
        if (!script) {
          script = document.createElement("script");
          script.src = TURNSTILE_SRC;
          script.async = true;
          document.head.appendChild(script);
        }
        script.addEventListener("load", draw);
        script.addEventListener("error", failed);
      }
      return () => {
        gone = true;
        script?.removeEventListener("load", draw);
        script?.removeEventListener("error", failed);
        if (widgetId.current !== null) window.turnstile?.remove(widgetId.current);
        widgetId.current = null;
        token.current = "";
      };
    },
    [siteKey],
  );

  useEffect(() => {
    if (!focusFirst.current) return;
    focusFirst.current = false;
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#complaint-${first}`)?.focus();
  }, [errors]);

  useEffect(() => {
    if (receipt) {
      sentRef.current?.focus();
    } else if (focusAgain.current) {
      /* "Send another complaint" removes its own button: put the reader back at the first field. */
      focusAgain.current = false;
      formRef.current?.querySelector<HTMLElement>("#complaint-reason")?.focus();
    }
  }, [receipt]);

  const showErrors = (next: Errors) => {
    focusFirst.current = true;
    setErrors(next);
  };

  const set = (field: keyof Values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const value = event.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /* A token works once, so every answer that leaves the form open needs a new one. */
  const resetCheck = () => {
    token.current = "";
    if (widgetId.current !== null) window.turnstile?.reset(widgetId.current);
  };

  const byEmail = (
    <>
      email <a href={`mailto:${email}`}>{email}</a>
    </>
  );

  /* No usable answer: it may or may not have arrived, so never say "not sent". */
  const unconfirmed = (
    <>
      <strong>We could not confirm that your complaint was sent.</strong> Check your connection and
      press send again: sending the same text twice does not file it twice. You can also {byEmail}.
    </>
  );

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setProblem(null);

    const content = {
      reason: values.reason,
      subject: values.subject.trim() || undefined,
      details: values.details.trim() || undefined,
      contact: values.contact.trim() || undefined,
    };
    const found: Errors = {};
    if (!content.reason) found.reason = FIELD_MESSAGES.reason;
    if (content.contact && !EMAIL.test(content.contact) && !PHONE.test(content.contact)) {
      found.contact = FIELD_MESSAGES.contact;
    }
    if (!token.current) found.check = FIELD_MESSAGES.check;

    const fingerprint = JSON.stringify(content);
    if (submission.current?.content !== fingerprint) {
      submission.current = { content: fingerprint, key: newKey() };
    }
    const body = JSON.stringify({
      ...content,
      idempotencyKey: submission.current.key,
      turnstileToken: token.current,
    });
    /* Indian scripts take up to three bytes a character, so a long text can pass the server's size cap. */
    if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
      found.details = "This is too long to send. Please shorten the details.";
    }
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    inFlight.current = true;
    setSending(true);
    setErrors({});
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), SEND_TIMEOUT_MS);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        credentials: "omit",
        referrerPolicy: "origin",
        signal: abort.signal,
      });
      const answer: { reference?: unknown; receivedAt?: unknown; error?: unknown; field?: unknown } =
        (await response.json().catch(() => null)) ?? {};

      if (
        (response.status === 200 || response.status === 201) &&
        typeof answer.reference === "string" &&
        typeof answer.receivedAt === "string"
      ) {
        setReceipt({ reference: answer.reference, receivedAt: answer.receivedAt, hadContact: !!content.contact });
        setValues(EMPTY);
        submission.current = null;
        return;
      }

      resetCheck();
      const field = answer.field;
      if (response.status === 400 && (field === "reason" || field === "subject" || field === "details" || field === "contact")) {
        showErrors({ [field]: FIELD_MESSAGES[field] });
      } else if (response.status === 403 && answer.error === "turnstile_failed") {
        showErrors({ check: "The human check did not pass. Complete it again, then send." });
      } else if (response.status === 413) {
        showErrors({ details: "This is too long to send. Please shorten the details." });
      } else if (response.status === 429) {
        setProblem(
          <>
            <strong>Too many tries.</strong> Your complaint was not sent. Wait a while (it can be up to an
            hour) and send it again. If it cannot wait, {byEmail}.
          </>,
        );
      } else if (response.ok || (response.status >= 500 && response.status !== 503)) {
        /* Only the server's own 503 promises that nothing was written. A cut-off success or a gateway
           error can come after the complaint was filed. */
        setProblem(unconfirmed);
      } else {
        setProblem(
          <>
            <strong>The form is not available right now.</strong> Your complaint was not sent. What you
            typed is still here: try again later, or {byEmail}.
          </>,
        );
      }
    } catch {
      /* No answer at all: it may or may not have arrived. */
      resetCheck();
      setProblem(unconfirmed);
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
      setSending(false);
    }
  }

  if (receipt) {
    return (
      <div className="legal-note glass complaint-sent">
        <h4 ref={sentRef} tabIndex={-1}>
          Complaint sent
        </h4>
        <p>
          Your reference number is
          <br />
          <strong className="complaint-ref">{receipt.reference}</strong>
        </p>
        <p>
          Received {formatReceived(receipt.receivedAt)}. Keep the reference number: it is not shown again
          after you leave this page.
        </p>
        {!receipt.hadContact && (
          <p>
            You did not leave a way to reply. To hear from us, {byEmail} and quote the reference number.
          </p>
        )}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            focusAgain.current = true;
            setReceipt(null);
          }}
        >
          Send another complaint
        </button>
      </div>
    );
  }

  const describe = (field: Field, hint?: boolean) =>
    [hint ? `complaint-${field}-hint` : "", errors[field] ? `complaint-${field}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  const errorFor = (field: Field) =>
    errors[field] ? (
      <span className="complaint-error" id={`complaint-${field}-error`}>
        {errors[field]}
      </span>
    ) : null;

  return (
    <>
      <noscript>
        <style>{".complaint{display:none}"}</style>
        <p>This form needs JavaScript. Without it, {byEmail} or write to us by post.</p>
      </noscript>
      <form
        ref={formRef}
        className="complaint"
        method="post"
        autoComplete="off"
        noValidate
        onSubmit={send}
        aria-labelledby="complaint-title"
      >
        <div className="complaint-field">
          <label htmlFor="complaint-reason">What is it about?</label>
          <select
            id="complaint-reason"
            value={values.reason}
            onChange={set("reason")}
            required
            aria-invalid={!!errors.reason}
            aria-describedby={describe("reason")}
          >
            <option value="">Choose a reason</option>
            {COMPLAINT_REASONS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {errorFor("reason")}
        </div>

        <div className="complaint-field">
          <label htmlFor="complaint-subject">Where can we find it? (optional)</label>
          <span className="complaint-hint" id="complaint-subject-hint">
            A link, a username or an ID.
          </span>
          <input
            id="complaint-subject"
            type="text"
            value={values.subject}
            onChange={set("subject")}
            maxLength={2048}
            aria-invalid={!!errors.subject}
            aria-describedby={describe("subject", true)}
          />
          {errorFor("subject")}
        </div>

        <div className="complaint-field">
          <label htmlFor="complaint-details">What happened? (optional)</label>
          <span className="complaint-hint" id="complaint-details-hint">
            In your own words, up to 2,000 characters. If you are complaining for someone else, say so.
          </span>
          <textarea
            id="complaint-details"
            value={values.details}
            onChange={set("details")}
            rows={6}
            maxLength={2000}
            aria-invalid={!!errors.details}
            aria-describedby={describe("details", true)}
          />
          {errorFor("details")}
        </div>

        <div className="complaint-field">
          <label htmlFor="complaint-contact">Your email or phone number (optional)</label>
          <span className="complaint-hint" id="complaint-contact-hint">
            Without it we cannot write back to you.
          </span>
          <input
            id="complaint-contact"
            type="text"
            value={values.contact}
            onChange={set("contact")}
            maxLength={320}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={!!errors.contact}
            aria-describedby={describe("contact", true)}
          />
          {errorFor("contact")}
        </div>

        <div
          className="complaint-field"
          id="complaint-check"
          role="group"
          aria-label="Human check"
          tabIndex={-1}
          aria-describedby={describe("check")}
        >
          <div ref={mountCheck} className="complaint-widget" />
          {errorFor("check")}
          {checkFailed && (
            <span className="complaint-error" role="alert">
              The human check could not load or run. Reload the page, or {byEmail}.
            </span>
          )}
        </div>

        <div role="alert">{problem && <p className="complaint-problem">{problem}</p>}</div>

        <button type="submit" className="btn btn-primary" disabled={!ready} aria-disabled={sending}>
          {sending ? "Sending…" : "Send complaint"}
        </button>
        <span className="complaint-status" role="status">
          {sending ? "Sending your complaint." : ""}
        </span>
      </form>
    </>
  );
}
