/*
 * The moment between the press and the answer, inside the "Join the waitlist" button: a ring that turns, then a tick,
 * and the thank-you comes up after it. Everything that draws it is in this file. To show something else there, give
 * mountBusy() another body with the same two answers, joined() and stop().
 */
const WORKING = "One moment";
const JOINED = "You’re on the list";
/* How long the tick stands before the thank-you comes. */
const HOLD_MS = 550;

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
.waitlist [data-busy] .arc{animation:busy-pulse 1.2s ease-in-out infinite alternate;stroke-dasharray:62 100;transition:none}
.waitlist [data-busy=yes] .arc{animation:none;stroke-dasharray:100 100}
:is(.done,.thanks):not([hidden]){animation-name:busy-in}
}
@keyframes busy-pulse{from{opacity:.35}}`;

const SVG = `<svg viewBox="0 0 24 24"><circle class="rail" cx="12" cy="12" r="9"/><g class="turn"><circle class="arc" cx="12" cy="12" r="9" pathLength="100"/></g><path class="tick" d="M7.8 12.4l2.9 2.9 5.6-6" pathLength="1"/></svg>`;

export type Busy = {
  /** The address is on the list: shows it, and resolves when the thank-you may come. */
  joined: () => Promise<void>;
  /** Takes everything out again: the button is as it was. */
  stop: () => void;
};

export function mountBusy(button: HTMLButtonElement): Busy {
  if (!document.getElementById("busy-css")) {
    const style = document.createElement("style");
    style.id = "busy-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  if (getComputedStyle(button).position === "static") button.style.position = "relative";
  const layer = document.createElement("span");
  /* The button keeps its own name for a screen reader; what happens is said in the line under it. */
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.busy = "";
  layer.innerHTML = `${SVG}<span>${WORKING}</span>`;
  button.appendChild(layer);
  button.setAttribute("aria-busy", "true");

  return {
    joined: () =>
      new Promise((done) => {
        layer.dataset.busy = "yes";
        layer.lastElementChild!.textContent = JOINED;
        /* A timer, not the end of an animation: a page that is not looked at draws none, and must not get stuck. */
        window.setTimeout(done, HOLD_MS);
      }),
    stop: () => {
      layer.remove();
      button.removeAttribute("aria-busy");
    },
  };
}
