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
 *
 * kept: the id in local storage this page belongs to. Not there without a yes.
 */
type Visitor = { id: string; kept?: string; counted?: { visit: number; seen_before: string[] } };
const page = window as Window & { clubVisitor?: Visitor };

const fresh = (): string =>
  crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

export function visitor(): Visitor {
  if (!page.clubVisitor) {
    const c = read();
    page.clubVisitor = c?.answer === "yes" ? { id: c.id, kept: c.id } : { id: fresh() };
  }
  return page.clubVisitor;
}

/** The home page was opened: counted once a page, and only for a browser that has said yes. */
export function visited(design: string): Visitor["counted"] {
  const v = visitor();
  if (v.counted) return v.counted;
  const c = read();
  if (c?.answer !== "yes") return undefined;
  v.kept = c.id;
  v.counted = { visit: c.visit + 1, seen_before: c.designs };
  keep({ ...c, visit: c.visit + 1, designs: [...new Set([...c.designs, design])] });
  return v.counted;
}

/**
 * The yes this page belongs to is no longer there: from here on the page is somebody new, without the number of visits
 * and the designs seen before. A page that never had a yes keeps its id: a first "no" does not make two people of one.
 */
function letGo(): boolean {
  const { kept } = visitor();
  const c = read();
  if (!kept || (c?.answer === "yes" && c.id === kept)) return false;
  page.clubVisitor = undefined;
  return true;
}

/* A yes can be taken back while this page is open in another tab, or waits behind the "back" button. */
const elsewhere = () => {
  if (letGo()) dispatchEvent(new Event(CHANGED));
};
addEventListener("storage", (e) => {
  if (e.key === STORE || e.key === null) elsewhere();
});
addEventListener("pageshow", (e) => {
  if (e.persisted) elsewhere();
});

/** The person has answered. A yes keeps the id this page already has; a no after a yes removes it at once, everywhere. */
export function answer(yes: boolean): void {
  const until = Date.now() + SIX_MONTHS;
  const before = read();
  if (!yes) {
    keep({ answer: "no", until });
    letGo();
  } else if (before?.answer === "yes") {
    keep({ ...before, until });
  } else {
    const v = visitor();
    v.kept = v.id;
    keep({ answer: "yes", until, id: v.id, visit: 0, designs: [] });
    const { design } = document.documentElement.dataset;
    if (design) visited(design);
  }
  dispatchEvent(new Event(CHANGED));
}
