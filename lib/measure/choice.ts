/**
 * The answer to the cookie question, and the only thing this site ever keeps for measuring: one entry in the browser's
 * local storage, first party, read by this site alone.
 *
 *   before an answer   nothing is kept
 *   yes                a random id, how often the home page was opened, and which designs it showed
 *   no                 only the no
 *
 * It counts for six months from the answer; then it is removed at the next visit and the question comes again. Local
 * storage, not a cookie, because a cookie would travel to our server and to everyone in between with every request, and
 * nobody there needs it. The question calls it a cookie: that is the word people know, and the law makes no difference.
 *
 * PostHog itself never stores anything (lib/measure/index.ts): it is given the id from here.
 */
export const STORE = "club-cookie-choice";
const SIX_MONTHS = 182 * 24 * 60 * 60 * 1000;

type Yes = { answer: "yes"; until: number; id: string; visit: number; designs: string[] };
export type Choice = Yes | { answer: "no"; until: number };

/** Sent on window after every answer. */
export const CHANGED = "club-cookie-choice";

/** "Do Not Track" or "Global Privacy Control": never asked, never recognised, and nothing goes to PostHog. */
export function signal(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  const w = window as Window & { doNotTrack?: string | null };
  return n.globalPrivacyControl === true || [n.doNotTrack, w.doNotTrack].some((v) => v === "1" || v === "yes");
}

export function forget(): void {
  try {
    localStorage.removeItem(STORE);
  } catch {
    /* storage is switched off: there is nothing */
  }
}

function keep(choice: Choice): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(choice));
  } catch {
    /* storage is switched off or full: the answer counts for this page only */
  }
}

/** What is kept, or null. An old, broken or unwanted entry is removed on the way. */
export function read(): Choice | null {
  let text: string | null = null;
  try {
    text = localStorage.getItem(STORE);
  } catch {
    return null;
  }
  if (text === null) return null;
  try {
    const c = JSON.parse(text) as Choice;
    const fits = c.answer === "no" || (c.answer === "yes" && typeof c.id === "string" && Number.isInteger(c.visit) && Array.isArray(c.designs));
    if (fits && c.until > Date.now() && !signal()) return c;
  } catch {
    /* removed below */
  }
  forget();
  return null;
}

/**
 * The id of this page, in memory. Two scripts use it (the question inside the home page, and the site's code), so it
 * hangs on window. After a yes it is the kept one; otherwise it ends with the page.
 */
type Visitor = { id: string; counted?: { visit: number; seen_before: string[] } };
const page = window as Window & { clubVisitor?: Visitor };

const fresh = (): string =>
  crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

export function visitor(): Visitor {
  if (!page.clubVisitor) {
    const c = read();
    page.clubVisitor = { id: c?.answer === "yes" ? c.id : fresh() };
  }
  return page.clubVisitor;
}

/** The home page was opened: counted once a page, and only for a browser that has said yes. */
export function visited(design: string): Visitor["counted"] {
  const v = visitor();
  if (v.counted) return v.counted;
  const c = read();
  if (c?.answer !== "yes") return undefined;
  v.counted = { visit: c.visit + 1, seen_before: c.designs };
  keep({ ...c, visit: c.visit + 1, designs: [...new Set([...c.designs, design])] });
  return v.counted;
}

/** The person has answered. A yes keeps the id this page already has; a no removes it at once, everywhere. */
export function answer(yes: boolean): void {
  const until = Date.now() + SIX_MONTHS;
  const before = read();
  if (!yes) {
    page.clubVisitor = { id: fresh() };
    keep({ answer: "no", until });
  } else if (before?.answer === "yes") {
    keep({ ...before, until });
  } else {
    keep({ answer: "yes", until, id: visitor().id, visit: 0, designs: [] });
    const { design } = document.documentElement.dataset;
    if (design) visited(design);
  }
  dispatchEvent(new Event(CHANGED));
}
