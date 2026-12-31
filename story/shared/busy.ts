/*
 * The moment between the press and the answer, inside the "Join the waitlist" button, and how the thank-you comes up
 * after it. Every design has its own small animation there (story/loading/button, named in scripts/story-edits.mjs). It
 * is a file of its own, asked for when the check starts (the form carries its address, data-button). While it is not
 * here, or if it never arrives, a ring turns in its place and ends in a tick.
 */
const WORKING = "One moment";
const JOINED = "You’re on the list";
/* How long the ring's tick stands before the thank-you comes. */
const TICK_MS = 550;
/* A design's ending closes with its words: this long they stand. */
const STAND_MS = 250;
/* An ending that does not end must not keep the thank-you back. */
const ENDING_LIMIT_MS = 2_000;

const CSS = `
.waitlist [data-busy]{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:.55em;border-radius:inherit;background:inherit;white-space:nowrap;pointer-events:none;animation:busy-in .16s ease-out both}
.waitlist [data-busy] svg{width:1.4em;height:1.4em;flex:none;overflow:visible;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.waitlist [data-busy] .turn{transform-box:view-box;transform-origin:12px 12px}
.waitlist [data-busy] .turn{animation:busy-turn .9s linear infinite}
.waitlist [data-busy] .rail{opacity:.28}
.waitlist [data-busy] .arc{stroke-dasharray:22 100;animation:busy-breathe 1.3s ease-in-out infinite alternate;transition:stroke-dasharray .28s ease-out}
.waitlist [data-busy] .tick{stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0}
.waitlist [data-busy=yes] .turn{animation-play-state:paused}
.waitlist [data-busy=yes] .arc{animation:none;stroke-dasharray:100 100}
.waitlist [data-busy=yes] .tick{animation:busy-tick .28s .16s ease-out forwards}
:is(.done,.thanks):not([hidden]){animation:busy-arrive .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes busy-in{from{opacity:0}}
@keyframes busy-turn{to{transform:rotate(360deg)}}
@keyframes busy-breathe{from{stroke-dasharray:14 100}to{stroke-dasharray:62 100}}
@keyframes busy-tick{from{opacity:1;stroke-dashoffset:1}to{opacity:1;stroke-dashoffset:0}}
@keyframes busy-arrive{from{opacity:0;translate:0 18px;scale:.97}}
@media (prefers-reduced-motion:reduce){
.waitlist [data-busy] .turn{animation:none}
.waitlist [data-busy] .arc{animation:none;stroke-dasharray:62 100;transition:none}
.waitlist [data-busy=yes] .arc{animation:none;stroke-dasharray:100 100}
:is(.done,.thanks):not([hidden]){animation-name:busy-in}
}`;

const SVG = `<svg viewBox="0 0 24 24"><circle class="rail" cx="12" cy="12" r="9"/><g class="turn"><circle class="arc" cx="12" cy="12" r="9" pathLength="100"/></g><path class="tick" d="M7.8 12.4l2.9 2.9 5.6-6" pathLength="1"/></svg>`;

type Drawing = {
  /** Plays the happy ending, and resolves when it has been seen. */
  joined: () => Promise<void>;
  /** Fades out and takes everything out again. */
  stop: () => void;
};
type Mount = (button: HTMLButtonElement, options: { reduced: boolean }) => Drawing;

let mount: Mount | null = null;
let asked: Promise<void> | null = null;

/** Asks for the design's animation, once, so that it is here before the press. */
export function fetchDrawing(button: HTMLButtonElement) {
  const file = button.form?.dataset.button;
  if (!file || asked) return;
  asked = import(file).then(
    (module: { mountButton: Mount }) => {
      mount = module.mountButton;
    },
    () => {},
  );
}

export type Busy = {
  /** The address is on the list: shows it, and resolves when the thank-you may come. */
  joined: () => Promise<void>;
  /** Takes everything out again: the button is as it was. */
  stop: () => void;
};

const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

function makeRing(button: HTMLButtonElement) {
  if (getComputedStyle(button).position === "static") button.style.position = "relative";
  const ring = document.createElement("span");
  /* The button keeps its own name for a screen reader; what happens is said in the line under it. */
  ring.setAttribute("aria-hidden", "true");
  ring.dataset.busy = "";
  ring.innerHTML = `${SVG}<span>${WORKING}</span>`;
  button.appendChild(ring);
  return ring;
}

export function mountBusy(button: HTMLButtonElement): Busy {
  if (!document.getElementById("busy-css")) {
    const style = document.createElement("style");
    style.id = "busy-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  let drawing: Drawing | null = null;
  let ring: HTMLElement | null = null;
  /* Answered or taken out: nothing new may be drawn. */
  let over = false;

  const draw = () => {
    if (!mount) return false;
    try {
      drawing = mount(button, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
      return true;
    } catch {
      /* A browser that cannot draw it keeps the ring. */
      button.querySelectorAll("[data-wl]").forEach((n) => n.remove());
      return false;
    }
  };

  fetchDrawing(button);
  if (!draw()) {
    ring = makeRing(button);
    void asked?.then(() => {
      const before = ring;
      /* The ring stays under the drawing while that fades in. */
      if (!over && draw()) window.setTimeout(() => before?.remove(), 200);
    });
  }
  button.setAttribute("aria-busy", "true");

  return {
    joined: () => {
      over = true;
      if (drawing) {
        ring?.remove();
        /* Timers, not only the end of an animation: a page that is not looked at draws none, and must not get stuck. */
        return Promise.race([drawing.joined(), wait(ENDING_LIMIT_MS)])
          .catch(() => {})
          .then(() => wait(STAND_MS));
      }
      ring!.dataset.busy = "yes";
      ring!.lastElementChild!.textContent = JOINED;
      return wait(TICK_MS);
    },
    stop: () => {
      over = true;
      drawing?.stop();
      ring?.remove();
      button.removeAttribute("aria-busy");
    },
  };
}
